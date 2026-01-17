import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; // Provided by environment in real usage
const ai = new GoogleGenAI({ apiKey });

export const generateCouponDescription = async (
  code: string,
  mode: string,
  value: number,
  scope: string
): Promise<string> => {
  if (!apiKey) return "API Key missing. Please configure.";

  try {
    const prompt = `
      Write a catchy, short marketing description (max 15 words) for a coupon code.
      Code: ${code}
      Type: ${mode}
      Value: ${value}
      Audience: ${scope} users (Trekking platform)
      Tone: Exciting, adventurous.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Gemini Gen Error:", error);
    return "Enjoy a great discount on your next adventure!";
  }
};

export const analyzeVendorRequest = async (
  vendorName: string,
  reason: string,
  tier: string
): Promise<{ score: number; analysis: string; recommendedAction: 'APPROVE' | 'REJECT' | 'REVIEW' }> => {
  if (!apiKey) return { score: 0, analysis: "API Key missing", recommendedAction: 'REVIEW' };

  try {
    const prompt = `
      Analyze this vendor coupon request for a trekking platform.
      Vendor: ${vendorName} (${tier} Tier)
      Reason: "${reason}"
      
      Task:
      1. Assess business value and risk.
      2. Provide a risk score (0-100, where 100 is safe/high value, 0 is risky/spam).
      3. Recommend APPROVE, REJECT, or REVIEW.
      4. Brief explanation.
      
      Output JSON format only:
      {
        "score": number,
        "analysis": "string",
        "recommendedAction": "APPROVE" | "REJECT" | "REVIEW"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { score: 50, analysis: "AI Analysis failed", recommendedAction: 'REVIEW' };
  }
};
