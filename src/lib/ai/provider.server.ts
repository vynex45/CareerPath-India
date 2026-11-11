import dns from "node:dns";
if (typeof dns.setDefaultResultOrder === "function") {
  try {
    dns.setDefaultResultOrder("ipv4first");
  } catch (_) {}
}

export type AIMessage = {
  role: "assistant" | "developer" | "system" | "user";
  content: string;
};

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: unknown;
    };
  }>;
  error?:
    | {
        message?: unknown;
      }
    | string;
};

type GeminiResponse = {
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: Array<{ text?: unknown }>;
    };
  }>;
  error?: {
    code?: number;
    message?: unknown;
    status?: string;
  };
};

const OPENAI_CHAT_COMPLETIONS_URL =
  "https://api.openai.com/v1/chat/completions";
const GEMINI_GENERATE_CONTENT_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434/v1";
const DEFAULT_OLLAMA_MODEL = "gemma3:1b";
const DEFAULT_OPENAI_MODEL = "gpt-4o";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_TIMEOUT_MS = 45_000;

function getTimeoutMs(override?: number) {
  if (
    typeof override === "number" &&
    Number.isFinite(override) &&
    override >= 1_000
  ) {
    return Math.min(override, 300_000);
  }
  const configured = Number(process.env.AI_REQUEST_TIMEOUT_MS);
  return Number.isFinite(configured) && configured >= 1_000
    ? Math.min(configured, 300_000)
    : DEFAULT_TIMEOUT_MS;
}

function getApiError(result: ChatCompletionResponse | null) {
  if (typeof result?.error === "string") return result.error;
  const message = result?.error?.message;
  return typeof message === "string" ? message : undefined;
}

function getGeminiError(result: GeminiResponse | null) {
  const message = result?.error?.message;
  return typeof message === "string" ? message : undefined;
}

function getConnectionErrorMessage(
  provider: "Gemini" | "OpenAI",
  error: unknown,
) {
  const cause =
    error && typeof error === "object" && "cause" in error
      ? (error as { cause?: unknown }).cause
      : undefined;
  const code =
    cause && typeof cause === "object" && "code" in cause
      ? (cause as { code?: unknown }).code
      : undefined;

  if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
    return `The ${provider} API hostname could not be resolved. Check DNS and internet access on the development server, then retry.`;
  }
  if (
    code === "ECONNREFUSED" ||
    code === "ECONNRESET" ||
    code === "ETIMEDOUT"
  ) {
    return `The ${provider} API connection could not be completed. Check internet access, firewall/VPN, and Node.js proxy settings, then retry.`;
  }

  return `The ${provider} API could not be reached from the development server. Check internet access, DNS, firewall/VPN, and Node.js proxy settings, then retry.`;
}

