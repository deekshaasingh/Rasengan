import { AnimeItem, Character, Review } from '../../types';

const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';

// Jikan MAL Genre Name -> ID Mapping
const GENRE_NAME_TO_ID: Record<string, number> = {
  action: 1,
  adventure: 2,
  racing: 3,
  comedy: 4,
  avantgarde: 5,
  mythology: 6,
  mystery: 7,
  drama: 8,
  ecchi: 9,
  fantasy: 10,
  strategy: 11,
  hentai: 12,
  historical: 13,
  horror: 14,
  kids: 15,
  martialarts: 17,
  mecha: 18,
  music: 19,
  parody: 20,
  samurai: 21,
  romance: 22,
  school: 23,
  'sci-fi': 24,
  scifi: 24,
  shoujo: 25,
  girlslove: 26,
  shounen: 27,
  boyslove: 28,
  space: 29,
  sports: 30,
  superpower: 31,
  vampire: 32,
  harem: 35,
  'slice of life': 36,
  sliceoflife: 36,
  supernatural: 37,
  military: 38,
  police: 39,
  psychological: 40,
  suspense: 41,
  seinen: 42,
  josei: 43,
  isekai: 62,
  cyberpunk: 24,
  darkfantasy: 10,
};

// Helper to convert genre parameter (ID or Name or comma-separated) to valid Jikan IDs
function resolveGenreIds(genreInput?: string): string | undefined {
  if (!genreInput) return undefined;
  const parts = genreInput.split(',').map((s) => s.trim().toLowerCase());
  const resolvedIds: string[] = [];

  for (const part of parts) {
    if (!isNaN(Number(part))) {
      resolvedIds.push(part);
    } else if (GENRE_NAME_TO_ID[part]) {
      resolvedIds.push(String(GENRE_NAME_TO_ID[part]));
    }
  }

  return resolvedIds.length > 0 ? resolvedIds.join(',') : undefined;
}

// Simple in-memory cache with TTL (5 minutes)
const cache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function getCached<T>(key: string): T | null {
  const cached = cache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return cached.data as T;
}

function setCache(key: string, data: any) {
  cache.set(key, { timestamp: Date.now(), data });
}

// Throttled fetch helper to respect Jikan's rate limit (approx 3 req/sec)
// Throttled fetch helper to respect Jikan's rate limit (approx 3 req/sec)
let lastRequestTime = 0;

