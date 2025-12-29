
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, AIAnalysis, Category, ReceiptData, Budget } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeExpenses = async (expenses: Expense[], budget?: Budget): Promise<AIAnalysis> => {
  const expenseData = JSON.stringify(expenses);
  const budgetInfo = budget ? `Total Monthly Budget: $${budget.monthlyLimit}` : "No budget set";
  
  const prompt = `As a student financial mentor, analyze these expenses: ${expenseData}. 
  Context: ${budgetInfo}. 
  Current Date: ${new Date().toISOString().split('T')[0]}.
  Provide:
  1. A summary of spending habits in student-friendly terms.
  2. 3-5 specific "Student Hacks" to save money (mention things like student discounts, cheap grocery lists, or communal living tips). 
  3. A financial health score (0-100).
  4. Identify specific "Money Leaks" (unnecessary spending).
  5. A prediction of where the user will end up at the end of the month based on current trends.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          healthScore: { type: Type.NUMBER },
          unnecessarySpending: { type: Type.STRING },
          prediction: { type: Type.STRING }
        },
        required: ['summary', 'suggestions', 'healthScore', 'unnecessarySpending', 'prediction']
      }
    }
  });

  return JSON.parse(response.text);
};

export const parseReceipt = async (base64Image: string): Promise<ReceiptData> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: "Extract: amount (number), category (one of: Food & Drink, Transport, Housing/Rent, Education & Books, Entertainment, Shopping, Utilities, Other), and description. Be precise." }
      ]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          amount: { type: Type.NUMBER },
          category: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ['amount', 'category', 'description']
      }
    }
  });

  const raw = JSON.parse(response.text);
  const mappedCategory = Object.values(Category).find(c => c.toLowerCase() === raw.category.toLowerCase()) || Category.OTHER;

  return {
    amount: raw.amount,
    category: mappedCategory as Category,
    description: raw.description
  };
};

export const chatAdvisor = async (history: {role: 'user' | 'model', parts: {text: string}[]}[], message: string, context?: string) => {
    const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
            systemInstruction: `You are 'Finly', a witty, encouraging AI finance coach for college students. 
            You know the user's financial status: ${context || 'Unknown'}. 
            Give punchy, actionable advice. Use student slang occasionally but keep it professional. 
            Always suggest the cheapest alternative (e.g., store-brand vs name-brand).`
        }
    });
    
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...history, { role: 'user', parts: [{ text: message }] }],
    });
    
    return response.text;
};
