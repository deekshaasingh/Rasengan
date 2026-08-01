import React, { useEffect, useState } from 'react';
import { X, Play, Bookmark, Star, Check, ExternalLink, MessageSquare, Tv, Users, Film } from 'lucide-react';
import { AnimeItem, Character, MoodConfig, Review, WatchlistStatus } from '../types';
import { fetchAnimeDetails, fetchAnimeCharacters, fetchAnimeReviews } from '../server/services/animeBackendApi';

interface AnimeDetailsModalProps {
  anime: AnimeItem | null;
  onClose: () => void;
  activeMood: MoodConfig;
  watchlistStatus?: WatchlistStatus;
  onToggleWatchlist: (animeId: string, status: WatchlistStatus) => void;
  allAnime: AnimeItem[];
  onSelectAnime: (anime: AnimeItem) => void;
}

export const AnimeDetailsModal: React.FC<AnimeDetailsModalProps> = ({
  anime: initialAnime,
  onClose,
  activeMood,
  watchlistStatus,
  onToggleWatchlist,
  allAnime,
  onSelectAnime,
}) => {
  const [anime, setAnime] = useState<AnimeItem | null>(initialAnime);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similarAnime, setSimilarAnime] = useState<AnimeItem[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'cast' | 'reviews' | 'similar'>('overview');

  useEffect(() => {
    setAnime(initialAnime);
    setIsPlayingTrailer(false);
    setActiveTab('overview');

    if (!initialAnime) return;

    let isMounted = true;
    async function loadFullJikanDetails() {
      setIsLoadingDetails(true);
      try {
        const [detailsRes, charsRes, revsRes] = await Promise.allSettled([
          fetchAnimeDetails(initialAnime!.id),
          fetchAnimeCharacters(initialAnime!.id),
          fetchAnimeReviews(initialAnime!.id),
        ]);

        if (!isMounted) return;

        if (detailsRes.status === 'fulfilled' && detailsRes.value?.data) {
          setAnime((prev) => ({
            ...prev,
            ...detailsRes.value.data,
          }));
          if (detailsRes.value.similar?.length > 0) {
            setSimilarAnime(detailsRes.value.similar);
          }
        }

        if (charsRes.status === 'fulfilled') {
          setCharacters(charsRes.value);
        }

        if (revsRes.status === 'fulfilled') {
          setReviews(revsRes.value);
        }
      } catch (err) {
        console.error('Error fetching full Jikan details:', err);
      } finally {
        if (isMounted) setIsLoadingDetails(false);
      }
    }

    loadFullJikanDetails();

    return () => {
      isMounted = false;
    };
  }, [initialAnime?.id]);

  if (!anime) return null;

  const isBookmarked = Boolean(watchlistStatus);

  // Fallback similar anime if API returned none
  const displaySimilar =
    similarAnime.length > 0
      ? similarAnime
      : allAnime.filter((a) => a.id !== anime.id && a.genres.some((g) => anime.genres.includes(g))).slice(0, 4);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-neutral-950/90 backdrop-blur-2xl overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-neutral-950 border border-white/20 my-8 shadow-2xl overflow-hidden text-left">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-neutral-950/80 border border-white/20 text-white hover:bg-neutral-900 transition-all shadow-xl"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HERO BANNER & TRAILER HEADER */}
        <div className="relative aspect-video max-h-[380px] w-full overflow-hidden bg-neutral-900">
          {isPlayingTrailer && anime.trailerYoutubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${anime.trailerYoutubeId}?autoplay=1`}
              title={`${anime.title} Trailer`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <img
                src={anime.bannerImage || anime.coverImage}
                alt={anime.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-neutral-950/20" />

              {/* Play Trailer Overlay Button */}
              {anime.trailerYoutubeId && (
                <button
                  onClick={() => setIsPlayingTrailer(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2 group bg-neutral-950/20 hover:bg-neutral-950/40 transition-colors"
                >
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-black font-bold shadow-2xl transform group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: activeMood.accentColor || '#00f0ff' }}
                  >
                    <Play className="w-8 h-8 fill-black ml-1" />
                  </div>
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-widest bg-neutral-950/80 px-4 py-1.5 rounded-full border border-white/20">
                    Play Official Trailer
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        {/* MAIN BODY LAYOUT */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Header Row: Poster + Title Info + Watchlist */}
          <div className="flex flex-col md:flex-row gap-6 -mt-16 sm:-mt-24 relative z-20">
            {/* Prominent High Quality Poster Image */}
            <div className="w-36 sm:w-48 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-neutral-900">
              <img
                src={anime.coverImage}
                alt={anime.title}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Title & Metadata */}
            <div className="flex-grow flex flex-col justify-end space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold text-black uppercase shadow-md"
                  style={{ backgroundColor: activeMood.accentColor || '#00f0ff' }}
                >
                  ★ {anime.score} MAL Score
                </span>
                <span className="text-xs font-mono text-neutral-300 bg-neutral-900 px-3 py-1 rounded-full border border-white/10">
                  {anime.format} • {anime.episodes} EP
                </span>
                <span className="text-xs font-mono text-neutral-300 bg-neutral-900 px-3 py-1 rounded-full border border-white/10">
                  {anime.year} • {anime.status}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white font-sans tracking-tight">
                {anime.title}
              </h1>

              {anime.japaneseTitle && (
                <p className="text-xs sm:text-sm font-mono text-neutral-400">{anime.japaneseTitle}</p>
              )}

              {/* Watchlist Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {(['plan-to-watch', 'watching', 'completed', 'favorites'] as WatchlistStatus[]).map((status) => {
                  const isActive = watchlistStatus === status;
                  const labels: Record<WatchlistStatus, string> = {
                    'plan-to-watch': 'Plan to Watch',
                    watching: 'Watching',
                    completed: 'Completed',
                    favorites: 'Favorite',
                  };

                  return (
                    <button
                      key={status}
                      onClick={() => onToggleWatchlist(anime.id, status)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-emerald-400 text-black border-emerald-400 shadow-lg'
                          : 'bg-neutral-900 text-neutral-300 border-white/10 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {isActive ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{labels[status]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 gap-4 text-sm font-mono font-bold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" /> Overview
            </button>
            <button
              onClick={() => setActiveTab('cast')}
              className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'cast'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" /> Cast & Characters ({characters.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'reviews'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> Reviews ({reviews.length})
            </button>
            <button
              onClick={() => setActiveTab('similar')}
              className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'similar'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-neutral-400 hover:text-white'
              }`}
            >
              Recommendations
            </button>
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-wider text-neutral-400 font-bold">
                  Synopsis
                </h3>
                <p className="text-sm sm:text-base text-neutral-200 leading-relaxed font-sans whitespace-pre-line">
                  {anime.synopsis || anime.description}
                </p>

                {/* Genres */}
                <div className="pt-2 space-y-2">
                  <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold">Genres & Themes</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {anime.genres.map((g) => (
                      <span
                        key={g}
                        className="px-3 py-1 rounded-md bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar metadata */}
              <div className="space-y-6 bg-neutral-900/60 p-5 rounded-2xl border border-white/10">
                <div>
                  <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold mb-2">
                    Studio & Information
                  </h4>
                  <div className="space-y-1.5 text-xs text-neutral-300 font-sans">
                    <p>
                      <span className="text-neutral-500 font-mono">Studios:</span>{' '}
                      {anime.studios.join(', ')}
                    </p>
                    <p>
                      <span className="text-neutral-500 font-mono">Format:</span> {anime.format}
                    </p>
                    <p>
                      <span className="text-neutral-500 font-mono">Duration:</span> {anime.durationPerEp} min/ep
                    </p>
                    <p>
                      <span className="text-neutral-500 font-mono">Status:</span> {anime.status}
                    </p>
                  </div>
                </div>

                {/* Intensity Ratings */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold">
                    Content Intensity Meter
                  </h4>
                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex justify-between text-neutral-300">
                      <span>Romance</span>
                      <span className="text-pink-400 font-bold">{anime.intensityRatings.romance}/10</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>Horror</span>
                      <span className="text-red-400 font-bold">{anime.intensityRatings.horror}/10</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>Psychological</span>
                      <span className="text-purple-400 font-bold">{anime.intensityRatings.psychological}/10</span>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>Violence</span>
                      <span className="text-orange-400 font-bold">{anime.intensityRatings.violence}/10</span>
                    </div>
                  </div>
                </div>

                {/* Streaming links */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <h4 className="text-xs font-mono uppercase text-neutral-400 font-bold">
                    Official Streaming
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {anime.streamingLinks?.map((s, idx) => (
                      <a
                        key={idx}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-white/15 text-xs font-mono text-neutral-200 hover:text-white hover:border-white/40 flex items-center gap-1.5 transition-all"
                      >
                        <Tv className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{s.platform}</span>
                        <ExternalLink className="w-3 h-3 text-neutral-500" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CAST & CHARACTERS */}
          {activeTab === 'cast' && (
            <div className="space-y-4">
              {characters.length === 0 ? (
                <p className="text-sm text-neutral-400 font-mono italic">
                  {isLoadingDetails ? 'Loading character cast from Jikan API...' : 'No character details found.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {characters.map((char) => (
                    <div
                      key={char.id}
                      className="p-3 rounded-2xl bg-neutral-900 border border-white/10 flex items-center gap-3"
                    >
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/15"
                      />
                      <div className="overflow-hidden">
                        <span className="text-[10px] font-mono uppercase text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded">
                          {char.role}
                        </span>
                        <h4 className="text-xs font-bold text-white font-sans truncate mt-0.5">{char.name}</h4>
                        {char.voiceActor && (
                          <p className="text-[10px] font-mono text-neutral-400 truncate">
                            VA: {char.voiceActor}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-neutral-400 font-mono italic">
                  {isLoadingDetails ? 'Loading user reviews from Jikan API...' : 'No user reviews recorded.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-neutral-900 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={rev.authorAvatar}
                            alt={rev.author}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <span className="text-xs font-bold text-white font-mono">{rev.author}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                            ★ {rev.rating}/10
                          </span>
                          <span className="text-[10px] font-mono text-neutral-500">{rev.date}</span>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-300 leading-relaxed font-sans">{rev.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RECOMMENDATIONS */}
          {activeTab === 'similar' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {displaySimilar.map((sim) => (
                <div
                  key={sim.id}
                  onClick={() => {
                    setIsPlayingTrailer(false);
                    onSelectAnime(sim);
                  }}
                  className="group rounded-2xl bg-neutral-900 border border-white/10 hover:border-cyan-400/50 p-3 transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="aspect-[2/3] w-full rounded-xl overflow-hidden mb-2 bg-neutral-950">
                    <img
                      src={sim.coverImage}
                      alt={sim.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 font-bold">★ {sim.score}</span>
                    <h4 className="text-xs font-bold text-white font-sans line-clamp-1 group-hover:text-cyan-300">
                      {sim.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
