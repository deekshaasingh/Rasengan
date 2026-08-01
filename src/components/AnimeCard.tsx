import React from 'react';
import { motion } from 'motion/react';
import { Bookmark, Play, Check, Star } from 'lucide-react';
import { AnimeItem, MoodConfig, WatchlistStatus } from '../types';

interface AnimeCardProps {
  anime: AnimeItem;
  activeMood: MoodConfig;
  onSelect: (anime: AnimeItem) => void;
  watchlistStatus?: WatchlistStatus;
  onToggleWatchlist: (animeId: string, status: WatchlistStatus) => void;
}

export const AnimeCard: React.FC<AnimeCardProps> = ({
  anime,
  activeMood,
  onSelect,
  watchlistStatus,
  onToggleWatchlist,
}) => {
  const isBookmarked = Boolean(watchlistStatus);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6, boxShadow: '0 25px 50px -20px rgba(6,182,212,0.35)' }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(anime)}
      className="group relative rounded-2xl bg-neutral-900 border border-white/10 hover:border-cyan-500/50 transition-colors duration-300 cursor-pointer overflow-hidden flex flex-col"
    >
      {/* Anime Poster Container - High Quality 2/3 Portrait Aspect Ratio */}
      <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
        <img
          src={anime.coverImage}
          alt={anime.title}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Subtle Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10">
          <span className="px-2.5 py-1 rounded-md bg-neutral-950/85 border border-white/20 backdrop-blur-md text-[11px] font-mono font-bold text-neutral-200 shadow-md">
            {anime.format} • {anime.episodes} EP
          </span>

          {/* Watchlist Bookmark Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(anime.id, isBookmarked ? 'completed' : 'plan-to-watch');
            }}
            className={`p-2 rounded-xl backdrop-blur-md transition-colors shadow-md ${
              isBookmarked
                ? 'bg-emerald-500 text-black font-bold'
                : 'bg-neutral-950/80 border border-white/20 text-white hover:bg-neutral-900 hover:border-white/40'
            }`}
            title={isBookmarked ? 'Saved to Watchlist' : 'Add to Watchlist'}
          >
            <span key={String(isBookmarked)} className="block animate-pop-in">
              {isBookmarked ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            </span>
          </motion.button>
        </div>

        {/* Play Trailer Overlay Icon */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-neutral-950/40 backdrop-blur-[2px]">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-black font-bold shadow-2xl transform scale-75 group-hover:scale-100 transition-transform duration-300"
            style={{ backgroundColor: activeMood.accentColor || '#00f0ff' }}
          >
            <Play className="w-5 h-5 fill-black ml-0.5" />
          </div>
        </div>

        {/* Score Badge */}
        <div className="absolute bottom-2.5 left-2.5 z-10">
          <span className="inline-flex items-center gap-1 text-xs font-mono font-extrabold text-amber-300 bg-neutral-950/90 px-2 py-0.5 rounded-md border border-amber-400/30 backdrop-blur-md shadow-md">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {anime.score}
          </span>
        </div>
      </div>

      {/* Card Content - Title, Studio, Genres & Synopsis */}
      <div className="p-3.5 flex flex-col flex-grow justify-between space-y-2 bg-neutral-900/90">
        <div>
          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-0.5">
            <span className="truncate max-w-[140px]">{anime.studios[0] || 'Anime'}</span>
            <span>{anime.year}</span>
          </div>

          <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-cyan-300 transition-colors font-sans">
            {anime.title}
          </h3>

          <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed font-sans">
            {anime.synopsis}
          </p>
        </div>

        {/* Genres */}
        <div className="flex flex-wrap gap-1 pt-1 border-t border-white/5">
          {anime.genres.slice(0, 3).map((g) => (
            <span
              key={g}
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-950 text-neutral-300 border border-white/10"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};