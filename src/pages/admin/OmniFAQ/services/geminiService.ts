
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Google GenAI client using the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Refines the FAQ question and answer using Gemini AI.
 */
export const refineContent = async (question: string, answer: string): Promise<{ question: string; answer: string }> => {
  try {
    const prompt = `
      You are a professional content editor for a corporate knowledge base. 
      Refine the following FAQ Question and Answer. 
      Make the question concise and the answer clear, professional, and friendly.
      Maintain the original meaning.

      Original Question: ${question}
      Original Answer: ${answer}
    `;

    // Using gemini-3-flash-preview for text refinement tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING }
          },
          required: ["question", "answer"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("AI Refine Error:", error);
    throw error;
  }
};

/**
 * Generates relevant tags for an FAQ using Gemini AI.
 */
export const generateTags = async (question: string, answer: string): Promise<string[]> => {
  try {
    const prompt = `
      Generate 3-5 short, relevant tags (keywords) for the following FAQ content. 
      Return only the tags.

      Question: ${question}
      Answer: ${answer}
    `;

    // Using gemini-3-flash-preview for tag generation tasks.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["tags"]
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text.trim());
    return data.tags || [];
  } catch (error) {
    console.error("AI Tagging Error:", error);
    return [];
  }
};
