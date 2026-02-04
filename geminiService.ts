
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartExplanation = async (categoryLabel: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain in very simple, non-technical, reassuring language what '${categoryLabel}' is on a computer and why it's safe to delete. Limit to 2 short sentences.`,
      config: {
        maxOutputTokens: 100,
        temperature: 0.7,
      },
    });
    return response.text?.trim() || "Safe to remove files your computer no longer needs.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "These are safe-to-remove files your computer no longer needs.";
  }
};
