import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn("Gemini client initialization failed:", e);
    }
  }
  return aiClient;
}

// API Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// AI Chatbot Concierge Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, currentTripContext } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Smart offline / fallback response generator when API key is not present
      const fallbackReplies = [
        `As your TripNest Travel Concierge, here is a recommendation for **${currentTripContext?.title || "your trip"}**: Discover hidden neighborhood artisan cafes in the early morning, followed by a scenic walk near historical avenues. Would you like me to add this activity to your Day 2 itinerary?`,
        `Regarding **${message}**: For ${currentTripContext?.activeLocation || "this destination"}, I highly recommend booking local sunset passes and trying regional signature dishes. Let me know if you want me to generate a full day plan!`,
        `Great question! When exploring ${currentTripContext?.title || "new destinations"}, remember to carry local transit cards and keep your field objectives handy for extra exploration XP.`
      ];
      const randomReply = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
      return res.json({ reply: randomReply, isFallback: true });
    }

    const systemInstruction = `You are TripNest's AI Travel Concierge & Journaling Assistant. YOU MUST RESPOND ONLY IN ENGLISH. You are inspiring, sophisticated, and deeply knowledgeable about global travel, hidden gems, local culture, budget estimation, and editorial itinerary planning.
    Current trip context: ${JSON.stringify(currentTripContext || {})}
    Keep responses beautifully formatted in English with markdown bullet points, bold text, and concise travel tips. If suggesting activities, specify time, title, estimated cost in USD, and category (Stay, Dining, Travel, Sights).`;

    const model = ai.models;
    const result = await model.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: `${systemInstruction}\n\nUser Question: ${message}` }] }
      ]
    });

    const reply = result.text || "I'm delighted to assist with your travel journal. How else can I help plan your expedition?";
    res.json({ reply });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({
      reply: "I'm having a brief connection pause, but here is a quick travel tip: Always keep digital backups of your transit vouchers and explore nearby historic quarters during golden hour!",
      error: error.message
    });
  }
});