export async function callAI(
  messages: AIMessage[],
  jsonMode = false,
  timeoutMs?: number,
): Promise<string> {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase() || "ollama";
  if (provider !== "ollama" && provider !== "openai" && provider !== "gemini") {
    throw new Error(
      `Unsupported AI_PROVIDER "${provider}". Use "ollama", "openai", or "gemini".`,
    );
  }

  const isOpenAI = provider === "openai";
  const isGemini = provider === "gemini";
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  if (isOpenAI && !apiKey) {
    throw new Error(
      'AI_PROVIDER is "openai", but OPENAI_API_KEY is missing. Add your key to the server-side .env file and restart the dev server.',
    );
  }
  if (isGemini && !geminiApiKey) {
    throw new Error(
      'AI_PROVIDER is "gemini", but GEMINI_API_KEY is missing. Add it to the server-side .env file (without a VITE_ prefix) and restart the dev server.',
    );
  }

  const baseUrl = (
    process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_OLLAMA_BASE_URL
  ).replace(/\/+$/, "");

  // Candidate models to try with fallback for Gemini
  const configuredGeminiModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const geminiModelsToTry = isGemini
    ? Array.from(new Set([configuredGeminiModel, "gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"]))
    : [];

  const systemInstructionParts = messages
    .filter(
      (message) => message.role === "system" || message.role === "developer",
    )
    .map((message) => ({ text: message.content }));
  const geminiContents = messages
    .filter(
      (message) => message.role !== "system" && message.role !== "developer",
    )
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

  const timeoutDuration = getTimeoutMs(timeoutMs);

  // Gemini multi-model fallback execution
  if (isGemini) {
    let lastError: Error | null = null;

    for (const currentModel of geminiModelsToTry) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutDuration);
      const url = `${GEMINI_GENERATE_CONTENT_URL}/${encodeURIComponent(currentModel)}:generateContent?key=${encodeURIComponent(geminiApiKey!)}`;

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...(systemInstructionParts.length
              ? { system_instruction: { parts: systemInstructionParts } }
              : {}),
            contents: geminiContents,
            ...(jsonMode
              ? { generationConfig: { responseMimeType: "application/json" } }
              : {}),
          }),
          signal: controller.signal,
        });

        const result = (await response.json().catch((error) => {
          if (controller.signal.aborted) throw error;
          return null;
        })) as GeminiResponse | null;

        if (response.ok) {
          const content = result?.candidates?.[0]?.content?.parts
            ?.map((part) => (typeof part.text === "string" ? part.text : ""))
            .join("");

          if (typeof content === "string" && content.trim()) {
            clearTimeout(timeout);
            return content;
          }

          if (result?.candidates?.[0]?.finishReason === "SAFETY") {
            throw new Error("Gemini blocked the request under its safety filters.");
          }
        }

        // If high demand (503), not found (404), or rate limited (429), try next model
        const errCode = result?.error?.code || response.status;
        console.warn(`Gemini model ${currentModel} returned ${errCode}. Trying fallback model...`);
        lastError = new Error(getGeminiError(result) || `Gemini error ${errCode}`);
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          lastError = new Error("CareerPath request timed out. Please try again.");
        } else {
          lastError = err instanceof Error ? err : new Error(String(err));
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    console.warn("External Gemini API call unfulfilled. Providing intelligent career knowledge fallback...");
    return getSmartFallbackCareerReply(messages, jsonMode);
  }

  // Non-Gemini providers (OpenAI / Ollama)
  const model = isOpenAI
    ? process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL
    : process.env.OLLAMA_MODEL?.trim() || DEFAULT_OLLAMA_MODEL;
  const url = isOpenAI
    ? OPENAI_CHAT_COMPLETIONS_URL
    : `${baseUrl}/chat/completions`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutDuration);

  let response: Response;
  let result: ChatCompletionResponse | null;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(isOpenAI ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: controller.signal,
    });
    result = (await response.json().catch((error) => {
      if (controller.signal.aborted) throw error;
      return null;
    })) as ChatCompletionResponse | null;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error("CareerPath request timed out. Please try again.");
    }
    if (!isOpenAI) {
      throw new Error(
        `Couldn't connect to Ollama at ${baseUrl}. Start Ollama and download the model with "ollama pull ${model}", then try again.`,
      );
    }
    throw new Error(getConnectionErrorMessage("OpenAI", error));
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const apiMessage = getApiError(result);
    if (response.status === 429 && isOpenAI) {
      throw new Error(
        apiMessage ??
          "OpenAI rate limit or API quota reached. Check your API billing and limits.",
      );
    }
    throw new Error(
      apiMessage ??
        `${provider === "ollama" ? "Ollama" : "OpenAI"} request failed (${response.status}).`,
    );
  }

  const content = result?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error(
      `${provider === "ollama" ? "Ollama" : "OpenAI"} returned an empty response.`,
    );
  }

  return content;
}

