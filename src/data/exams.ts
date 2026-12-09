import type { Localized } from "./careers";

export type Exam = {
  slug: string;
  name: Localized;
  conducting: string;
  level: "School" | "UG" | "PG" | "Govt";
  states?: string[];
  eligibility: Localized;
  pattern: Localized;
  syllabus: string[];
  dates: string;
  website: string;
  description: Localized;
};

const e = (x: Exam) => x;

export const exams: Exam[] = [
  e({
    slug: "jee-main",
    name: { en: "JEE Main", hi: "JEE मेन", mr: "JEE मेन" },
    conducting: "NTA",
    level: "UG",
    eligibility: {
      en: "Class 12 with PCM, no age limit.",
      hi: "PCM के साथ 12वीं, कोई आयु सीमा नहीं।",
      mr: "PCM सोबत 12वी, वयोमर्यादा नाही.",
    },
    pattern: {
      en: "3-hour computer-based test. Physics, Chemistry, Maths — 90 questions.",
      hi: "3 घंटे की कंप्यूटर आधारित परीक्षा। फिज़िक्स, केमिस्ट्री, मैथ्स — 90 प्रश्न।",
      mr: "3 तासांची संगणक आधारित परीक्षा. फिजिक्स, केमिस्ट्री, गणित — 90 प्रश्न.",
    },
    syllabus: ["Class 11 & 12 NCERT", "PCM"],
    dates: "Twice a year — January & April",
    website: "https://jeemain.nta.nic.in",
    description: {
      en: "Gateway to NITs, IIITs and a qualifier for JEE Advanced (IITs).",
      hi: "NIT, IIIT में प्रवेश और JEE Advanced (IIT) के लिए क्वालिफायर।",
      mr: "NIT, IIIT साठी प्रवेश आणि JEE Advanced (IIT) साठी पात्रता परीक्षा.",
    },
  }),
  e({
    slug: "jee-advanced",
    name: { en: "JEE Advanced", hi: "JEE एडवांस्ड", mr: "JEE अ‍ॅडव्हान्स्ड" },
    conducting: "IITs (rotating)",
    level: "UG",
    eligibility: {
      en: "Top ~2.5L JEE Main scorers; max 2 attempts in consecutive years.",
      hi: "JEE Main के शीर्ष ~2.5 लाख छात्र; अधिकतम 2 प्रयास।",
      mr: "JEE Main मधील पहिले ~2.5 लाख विद्यार्थी; जास्तीत जास्त 2 प्रयत्न.",
    },
    pattern: {
      en: "Two papers, 3 hours each. Subjective + numerical PCM.",
      hi: "दो पेपर, 3-3 घंटे। PCM — सब्जेक्टिव और न्यूमेरिकल।",
      mr: "दोन पेपर, प्रत्येकी 3 तास. PCM — सब्जेक्टिव्ह आणि न्यूमेरिकल.",
    },
    syllabus: ["Class 11 & 12", "Beyond NCERT depth"],
    dates: "Usually in May–June",
    website: "https://jeeadv.ac.in",
    description: {
      en: "Gateway to all IITs in India.",
      hi: "भारत के सभी IIT में प्रवेश की कुंजी।",
      mr: "भारतातील सर्व IIT साठी प्रवेशाची किल्ली.",
    },
  }),
  e({
    slug: "neet-ug",
    name: { en: "NEET UG", hi: "NEET UG", mr: "NEET UG" },
    conducting: "NTA",
    level: "UG",
    eligibility: {
      en: "Class 12 with PCB. Min 17 years at admission.",
      hi: "PCB के साथ 12वीं। प्रवेश के समय न्यूनतम 17 वर्ष।",
      mr: "PCB सोबत 12वी. प्रवेशाच्या वेळी किमान 17 वर्षे.",
    },
    pattern: {
      en: "3h 20m offline pen-paper. Physics, Chemistry, Botany, Zoology — 200 questions.",
      hi: "3घ 20मि ऑफलाइन पेन-पेपर। फिज़िक्स, केमिस्ट्री, बॉटनी, ज़ूलॉजी — 200 प्रश्न।",
      mr: "3 तास 20 मिनिटांची ऑफलाइन परीक्षा. 200 प्रश्न.",
    },
    syllabus: ["NCERT Class 11 & 12 PCB"],
    dates: "Once a year — May",
    website: "https://neet.nta.nic.in",
    description: {
      en: "Single entrance for MBBS / BDS across India.",
      hi: "भारत भर में MBBS / BDS के लिए एकमात्र प्रवेश परीक्षा।",
      mr: "संपूर्ण भारतात MBBS / BDS साठीची एकमेव प्रवेश परीक्षा.",
    },
  }),
  e({
    slug: "cuet-ug",
    name: { en: "CUET UG", hi: "CUET UG", mr: "CUET UG" },
    conducting: "NTA",
    level: "UG",
    eligibility: {
      en: "Class 12 pass.",
      hi: "12वीं उत्तीर्ण।",
      mr: "12वी उत्तीर्ण.",
    },
    pattern: {
      en: "Computer-based, subject-wise tests + General Test.",
      hi: "कंप्यूटर आधारित, विषयवार + सामान्य परीक्षा।",
      mr: "संगणक आधारित, विषयानुसार + सामान्य चाचणी.",
    },
    syllabus: ["NCERT Class 12"],
    dates: "May–June",
    website: "https://cuet.nta.nic.in",
    description: {
      en: "Common entrance for Central Universities (DU, JNU, BHU…).",
      hi: "केंद्रीय विश्वविद्यालयों (DU, JNU, BHU…) के लिए सामान्य प्रवेश।",
      mr: "केंद्रीय विद्यापीठांसाठी (DU, JNU, BHU…) सामान्य प्रवेश परीक्षा.",
    },
  }),
  e({
    slug: "mht-cet",
    name: { en: "MHT CET", hi: "MHT CET", mr: "MHT CET" },
    conducting: "State CET Cell, Maharashtra",
    level: "UG",
    states: ["Maharashtra"],
    eligibility: {
      en: "Class 12 PCM / PCB.",
      hi: "PCM / PCB के साथ 12वीं।",
      mr: "PCM / PCB सोबत 12वी.",
    },
    pattern: {
      en: "Computer-based, MCQs in PCM or PCB.",
      hi: "कंप्यूटर आधारित, MCQ — PCM या PCB।",
      mr: "संगणक आधारित MCQ — PCM किंवा PCB.",
    },
    syllabus: ["Maharashtra State Board 11 & 12"],
    dates: "April–May",
    website: "https://cetcell.mahacet.org",
    description: {
      en: "Entrance for engineering, pharmacy and agriculture colleges in Maharashtra.",
      hi: "महाराष्ट्र के इंजीनियरिंग, फार्मेसी और कृषि कॉलेजों के लिए प्रवेश।",
      mr: "महाराष्ट्रातील अभियांत्रिकी, फार्मसी आणि कृषी कॉलेजांसाठी प्रवेश परीक्षा.",
    },
  }),
  e({
    slug: "upsc-cse",
    name: {
      en: "UPSC Civil Services",
      hi: "UPSC सिविल सेवा",
      mr: "UPSC नागरी सेवा",
    },
    conducting: "UPSC",
    level: "Govt",
    eligibility: {
      en: "Graduation in any stream. Age 21–32 (relaxations apply).",
      hi: "किसी भी स्ट्रीम में स्नातक। आयु 21–32।",
      mr: "कोणत्याही शाखेत पदवी. वय 21–32.",
    },
    pattern: {
      en: "Prelims (MCQ) → Mains (written) → Interview.",
      hi: "प्रीलिम्स → मुख्य परीक्षा → साक्षात्कार।",
      mr: "पूर्व परीक्षा → मुख्य परीक्षा → मुलाखत.",
    },
    syllabus: ["GS I–IV", "Optional subject", "Essay", "Current affairs"],
    dates: "Prelims: May / June",
    website: "https://upsc.gov.in",
    description: {
      en: "Selects IAS, IPS, IFS and other Group A officers.",
      hi: "IAS, IPS, IFS तथा अन्य ग्रुप A अधिकारियों का चयन।",
      mr: "IAS, IPS, IFS आणि इतर गट अ अधिकाऱ्यांची निवड.",
    },
  }),
  e({
    slug: "ssc-cgl",
    name: { en: "SSC CGL", hi: "SSC CGL", mr: "SSC CGL" },
    conducting: "Staff Selection Commission",
    level: "Govt",
    eligibility: {
      en: "Bachelor's degree. Age 18–32.",
      hi: "स्नातक डिग्री। आयु 18–32।",
      mr: "पदवी. वय 18–32.",
    },
    pattern: {
      en: "Tier 1 & 2 (CBT) → skill test / interview.",
      hi: "टीयर 1 और 2 → स्किल टेस्ट।",
      mr: "टियर 1 आणि 2 → स्किल टेस्ट.",
    },
    syllabus: ["Quant", "English", "Reasoning", "GK"],
    dates: "Notification: usually April",
    website: "https://ssc.nic.in",
    description: {
      en: "Recruits Group B/C officers to central ministries.",
      hi: "केंद्रीय मंत्रालयों में ग्रुप B/C अधिकारी।",
      mr: "केंद्रीय मंत्रालयांमध्ये गट ब/क अधिकाऱ्यांची भरती.",
    },
  }),
  e({
    slug: "cat",
    name: { en: "CAT", hi: "CAT", mr: "CAT" },
    conducting: "IIMs (rotating)",
    level: "PG",
    eligibility: {
      en: "Bachelor's with ≥50% (45% reserved).",
      hi: "≥50% (आरक्षित 45%) के साथ स्नातक।",
      mr: "≥50% (आरक्षित 45%) पदवी.",
    },
    pattern: {
      en: "2-hour CBT: VARC, DILR, Quant.",
      hi: "2 घंटे का CBT: VARC, DILR, Quant।",
      mr: "2 तासांचा CBT: VARC, DILR, Quant.",
    },
    syllabus: ["Quant", "Verbal & RC", "Data Interpretation & LR"],
    dates: "November",
    website: "https://iimcat.ac.in",
    description: {
      en: "Gateway to IIMs and most top MBA programmes in India.",
      hi: "IIM और शीर्ष MBA कार्यक्रमों में प्रवेश।",
      mr: "IIM आणि आघाडीच्या MBA कार्यक्रमांसाठी प्रवेश परीक्षा.",
    },
  }),
  e({
    slug: "gate",
    name: { en: "GATE", hi: "GATE", mr: "GATE" },
    conducting: "IISc & IITs",
    level: "PG",
    eligibility: {
      en: "Final-year UG or postgraduate.",
      hi: "अंतिम वर्ष UG या PG।",
      mr: "अंतिम वर्ष UG किंवा PG.",
    },
    pattern: {
      en: "3-hour CBT, subject paper of choice.",
      hi: "3 घंटे का CBT, चुने हुए विषय का पेपर।",
      mr: "3 तासांचा CBT, निवडलेल्या विषयाचा पेपर.",
    },
    syllabus: ["Engineering / Science subject", "Aptitude"],
    dates: "February",
    website: "https://gate.iitm.ac.in",
    description: {
      en: "Entry to M.Tech at IITs/NITs and PSU jobs.",
      hi: "IIT/NIT में M.Tech और PSU नौकरियों के लिए।",
      mr: "IIT/NIT मध्ये M.Tech आणि PSU नोकऱ्यांसाठी.",
    },
  }),
  e({
    slug: "clat",
    name: { en: "CLAT", hi: "CLAT", mr: "CLAT" },
    conducting: "Consortium of NLUs",
    level: "UG",
    eligibility: {
      en: "Class 12 pass.",
      hi: "12वीं उत्तीर्ण।",
      mr: "12वी उत्तीर्ण.",
    },
    pattern: {
      en: "2-hour MCQ: English, Legal Reasoning, Logical Reasoning, GK, Maths.",
      hi: "2 घंटे का MCQ टेस्ट।",
      mr: "2 तासांची MCQ परीक्षा.",
    },
    syllabus: ["Reading comprehension", "Legal aptitude", "Logical reasoning"],
    dates: "December",
    website: "https://consortiumofnlus.ac.in",
    description: {
      en: "Entrance for India's 24 National Law Universities (NLUs).",
      hi: "भारत के 24 राष्ट्रीय विधि विश्वविद्यालयों में प्रवेश।",
      mr: "भारतातील 24 राष्ट्रीय विधी विद्यापीठांसाठी प्रवेश परीक्षा.",
    },
  }),
];

export const examBySlug = Object.fromEntries(
  exams.map((e) => [e.slug, e]),
) as Record<string, Exam>;
