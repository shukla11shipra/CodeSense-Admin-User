import axios from "axios";
import Explanation from "../models/Explanation.js";

export const explainCode = async (req, res) => {
  try {
    const { code } = req.body;

    console.log("📝 Received code:", code);

    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "GROQ API key not configured",
        hint: "Get a free key from https://console.groq.com"
      });
    }

    console.log("🚀 Calling Groq API...");

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a helpful coding assistant. Explain the code clearly.If there is an error debug it"
          },
          {
            role: "user",
            content: `Please explain this code:\n\n${code}`
          }
        ],
        max_tokens: 300,
        temperature: 0.5
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000
      }
    );

    console.log("✅ Groq API Response received");

    // FIXED: Correct Groq output parsing
    const explanation =
      response.data?.choices?.[0]?.message?.content?.trim() ||
      response.data?.choices?.[0]?.messages?.[0]?.content?.trim() ||
      "No explanation generated.";

    // Save to database
    const saved = await Explanation.create({
      code,
      result: explanation,
    });

    console.log("💾 Saved to DB with ID:", saved._id);

    // FIXED: return "explanation" (what frontend expects)
    res.json({
      explanation,
      id: saved._id,
      success: true
    });

  } catch (err) {
    console.error("❌ ERROR communicating with Groq:");
    console.error(err.response?.data || err.message);

    return res.status(err.response?.status || 500).json({
      error: "Failed to explain code",
      details: err.response?.data || err.message
    });
  }
};


// GET ALL EXPLANATIONS
export const getExplanations = async (req, res) => {
  try {
    const list = await Explanation.find()
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(list);
  } catch (err) {
    console.error("❌ Error fetching explanations:", err);
    res.status(500).json({ error: "Failed to fetch explanations" });
  }
};


// GET SINGLE EXPLANATION
export const getExplanation = async (req, res) => {
  try {
    const item = await Explanation.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ error: "Explanation not found" });
    }

    res.json(item);
  } catch (err) {
    console.error("❌ Error fetching explanation:", err);
    res.status(500).json({ error: "Failed to fetch explanation" });
  }
};