// AI Itinerary Generator for Any Destination
app.post("/api/generate-itinerary", async (req, res) => {
  try {
    const { destination } = req.body;
    if (!destination) {
      return res.status(400).json({ error: "Destination is required" });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Smart structured fallback itinerary generator
      const generated = {
        title: `${destination} Expedition`,
        dates: "7 Days Custom Exploration",
        activeLocation: destination,
        timeZoneLabel: `${destination} Local Time`,
        timeZoneOffsetHours: 2,
        weather: { tempC: 22, condition: "Pleasant & Clear" },
        days: [
          { dayNumber: 1, title: "Arrival & Historic Center Orientation" },
          { dayNumber: 2, title: "Arts, Heritage & Local Dining" },
          { dayNumber: 3, title: "Scenic Panoramas & Culinary Trail" }
        ],
        items: [
          {
            id: `gen-1-${Date.now()}`,
            dayNumber: 1,
            time: "15:00",
            title: `${destination} Heritage Hotel Check-In`,
            category: "Stay",
            description: `Boutique luxury accommodation located in central ${destination}.`,
            location: destination,
            costUSD: 450,
            image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80"
          },
          {
            id: `gen-2-${Date.now()}`,
            dayNumber: 1,
            time: "18:30",
            title: "Golden Hour Landmark Walk",
            category: "Sights",
            description: `Stroll through the iconic streets and city squares of ${destination}.`,
            location: destination,
            costUSD: 50
          },
          {
            id: `gen-3-${Date.now()}`,
            dayNumber: 1,
            time: "20:00",
            title: "Authentic Regional Welcome Dinner",
            category: "Dining",
            description: "Sample signature local delicacies and artisanal drinks.",
            location: destination,
            costUSD: 120
          },
          {
            id: `gen-4-${Date.now()}`,
            dayNumber: 2,
            time: "09:30",
            title: `${destination} Key Monuments Tour`,
            category: "Sights",
            description: `Explore the premier cultural and historical sites across ${destination}.`,
            location: destination,
            costUSD: 90
          },
          {
            id: `gen-5-${Date.now()}`,
            dayNumber: 2,
            time: "13:00",
            title: "Artisanal Market & Tasting",
            category: "Dining",
            description: "Discover local food stalls, organic produce, and regional delicacies.",
            location: destination,
            costUSD: 60
          },
          {
            id: `gen-6-${Date.now()}`,
            dayNumber: 2,
            time: "17:00",
            title: "Panoramic Sunset Viewpoint",
            category: "Sights",
            description: `Breathtaking sunset spot overlooking the skyline of ${destination}.`,
            location: destination,
            costUSD: 30
          },
          {
            id: `gen-7-${Date.now()}`,
            dayNumber: 3,
            time: "10:00",
            title: "Nature & Countryside Excursion",
            category: "Travel",
            description: `Day trip to pristine nature reserves surrounding ${destination}.`,
            location: destination,
            costUSD: 110
          },
          {
            id: `gen-8-${Date.now()}`,
            dayNumber: 3,
            time: "18:30",
            title: "Farewell Dinner & Night Market",
            category: "Dining",
            description: "Enjoy live music and local crafts in the evening night market.",
            location: destination,
            costUSD: 85
          }
        ],
        objectives: [
          {
            id: `gen-obj-1-${Date.now()}`,
            title: `Photograph ${destination} Architecture`,
            description: "Capture 3 distinctive architectural monuments.",
            tag: "Photography",
            xp: 75,
            completed: false
          },
          {
            id: `gen-obj-2-${Date.now()}`,
            title: "Taste Local Street Specialty",
            description: "Try a staple regional delicacy at a traditional shop.",
            tag: "Culinary",
            xp: 50,
            completed: false
          }
        ]
      };
      return res.json({ itinerary: generated });
    }

    const prompt = `Generate a JSON travel itinerary for destination: "${destination}".
    Return strictly JSON with schema:
    {
      "title": "${destination} Expedition",
      "dates": "7 Days Custom Exploration",
      "activeLocation": "${destination}",
      "timeZoneLabel": "${destination} Time",
      "timeZoneOffsetHours": 1,
      "weather": { "tempC": 22, "condition": "Sunny" },
      "days": [
        { "dayNumber": 1, "title": "Arrival & City Highlights" },
        { "dayNumber": 2, "title": "Cultural Discovery" }
      ],
      "items": [
        {
          "id": "item1",
          "dayNumber": 1,
          "time": "14:00",
          "title": "Hotel Check-In",
          "category": "Stay",
          "description": "Boutique hotel check in",
          "location": "${destination}",
          "costUSD": 300,
          "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80"
        }
      ],
      "objectives": [
        {
          "id": "obj1",
          "title": "Explore Central Plaza",
          "description": "Walk through historic square",
          "tag": "Discovery",
          "xp": 50,
          "completed": false
        }
      ]
    }`;

    const model = ai.models;
    const response = await model.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    const responseText = response.text || "";
    const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    const itinerary = JSON.parse(cleanJson);
    res.json({ itinerary });
  } catch (err: any) {
    console.error("Error generating itinerary:", err);
    res.status(500).json({ error: err.message });
  }
});

// AI Community Ambassador Answer Endpoint
app.post("/api/community/ai-answer", async (req, res) => {
  try {
    const { placeName, questionTitle, questionDetails } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        answer: `Hello fellow traveler! As a local guide for **${placeName || 'this destination'}**: My top advice for "${questionTitle || 'this question'}" is to visit early in the morning before peak tour crowds arrive. Ask local cafe owners for hidden courtyard spots and carry cash for artisanal street markets!`,
        authorName: "Maya Lin (Local Ambassador)",
        authorStatus: "Local Guide"
      });
    }

    const prompt = `You are a friendly, knowledgeable Local Guide and Ambassador for "${placeName}".
A traveler asked a question in the travel community:
Title: "${questionTitle}"
Details: "${questionDetails}"

Provide a warm, highly helpful, authentic local advice response (max 120 words). Use markdown formatting and actionable insider tips.`;

    const model = ai.models;
    const result = await model.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });

    res.json({
      answer: result.text || `Great question! When visiting ${placeName}, always check local transport schedules and ask neighborhood shopkeepers for seasonal recommendations.`,
      authorName: "Maya Lin (Local Ambassador)",
      authorStatus: "Local Guide"
    });
  } catch (error: any) {
    console.error("Error in /api/community/ai-answer:", error);
    res.status(500).json({
      answer: "When exploring new places, always try visiting key landmarks during golden hour for the best photography and lightest crowds!",
      authorName: "Maya Lin (Local Ambassador)",
      authorStatus: "Local Guide"
    });
  }
});

// Serve vanilla HTML/CSS/JS version
app.use("/vanilla", express.static(path.join(process.cwd(), "public", "vanilla")));

// Direct file download route for standalone HTML file
app.get("/download-vanilla", (_req, res) => {
  const filePath = path.join(process.cwd(), "public", "vanilla", "tripnest-standalone.html");
  res.download(filePath, "tripnest-standalone.html");
});

async function startServer() {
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
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
