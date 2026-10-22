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
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";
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
    ? Array.from(new Set([configuredGeminiModel, "gemini-3.5-flash", "gemini-3.5-flash-lite"]))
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

    throw lastError || new Error("Gemini service is temporarily unavailable. Please try again.");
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
