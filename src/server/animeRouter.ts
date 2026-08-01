import { Router, Request, Response } from 'express';
import { jikanProvider } from '../services/jikanProvider';

export const animeRouter = Router();

// GET /api/anime - List and filter anime from Jikan API v4
animeRouter.get('/', async (req: Request, res: Response) => {
  try {
    const {
      search,
      q,
      genre,
      genres,
      format,
      type,
      status,
      minScore,
      score,
      year,
      season,
      sort,
      order_by,
      limit = 20,
      page = 1,
    } = req.query;

    const querySearch = (search || q) as string;
    const queryGenres = (genres || genre) as string;
    const queryType = (type || format) as any;

    const params: any = {
      q: querySearch,
      page: Number(page),
      limit: Number(limit),
      sfw: true,
    };

    if (queryGenres) params.genres = queryGenres;
    if (queryType) {
      const lower = String(queryType).toLowerCase();
      if (['tv', 'movie', 'ova', 'special', 'ona', 'music'].includes(lower)) {
        params.type = lower;
      }
    }
    if (status) params.status = String(status).toLowerCase();
    if (minScore || score) params.min_score = Number(minScore || score);

    if (sort || order_by) {
      if (sort === 'score' || order_by === 'score') {
        params.order_by = 'score';
        params.sort = 'desc';
      } else if (sort === 'trending' || order_by === 'popularity') {
        params.order_by = 'popularity';
        params.sort = 'desc';
      } else if (sort === 'year' || order_by === 'start_date') {
        params.order_by = 'start_date';
        params.sort = 'desc';
      } else if (sort === 'title' || order_by === 'title') {
        params.order_by = 'title';
        params.sort = 'asc';
      }
    }

    const { data, pagination } = await jikanProvider.searchAnime(params);

    return res.json({
      success: true,
      total: pagination.items?.total || data.length,
      page: pagination.current_page || Number(page),
      hasMore: pagination.has_next_page || false,
      data,
    });
  } catch (error: any) {
    console.error('Error fetching Jikan anime list:', error);
    return res.status(500).json({
      success: false,
      error: `Failed to fetch anime from Jikan API: ${error?.message || 'Unknown error'}`,
    });
  }
});

// GET /api/anime/trending - Popular/Trending anime from Jikan
animeRouter.get('/trending', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit || 20);
    const data = await jikanProvider.getTrendingAnime(limit);
    return res.json({ success: true, count: data.length, data });
  } catch (error: any) {
    console.error('Error fetching trending anime:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch trending anime' });
  }
});

// GET /api/anime/top - Top rated anime from Jikan
animeRouter.get('/top', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit || 20);
    const page = Number(req.query.page || 1);
    const data = await jikanProvider.getTopAnime(limit, page);
    return res.json({ success: true, count: data.length, data });
  } catch (error: any) {
    console.error('Error fetching top anime:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch top anime' });
  }
});

// GET /api/anime/seasonal - Current seasonal anime from Jikan
animeRouter.get('/seasonal', async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit || 20);
    const data = await jikanProvider.getSeasonalAnime(limit);
    return res.json({ success: true, count: data.length, data });
  } catch (error: any) {
    console.error('Error fetching seasonal anime:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch seasonal anime' });
  }
});

// GET /api/anime/random - Get random anime pick for roulette
animeRouter.get('/random', async (req: Request, res: Response) => {
  try {
    const topList = await jikanProvider.getTopAnime(25);
    const randomItem = topList[Math.floor(Math.random() * topList.length)];
    return res.json({ success: true, data: randomItem });
  } catch (error: any) {
    console.error('Error fetching random anime:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch random anime' });
  }
});

// GET /api/anime/genres - List all anime genres with Jikan IDs
animeRouter.get('/genres', async (_req: Request, res: Response) => {
  try {
    const genres = await jikanProvider.getGenres();
    return res.json({ success: true, data: genres });
  } catch (error: any) {
    console.error('Error fetching genres:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch genres' });
  }
});

// GET /api/anime/studios - List anime studios
animeRouter.get('/studios', async (_req: Request, res: Response) => {
  try {
    const studios = await jikanProvider.getStudios();
    return res.json({ success: true, data: studios });
  } catch (error: any) {
    console.error('Error fetching studios:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch studios' });
  }
});

// GET /api/anime/:id/characters - Anime Characters
animeRouter.get('/:id/characters', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const characters = await jikanProvider.getAnimeCharacters(id);
    return res.json({ success: true, data: characters });
  } catch (error: any) {
    console.error(`Error fetching characters for ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: 'Failed to fetch characters' });
  }
});

// GET /api/anime/:id/reviews - Anime Reviews
animeRouter.get('/:id/reviews', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const reviews = await jikanProvider.getAnimeReviews(id);
    return res.json({ success: true, data: reviews });
  } catch (error: any) {
    console.error(`Error fetching reviews for ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
});

// GET /api/anime/:id/recommendations - Anime Recommendations
animeRouter.get('/:id/recommendations', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const recommendations = await jikanProvider.getAnimeRecommendations(id);
    return res.json({ success: true, data: recommendations });
  } catch (error: any) {
    console.error(`Error fetching recommendations for ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: 'Failed to fetch recommendations' });
  }
});

// GET /api/anime/:id - Single anime full details
animeRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const anime = await jikanProvider.getAnimeDetails(id);

    // Fetch characters, reviews & recommendations in parallel
    const [characters, reviews, recommendations] = await Promise.allSettled([
      jikanProvider.getAnimeCharacters(id),
      jikanProvider.getAnimeReviews(id),
      jikanProvider.getAnimeRecommendations(id),
    ]);

    anime.characters = characters.status === 'fulfilled' ? characters.value : [];
    anime.reviews = reviews.status === 'fulfilled' ? reviews.value : [];

    const similar = recommendations.status === 'fulfilled' ? recommendations.value : [];

    return res.json({
      success: true,
      data: anime,
      similar,
    });
  } catch (error: any) {
    console.error(`Error fetching anime details for ${req.params.id}:`, error);
    return res.status(404).json({ success: false, error: 'Anime details not found' });
  }
});
