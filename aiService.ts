import { GoogleGenAI } from "@google/genai";

// 1. Get Key securely. 
// Note: Using process.env.API_KEY as per system requirements.
const API_KEY = process.env.API_KEY;

let ai: GoogleGenAI | null = null;

// 2. Initialize with Safety Check
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
} else {
  console.warn("C-OS Warning: Gemini API Key not found. AI features disabled.");
}

/**
 * Check if the AI Core is online.
 */
export const isAIActive = (): boolean => !!ai;

/**
 * Generates a dynamic meditation insight based on the user's state.
 * Uses Gemini 2.5 Flash for low latency system messages.
 */
export async function getDhammaInsight(
  stage: string,
  nimitta: number
): Promise<string | null> {
  if (!ai) return null;

  try {
    // 3. Generate Content
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
        Act as the kernel of a Cyber-Buddhist "Consciousness Operating System" (C-OS).
        
        Input Data:
        - Meditation Stage: ${stage}
        - Concentration Level (Nimitta): ${nimitta.toFixed(0)}
        
        Task: Generate a single, cryptic, cyberpunk system log message (max 10 words).
        Style: Mix technical OS terminology with Pāli Abhidhamma terms.
        Tone: Clinical, precise, machine-like.
        
        Examples:
        - "WARNING: SANKHARA FRAGMENTATION DETECTED."
        - "ACCESS GRANTED: JHANIC SUBROUTINE."
        - "STATUS: PASSADDHI BUFFERS OPTIMIZED."
        
        Output only the log message.
      `,
    });

    return response.text.trim();
  } catch (error) {
    console.error("C-OS AI Error:", error);
    return null;
  }
}
