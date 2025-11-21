
import { GoogleGenAI } from "@google/genai";
import { SupportedLanguage } from '../types';

const getClosestAspectRatio = (width: number, height: number): string => {
  const ratio = width / height;
  const ratios = {
    "1:1": 1,
    "3:4": 0.75,
    "4:3": 1.333,
    "9:16": 0.5625,
    "16:9": 1.778
  };

  let closest = "1:1";
  let minDiff = Infinity;

  for (const [key, val] of Object.entries(ratios)) {
    const diff = Math.abs(ratio - val);
    if (diff < minDiff) {
      minDiff = diff;
      closest = key;
    }
  }
  return closest;
};

export const translateImageInPlace = async (
  base64Data: string,
  mimeType: string,
  targetLanguage: SupportedLanguage,
  width: number,
  height: number
): Promise<string> => {

  // Must use the API key from process.env.API_KEY which is populated after user selection
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Using 'gemini-3-pro-image-preview' for image generation capabilities
  const modelId = 'gemini-3-pro-image-preview';
  const aspectRatio = getClosestAspectRatio(width, height);

  // Updated prompt to be generic enough for images and infographics
  const prompt = `Update this image to be in ${targetLanguage}. Do not change any other elements of the image.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseModalities: ['IMAGE'],
        imageConfig: {

          aspectRatio: aspectRatio
        }
      }
    });

    // Debug: Log the full response to understand structure
    console.log('Gemini API Response:', JSON.stringify(response, null, 2));

    // Iterate through parts to find the image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64String = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${base64String}`;
        }
        // If we get text instead of an image, it might be an error message or refusal
        if (part.text) {
          console.warn("Model returned text instead of image:", part.text);
        }
      }
    }

    console.error('Full response structure:', response);
    throw new Error("No image generated");
  } catch (error) {
    console.error("Gemini Service Error:", error);
    throw error;
  }
};
