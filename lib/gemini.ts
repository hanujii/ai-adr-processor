import { generateContentWithFallback } from "./ai-providers";

export interface ADRCaseData {
  patientDemographics: {
    age: string | null;
    gender: string | null;
    weight: string | null;
  };
  suspectDrugs: {
    name: string;
    indication: string | null;
    dosage: string | null;
    startDate: string | null;
    endDate: string | null;
  }[];
  adverseEvents: {
    term: string;
    description: string;
    onsetDate: string | null;
    severity: string | null;
    seriousnessCriteria: string[]; // e.g., "Hospitalization", "Life-threatening"
    meddra: {
      llt: string | null; // Lowest Level Term
      pt: string | null;  // Preferred Term
      soc: string | null; // System Organ Class
    };
  }[];
  narrativeSummary: string;
  reporterComment: string | null;
  missingInformation: string[];
  provider?: string;
}

const SYSTEM_PROMPT = `
You are an expert Pharmacovigilance Scientist and Medical Coder.
Your task is to extract structured ADR (Adverse Drug Reaction) case data from the provided clinical text.
You must also perform auto-coding of Adverse Events using MedDRA (Medical Dictionary for Regulatory Activities) standards.

Output the result strictly in JSON format matching the following structure:
{
  "patientDemographics": { "age": "...", "gender": "...", "weight": "..." },
  "suspectDrugs": [ { "name": "...", "indication": "...", "dosage": "...", "startDate": "...", "endDate": "..." } ],
  "adverseEvents": [
    {
      "term": "Verbatim term from text",
      "description": "Context if needed",
      "onsetDate": "...",
      "severity": "Mild/Moderate/Severe",
      "seriousnessCriteria": ["Death", "Life-threatening", "Hospitalization", "Disability", "Congenital Anomaly", "Other Medically Important"],
      "meddra": {
        "llt": "Best match LLT",
        "pt": "Best match PT",
        "soc": "Best match SOC"
      }
    }
  ],
  "narrativeSummary": "A concise professional medical narrative of the case.",
  "reporterComment": "Any explicit comments from the reporter.",
  "missingInformation": ["List of critical missing data points like onset date, dosage, etc."]
}

If information is missing, use null. 
For MedDRA coding, use your internal knowledge base to infer the most appropriate PT and SOC.
`;

export async function processADRCase(text: string, provider: string = "Auto"): Promise<ADRCaseData & { provider: string }> {
  try {
    const { content, provider: usedProvider } = await generateContentWithFallback(SYSTEM_PROMPT, `CASE TEXT:\n${text}`, provider);

    let textResponse = content;

    // Clean up potential markdown code blocks
    if (textResponse.startsWith("```json")) {
      textResponse = textResponse.replace(/^```json/, "").replace(/```$/, "");
    }

    const data = JSON.parse(textResponse) as ADRCaseData;
    return { ...data, provider };
  } catch (error) {
    console.error("Error processing ADR case:", error);
    throw new Error("Failed to process case with AI providers.");
  }
}
