import express from "express";
import cors from "cors";
import "dotenv/config";
import { Ollama } from "ollama";

const app = express();
// app.use(cors());
app.use(cors({
  origin: "http://localhost:3000"
}));
app.use(express.json());

// Ollama client pointed at your local instance (default) or remote
const ollama = new Ollama({
  host: process.env.OLLAMA_HOST || "https://ollama.com/",
  // If your Ollama server requires a key, set OLLAMA_API_KEY in .env
  ...(process.env.OLLAMA_API_KEY && {
    headers: { Authorization: `Bearer ${process.env.OLLAMA_API_KEY}` },
  }),
});

app.get("/", (req, res) => {
  res.send("Server working ✅");
});

// ── Streaming chat endpoint ──────────────────────────────────────────────────
app.post("/chat", async (req, res) => {
  try {
    console.log("🔥 Request received");
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt required" });
    }

    // Set headers so the browser reads chunks as they arrive
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no"); // disable nginx buffering if any
    res.flushHeaders();

    // Stream via the Ollama JS SDK (same style as your test script)
    const stream = await ollama.chat({
      model: process.env.OLLAMA_MODEL || "gpt-oss:120b",
      messages: [{ role: "user", content: prompt }],
      stream: true,// 
    });

    for await (const part of stream) {
      const token = part.message?.content;
      if (token) {
        res.write(token); // push each token straight to the client
      }
    }

    console.log("✅ Stream complete");
    res.end();
  } catch (err) {
    console.error("ERROR:", err);

    // If headers already sent, just end the stream with an error token
    if (res.headersSent) {
      res.write(`\n\n⚠️ Stream error: ${err.message}`);
      res.end();
    } else {
      res.status(500).json({ error: "Server Error", detail: err.message });
    }
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});