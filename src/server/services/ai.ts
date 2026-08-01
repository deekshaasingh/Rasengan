import { AnimeItem, MoodType, QuizResult } from '../../types';

const API_BASE =
  import.meta.env.VITE_API_BASE || "https://rasengan.onrender.com";

export interface AiRecommendationRequest {
  prompt?: string;
  mood?: MoodType | 'Any';
  genres?: string[];
  episodePref?: string;
  intensityLevels?: {
    romance: number;
    horror: number;
    psychological: number;
    violence: number;
    fanService: number;
  };
}

export interface AiRecommendationResponse {
  recommendations: Partial<AnimeItem>[];
  aiPersonaInsight?: string;
}

export async function fetchAiRecommendations(req: AiRecommendationRequest): Promise<AiRecommendationResponse> {
  const res = await fetch(`${API_BASE}/api/ai/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  if (!res.ok) {
    throw new Error('Failed to fetch AI recommendations');
  }

  return await res.json();
}

export async function analyzePersonalityQuiz(answers: Record<string, any>): Promise<QuizResult> {
  const res = await fetch(`${API_BASE}/api/ai/quiz-analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });

  if (!res.ok) {
    throw new Error('Failed to analyze quiz');
  }

  return await res.json();
}
