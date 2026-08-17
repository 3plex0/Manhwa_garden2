import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ManhwaVerse Server" });
});

// AI Manhwa Recommendations & Discovery Endpoint
app.post("/api/manhwa/ai-recommend", async (req, res) => {
  try {
    const { prompt, preferredGenres, userHistory } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are an expert Manhwa, Webtoon, and Manga curator and librarian. 
Your goal is to recommend titles, explain tropes, analyze plotlines, and help users discover incredible manhwa.
Provide structured, engaging, spoiler-free insights with title, genre, why they'll love it, and hype factor.
Respond in clear JSON format when requested, or friendly natural markdown.`;

    const userQuery = `The user is looking for manhwa recommendations.
User Query/Taste: "${prompt || "Recommend the best top tier manhwa"}"
Favorite Genres: ${preferredGenres ? preferredGenres.join(", ") : "Any"}
Recently Read: ${userHistory ? JSON.stringify(userHistory) : "None specified"}

Provide 4 to 6 stellar manhwa recommendations with:
- title: string
- altTitle: string
- genres: array of strings
- matchScore: string (e.g. "98% Match")
- synopsis: 2-sentence captivating description
- reasonToRead: Why it matches user taste
- tropeHighlights: array of 3 key tropes (e.g. "Overpowered Protagonist", "Dungeon Break", "System Interface")
- hypeQuote: An iconic memorable one-liner.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: userQuery,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { rawText: text };
    }

    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("AI Recommendation Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate AI recommendations",
      fallback: [
        {
          title: "Solo Leveling",
          altTitle: "Na Honjaman Rebeleop",
          genres: ["Action", "Fantasy", "Hunter"],
          matchScore: "99% Match",
          synopsis: "In a world of dungeon portals and hunters, weak E-rank Sung Jinwoo discovers a mysterious quest system that unlocks infinite growth.",
          reasonToRead: "The gold standard of dungeon action with unmatched hype and visual dynamism.",
          tropeHighlights: ["Shadow Army", "System Growth", "Zero to Godly"],
          hypeQuote: "Arise."
        },
        {
          title: "Omniscient Reader's Viewpoint",
          altTitle: "Jeonjijeok Dokja Sijeom",
          genres: ["Action", "Fantasy", "Psychological"],
          matchScore: "98% Match",
          synopsis: "Kim Dokja is the sole reader of an obscure apocalyptic novel. When reality suddenly transforms into the novel's horrifying world, only he knows the ending.",
          reasonToRead: "Incredible storytelling, complex meta-narrative, and unforgettable character bonds.",
          tropeHighlights: ["Constellation Watchers", "Fourth Wall", "Future Knowledge"],
          hypeQuote: "There are three ways to survive in a ruined world."
        },
        {
          title: "The Greatest Estate Developer",
          altTitle: "Yeongji Seolgyeosa",
          genres: ["Comedy", "Fantasy", "Isekai"],
          matchScore: "97% Match",
          synopsis: "Civil engineer Suho wakes up as Lloyd Frontera, a notoriously lazy noble in massive debt. Using modern engineering and hilarious demonic expressions, he transforms his realm.",
          reasonToRead: "Peak comedy combined with brilliant kingdom building and top-tier facial expressions.",
          tropeHighlights: ["Hilarious Greed", "Modern Engineering", "Lovable Monster Pets"],
          hypeQuote: "Water is flowing, and money is rolling in!"
        }
      ]
    });
  }
});

// AI Chapter Explainer / Lore / Character Chat Endpoint
app.post("/api/manhwa/ai-chat", async (req, res) => {
  try {
    const { message, manhwaTitle, chapterNumber, history } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `You are ManhwaBot, the ultimate Manhwa lore specialist and reader companion.
You know deep lore about titles like Solo Leveling, Omniscient Reader, Tower of God, Lookism, The Beginning After The End, Wind Breaker, Nano Machine, Eleceed, Return of the Disaster-Class Hero, and more.
Always keep answers engaging, avoid critical spoilers unless explicitly asked, and celebrate webtoon culture!`;

    const chatContents = history && Array.isArray(history) ? history : [];
    const fullPrompt = `${manhwaTitle ? `[Context: Manhwa "${manhwaTitle}" ${chapterNumber ? `, Chapter ${chapterNumber}` : ""}]\n` : ""}${message}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
      },
    });

    res.json({
      success: true,
      reply: response.text || "I couldn't process that query. Please ask again!",
    });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to communicate with AI",
      reply: "ManhwaBot is temporarily offline, but you can still explore the full webtoon catalog, read chapters, and download them for offline viewing!"
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ManhwaVerse server running on http://localhost:${PORT}`);
  });
}

startServer();
