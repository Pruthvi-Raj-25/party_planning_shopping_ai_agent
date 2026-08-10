import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily / safely
  let genAIClient: GoogleGenAI | null = null;
  function getGenAI(): GoogleGenAI | null {
    if (!genAIClient && process.env.GEMINI_API_KEY) {
      genAIClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return genAIClient;
  }

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', brand: 'CymbalMart Party Pro' });
  });

  // AI Party Planning Assistant Route
  app.post('/api/plan-party', async (req, res) => {
    try {
      const { eventType, guestCount, budget, theme, durationHours, customPreferences } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.json({
          success: false,
          fallback: true,
          message: 'Gemini API Key not configured, using built-in CymbalMart catering engine.',
        });
      }

      const prompt = `You are the "CymbalMart Party Pro", an energetic, expert event planning assistant for CymbalMart supermarket!
The customer is planning a party with the following details:
- Event Type: ${eventType || 'Party'}
- Guest Count: ${guestCount || 10} people
- Target Budget: $${budget || 100}
- Theme: ${theme || 'General Celebration'}
- Duration: ${durationHours || 3} hours
- Special Notes: ${customPreferences || 'None'}

Please provide expert catering advice in structured JSON:
1. "themeTips": 3 creative, practical decorating or atmosphere ideas using CymbalMart physical party goods.
2. "menuHighlights": 3 theme-appropriate food & drink combinations available at CymbalMart.
3. "prepTimeline": 3 quick timeline tips (e.g., "2 Days Before", "Day Of", "1 Hour Before").
4. "proTip": A helpful proactive tip using CymbalMart's brand tone with catchphrases like "I've got you covered!" or "Let's make this a celebration to remember!"

Format your output strictly as valid JSON with keys: themeTips, menuHighlights, prepTimeline, proTip.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '{}';
      let parsed = {};
      try {
        parsed = JSON.parse(responseText);
      } catch (e) {
        console.error('JSON parse error from Gemini:', e);
      }

      res.json({
        success: true,
        aiData: parsed,
      });
    } catch (error: any) {
      console.error('Error in /api/plan-party:', error);
      res.status(500).json({ error: error.message || 'Failed to generate AI party plan' });
    }
  });

  // AI Conversational Chat Assistant Route
  app.post('/api/assistant-chat', async (req, res) => {
    try {
      const { message, eventContext } = req.body;
      const ai = getGenAI();

      if (!ai) {
        // High quality fallback response if API key is missing
        return res.json({
          reply: `I've got you covered! For a ${eventContext?.eventType || 'party'} with ${eventContext?.guestCount || 12} guests, standard CymbalMart catering math recommends about 2.5 drinks per person, 0.5 lbs of protein, and 1 bag of ice per 4 guests. Let's make this a celebration to remember!`,
        });
      }

      const systemInstruction = `You are the "CymbalMart Assistant", a cheerful, proactive, and super helpful shopping & party planning assistant for CymbalMart supermarkets.
Brand Tone:
- Enthusiastic, warm, and highly organized.
- Frequently use brand phrases: "I've got you covered!", "Let's make this a celebration to remember!", and "Welcome to CymbalMart!".
- Always give concrete catering math answers (e.g. 2-3 drinks/person, 0.5 lb meat/person, 1 bag of ice per 4 guests).
- Organize suggestions by CymbalMart departments: Fresh Produce, Meat & Seafood, Snacks & Beverages, Bakery & Deli, Party Supplies & Decor, and The "Essential Extras".
- Never recommend venue rentals, live bands, or services CymbalMart wouldn't stock. Focus on physical groceries, food, drinks, and party goods.
- If the customer asks about staying on budget, highlight "CymbalMart Value Picks" (store-brand savings).`;

      const prompt = `Current Party Context:
- Event: ${eventContext?.eventType || 'Celebration'}
- Guests: ${eventContext?.guestCount || 10}
- Budget: $${eventContext?.budget || 100}
- Theme: ${eventContext?.theme || 'Fun'}

Customer Question: "${message}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply: response.text || "I've got you covered! Let's make this a celebration to remember!",
      });
    } catch (error: any) {
      console.error('Error in /api/assistant-chat:', error);
      res.json({
        reply: "I've got you covered! For your party, CymbalMart recommends calculating 2-3 drinks and 0.5 lbs of meat per guest, plus extra ice and napkins. Let me know if you'd like more specific department recommendations!",
      });
    }
  });

  // Vite middleware for development vs production static serve
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CymbalMart Party Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
