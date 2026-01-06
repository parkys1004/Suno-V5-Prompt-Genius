
import { GoogleGenAI, Type } from "@google/genai";
import { PromptResult } from "../types";

export const generateSunoPrompt = async (
  genre: string,
  mood: string,
  topic: string,
  language: string = 'Korean'
): Promise<PromptResult> => {
  // Use the API_KEY from environment as per guidelines
  const activeKey = process.env.API_KEY || '';
  
  if (!activeKey) {
    throw new Error("API Key가 설정되지 않았습니다.");
  }

  const ai = new GoogleGenAI({ apiKey: activeKey });
  
  const prompt = `Generate a high-quality prompt for Suno AI V5.
    Genre: ${genre}
    Mood: ${mood}
    Topic: ${topic}
    Output Language for Lyrics: ${language}
    
    Please provide:
    1. A detailed Style description for Suno.
    2. Lyrics with structure tags like [Verse 1], [Chorus], [Bridge], etc.
    3. A catchy song title.
    4. A set of descriptive tags.
    5. A brief description of the song's intent.`;

  // Fix: Call generateContent with model and contents in the first argument
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          style: { type: Type.STRING, description: 'Suno Style prompt string' },
          lyrics: { type: Type.STRING, description: 'Full song lyrics with structural tags' },
          title: { type: Type.STRING, description: 'The song title' },
          tags: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: 'List of keywords/tags'
          },
          description: { type: Type.STRING, description: 'Summary of the track' }
        },
        required: ["style", "lyrics", "title", "tags", "description"],
        propertyOrdering: ["style", "lyrics", "title", "tags", "description"]
      }
    }
  });

  // Fix: Use response.text property directly
  const text = response.text;
  if (!text) throw new Error("Empty response from AI");
  return JSON.parse(text) as PromptResult;
};