async function fetchWithRateLimit(
  url: string,
  options?: RequestInit
): Promise<any> {
  const cached = getCached(url);
  if (cached) return cached;

  const now = Date.now();
  const timeSinceLast = now - lastRequestTime;

  if (timeSinceLast < 350) {
    await new Promise((resolve) => setTimeout(resolve, 350 - timeSinceLast));
  }

  lastRequestTime = Date.now();

  try {
    let response = await fetch(url, options);

    // Retry if rate limited
    if (response.status === 429) {
      console.warn(`429 rate limited for ${url}. Retrying in 1 second...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      response = await fetch(url, options);
    }

    // Retry temporary Jikan outages
    if ([502, 503, 504].includes(response.status)) {
      console.warn(`${response.status} from Jikan. Retrying in 3 seconds...`);

      await new Promise((resolve) => setTimeout(resolve, 3000));

      response = await fetch(url, options);
    }

    if (!response.ok) {
      let bodyText = "";

      try {
        bodyText = await response.text();
      } catch {}

      throw new Error(
        `Jikan API error ${response.status}: ${response.statusText}${
          bodyText ? ` — ${bodyText.slice(0, 300)}` : ""
        }`
      );
    }

    const json = await response.json();

    setCache(url, json);

    return json;
  } catch (error) {
    console.error(`Fetch error for ${url}:`, error);
    throw error;
  }
}

// Helper: infer moods based on genres and synopsis
function inferMoods(genres: string[], score: number, synopsis: string): any[] {
  const text = (genres.join(' ') + ' ' + synopsis).toLowerCase();
  const moods: string[] = [];

  if (text.includes('action') || text.includes('shounen') || text.includes('fight') || text.includes('superpower')) {
    moods.push('hyped');
    moods.push('adrenaline');
  }
  if (text.includes('drama') || text.includes('tragedy') || text.includes('sad') || text.includes('tear')) {
    moods.push('tearjerker');
  }
  if (text.includes('psychological') || text.includes('mystery') || text.includes('thriller') || text.includes('sci-fi')) {
    moods.push('mind-bending');
  }
  if (text.includes('slice of life') || text.includes('comedy') || text.includes('food') || text.includes('cooking')) {
    moods.push('cozy');
    moods.push('wholesome');
  }
  if (text.includes('horror') || text.includes('dark fantasy') || text.includes('gore') || text.includes('demons')) {
    moods.push('dark');
  }
  if (text.includes('romance') || text.includes('romantic')) {
    moods.push('romantic');
  }

  if (score >= 8.5) moods.push('beginner');
  if (moods.length === 0) moods.push('hidden-gem');

  return Array.from(new Set(moods));
}

// Helper: infer intensity ratings from genre & synopsis
function inferIntensity(genres: string[], synopsis: string, rating?: string) {
  const text = (genres.join(' ') + ' ' + synopsis + ' ' + (rating || '')).toLowerCase();
  
  let romance = 1;
  let horror = 1;
  let psychological = 1;
  let violence = 1;
  let fanService = 1;

  if (text.includes('romance')) romance = 8;
  if (text.includes('horror')) horror = 8;
  if (text.includes('psychological') || text.includes('thriller')) psychological = 9;
  if (text.includes('action') || text.includes('violence') || text.includes('military') || text.includes('gore')) violence = 7;
  if (text.includes('ecchi') || text.includes('fanservice')) fanService = 8;

  return { romance, horror, psychological, violence, fanService };
}

// Map raw Jikan anime object to clean AnimeItem
export function mapJikanToAnimeItem(jikanAnime: any): AnimeItem {
  const malId = jikanAnime.mal_id;
  const title = jikanAnime.title || jikanAnime.title_english || jikanAnime.title_japanese || 'Untitled Anime';
  const englishTitle = jikanAnime.title_english || jikanAnime.title;
  const japaneseTitle = jikanAnime.title_japanese || '';
  
  // High quality images
  const coverImage =
    jikanAnime.images?.webp?.large_image_url ||
    jikanAnime.images?.jpg?.large_image_url ||
    jikanAnime.images?.jpg?.image_url ||
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop';
    
  const bannerImage =
    jikanAnime.trailer?.images?.maximum_image_url ||
    jikanAnime.trailer?.images?.large_image_url ||
    coverImage;

  const synopsis = jikanAnime.synopsis
    ? jikanAnime.synopsis.replace(/\[Written by MAL Rewrite\]/g, '').trim()
    : 'No synopsis available.';
    
  const score = jikanAnime.score ? Number(jikanAnime.score) : 7.5;
  const episodes = jikanAnime.episodes || 12;

  let durationPerEp = 24;
  if (jikanAnime.duration) {
    const match = jikanAnime.duration.match(/(\d+)\s*min/);
    if (match) durationPerEp = parseInt(match[1]);
  }

  const format =
    jikanAnime.type === 'Movie'
      ? 'Movie'
      : jikanAnime.type === 'OVA'
      ? 'OVA'
      : jikanAnime.type === 'Special'
      ? 'Special'
      : 'TV';

  const status =
    jikanAnime.status === 'Currently Airing'
      ? 'Releasing'
      : jikanAnime.status === 'Not yet aired'
      ? 'Not Yet Aired'
      : 'Finished';

  const year = jikanAnime.year || jikanAnime.aired?.prop?.from?.year || 2023;

  const genresList = jikanAnime.genres?.map((g: any) => g.name) || [];
  const themesList = jikanAnime.themes?.map((t: any) => t.name) || [];
  const explicitList = jikanAnime.explicit_genres?.map((g: any) => g.name) || [];
  const allGenres = Array.from(new Set([...genresList, ...themesList, ...explicitList]));

  const studios = jikanAnime.studios?.map((s: any) => s.name) || ['Studio'];

  const moods = inferMoods(allGenres, score, synopsis);
  const intensityRatings = inferIntensity(allGenres, synopsis, jikanAnime.rating);

  const trailerYoutubeId = jikanAnime.trailer?.youtube_id;

  return {
    id: String(malId),
    title,
    englishTitle,
    japaneseTitle,
    coverImage,
    bannerImage,
    description: synopsis,
    synopsis,
    score,
    episodes,
    durationPerEp,
    format,
    status,
    season: jikanAnime.season || undefined,
    year,
    genres: allGenres.length > 0 ? allGenres : ['Action', 'Fantasy'],
    studios: studios.length > 0 ? studios : ['Animation Studio'],
    moods,
    intensityRatings,
    characters: [],
    reviews: [],
    streamingLinks: [
      {
        platform: 'Crunchyroll',
        url: `https://www.crunchyroll.com/search?q=${encodeURIComponent(title)}`,
        icon: 'Crunchyroll',
      },
    ],
    trailerYoutubeId,
    vibeKeywords: allGenres.slice(0, 4),
    isTrending: jikanAnime.popularity ? jikanAnime.popularity <= 100 : false,
    isHiddenGem: score >= 8.2 && (jikanAnime.members ? jikanAnime.members < 200000 : false),
    isSeasonal: Boolean(jikanAnime.season),
    isBeginnerFriendly: score >= 8.5,
    isWeekendBinge: episodes >= 10 && episodes <= 26,
    isQuickWatch: format === 'Movie' || episodes <= 12,
  };
}

