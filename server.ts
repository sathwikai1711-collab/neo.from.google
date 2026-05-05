import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // AI Proxy Routes
  app.post("/api/ai/gpt4o", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      const apiKey = process.env.OPENROUTER_API_KEY?.trim();
      
      if (!apiKey) {
        return res.status(500).json({ 
          error: "OPENROUTER_API_KEY Missing", 
          details: "Please add OPENROUTER_API_KEY (for GPT-4o) to Settings > Secrets." 
        });
      }

      const messages = [
        ...(history || []).map((msg: any) => ({
          role: msg.role === "assistant" ? "assistant" : "user",
          content: msg.content
        })),
        { role: "user", content: prompt }
      ];

      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openai/gpt-4o",
          messages: messages
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "HTTP-Referer": "https://neo-ai.app", 
            "X-Title": "NEO AI"
          }
        }
      );
      
      res.json(response.data);
    } catch (error: any) {
      const errorDetail = error.response?.data || error.message;
      console.error("GPT-4o Proxy Error:", JSON.stringify(errorDetail));
      res.status(500).json({ 
        error: "Failed to fetch GPT-4o", 
        details: errorDetail 
      });
    }
  });

  app.post("/api/ai/mistral", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      const apiKey = process.env.MISTRAL_API_KEY?.trim();
      
      if (!apiKey) {
        return res.status(500).json({ 
          error: "MISTRAL_API_KEY Missing", 
          details: "Please add MISTRAL_API_KEY to Settings > Secrets." 
        });
      }

      const response = await axios.post(
        "https://api.mistral.ai/v1/chat/completions",
        {
          model: "mistral-tiny",
          messages: [
            ...(history || []).map((msg: any) => ({
              role: msg.role === "assistant" ? "assistant" : "user",
              content: msg.content
            })),
            { role: "user", content: prompt }
          ]
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`
          }
        }
      );
      
      res.json(response.data);
    } catch (error: any) {
      const errorDetail = error.response?.data || error.message;
      console.error("Mistral Proxy Error:", JSON.stringify(errorDetail));
      res.status(500).json({ 
        error: "Failed to fetch Mistral", 
        details: errorDetail 
      });
    }
  });

  app.post("/api/ai/groq", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      const apiKey = process.env.GROQ_API_KEY?.trim();

      if (!apiKey) {
        return res.status(500).json({ 
          error: "GROQ_API_KEY Missing", 
          details: "Please add GROQ_API_KEY to Settings > Secrets." 
        });
      }
      
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "llama-3.1-8b-instant",
          messages: [
            ...(history || []).map((msg: any) => ({
              role: msg.role === "assistant" ? "assistant" : "user",
              content: msg.content
            })),
            { role: "user", content: prompt }
          ]
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`
          }
        }
      );
      
      res.json(response.data);
    } catch (error: any) {
      const errorDetail = error.response?.data || error.message;
      console.error("Groq Proxy Error:", JSON.stringify(errorDetail));
      res.status(500).json({ 
        error: "Failed to fetch Groq", 
        details: errorDetail 
      });
    }
  });

  app.post("/api/ai/combined", async (req, res) => {
    try {
      const { prompt } = req.body;
      const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
      const mistralKey = process.env.MISTRAL_API_KEY?.trim();
      
      const promises = [];

      if (openRouterKey) {
        promises.push(axios.post("https://openrouter.ai/api/v1/chat/completions", {
          model: "openai/gpt-4o",
          messages: [{ role: "user", content: prompt }]
        }, {
          headers: { "Authorization": `Bearer ${openRouterKey}` }
        }).then(r => ({ model: "gpt4o", content: r.data?.choices?.[0]?.message?.content })));
      } else {
        promises.push(Promise.resolve({ model: "gpt4o", content: "GPT-4o Key Missing" }));
      }

      if (mistralKey) {
        promises.push(axios.post("https://api.mistral.ai/v1/chat/completions", {
          model: "mistral-tiny",
          messages: [{ role: "user", content: prompt }]
        }, {
          headers: { "Authorization": `Bearer ${mistralKey}` }
        }).then(r => ({ model: "mistral", content: r.data?.choices?.[0]?.message?.content })));
      } else {
        promises.push(Promise.resolve({ model: "mistral", content: "Mistral Key Missing" }));
      }

      const responses = await Promise.allSettled(promises);
      
      const results: any = {};
      results.gemini = "Processing on frontend..."; // Informative placeholder
      
      const modelNames = ["gpt4o", "mistral"];

      responses.forEach((res, index) => {
        if (res.status === "fulfilled") {
          results[res.value.model] = res.value.content || "Response parsing failed.";
        } else {
          const modelName = modelNames[index];
          results[modelName] = `Service Error: ${modelName} API failed to respond.`;
        }
      });

      res.json(results);
    } catch (error) {
      console.error("Combined fetch error:", error);
      res.status(500).json({ error: "Combined fetch failed" });
    }
  });

  app.get("/api/admin/status", (req, res) => {
    res.json({
      gemini: !!process.env.GEMINI_API_KEY,
      openRouter: !!process.env.OPENROUTER_API_KEY,
      mistral: !!process.env.MISTRAL_API_KEY,
      groq: !!process.env.GROQ_API_KEY,
      firebase: !!process.env.VITE_FIREBASE_API_KEY
    });
  });

  // Vite integration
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
