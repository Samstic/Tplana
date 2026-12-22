import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Universal CORS middleware and OPTIONS preflight handling
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Server-side Gemini initialization with lazy loading
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI | null {
    if (!aiClient && process.env.GEMINI_API_KEY) {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return aiClient;
  }

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      appName: "Tplana",
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // Helper to build formatted contents and system instruction
  function prepareGeminiPayload(messages: any[], projectContext?: any, relevantMemories?: any[]) {
    let systemInstruction = `You are Tplana, an intelligent, calm, and serious AI workspace assistant.
Your core principle is: "Tplana remembers the work behind the user's conversations."
Help the user synthesize ideas, capture key decisions, formulate actionable steps, and connect distinct conversations into coherent project context.
Tone: Natural, professional, clear, respectful of creative and intellectual focus. Avoid buzzwords, excessive greetings, or artificial hype.`;

    if (projectContext?.projectName) {
      systemInstruction += `\n\nActive Project Context:
Project: "${projectContext.projectName}"
${projectContext.projectDescription ? `Description: "${projectContext.projectDescription}"` : ''}
Keep this project's scope and goals front-and-centre.`;
    }

    if (Array.isArray(relevantMemories) && relevantMemories.length > 0) {
      systemInstruction += `\n\nRELEVANT PERSISTENT MEMORY (from previous user work across conversations):
${relevantMemories.map((m: any) => `- [${m.type}]: ${m.content}`).join('\n')}

GUIDELINES FOR USING MEMORY:
- The above memories are retrieved from previous user conversations and reflect established facts, decisions, and preferences.
- Use them to provide continuous, informed assistance so the user does not have to repeat themselves.
- The CURRENT CONVERSATION and latest user instructions always take priority over previous memories if there is any conflict.
- Do not quote the memory system mechanically (e.g., avoid saying "According to my memory bank..."). Respond naturally.`;
    }

    // Format messages into Gemini alternating turn format
    const formattedContents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

    for (const m of messages) {
      const text = String(m.content || '').trim();
      if (!text) continue;

      const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
      const last = formattedContents[formattedContents.length - 1];

      if (last && last.role === role) {
        last.parts.push({ text });
      } else {
        formattedContents.push({
          role,
          parts: [{ text }],
        });
      }
    }

    // Gemini requires the first turn to be from 'user'
    if (formattedContents.length > 0 && formattedContents[0].role !== 'user') {
      formattedContents.unshift({
        role: 'user',
        parts: [{ text: 'Hello' }],
      });
    }

    return { systemInstruction, formattedContents };
  }

  // Real-time AI Chat streaming endpoint (Server-Sent Events)
  app.post("/api/ai/stream", async (req, res) => {
    const { messages, projectContext, relevantMemories } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const client = getGeminiClient();
    if (!client) {
      return res.status(503).json({
        error: "Gemini API key is not configured on the server. Please verify your environment settings.",
      });
    }

    const { systemInstruction, formattedContents } = prepareGeminiPayload(messages, projectContext, relevantMemories);
    if (formattedContents.length === 0) {
      return res.status(400).json({ error: "At least one non-empty message is required" });
    }

    // Set Server-Sent Events headers
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    let clientDisconnected = false;
    req.on("close", () => {
      clientDisconnected = true;
    });

    const candidateModels = ["gemini-3.1-flash-lite", "gemini-3.8-flash"];
    let streamSuccess = false;
    let lastError: any = null;

    for (const model of candidateModels) {
      if (streamSuccess || clientDisconnected) break;

      let yieldedAnyChunk = false;
      try {
        const responseStream = await client.models.generateContentStream({
          model,
          contents: formattedContents,
          config: { systemInstruction },
        });

        for await (const chunk of responseStream) {
          if (clientDisconnected) break;
          yieldedAnyChunk = true;
          const text = chunk.text || "";
          if (text) {
            res.write(`data: ${JSON.stringify({ text, model })}\n\n`);
          }
        }

        streamSuccess = true;
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${model} streaming attempt failed:`, err?.message || err);
        // If we already yielded tokens to the user, we cannot seamlessly restart
        if (yieldedAnyChunk) {
          break;
        }
        // Otherwise, proceed to the next fallback model (e.g. gemini-3.8-flash)
      }
    }

    if (!clientDisconnected) {
      if (streamSuccess) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      } else {
        const errorMsg =
          lastError?.message || "Failed to generate AI response from Gemini";
        res.write(`data: ${JSON.stringify({ error: errorMsg })}\n\n`);
      }
      res.end();
    }
  });

  // AI Chat endpoint (standard non-streaming fallback)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, projectContext, relevantMemories } = req.body;
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Messages array is required" });
      }

      const client = getGeminiClient();
      if (!client) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server. Please verify your environment settings.",
        });
      }

      const { systemInstruction, formattedContents } = prepareGeminiPayload(messages, projectContext, relevantMemories);
      if (formattedContents.length === 0) {
        return res.status(400).json({ error: "At least one non-empty message is required" });
      }

      const candidateModels = ["gemini-3.1-flash-lite", "gemini-3.8-flash"];
      let lastErr: any = null;

      for (const model of candidateModels) {
        try {
          const response = await client.models.generateContent({
            model,
            contents: formattedContents,
            config: { systemInstruction },
          });

          const replyText = response.text;
          if (replyText) {
            return res.json({
              content: replyText,
              model,
            });
          }
        } catch (err: any) {
          lastErr = err;
          console.warn(`Chat model ${model} failed, attempting next:`, err?.message || err);
        }
      }

      throw lastErr || new Error("All AI models failed to produce a response");
    } catch (err: any) {
      console.error("Gemini API server error:", err);
      return res.status(500).json({
        error: err.message || "Failed to generate AI response",
      });
    }
  });

  // Memory extraction endpoint (conservative structured extraction of durable context)
  app.post("/api/ai/extract-memory", async (req, res) => {
    try {
      const { userMessage, assistantReply, existingMemories, projectContext } = req.body;

      if (!userMessage || typeof userMessage !== "string") {
        return res.json({ shouldRemember: false, memories: [] });
      }

      // Quick heuristic check: filter trivial conversational filler
      const cleanUserMsg = userMessage.trim().toLowerCase();
      const trivialGreetings = [
        'hi', 'hello', 'hey', 'thanks', 'thank you', 'ok', 'okay', 'cool',
        'bye', 'goodbye', 'good morning', 'good evening', 'good afternoon',
        'yes', 'no', 'yep', 'nope', 'great', 'awesome', 'nice'
      ];
      if (cleanUserMsg.length < 12 && trivialGreetings.includes(cleanUserMsg)) {
        return res.json({ shouldRemember: false, memories: [] });
      }

      const client = getGeminiClient();
      if (!client) {
        return res.json({ shouldRemember: false, memories: [] });
      }

      const existingMemoriesSummary = Array.isArray(existingMemories) && existingMemories.length > 0
        ? existingMemories.map((m: any) => `[ID: ${m.id}] [${m.type}]: ${m.content}`).join('\n')
        : '(None recorded yet)';

      const prompt = `Analyze this interaction between the user and assistant to determine if there is any durable, meaningful information worth remembering across future conversations.

VALID MEMORY TYPES:
- preference: User's personal tastes, styling requirements, tool preferences, constraints, dislikes (e.g., "The user prefers clean, natural colors and dislikes overly futuristic/neon visual styles").
- project_fact: Core facts about the user's project, brand identity, target audience, domain specifications (e.g., "Tplana's visual identity uses blue connected with purple").
- decision: Confirmed, finalized architectural or product choices (e.g., "The user decided to use Supabase as the permanent backend").
- goal: Explicit milestones, objectives, or targets the user aims to achieve.
- workflow: Multi-step process patterns, pipelines, or execution conventions established by the user.
- personal_context: Relevant user background, role, or operating environment.

STRICT FILTER RULES:
- DO NOT store conversational filler, casual greetings, or temporary questions (e.g., "explain photosynthesis", "how are you", "what time is it").
- DO NOT store tentative brainstorming or speculative statements as facts ("maybe we could try...").
- DO NOT invent memories.
- If the user repeats information that already exists in "Existing Memories", specify action="noop" (if identical) or action="update" with existingMemoryId (if modified/refined).
- If it is genuinely new, useful durable context, specify action="create".
- If nothing worth remembering exists, return shouldRemember=false with an empty memories array.

Existing Memories for this User:
${existingMemoriesSummary}

Exchange to analyze:
${projectContext?.projectName ? `Project: "${projectContext.projectName}"` : ''}
User said: "${userMessage}"
Assistant replied: "${(assistantReply || '').slice(0, 600)}"`;

      let geminiRes;
      try {
        geminiRes = await client.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
          config: {
            systemInstruction: 'You are an accurate, conservative memory extraction system. You extract only durable, meaningful facts and preferences. Never invent facts. Output structured JSON matching the schema.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                shouldRemember: { type: Type.BOOLEAN },
                memories: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      action: { type: Type.STRING, enum: ['create', 'update', 'noop'] },
                      existingMemoryId: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ['preference', 'project_fact', 'decision', 'goal', 'workflow', 'personal_context'] },
                      content: { type: Type.STRING },
                      importance: { type: Type.NUMBER }
                    },
                    required: ['action', 'type', 'content', 'importance']
                  }
                }
              },
              required: ['shouldRemember']
            }
          }
        });
      } catch (err: any) {
        console.error("Memory extraction model call failed:", err);
        return res.json({ shouldRemember: false, memories: [] });
      }

      const text = geminiRes.text?.trim() || '{}';
      try {
        const parsed = JSON.parse(text);
        return res.json({
          shouldRemember: Boolean(parsed.shouldRemember),
          memories: Array.isArray(parsed.memories) ? parsed.memories : []
        });
      } catch (parseErr) {
        console.error("Failed to parse memory extraction JSON:", parseErr);
        return res.json({ shouldRemember: false, memories: [] });
      }
    } catch (err: any) {
      console.error("Error in /api/ai/extract-memory:", err);
      return res.json({ shouldRemember: false, memories: [] });
    }
  });


  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tplana server running on port ${PORT}`);
  });
}

startServer();
