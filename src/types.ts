export type MoodType =
  | 'hyped'
  | 'tearjerker'
  | 'mind-bending'
  | 'cozy'
  | 'brain-rot'
  | 'dark'
  | 'wholesome'
  | 'romantic'
  | 'adrenaline'
  | 'nostalgic'
  | 'beginner'
  | 'hidden-gem';

export interface IntensityRating {
  romance: number; // 1-10
  horror: number; // 1-10
  psychological: number; // 1-10
  violence: number; // 1-10
  fanService: number; // 1-10
}

export interface Character {
  id: string;
  name: string;
  japaneseName?: string;
  role: 'Main' | 'Supporting';
  avatarUrl: string;
  voiceActor?: string;
  quote?: string;
}

export interface Review {
  id: string;
  author: string;
  authorAvatar: string;
  rating: number; // 1-10
  content: string;
  date: string;
  likes: number;
}

export interface StreamingLink {
  platform: 'Crunchyroll' | 'Netflix' | 'Hulu' | 'Prime Video' | 'HIDIVE' | 'Disney+';
  url: string;
  icon: string;
}

export interface AnimeItem {
  id: string;
  title: string;
  englishTitle?: string;
  japaneseTitle?: string;
  coverImage: string;
  bannerImage: string;
  description: string;
  synopsis: string;
  score: number; // e.g. 8.9
  episodes: number;
  durationPerEp: number; // minutes
  format: 'TV' | 'Movie' | 'OVA' | 'Special';
  status: 'Finished' | 'Releasing' | 'Not Yet Aired';
  season?: string;
  year: number;
  genres: string[];
  studios: string[];
  moods: MoodType[];
  intensityRatings: IntensityRating;
  characters: Character[];
  reviews?: Review[];
  streamingLinks: StreamingLink[];
  trailerYoutubeId?: string;
  matchPercentage?: number;
  whyRecommended?: string;
  moodFitTagline?: string;
  vibeKeywords: string[];
  isTrending?: boolean;
  isHiddenGem?: boolean;
  isSeasonal?: boolean;
  isBeginnerFriendly?: boolean;
  isWeekendBinge?: boolean; // 12-24 eps
  isQuickWatch?: boolean; // < 12 eps or movie
}

export interface MoodConfig {
  id: MoodType;
  label: string;
  japaneseLabel: string;
  iconName: string;
  accentColor: string; // Hex e.g. #00f0ff
  secondaryColor: string;
  description: string;
  bgGradient: string;
  recommendedKeywords: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  japaneseSubtitle: string;
  options: {
    label: string;
    description: string;
    moodAffinity: MoodType;
    icon: string;
  }[];
}

export interface QuizResult {
  archetype: string;
  japaneseTitle: string;
  personalitySummary: string;
  topTraits: string[];
  signatureVibeColor: string;
  recommendedAnimeTitles?: string[];
  recommendedAnimeIds?: string[];
  matchingReason: string;
}

export type WatchlistStatus = 'watching' | 'plan-to-watch' | 'completed' | 'favorites';

export interface UserSavedState {
  watchlist: {
    animeId: string;
    status: WatchlistStatus;
    addedAt: string;
    userRating?: number;
    notes?: string;
  }[];
  recentlyViewedIds: string[];
  favoriteGenres: string[];
  favoriteMoods: MoodType[];
  quizResult?: QuizResult;
}
