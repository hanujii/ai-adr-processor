"use server";

import { processADRCase, ADRCaseData } from "@/lib/gemini";

export async function processCaseAction(caseText: string, provider: string = "Auto"): Promise<{ success: boolean; data?: ADRCaseData; error?: string }> {
    try {
        if (!caseText || caseText.trim().length === 0) {
            return { success: false, error: "Case text is empty." };
        }

        // Simulate slight delay for UX (optional, but good for feeling "processing")
        // await new Promise(resolve => setTimeout(resolve, 1000));

        const data = await processADRCase(caseText, provider);
        return { success: true, data };
    } catch (error) {
        console.error("Action Error:", error);
        return { success: false, error: "Failed to process case. Please try again." };
    }
}