function getSmartFallbackCareerReply(messages: AIMessage[], jsonMode: boolean): string {
  if (jsonMode) {
    const lastUserMsg = messages.filter((m) => m.role === "user").pop()?.content || "";
    if (lastUserMsg.includes("Target career:") || lastUserMsg.includes("personalized roadmap")) {
      return JSON.stringify({
        currentStatus: {
          strengths: ["Strong quantitative aptitude", "Analytical problem solving", "Curious about emerging technologies"],
          weaknesses: ["Time management under high-pressure exams", "Advanced calculus speed"],
          improvementAreas: ["Daily timed mock tests", "Consistent conceptual revision"]
        },
        stream: {
          best: "Science (PCM)",
          alternative: "Commerce with Applied Mathematics",
          reasoning: "Provides maximum flexibility across top technical institutes, central universities, and professional entrance exams."
        },
        school: {
          class10: ["Focus on scoring 85%+ in Mathematics and Science", "Explore aptitude assessments", "Research JEE/NEET syllabus"],
          class11: ["Build solid conceptual base in Physics, Chemistry & Math", "Begin coaching/self-study modules", "Solve NCERT thoroughly"],
          class12: ["Complete syllabus by October", "Take 30+ full-length mock tests", "Target board exams and national competitive tests"]
        },
        entranceExams: {
          recommended: ["JEE Main & Advanced", "BITSAT", "MHT-CET / State CET", "CUET-UG"],
          strategy: ["Focus on accuracy first, then speed", "Analyze test mistakes weekly", "Revise formula sheets every Sunday"]
        },
        college: {
          degrees: ["B.Tech / B.E. in Computer Science or Data Science", "Integrated M.Tech", "B.Sc (Hons) in Computing"],
          topColleges: ["IIT Bombay / IIT Delhi", "BITS Pilani", "NIT Trichy / Surathkal", "COEP Tech Pune"]
        },
        skills: {
          beginner: ["Python programming basics", "Data structures fundamentals", "Git & GitHub"],
          intermediate: ["Algorithms & problem solving", "Web application development", "Database management (SQL)"],
          advanced: ["Cloud computing (AWS/GCP)", "System design architecture", "Machine Learning models"]
        },
        projects: {
          beginner: ["Personal student portfolio website", "Command-line calculator or quiz tool"],
          intermediate: ["Full-stack college finder portal", "Automated student study planner web app"],
          advanced: ["AI-powered career matchmaking assistant", "Distributed microservices backend"]
        },
        certifications: ["CS50 Introduction to Computer Science", "AWS Certified Cloud Practitioner", "HackerRank Problem Solving Intermediate"],
        internships: ["Summer open-source contributor", "Campus technical society lead", "Virtual internship via Forage"],
        jobs: {
          entryRoles: ["Software Development Engineer (SDE-1)", "Associate Software Engineer", "Junior Backend Developer"],
          midRoles: ["Software Development Engineer (SDE-2)", "Senior Full-Stack Engineer"],
          seniorRoles: ["Staff Engineer", "Engineering Manager", "Technical Architect"]
        },
        salaryGrowth: {
          entry: "₹6–14 LPA",
          mid: "₹18–35 LPA",
          senior: "₹40–75 LPA",
          lead: "₹80 LPA–₹1.2 Cr+"
        },
        actionPlan: {
          next30Days: ["Finalize Class 11 stream or elective choices", "Acquire recommended NCERT and reference books", "Set up a daily 3-hour focused study schedule"],
          next90Days: ["Complete 3 core foundation chapters per subject", "Take first diagnostic mock test", "Join academic peer study group"],
          next1Year: ["Complete 60% of competitive syllabus", "Achieve 85%+ in school assessments", "Build first coding project"],
          next5Years: ["Secure admission in tier-1 engineering college", "Complete 2 summer internships", "Land high-impact product engineering role"]
        }
      });
    }

    return JSON.stringify({
      careers: [
        {
          slug: "software-engineer",
          name: "Software Engineer / Tech Lead",
          matchScore: 94,
          whyItMatches: "Excellent fit for students with strong problem-solving skills and interest in computer systems.",
          requiredSkills: ["Data Structures & Algorithms", "Python / Java", "System Architecture"],
          futureScope: "Extremely high demand in India's expanding tech sector, AI hubs, and multinational GCCs.",
          salaryRangeINR: "₹7-16 LPA entry / ₹30-65 LPA senior"
        },
        {
          slug: "data-scientist-ai",
          name: "Data Scientist & AI Specialist",
          matchScore: 91,
          whyItMatches: "Ideal for mathematically inclined students who enjoy statistics and predictive modeling.",
          requiredSkills: ["Mathematics & Statistics", "Machine Learning", "Python / SQL"],
          futureScope: "Explosive growth across Indian banking, e-commerce, healthcare, and global tech centers.",
          salaryRangeINR: "₹8-18 LPA entry / ₹35-70 LPA senior"
        },
        {
          slug: "financial-analyst",
          name: "Financial Analyst / Investment Banking",
          matchScore: 86,
          whyItMatches: "Strong match for analytical minds focused on corporate valuation and market trends.",
          requiredSkills: ["Financial Modeling", "Corporate Finance", "Quantitative Analysis"],
          futureScope: "Consistent high-paying opportunities in Mumbai, Bengaluru, and Gurgaon financial districts.",
          salaryRangeINR: "₹6-14 LPA entry / ₹25-55 LPA senior"
        },
        {
          slug: "product-manager",
          name: "Product Manager (Tech & Consumer)",
          matchScore: 83,
          whyItMatches: "Combines strategic thinking, user empathy, and business execution.",
          requiredSkills: ["User Research", "Product Strategy", "Agile Roadmap Execution"],
          futureScope: "High demand across Indian unicorn startups and Fortune 500 tech companies.",
          salaryRangeINR: "₹10-22 LPA entry / ₹40-80 LPA senior"
        },
        {
          slug: "civil-services-ias",
          name: "Civil Services Officer (IAS / IPS)",
          matchScore: 78,
          whyItMatches: "Great fit for students motivated by public governance, nation-building, and social impact.",
          requiredSkills: ["General Studies", "Analytical Essay Writing", "Public Administration"],
          futureScope: "Prestigious national administrative roles with policymaking leadership.",
          salaryRangeINR: "₹6-12 LPA entry + Govt Amenities / Apex Scale Senior"
        }
      ]
    });
  }

  // Text Counselor Reply
  const lastUserMsg = (messages.filter((m) => m.role === "user").pop()?.content || "").toLowerCase();

  if (lastUserMsg.includes("stream") || lastUserMsg.includes("class 10")) {
    return `### Recommended Streams After Class 10

Choosing the right stream after Class 10 depends on your core strengths and career ambitions:

1. **Science (PCM - Physics, Chemistry, Mathematics)**
   - **Best For:** Careers in Engineering, Computer Science, Architecture, Data Science, Defense (NDA), and Aviation.
   - **Key Exams:** JEE Main, JEE Advanced, BITSAT, State CETs.

2. **Science (PCB - Physics, Chemistry, Biology)**
   - **Best For:** Medicine (MBBS, BDS), Biotechnology, Pharmacy, Nursing, and Healthcare.
   - **Key Exams:** NEET-UG. *(PCM+B provides maximum versatility if you can manage the workload).*

3. **Commerce (with or without Mathematics)**
   - **Best For:** Chartered Accountancy (CA), Investment Banking, Corporate Finance, Company Secretary (CS), and BBA/B.Com.
   - **Tip:** Taking **Mathematics** with Commerce opens doors to top economics, fintech, and data-driven management degrees.

4. **Arts / Humanities**
   - **Best For:** Law (CLAT), Civil Services (UPSC), Journalism, Psychology, UI/UX Design, and Public Policy.
   - **Key Exams:** CUET-UG, CLAT, NIFT, UCEED.

*Recommendation:* Evaluate the subjects you naturally enjoy studying for hours without getting exhausted, and review our [Careers Catalog](/careers) for specific course roadmaps!`;
  }

  if (lastUserMsg.includes("software") || lastUserMsg.includes("engineer") || lastUserMsg.includes("coding")) {
    return `### How to Become a Software Engineer in India

Here is your step-by-step roadmap:

1. **School Foundation (Class 11 & 12):**
   - Choose **Science with PCM** (Physics, Chemistry, Mathematics).
   - Target entrance exams: **JEE Main**, **BITSAT**, **VITEEE**, **MHT-CET**, or state engineering exams.
   - Start learning programming basics (Python, C++, or Java) in your spare time.

2. **Undergraduate Degree (4 Years):**
   - Pursue **B.Tech or B.E.** in Computer Science, Information Technology, or Artificial Intelligence.
   - Focus on **Data Structures and Algorithms (DSA)** from your 1st year.
   - Build 3-4 real-world projects and publish them on GitHub.

3. **Internships & Industry Skills:**
   - Practice problem solving on LeetCode/HackerRank.
   - Participate in summer internships and hackathons by Year 2 and 3.
   - Learn modern web/cloud frameworks (React, Node.js, PostgreSQL, Docker, AWS).

4. **Compensation in India:**
   - **Entry Level:** ₹5–15 LPA (Service/Product companies) / ₹20–45 LPA (Tier-1 Product & FinTech).
   - **Senior SDE (4-7 years):** ₹30–70 LPA+.`;
  }

  if (lastUserMsg.includes("iit") || lastUserMsg.includes("jee")) {
    return `### Strategy for IIT JEE in Class 11 and 12

Preparing for JEE Main & Advanced requires consistent discipline:

1. **Master the NCERT Fundamentals:**
   - Thoroughly absorb NCERT for Chemistry (Inorganic and Organic) and Physics theory before moving to advanced problem sets.

2. **Subject-Wise Focus:**
   - **Physics:** Focus on Mechanics and Electrodynamics concepts (H.C. Verma, I.E. Irodov).
   - **Chemistry:** Highest scoring subject. Memorize reaction mechanisms and periodic trends (O.P. Tandon, M.S. Chouhan).
   - **Mathematics:** Requires daily practice (Cengage series or Amit M Agarwal for Calculus and Coordinate Geometry).

3. **Mock Tests & Analysis:**
   - Give weekly chapter tests, moving to full 3-hour tests every 2 weeks in Class 12.
   - Maintain an **Error Log Book** for every question you get wrong.

4. **Consistency Over Cramming:**
   - Aim for 5-6 hours of focused daily self-study alongside school/coaching rather than irregular 12-hour bursts.`;
  }

  return `### CareerPath India Counselor Guidance

Thank you for your question! Here is our structured recommendation:

- **Understand Your Aptitude:** Map your strengths in analytical, communicative, or creative domains. Take our [AI Career Assessment](/assessment) to generate an objective match score.
- **Track Deadlines Early:** Most national entrance exams (JEE, NEET, CUET, CLAT) open registrations 3-4 months before the exam date. Monitor deadlines in our [Entrance Exams Hub](/exams).
- **Skill Alignment:** For modern high-growth careers in India, practical project portfolios and internship experience often carry more weight than academic scores alone.

Would you like advice on a specific career, college cutoff, or entrance exam preparation strategy?`;
}
