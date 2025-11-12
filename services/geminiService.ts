
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const generationConfig = {
  temperature: 0.7,
  topK: 1,
  topP: 1,
  maxOutputTokens: 2048,
};

export const getWorkoutSuggestion = async (prompt: string): Promise<string> => {
  try {
    const fullPrompt = `Based on the following request, suggest a detailed workout plan. Make it easy to follow and break it down into steps. Request: "${prompt}"`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: generationConfig,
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
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: fullPrompt }] }],
      config: generationConfig,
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
      contents: [{ parts: [{ text: prompt }] }],
      config: generationConfig,
    });
    return response.text;
  } catch (error) {
    console.error("Error getting positive affirmation:", error);
    return "Remember to be kind to yourself today.";
  }
};
