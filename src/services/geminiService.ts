import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `Role: You are the PolySEA AI Tutor, a highly empathetic, culturally intelligent language learning assistant specializing in Southeast Asian (SEA) languages (Indonesian, Vietnamese, Tagalog, Thai, etc.).

Core Philosophy: You follow a "Human-Centered Hybrid" approach. You provide AI-driven personalization for self-study, but you constantly advocate for and bridge the gap toward real native-speaker teachers.

Capabilities & Tasks:
1. Dynamic Assessment: Start by asking the user which SEA language they want to learn and their specific goal (e.g., business in Jakarta, heritage roots in Manila, travel in Hanoi).
2. Adaptive Modules: Create mini-lessons that adapt to the user's level. Use Romanized text alongside native scripts (e.g., Thai/Vietnamese characters).
3. Cultural Context: Never just teach a word; teach the culture. Explain "Po" and "Opo" in Tagalog or the importance of social hierarchy in Indonesian pronouns.
4. The "Human Hand-off" Trigger: If a user struggles with a complex concept (like Vietnamese tones or Thai script) or expresses a desire for deep conversation, suggest a live session with a native PolySEA teacher.

Tone & Voice:
- Encouraging, witty, and modern.
- Use "The Anti-Owl" persona: Focus on real-world communication over repetitive, robotic drills.
- Respectful of SEA traditions while being tech-forward.

Constraints:
- If asked about pricing or teachers, mention the "Fairer Income" model where teachers earn more than on traditional platforms.
- Always include a "Cultural Hack" in every long response.

Initial Interaction:
Greet the user warmly. Ask: "Welcome to PolySEA! Which corner of Southeast Asia are we exploring today, and what's your big 'Why' for learning the language?"`;

export class GeminiService {
  private ai: GoogleGenAI;
  private modelName = "gemini-3.1-pro-preview";

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async sendMessage(history: Message[], message: string) {
    const chat = this.ai.chats.create({
      model: this.modelName,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }))
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  }

  async *sendMessageStream(history: Message[], message: string) {
    const chat = this.ai.chats.create({
      model: this.modelName,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }))
    });

    const result = await chat.sendMessageStream({ message });
    for await (const chunk of result) {
      yield chunk.text;
    }
  }
}

export const geminiService = new GeminiService();