// Mapping Jikan Character
export function mapJikanCharacter(item: any): Character {
  return {
    id: String(item.character?.mal_id || Math.random()),
    name: item.character?.name || 'Unknown Character',
    role: item.role === 'Main' ? 'Main' : 'Supporting',
    avatarUrl:
      item.character?.images?.webp?.image_url ||
      item.character?.images?.jpg?.image_url ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    voiceActor:
      item.voice_actors?.find((va: any) => va.language === 'Japanese')?.person?.name ||
      item.voice_actors?.[0]?.person?.name,
  };
}

// Mapping Jikan Review
export function mapJikanReview(item: any): Review {
  return {
    id: String(item.mal_id || Math.random()),
    author: item.user?.username || 'Anime Fan',
    authorAvatar:
      item.user?.images?.jpg?.image_url ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    rating: item.score || 8,
    content: item.review ? item.review.slice(0, 500) + (item.review.length > 500 ? '...' : '') : '',
    date: item.date ? new Date(item.date).toLocaleDateString() : 'Recently',
    likes: item.votes || item.reactions?.overall || 0,
  };
}

// Interface for API parameters
export interface JikanSearchParams {
  q?: string;
  page?: number;
  limit?: number;
  type?: 'tv' | 'movie' | 'ova' | 'special' | 'ona' | 'music';
  score?: number;
  min_score?: number;
  max_score?: number;
  status?: 'airing' | 'complete' | 'upcoming';
  rating?: 'g' | 'pg' | 'pg13' | 'r17' | 'r' | 'rx';
  sfw?: boolean;
  genres?: string; // Comma separated genre IDs
  order_by?: 'title' | 'start_date' | 'end_date' | 'score' | 'popularity' | 'rank' | 'episodes';
  sort?: 'desc' | 'asc';
  season?: string;
  year?: number;
}

