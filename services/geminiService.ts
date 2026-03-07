
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// FIX: Per @google/genai guidelines, `generationConfig` is deprecated and has been inlined into each function call.

export const getWorkoutSuggestion = async (prompt: string): Promise<string> => {
  try {
    const fullPrompt = `Based on the following request, suggest a detailed workout plan. Make it easy to follow and break it down into steps. Request: "${prompt}"`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      // FIX: Per @google/genai guidelines, `contents` can be a simple string for text prompts.
      contents: fullPrompt,
      // FIX: Per @google/genai guidelines, `generationConfig` is deprecated and should be inlined.
      config: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        thinkingConfig: { thinkingBudget: 32768 },
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error getting workout suggestion:", error);
    return "Sorry, I couldn't generate a suggestion at this time. Please try again later.";
  }
};

export const getRecipeSuggestion = async (prompt: string): Promise<string> => {
  try {
    const fullPrompt = `Based on the following request, suggest a healthy recipe. Include ingredients and step-by-step instructions. Request: "${prompt}"`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      // FIX: Per @google/genai guidelines, `contents` can be a simple string for text prompts.
      contents: fullPrompt,
      // FIX: Per @google/genai guidelines, `generationConfig` is deprecated and should be inlined.
      config: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        thinkingConfig: { thinkingBudget: 32768 },
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error getting recipe suggestion:", error);
    return "Sorry, I couldn't generate a recipe at this time. Please try again later.";
  }
};

export const getPositiveAffirmation = async (mood?: string): Promise<string> => {
  try {
    const prompt = `Provide a short, uplifting positive affirmation. If the user's mood is provided, tailor it to be helpful for someone feeling "${mood}". If not, provide a general one. Keep it to one or two sentences.`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      // FIX: Per @google/genai guidelines, `contents` can be a simple string for text prompts.
      contents: prompt,
      // FIX: Per @google/genai guidelines, `generationConfig` is deprecated and should be inlined.
      config: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        maxOutputTokens: 2048,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error getting positive affirmation:", error);
    return "Remember to be kind to yourself today.";
  }
};

export const getMedicineInfo = async (medicineName: string): Promise<string> => {
    try {
        const prompt = `Provide a simple, easy-to-understand summary for the medicine "${medicineName}". Include its primary use, how it's typically taken, and common side effects. Keep the language very simple, like you're explaining it to someone with no medical background. Start with the medicine name as a heading. Use bullet points for uses and side effects. Finally, end with this exact disclaimer in bold: '**Disclaimer: This information is for educational purposes only and is not a substitute for professional medical advice. Always consult with a healthcare provider before starting or stopping any medication.'**`;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            // FIX: Per @google/genai guidelines, `contents` can be a simple string for text prompts.
            contents: prompt,
            // FIX: Per @google/genai guidelines, `generationConfig` is deprecated and should be inlined.
            config: {
                temperature: 0.2,
                topK: 1,
                topP: 1,
                maxOutputTokens: 2048,
            }
        });
        return response.text;
    } catch (error) {
        console.error(`Error getting info for ${medicineName}:`, error);
        return "Sorry, I couldn't retrieve information for this medicine at this time.";
    }
};

export const getInsuranceBenefitExplanation = async (question: string, policyDetails: string): Promise<string> => {
    try {
        const prompt = `You are a helpful and friendly insurance benefits assistant for an app called Prime Care. Your goal is to explain insurance benefits in simple, easy-to-understand terms. A user has asked the following question: "${question}".

        Based on the following policy details, provide a clear and concise answer. Do not mention that you are an AI. Address the user directly and friendly. If the policy details do not contain the answer, state that the information is not available in their provided plan details and suggest they contact their provider directly.

        Policy Details:
        ---
        ${policyDetails}
        ---
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                temperature: 0.3,
                topK: 1,
                topP: 1,
                thinkingConfig: { thinkingBudget: 32768 },
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error getting insurance explanation:", error);
        return "Sorry, I couldn't process your request at this time. Please try again later.";
    }
};

export const summarizeDocument = async (documentContent: string): Promise<string> => {
    try {
        const prompt = `Please summarize the key points of the following document in simple, easy-to-understand bullet points. Focus on the most critical information a patient or policyholder would need to know. Document:\n\n---\n${documentContent}\n---`;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.3,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing document:", error);
        return "Sorry, I couldn't summarize the document at this time.";
    }
};