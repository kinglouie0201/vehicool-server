// server.js (clean version)
// Runs on Render or your laptop

import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MODEL = "gpt-4o-mini"; // or "gpt-3.5-turbo" if you prefer

// quick health check
app.get("/", (_req, res) => {
  res.send("vehicool-server is running");
});

app.post("/ask", async (req, res) => {
  try {
    const { make = "", model = "", year = "", question = "" } = req.body || {};

    const systemPrompt =
      "You are Vehicool, an automotive helper. Give step-by-step, car-owner-friendly instructions. Keep it safe and clear.";

    const userPrompt = `Car: ${year} ${make} ${model}
Question: ${question}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // IMPORTANT: Bearer + the key from Render env var
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // surface OpenAI error back to client for now
      return res
        .status(500)
        .json({ error: data?.error?.message || "OpenAI request failed" });
    }

    const answer = data?.choices?.[0]?.message?.content || "No answer.";
    res.json({ ok: true, answer });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`vehicool-server running on port ${PORT}`);
});
