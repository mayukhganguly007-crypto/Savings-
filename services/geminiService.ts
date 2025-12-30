
import { GoogleGenAI, Type } from "@google/genai";
import { FinancialProfile } from "../types";

export const getFinancialAdvice = async (profile: FinancialProfile) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
    Analyze the following financial profile and provide 3 actionable, specific insights to improve budgeting and savings.
    Monthly Income: $${profile.monthlyIncome}
    Total Expenses: $${profile.expenses.reduce((acc, curr) => acc + curr.amount, 0)}
    Categories breakdown: ${JSON.stringify(profile.budgets)}
    Savings Goals: ${JSON.stringify(profile.savingsGoals)}
    
    Current Expense Log: ${JSON.stringify(profile.expenses.slice(-10))}
    
    Algorithm requirements:
    1. Budget Burn Rate: Calculate how fast they are spending.
    2. Savings Opportunity: Identify where they can cut back based on categories.
    3. Future Projection: Estimate when they will hit their savings goals.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are WealthWisdom AI, a world-class financial advisor. Your advice is concise, encouraging, and data-driven.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  impact: { type: Type.STRING, description: "High, Medium, or Low" }
                }
              }
            },
            overallHealthScore: { type: Type.NUMBER, description: "0 to 100 score" },
            savingsForecast: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};
