import { AnimeItem, Character, Review } from '../../types';
import { jikanProvider } from './jikanProvider';

const API_BASE =
  import.meta.env.VITE_API_BASE || "https://rasengan.onrender.com";

export interface AnimeQueryParams {
  search?: string;
  genre?: string;
  format?: string;
  status?: string;
  minScore?: number;
  year?: number;
  season?: string;
  limit?: number;
  page?: number;
  sort?: 'score' | 'trending' | 'year' | 'title';
}

// Client side memory cache to eliminate redundant requests
const clientCache = new Map<string, { timestamp: number; data: any }>();
const CLIENT_CACHE_TTL = 3 * 60 * 1000; // 3 minutes

function getCachedData<T>(key: string): T | null {
  const item = clientCache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > CLIENT_CACHE_TTL) {
    clientCache.delete(key);
    return null;
  }
  return item.data as T;
}

function setCachedData(key: string, data: any) {
  clientCache.set(key, { timestamp: Date.now(), data });
}

export async function fetchBackendAnimeList(params: AnimeQueryParams = {}): Promise<{
  success: boolean;
  total: number;
  data: AnimeItem[];
  error?: string;
}> {
  const cacheKey = `list_${JSON.stringify(params)}`;
  const cached = getCachedData<{ success: boolean; total: number; data: AnimeItem[] }>(cacheKey);
  if (cached) return cached;

  let backendFailureReason: string | null = null;

  try {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.genre) query.set('genre', params.genre);
    if (params.format) query.set('format', params.format);
    if (params.status) query.set('status', params.status);
    if (params.minScore) query.set('minScore', String(params.minScore));
    if (params.year) query.set('year', String(params.year));
    if (params.season) query.set('season', params.season);
    if (params.limit) query.set('limit', String(params.limit));
    if (params.page) query.set('page', String(params.page));
    if (params.sort) query.set('sort', params.sort);

    const res = await fetch(`${API_BASE}/api/anime?${query.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setCachedData(cacheKey, json);
      return json;
    }
    // Backend responded, but with an error status — capture why for logging/fallback.
    let bodyText = '';
    try {
      bodyText = await res.text();
    } catch {
      // ignore
    }
    backendFailureReason = `Backend /api/anime returned ${res.status}${bodyText ? `: ${bodyText.slice(0, 300)}` : ''}`;
    console.warn(backendFailureReason);
  } catch (err) {
    backendFailureReason = `Backend /api/anime request failed: ${err instanceof Error ? err.message : String(err)}`;
    console.warn(backendFailureReason, '— falling back to direct Jikan client provider.');
  }

  // Client-side direct Jikan fallback. If this ALSO fails, don't pretend it
  // succeeded — return success:false with the real reason so the UI can
  // show it instead of a misleading "0 matches found".
  try {
    const res = await jikanProvider.searchAnime({
      q: params.search,
      type: params.format?.toLowerCase() as any,
      status: params.status?.toLowerCase() as any,
      min_score: params.minScore,
      limit: params.limit || 20,
      page: params.page || 1,
    });

    const result = {
      success: true,
      total: res.data.length,
      data: res.data,
    };
    setCachedData(cacheKey, result);
    return result;
  } catch (err) {
    const fallbackReason = err instanceof Error ? err.message : String(err);
    console.error('Direct Jikan client fallback also failed:', fallbackReason);
    return {
      success: false,
      total: 0,
      data: [],
      error: backendFailureReason
        ? `${backendFailureReason}. Direct Jikan fallback also failed: ${fallbackReason}`
        : fallbackReason,
    };
  }
}

export async function fetchTrendingAnime(limit = 20): Promise<AnimeItem[]> {
  const cacheKey = `trending_${limit}`;
  const cached = getCachedData<AnimeItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/trending?limit=${limit}`);
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn('Backend trending request failed, using Jikan direct:', err);
  }

  const list = await jikanProvider.getTrendingAnime(limit);
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchTopAnime(limit = 20, page = 1): Promise<AnimeItem[]> {
  const cacheKey = `top_${limit}_${page}`;
  const cached = getCachedData<AnimeItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/top?limit=${limit}&page=${page}`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn('Backend top request failed, using Jikan direct:', err);
  }

  const list = await jikanProvider.getTopAnime(limit, page);
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchSeasonalAnime(limit = 20): Promise<AnimeItem[]> {
  const cacheKey = `seasonal_${limit}`;
  const cached = getCachedData<AnimeItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/seasonal?limit=${limit}`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn('Backend seasonal request failed, using Jikan direct:', err);
  }

  const list = await jikanProvider.getSeasonalAnime(limit);
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchAnimeDetails(id: string): Promise<{ data: AnimeItem; similar: AnimeItem[] }> {
  const cacheKey = `details_${id}`;
  const cached = getCachedData<{ data: AnimeItem; similar: AnimeItem[] }>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/${id}`)
    if (res.ok) {
      const json = await res.json();
      setCachedData(cacheKey, json);
      return json;
    }
  } catch (err) {
    console.warn(`Backend details request for ${id} failed, using Jikan direct:`, err);
  }

  const [data, similar] = await Promise.all([
    jikanProvider.getAnimeDetails(id),
    jikanProvider.getAnimeRecommendations(id),
  ]);

  const result = { data, similar };
  setCachedData(cacheKey, result);
  return result;
}

export async function fetchAnimeCharacters(id: string): Promise<Character[]> {
  const cacheKey = `characters_${id}`;
  const cached = getCachedData<Character[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/${id}/characters`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn(`Failed fetching characters for ${id}:`, err);
  }

  const list = await jikanProvider.getAnimeCharacters(id);
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchAnimeReviews(id: string): Promise<Review[]> {
  const cacheKey = `reviews_${id}`;
  const cached = getCachedData<Review[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/${id}/reviews`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn(`Failed fetching reviews for ${id}:`, err);
  }

  const list = await jikanProvider.getAnimeReviews(id);
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchAnimeGenres(): Promise<{ id: number; name: string; count: number }[]> {
  const cacheKey = `genres_list`;
  const cached = getCachedData<{ id: number; name: string; count: number }[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/genres`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn('Failed fetching genres:', err);
  }

  const list = await jikanProvider.getGenres();
  setCachedData(cacheKey, list);
  return list;
}

export async function fetchAnimeStudios(): Promise<{ id: number; name: string }[]> {
  const cacheKey = `studios_list`;
  const cached = getCachedData<{ id: number; name: string }[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/api/anime/studios`)
    if (res.ok) {
      const json = await res.json();
      const list = json.data || [];
      setCachedData(cacheKey, list);
      return list;
    }
  } catch (err) {
    console.warn('Failed fetching studios:', err);
  }

  const list = await jikanProvider.getStudios();
  setCachedData(cacheKey, list);
  return list;
}
