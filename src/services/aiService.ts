import axios from "axios";
import { AIModel } from "../types";
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini directly on frontend as per skill requirements
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AIResponse {
  content: string;
  model: string;
  results?: {
    gemini: string;
    gpt4o: string;
    mistral: string;
  };
}

export const fetchAIResponse = async (model: AIModel, prompt: string, history?: any[], imageData?: string): Promise<AIResponse> => {
  if (model === "combined") {
    // Fetch non-Gemini models from backend
    const response = await axios.post("/api/ai/combined", { prompt });
    const results = { ...response.data };

    try {
      // Fetch Gemini directly on frontend
      const parts: any[] = [{ text: prompt }];
      if (imageData) {
        // Extract base64 data and mime type
        const match = imageData.match(/^data:(.*?);base64,(.*)$/);
        if (match) {
          parts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2]
            }
          });
        }
      }

      const geminiResponse = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts }],
      });
      results.gemini = geminiResponse.text || "No response received from Gemini.";
    } catch (e: any) {
      results.gemini = "Gemini Error: " + (e.message || "Unknown error");
    }

    return {
      content: JSON.stringify(results),
      model: "combined",
      results: results
    };
  }

  // Handle Gemini Models directly on frontend
  if (model.startsWith("gemini")) {
    try {
      let geminiModelName = "gemini-3-flash-preview";
      let config: any = {};

      if (model === "gemini-thinking") {
        geminiModelName = "gemini-3.1-pro-preview"; 
      } else if (model === "gemini-lite") {
        geminiModelName = "gemini-3.1-flash-lite-preview";
      } else if (model === "gemini-search") {
        geminiModelName = "gemini-3-flash-preview";
        config.tools = [{ googleSearch: {} }];
      }

      const formattedHistory = (history || []).map(msg => ({
        role: msg.role === "assistant" ? "model" as const : "user" as const,
        parts: [{ text: msg.content }]
      }));

      const parts: any[] = [{ text: prompt }];
      if (imageData) {
        const match = imageData.match(/^data:(.*?);base64,(.*)$/);
        if (match) {
          parts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2]
            }
          });
        }
      }

      const response = await genAI.models.generateContent({
        model: geminiModelName,
        contents: [...formattedHistory, { role: "user", parts }],
        config
      });

      return {
        content: response.text || "No response received.",
        model: model
      };
    } catch (error: any) {
      console.error("Gemini Frontend Error:", error);
      throw new Error(error.message || "Failed to connect to Gemini intelligence.");
    }
  }

  try {
    const endpoint = `/api/ai/${model}`;
    const response = await axios.post(endpoint, { prompt, history });
    
    // Normalize response for remaining proxy models (GPT4o, Mistral, Groq)
    const content = response.data?.choices?.[0]?.message?.content || "No response content received from model.";

    return {
      content,
      model: model
    };
  } catch (error: any) {
    console.error(`AI Fetch Error (${model}):`, error.response?.data || error.message);
    throw new Error(error.response?.data?.error || `Failed to connect to ${model} intelligence network.`);
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    // Generate image directly from frontend using @google/genai
    const response = await genAI.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    let imageUrl = "";
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) throw new Error("Image data missing in response.");
    return imageUrl;
  } catch (error: any) {
    console.error(`Image Generation Error:`, error);
    throw new Error(error.message || `Failed to generate image.`);
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  try {
    // Generate speech directly from frontend
    const response = await genAI.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioBase64) throw new Error("Audio data missing in response.");
    return audioBase64;
  } catch (error: any) {
    console.error(`Speech Generation Error:`, error);
    throw new Error(error.message || `Failed to generate speech.`);
  }
};
