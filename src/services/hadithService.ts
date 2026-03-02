import { GoogleGenAI } from "@google/genai";
import { Hadith } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getDailyHadith = async (): Promise<Hadith> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Provide a beautiful daily Hadith from Sahih Bukhari or Muslim. Include the original Arabic text, the Urdu translation, and the reference. Return it in JSON format with keys: text (Arabic), translation (Urdu), source (Reference).",
      config: {
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      text: data.text || "إنما الأعمال بالنيات",
      translation: data.translation || "اعمال کا دارومدار نیتوں پر ہے۔",
      source: data.source || "Sahih Bukhari",
    };
  } catch (error) {
    console.error("Error fetching Hadith:", error);
    return {
      text: "إنما الأعمال بالنيات",
      translation: "اعمال کا دارومدار نیتوں پر ہے۔",
      source: "Sahih Bukhari",
    };
  }
};
