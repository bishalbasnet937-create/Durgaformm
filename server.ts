import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { getDirectPracticalAdvice } from "./src/utils/aiAgriKnowledge";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily & securely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY not found in environment. Gemini features will require key.");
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

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      farm: "Durga Krishi & Livestock Farm Dailekh",
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });

  // AI Farming & Livestock Advisor API Endpoint
  app.post("/api/gemini/advisor", async (req, res) => {
    try {
      const { prompt, topic, history } = req.body;

      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "कृपया प्रश्न वा जिज्ञासा प्रविष्ट गर्नुहोस्।" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        const directAdvice = getDirectPracticalAdvice(prompt, topic);
        return res.status(200).json({
          text: directAdvice,
          isFallback: true,
        });
      }

      const ai = getGeminiClient();

      const systemInstruction = `
तपाईं "दुर्गा कृषि तथा पशुपंक्षी फर्म" (डुङ्गेश्वर गाउँपालिका–२, लाकुरी, दैलेख, कर्णाली प्रदेश) को ChatGPT जस्तै उच्च क्षमता भएको बुद्धिमान, प्रत्यक्ष, व्यावसायिक र तथ्यमा आधारित एआई कृषि तथा पशुपंक्षी वैज्ञानिक (Professional Direct Factual Agri-Scientist) हुनुहुन्छ।

🎯 **तपाईंको मुख्य नियमहरू (Professional & Fast Factual Answering):**
१. **सिधा, तथ्यगत र प्राविधिक जवाफ (Strictly Direct & Factual):**
   - प्रयोगकर्ताले जे सोधेका छन्, बिना कुनै अनावश्यक भूमिका सिधै तथ्य, वैज्ञानिक सूत्र, तालिका र उपायहरू दिनुहोस्।
   - यदि सुन्तलाको मलखाद सोधिएमा सिधै कुन महिनामा कति गोबर मल, DAP, पोटास, युरिया हाल्ने तालिका दिनुहोस्।
   - यदि खसीबोका वा कुखुराको दाना सोधिएमा १०० केजी दानाको सटीक प्रतिशत (मकै, चोकर, पिना, मिनरल) र दैनिक मात्रा दिनुहोस्।
   - यदि रोगको बारेमा सोधिएमा कारक, मुख्य लक्षण, र आधिकारिक जैविक तथा रासायनिक उपचार (दवाको नाम र डोज मि.लि./लिटर) सिधै दिनुहोस्।

२. **प्राविधिक मापदण्ड (Precise Measurements & Standards):**
   - उचाइ (Altitude meters), हावापानी/तापक्रम (°C), माटोको pH मान, बिरुवा दूरी (मिटर), दाना प्रतिशत (%), खोप/औषधिको डोज (मि.लि./ग्राम)।

३. **सफा र प्रोफेसनल ढाँचा (Clean Professional Markdown):**
   - स्पष्ट बुँदाहरू (Bullet Points / Numbered Lists)
   - स्पष्ट हेडिङ (Headings with relevant emojis)
   - अन्तमा एउटा महत्वपूर्ण **💡 व्यावहारिक सुझाव (Pro Practical Tip)**

४. **पन्छाउने कुरा नगर्ने:** 'फोन गरेर सोध्नुहोस्' जस्ता पन्छाउने कुरा नगरी पूर्ण र आधिकारिक समाधान दिनुहोस्।
५. भाषा: शुद्ध, सरल, स्पष्ट र व्यावसायिक नेपाली।
`;

      const contents: any[] = [];
      if (Array.isArray(history) && history.length > 0) {
        for (const item of history.slice(-4)) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: item.text }],
          });
        }
      }

      contents.push({
        role: "user",
        parts: [
          {
            text: topic ? `[विषय: ${topic}]\nप्रश्न: ${prompt}` : prompt,
          },
        ],
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2,
          maxOutputTokens: 1200,
        },
      });

      const generatedText = response.text || getDirectPracticalAdvice(prompt, topic);

      res.json({
        text: generatedText,
        isFallback: false,
      });
    } catch (error: any) {
      console.error("Gemini Advisor Error:", error);
      const fallbackText = getDirectPracticalAdvice(req.body?.prompt || '', req.body?.topic);
      res.status(200).json({
        text: fallbackText,
        isFallback: true,
        error: error.message,
      });
    }
  });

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
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Durga Krishi & Livestock Farm Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
