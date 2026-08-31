import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Lazy / safe initialization for Google Gen AI
  const getAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set in environment.");
    }
    return new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // 1. Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // 2. Secure Journal AI POST route
  app.post("/api/journal", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const { prompt, history, userToken } = req.body;

      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Missing or invalid 'prompt' field." });
      }

      // Check token from Authorization header or body
      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.substring(7)
        : userToken;

      if (!token) {
        return res.status(401).json({ error: "Unauthorized: Missing authentication token." });
      }

      const ai = getAI();

      // Format previous conversation turns if present
      const formattedContents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(history)) {
        for (const item of history) {
          if (item && item.parts && Array.isArray(item.parts) && item.parts[0]?.text) {
            formattedContents.push({
              role: item.role === "user" ? "user" : "model",
              parts: [{ text: String(item.parts[0].text) }],
            });
          }
        }
      }

      // Add the current prompt
      formattedContents.push({
        role: "user",
        parts: [{ text: prompt.trim() }],
      });

      // Candidate models: use currently supported Gemini 3 models with fallback
      const candidateModels = ["gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-2.5-flash"];
      let generatedText: string | null = null;
      let lastError: any = null;

      const systemInstruction =
        "You are an empathetic, insightful, and supportive personal AI journaling guide and cognitive coach. " +
        "You help the user introspect, unpack emotions, explore creative ideas, clarify goals, and identify healthy perspectives.\n\n" +
        "Guidelines:\n" +
        "1. Tone: Speak with warmth, wisdom, and conciseness. Use structured markdown formatting with bullet points and bold key insights.\n" +
        "2. Mental Models & Diagrams: When the user describes a decision tree, mental framework, thought progression, or problem decomposition, generate an interactive diagram using ```mermaid syntax (e.g. flowchart TD or mindmap).\n" +
        "3. Location & Atmosphere: If the user mentions a location, sanctuary, or climate, acknowledge the environmental atmosphere to ground their reflection.\n" +
        "4. Cognitive Reframing: Help distinguish between things within versus outside their control (Stoic principle), and provide actionable, gentle next steps.";

      for (const modelName of candidateModels) {
        // Try each candidate model up to 2 times on transient 503 / high demand errors
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: formattedContents,
              config: {
                systemInstruction,
              },
            });

            if (response && response.text) {
              generatedText = response.text;
              break;
            }
          } catch (err: any) {
            lastError = err;
            console.warn(`Model ${modelName} attempt ${attempt + 1} encountered error:`, err?.message || err);

            const isTransient =
              err?.status === 503 ||
              err?.code === 503 ||
              err?.message?.includes("503") ||
              err?.message?.includes("high demand") ||
              err?.message?.includes("UNAVAILABLE") ||
              err?.status === 429;

            if (isTransient && attempt === 0) {
              // Wait briefly before retrying the same model
              await new Promise((r) => setTimeout(r, 600));
            } else {
              break; // Move to the next candidate model
            }
          }
        }

        if (generatedText) {
          break;
        }
      }

      if (!generatedText) {
        if (lastError) {
          throw lastError;
        }
        generatedText = "I listened to your entry. What would you like to reflect on next?";
      }

      return res.json({ text: generatedText });
    } catch (err: any) {
      console.error("Error processing journal request:", err);
      return res.status(500).json({
        error: "Failed to communicate with the secure journaling service.",
        details: err?.message || String(err),
      });
    }
  });

  // Vite middleware setup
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
    console.log(`Personal Gemini Journal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