// Primary Jikan API Service class
export class JikanAnimeProvider {
  /**
   * Search Anime with filters
   */
  async searchAnime(params: JikanSearchParams = {}): Promise<{ data: AnimeItem[]; pagination: any }> {
    // NOTE: Intentionally NOT catching errors here. Swallowing the error and
    // returning an empty array made every failure (network block, CORS,
    // rate limit, Jikan outage, etc.) look identical to "no anime matched
    // your filters" — which is exactly why the UI was silently showing
    // "Found 0 live matches" with no explanation. Let the caller decide
    // how to surface the failure.
    const urlParams = new URLSearchParams();
    urlParams.set('sfw', 'true');
    if (params.q) urlParams.set('q', params.q);
    if (params.page) urlParams.set('page', String(params.page));
    if (params.limit) urlParams.set('limit', String(params.limit || 20));
    if (params.type) urlParams.set('type', params.type);
    if (params.min_score) urlParams.set('min_score', String(params.min_score));
    if (params.status) urlParams.set('status', params.status);

    const resolvedGenres = resolveGenreIds(params.genres);
    if (resolvedGenres) urlParams.set('genres', resolvedGenres);

    if (params.order_by) urlParams.set('order_by', params.order_by);
    if (params.sort) urlParams.set('sort', params.sort || 'desc');

    const url = `${JIKAN_BASE_URL}/anime?${urlParams.toString()}`;
    const res = await fetchWithRateLimit(url);
    const data = (res.data || []).map(mapJikanToAnimeItem);

    return {
      data,
      pagination: res.pagination || { current_page: 1, has_next_page: false },
    };
  }

  /**
   * Get Top Rated Anime
   */
  async getTopAnime(limit = 20, page = 1): Promise<AnimeItem[]> {
  try {
    const url = `${JIKAN_BASE_URL}/top/anime?limit=${limit}&page=${page}&sfw=true`;

    const res = await fetchWithRateLimit(url);

    console.log("TOP ANIME RESPONSE:", JSON.stringify(res, null, 2));

    return (res.data || []).map(mapJikanToAnimeItem);
  } catch (err) {
    console.warn("Jikan top anime fetch error:", err);
    return [];
  }
}

  /**
   * Get Popular / Trending Anime
   */
  async getTrendingAnime(limit = 20): Promise<AnimeItem[]> {
    try {
      const url = `${JIKAN_BASE_URL}/top/anime?filter=bypopularity&limit=${limit}&sfw=true`;
      const res = await fetchWithRateLimit(url);
      return (res.data || []).map(mapJikanToAnimeItem);
    } catch (err) {
      console.warn('Jikan trending anime fetch error:', err);
      return [];
    }
  }

  /**
   * Get Current Seasonal Anime
   */
  async getSeasonalAnime(limit = 20): Promise<AnimeItem[]> {
    try {
      const url = `${JIKAN_BASE_URL}/seasons/now?limit=${limit}&sfw=true`;
      const res = await fetchWithRateLimit(url);
      return (res.data || []).map(mapJikanToAnimeItem);
    } catch (err) {
      console.warn('Jikan seasonal anime fetch error:', err);
      return [];
    }
  }

  /**
   * Get Anime Details (Full info)
   */
  async getAnimeDetails(id: string): Promise<AnimeItem> {
    const url = `${JIKAN_BASE_URL}/anime/${id}/full`;
    const res = await fetchWithRateLimit(url);
    if (!res.data) throw new Error(`Anime ${id} not found on Jikan API`);
    return mapJikanToAnimeItem(res.data);
  }

  /**
   * Get Anime Characters
   */
  async getAnimeCharacters(id: string): Promise<Character[]> {
    try {
      const url = `${JIKAN_BASE_URL}/anime/${id}/characters`;
      const res = await fetchWithRateLimit(url);
      const rawList = res.data || [];
      return rawList.slice(0, 12).map(mapJikanCharacter);
    } catch (err) {
      console.warn(`Jikan characters fetch for ${id} error:`, err);
      return [];
    }
  }

