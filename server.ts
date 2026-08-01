import express from 'express';
import cors from "cors";
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { animeRouter } from './src/server/animeRouter';

dotenv.config();

const app = express();
app.use(cors());
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize GoogleGenAI
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY environment variable is missing.');
  }
  return new GoogleGenAI({
    apiKey: apiKey || 'dummy-key',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// RESTful Anime API Router
app.use('/api/anime', animeRouter);

// AI Anime Recommendation Route
app.post('/api/ai/recommend', async (req, res) => {
  try {
    const { prompt, mood, genres, episodePref, intensityLevels, currentAnimeList } = req.body;

    const ai = getAiClient();

    const systemInstruction = `You are Rasengan, an elite AI Anime Recommendation Engine with deep emotional intelligence and anime expertise.
Your goal is to recommend highly personalized anime recommendations based on user vibes, mood, specific preferences, or conversational queries.
Always return structured JSON matching the requested format.
Provide compelling, evocative, emotional reasons for why each anime fits their exact state of mind.`;

    const userPrompt = `
User Query/Mood: "${prompt || 'Suggest anime based on my parameters'}"
Current Selected Mood: "${mood || 'Any'}"
Genres Preferred: ${genres?.length ? genres.join(', ') : 'Any'}
Episode Length Preference: "${episodePref || 'Any'}"
Intensity Levels (1-10):
- Romance: ${intensityLevels?.romance ?? 'Any'}
- Horror: ${intensityLevels?.horror ?? 'Any'}
- Psychological: ${intensityLevels?.psychological ?? 'Any'}
- Violence: ${intensityLevels?.violence ?? 'Any'}
- Fan Service: ${intensityLevels?.fanService ?? 'Any'}

Recommend 4-6 anime titles. Include both well-known masterpieces and hidden gems if applicable.
Return JSON with this structure:
{
  "recommendations": [
    {
      "title": "Anime Title in English",
      "japaneseTitle": "Japanese Title in Romaji",
      "matchPercentage": 98,
      "moodFitTagline": "Short evocative sentence on why this fits their mood",
      "whyRecommended": "Detailed 2-3 sentence personalized breakdown",
      "genres": ["Action", "Psychological"],
      "moods": ["Hyped", "Mind-Bending"],
      "studio": "Studio Name",
      "episodes": 24,
      "format": "TV" | "Movie" | "OVA",
      "year": 2022,
      "score": 8.9,
      "intensityRating": {
        "romance": 2,
        "horror": 8,
        "psychological": 9,
        "violence": 7,
        "fanService": 1
      },
      "synopsis": "Engaging plot summary",
      "vibeKeywords": ["Dark", "Philosophical", "Thrill"],
      "trailerYoutubeId": "YouTube video ID if known, or search query term",
      "recommendedWatchContext": "e.g. Rainy Friday night with headphones on"
    }
  ],
  "aiPersonaInsight": "A warm, cool 2-sentence note directly to the user about their current mood vibe."
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.8,
      },
    });

    const text = response.text || '{}';
    const parsedData = JSON.parse(text);
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Gemini Recommendation Error:', error);
    return res.status(500).json({
      error: 'Failed to generate AI recommendations',
      message: error?.message || 'Internal AI Error',
    });
  }
});

// AI Personality Quiz Analyzer
app.post('/api/ai/quiz-analyze', async (req, res) => {
  try {
    const { answers } = req.body;
    const ai = getAiClient();

    const prompt = `Analyze these user personality quiz choices for an anime discovery profile:
${JSON.stringify(answers, null, 2)}

Return a JSON result with:
{
  "archetype": "Title of their Anime Archetype (e.g. The Wandering Cyber-Samurai)",
  "japaneseTitle": "Hebrew/Japanese translation or aura phrase",
  "personalitySummary": "3-4 sentence vivid description of their soul aesthetic and watch habits.",
  "topTraits": ["Analytical", "Philosophical", "Melancholic Cravings"],
  "signatureVibeColor": "#00f0ff",
  "recommendedAnimeTitles": ["Title 1", "Title 2", "Title 3", "Title 4"],
  "matchingReason": "Why these specific series match their inner universe."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const result = JSON.parse(response.text || '{}');
    return res.json(result);
  } catch (error: any) {
    console.error('Quiz Analyzer Error:', error);
    return res.status(500).json({ error: 'Failed to analyze quiz' });
  }
});

// Proxy route for AniList GraphQL API
app.post('/api/anilist/graphql', async (req, res) => {
  try {
    const { query, variables } = req.body;
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });

    const data = await response.json();
    return res.json(data);
  } catch (error: any) {
    console.error('AniList Proxy Error:', error);
    return res.status(500).json({ error: 'Failed to communicate with AniList API' });
  }
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ Rasengan Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
