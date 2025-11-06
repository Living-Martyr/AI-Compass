import { GoogleGenAI, Type } from "@google/genai";
import { AITool, AINewsArticle } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

const aiToolSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "The official name of the AI tool." },
      description: { type: Type.STRING, description: "A concise, one-sentence description of the tool." },
      url: { type: Type.STRING, description: "The valid, primary website URL for the tool." }
    },
    required: ['name', 'description', 'url']
  }
};

const aiNewsSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "The headline of the news article." },
      summary: { type: Type.STRING, description: "A brief summary of the news, 2-3 sentences long." },
      source: { type: Type.STRING, description: "The name of the credible news source." },
      date: { type: Type.STRING, description: "The approximate publication date in 'YYYY-MM-DD' format." }
    },
    required: ['title', 'summary', 'source', 'date']
  }
};

export const fetchAITools = async (category: string): Promise<AITool[]> => {
  try {
    let specificInstructions = '';
    if (category === 'Large Language Models') {
      specificInstructions = ' Ensure the list includes "Qwen".';
    }

    const prompt = `As an AI expert, list the top 12 most relevant and current AI tools for the category: "${category}".${specificInstructions} For each tool, provide its name, a concise one-sentence description, and its official website URL. Ensure the URL is valid. Respond ONLY with a valid JSON array matching the provided schema.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: aiToolSchema,
      },
    });

    const jsonText = response.text.trim();
    const tools = JSON.parse(jsonText);
    return tools as AITool[];

  } catch (error) {
    console.error(`Error fetching AI tools for category ${category}:`, error);
    throw new Error(`Failed to fetch AI tools. Please ensure your API key is valid and has permissions.`);
  }
};

export const fetchAINews = async (): Promise<AINewsArticle[]> => {
  try {
    const prompt = `As an AI news analyst, provide the 5 most significant AI news headlines from the past 48 hours. For each item, include a compelling title, a brief summary (2-3 sentences), the name of a credible source, and the publication date. Respond ONLY with a valid JSON array matching the provided schema.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: aiNewsSchema,
      },
    });

    const jsonText = response.text.trim();
    const articles = JSON.parse(jsonText);
    return articles as AINewsArticle[];

  } catch (error) {
    console.error('Error fetching AI news:', error);
    throw new Error(`Failed to fetch AI news. Please ensure your API key is valid and has permissions.`);
  }
};