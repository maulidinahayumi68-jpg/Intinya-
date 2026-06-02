import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const initGemini = () => {
  if (ai) return ai;
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn("GEMINI_API_KEY environment variable is not defined. AI features will fallback to browser-side local alternatives.");
    return null;
  }
  ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return ai;
};

// API: Generate Text-To-Speech from dialogue text
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voice, tone } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for TTS." });
    }

    const client = initGemini();
    if (!client) {
      return res.status(503).json({ 
        error: "Gemini API client not initialized. Missing API key on server.",
        useFallback: true
      });
    }

    const voiceName = voice || "Kore"; // Puck, Charon, Kore, Fenrir, Zephyr
    const promptText = `Say this monologue professionally and elegantly with a ${tone || "warm"} tone: "${text}"`;

    const response = await client.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;
    const mimeType = part?.inlineData?.mimeType || "audio/mp3";

    if (base64Audio) {
      return res.json({ audio: base64Audio, mimeType });
    } else {
      console.error("Gemini TTS response did not return audio parts.", JSON.stringify(response));
      return res.status(500).json({ 
        error: "No audio stream returned from Gemini TTS.",
        useFallback: true 
      });
    }
  } catch (error: any) {
    console.error("Error in /api/gemini/tts:", error);
    return res.status(500).json({ 
      error: error.message || "An error occurred during voice generation.",
      useFallback: true
    });
  }
});

// API: Director feedback and alternatives for A.R Parfume storyboard campaign
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { script, selectedTheme, sceneIndex } = req.body;
    const client = initGemini();

    const systemInstruction = 
      "You are an expert commercial video director and creative copywriter specializing in luxury cosmetic and perfume ads. " +
      "Provide high-impact, professional feedback in Indonesian for a promotional campaign.";

    const promptText = `
Analyze the following perfume promotion script and details for A.R Parfume:
Theme Selected: ${selectedTheme || "Luxury Elegance"}
Active Dialog: "${script || ""}"
Current Scene: ${sceneIndex !== undefined ? `Scene ${sceneIndex + 1}` : "Entire Storyboard"}

Give a structured feedback in JSON format containing:
1. "toneFeedback": (Short tip on vocal expression, pace, and facial warmth in Indonesian)
2. "creativeSlogans": (An array of 3 alternative, highly elegant Indonesian slogans or copywriting short variations for this perfume brand)
3. "visualTips": (A visual suggestion for lighting, camera panning, or props for this scene)
4. "vibeRating": (A poetic description of the aesthetic vibe, e.g., "Senja Emas Pantai Bali", "Kemewahan Klasik Kerajinan Emas")
`;

    if (!client) {
      // Fallback response if API Key is missing
      return res.json({
        toneFeedback: "Berbicaralah dengan nada santai namun bernuansa anggun, memberikan penekanan lembut pada kata 'pesona' dan 'kemewahan'.",
        creativeSlogans: [
          "A.R Parfume: Keanggunan abadi di setiap embun.",
          "Pesona rahasia dari relung kemewahan sejati.",
          "Setiap semprotan merekam momen berharga Anda."
        ],
        visualTips: "Gunakan filter cahaya hangat (golden hour) untuk menekankan warna keemasan pada botol parfum dan ukiran kayu meja.",
        vibeRating: "Pantai Elegan Tropis"
      });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            toneFeedback: { type: "STRING" },
            creativeSlogans: {
              type: "ARRAY",
              items: { type: "STRING" }
            },
            visualTips: { type: "STRING" },
            vibeRating: { type: "STRING" }
          },
          required: ["toneFeedback", "creativeSlogans", "visualTips", "vibeRating"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Error in /api/gemini/analyze:", error);
    return res.status(500).json({ error: error.message || "An error occurred during analysis." });
  }
});

// Serve frontend with Vite middleware in development
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