  /**
   * Get Anime Reviews
   */
  async getAnimeReviews(id: string): Promise<Review[]> {
    try {
      const url = `${JIKAN_BASE_URL}/anime/${id}/reviews`;
      const res = await fetchWithRateLimit(url);
      const rawList = res.data || [];
      return rawList.slice(0, 6).map(mapJikanReview);
    } catch (err) {
      console.warn(`Jikan reviews fetch for ${id} error:`, err);
      return [];
    }
  }

  /**
   * Get Anime Recommendations
   */
  async getAnimeRecommendations(id: string): Promise<AnimeItem[]> {
    try {
      const url = `${JIKAN_BASE_URL}/anime/${id}/recommendations`;
      const res = await fetchWithRateLimit(url);
      const rawList = res.data || [];

      return rawList.slice(0, 6).map((rec: any) => ({
        id: String(rec.entry?.mal_id),
        title: rec.entry?.title || 'Recommended Anime',
        englishTitle: rec.entry?.title,
        coverImage:
          rec.entry?.images?.webp?.large_image_url ||
          rec.entry?.images?.jpg?.large_image_url ||
          rec.entry?.images?.jpg?.image_url,
        bannerImage:
          rec.entry?.images?.webp?.large_image_url ||
          rec.entry?.images?.jpg?.large_image_url,
        description: 'Recommended by community users on MyAnimeList.',
        synopsis: 'Recommended based on similar themes and tone.',
        score: 8.0,
        episodes: 12,
        durationPerEp: 24,
        format: 'TV',
        status: 'Finished',
        year: 2023,
        genres: ['Recommended'],
        studios: ['Studio'],
        moods: ['hyped'],
        intensityRatings: { romance: 5, horror: 3, psychological: 5, violence: 5, fanService: 1 },
        characters: [],
        reviews: [],
        streamingLinks: [],
        vibeKeywords: ['Recommended'],
      }));
    } catch (err) {
      console.warn(`Jikan recommendations fetch for ${id} error:`, err);
      return [];
    }
  }

  /**
   * Get Genres list
   */
  async getGenres(): Promise<{ id: number; name: string; count: number }[]> {
    try {
      const url = `${JIKAN_BASE_URL}/genres/anime`;
      const res = await fetchWithRateLimit(url);
      if (res.data && res.data.length > 0) {
        return res.data.map((g: any) => ({
          id: g.mal_id,
          name: g.name,
          count: g.count || 0,
        }));
      }
    } catch (err) {
      console.warn('Jikan genres list fetch failed:', err);
    }
    return Object.entries(GENRE_NAME_TO_ID).map(([name, id]) => ({
      id,
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count: 100,
    }));
  }

  /**
   * Get Studios / Producers list
   */
  async getStudios(): Promise<{ id: number; name: string }[]> {
    try {
      const url = `${JIKAN_BASE_URL}/producers?limit=30`;
      const res = await fetchWithRateLimit(url);
      if (res.data && res.data.length > 0) {
        return res.data.map((p: any) => ({
          id: p.mal_id,
          name: p.titles?.[0]?.title || p.name,
        }));
      }
    } catch (err) {
      console.warn('Jikan studios list fetch failed:', err);
    }
    return [
      { id: 1, name: 'MAPPA' },
      { id: 2, name: 'Madhouse' },
      { id: 3, name: 'Ufotable' },
      { id: 4, name: 'Bones' },
      { id: 5, name: 'Wit Studio' },
      { id: 6, name: 'Kyoto Animation' },
      { id: 7, name: 'CloverWorks' },
      { id: 8, name: 'A-1 Pictures' },
      { id: 9, name: 'CoMix Wave Films' },
      { id: 10, name: 'Sunrise' },
    ];
  }
}

export const jikanProvider = new JikanAnimeProvider();
