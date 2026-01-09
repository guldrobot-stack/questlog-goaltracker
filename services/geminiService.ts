
import { GoogleGenAI } from "@google/genai";
import { Goal, ProgressEntry } from "../types";

export const getGamifiedFeedback = async (
  goal: Goal,
  history: ProgressEntry[],
  streak: number
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const now = new Date();
  const currentTotal = history.reduce((sum, entry) => {
    const entryDate = new Date(entry.date);
    const isSameWeek = (d1: Date, d2: Date) => {
        const oneDay = 24 * 60 * 60 * 1000;
        const diff = Math.abs(d1.getTime() - d2.getTime());
        return diff < 7 * oneDay && d1.getDay() >= d2.getDay();
    };

    if (goal.frequency === 'daily') {
      return entryDate.toDateString() === now.toDateString() ? sum + entry.value : sum;
    } else {
      return isSameWeek(entryDate, now) ? sum + entry.value : sum;
    }
  }, 0);

  const remaining = Math.max(0, goal.target - currentTotal);
  
  const prompt = `
    Context:
    Goal: ${goal.title} (${goal.target} ${goal.unit} per ${goal.frequency})
    Current Progress: ${currentTotal} ${goal.unit}
    Remaining: ${remaining} ${goal.unit}
    Current Streak: ${streak} ${goal.frequency === 'daily' ? 'days' : 'weeks'}
    
    Instruction:
    Act as a high-energy RPG Game Master. Give the user a short, motivating, gamified feedback message (max 2 sentences). 
    Highlight their streak if it's > 0. If they finished, congratulate them like they completed a legendary quest.
    Avoid generic text. Use gaming metaphors like "Experience points", "Stamina", "Boss battle", "Loot".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Keep pushing, adventurer! Your quest continues.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return `You have a ${streak} ${goal.frequency} streak! Only ${remaining} ${goal.unit} left to conquer this ${goal.frequency === 'daily' ? 'day' : 'week'}.`;
  }
};

export const getCategoryAdvice = async (category: string, goals: Goal[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const goalList = goals.map(g => `- ${g.title}: ${g.target} ${g.unit} per ${g.frequency}`).join('\n');

  const prompt = `
    You are an expert life coach and a Wise RPG Sage. 
    The user is pursuing a cluster of goals in the category: "${category}".
    
    Their specific quests in this category are:
    ${goalList}
    
    Instruction:
    Provide highly tailored, actionable, and creative support to help them succeed in this specific category.
    If it's about health/sugar, suggest specific alternatives. 
    If it's about mindfulness, suggest 5 specific short exercises.
    If it's about productivity, suggest a specific technique like Pomodoro or Time Blocking tailored to these goals.
    
    Requirements:
    1. Start with a flavor text greeting (e.g., "Greetings, Apprentice of the Mind...").
    2. Provide 3-5 concrete "Power-Ups" (actionable tips).
    3. Keep the tone encouraging, immersive (RPG/Quest themed), and concise.
    4. Use emojis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "The scrolls of wisdom are currently being transcribed. Check back soon!";
  } catch (error) {
    console.error("Gemini Category Advice Error:", error);
    return "The oracle is silent. Try again after your next quest!";
  }
};
