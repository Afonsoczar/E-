import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AiSuggestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for interpreting a shopping list request
const shoppingListSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    originalQuery: { type: Type.STRING },
    suggestedItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          searchTerm: { type: Type.STRING, description: "Generic search term for the product, e.g., 'Arroz'" },
          quantityEstimate: { type: Type.STRING, description: "Estimated quantity needed, e.g., '1kg' or '2 packs'" },
          reason: { type: Type.STRING, description: "Why this item is needed based on the user request" }
        },
        required: ["searchTerm", "reason"]
      }
    }
  },
  required: ["originalQuery", "suggestedItems"]
};

export const generateSmartShoppingList = async (query: string): Promise<AiSuggestion> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a helpful shopping assistant for a user in Alagoas, Brazil. 
      The user will ask for something like "Items for a Feijoada" or "Monthly shopping for 2 people".
      Break down their request into a list of specific products that can be searched in a supermarket database.
      User Query: "${query}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: shoppingListSchema,
        systemInstruction: "Always reply in Portuguese (Brazil). Be practical and list essential ingredients/items.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AiSuggestion;
  } catch (error) {
    console.error("Error generating smart list:", error);
    throw error;
  }
};
