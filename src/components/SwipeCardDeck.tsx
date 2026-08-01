import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'motion/react';
import { Bookmark, Heart, X, RotateCcw, Sparkles, Check, Star } from 'lucide-react';
import { AnimeItem, MoodConfig, WatchlistStatus } from '../types';

interface SwipeCardDeckProps {
  animeList: AnimeItem[];
  activeMood: MoodConfig;
  onSelectAnime: (anime: AnimeItem) => void;
  onToggleWatchlist: (animeId: string, status: WatchlistStatus) => void;
}

export const SwipeCardDeck: React.FC<SwipeCardDeckProps> = ({
  animeList,
  activeMood,
  onSelectAnime,
  onToggleWatchlist,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastAction, setLastAction] = useState<'liked' | 'skipped' | 'super' | null>(null);

  const currentAnime = animeList[currentIndex];
  const nextAnime = animeList[currentIndex + 1];
  const thirdAnime = animeList[currentIndex + 2];

  const handleAction = (action: 'like' | 'skip' | 'super') => {
    if (!currentAnime || lastAction) return;

    if (action === 'like') {
      onToggleWatchlist(currentAnime.id, 'plan-to-watch');
      setLastAction('liked');
    } else if (action === 'super') {
      onToggleWatchlist(currentAnime.id, 'favorites');
      setLastAction('super');
    } else {
      setLastAction('skipped');
    }

    setTimeout(() => {
      setLastAction(null);
      setCurrentIndex((prev) => prev + 1);
    }, 300);
  };

  const handleReset = () => {
    setCurrentIndex(0);
  };

  return (
    <section id="swipe" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
      
      {/* Header */}
      <div className="space-y-3 mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300">
          <Sparkles className="w-3.5 h-3.5" style={{ color: activeMood.accentColor }} />
          <span>Anime Tinder Deck • アニメマッチ</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-sans tracking-tight">
          Swipe Your Soul Match
        </h2>
        <p className="text-sm text-neutral-400 max-w-md mx-auto font-sans">
          Drag the card, or tap a button — quickly review curated anime and save to your watchlist or favorites.
        </p>
      </div>

      {/* Card Stack */}
      {currentAnime && currentIndex < animeList.length ? (
        <div className="relative max-w-md mx-auto aspect-[3/4.2]">

          {/* Third card peeking (deepest, purely decorative) */}
          {thirdAnime && (
            <div className="absolute inset-0 rounded-3xl overflow-hidden bg-neutral-950 border border-white/10 scale-[0.9] translate-y-6 opacity-40">
              <img src={thirdAnime.coverImage} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Second card peeking */}
          {nextAnime && (
            <motion.div
              key={`stack-${nextAnime.id}`}
              initial={{ scale: 0.94, y: 20, opacity: 0 }}
              animate={{ scale: 0.95, y: 14, opacity: 0.75 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 rounded-3xl overflow-hidden bg-neutral-950 border border-white/15"
            >
              <img src={nextAnime.coverImage} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
            </motion.div>
          )}

          {/* Top interactive draggable card */}
          <SwipeableTopCard
            key={currentAnime.id}
            anime={currentAnime}
            activeMood={activeMood}
            index={currentIndex}
            total={animeList.length}
            lastAction={lastAction}
            onSelectAnime={onSelectAnime}
            onAction={handleAction}
          />
        </div>
      ) : (
        /* Deck Completed State */
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-neutral-900 border border-white/15 space-y-4 text-center">
          <Sparkles className="w-10 h-10 text-cyan-400 mx-auto animate-bounce" />
          <h3 className="text-xl font-bold text-white font-sans">You've Swiped Entire Deck!</h3>
          <p className="text-xs text-neutral-400 font-sans">
            Check your Watchlist drawer to see all your saved anime choices.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleReset}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-bold text-xs mx-auto hover:bg-neutral-200 transition-colors shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Swiping</span>
          </motion.button>
        </div>
      )}
    </section>
  );
};

/* ============================================================
   Draggable top-of-deck card — Tinder-style physics.
   Drag right = like, drag left = skip, drag up = super like.
   Buttons trigger the exact same fly-off animation programmatically.
   ============================================================ */
interface SwipeableTopCardProps {
  anime: AnimeItem;
  activeMood: MoodConfig;
  index: number;
  total: number;
  lastAction: 'liked' | 'skipped' | 'super' | null;
  onSelectAnime: (anime: AnimeItem) => void;
  onAction: (action: 'like' | 'skip' | 'super') => void;
}

const SwipeableTopCard: React.FC<SwipeableTopCardProps> = ({
  anime,
  activeMood,
  index,
  total,
  lastAction,
  onSelectAnime,
  onAction,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-18, 18]);
  const likeOpacity = useTransform(x, [30, 140], [0, 1]);
  const nopeOpacity = useTransform(x, [-140, -30], [1, 0]);
  const superOpacity = useTransform(y, [-140, -30], [1, 0]);

  const exitAnimation =
    lastAction === 'liked'
      ? { x: 520, y: -60, rotate: 22, opacity: 0 }
      : lastAction === 'skipped'
      ? { x: -520, y: -60, rotate: -22, opacity: 0 }
      : lastAction === 'super'
      ? { x: 0, y: -650, rotate: 0, scale: 0.85, opacity: 0 }
      : undefined;

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (lastAction) return;
    const { offset, velocity } = info;

    if (offset.y < -110 && Math.abs(offset.y) > Math.abs(offset.x)) {
      onAction('super');
    } else if (offset.x > 110 || velocity.x > 500) {
      onAction('like');
    } else if (offset.x < -110 || velocity.x < -500) {
      onAction('skip');
    }
  };

  return (
    <motion.div
      style={{ x, y, rotate }}
      drag={!lastAction}
      dragElastic={0.6}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
      animate={exitAnimation}
      transition={lastAction ? { duration: 0.3, ease: 'easeIn' } : { type: 'spring', stiffness: 300, damping: 30 }}
      whileTap={!lastAction ? { scale: 1.02, cursor: 'grabbing' } : undefined}
      className="absolute inset-0 rounded-3xl overflow-hidden bg-neutral-950 border border-white/20 shadow-2xl flex flex-col justify-between touch-none cursor-grab"
    >
      {/* Background Backdrop Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={anime.coverImage}
          alt={anime.title}
          className="w-full h-full object-cover pointer-events-none select-none"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
      </div>

      {/* Live drag feedback stamps */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="absolute top-8 left-6 z-20 px-4 py-1.5 rounded-lg border-4 border-emerald-400 text-emerald-400 font-black text-2xl tracking-widest -rotate-12 uppercase pointer-events-none"
      >
        Watch
      </motion.div>
      <motion.div
        style={{ opacity: nopeOpacity }}
        className="absolute top-8 right-6 z-20 px-4 py-1.5 rounded-lg border-4 border-red-400 text-red-400 font-black text-2xl tracking-widest rotate-12 uppercase pointer-events-none"
      >
        Nope
      </motion.div>
      <motion.div
        style={{ opacity: superOpacity }}
        className="absolute top-8 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-lg border-4 border-amber-400 text-amber-400 font-black text-2xl tracking-widest uppercase pointer-events-none"
      >
        Super
      </motion.div>

      {/* Top Info Bar */}
      <div className="relative z-10 p-5 flex items-center justify-between">
        <span
          className="px-3 py-1 rounded-full text-xs font-mono font-bold text-black uppercase"
          style={{ backgroundColor: activeMood.accentColor }}
        >
          ★ {anime.score} Score
        </span>
        <span className="text-xs font-mono text-neutral-300 bg-neutral-950/80 px-2.5 py-1 rounded-full border border-white/15 backdrop-blur-md">
          {index + 1} of {total}
        </span>
      </div>

      {/* Bottom Card Content */}
      <div className="relative z-10 p-6 space-y-4 text-left bg-gradient-to-t from-neutral-950 via-neutral-950/90 to-transparent pt-12">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-neutral-400">{anime.studios[0]}</span>
            <span className="text-xs text-neutral-600">•</span>
            <span className="text-xs font-mono text-neutral-400">{anime.episodes} Episodes</span>
          </div>
          <h3
            onClick={() => onSelectAnime(anime)}
            className="text-2xl font-black text-white hover:text-cyan-300 transition-colors cursor-pointer font-sans"
          >
            {anime.title}
          </h3>
        </div>

        <p className="text-xs text-neutral-300 line-clamp-3 leading-relaxed font-sans">
          {anime.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {anime.genres.map((g) => (
            <span key={g} className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-white/10 text-neutral-300">
              {g}
            </span>
          ))}
        </div>

        {/* Swipe Action Control Buttons */}
        <div className="pt-4 flex items-center justify-center gap-4 border-t border-white/10">
          {/* Skip Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onAction('skip');
            }}
            className="p-4 rounded-full bg-neutral-900/90 border border-white/20 text-neutral-400 hover:text-red-400 hover:border-red-500/50 hover:bg-neutral-800 transition-colors shadow-xl"
            title="Skip"
          >
            <X className="w-6 h-6" />
          </motion.button>

          {/* Super Like Favorites */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onAction('super');
            }}
            className="p-4 rounded-full bg-neutral-900/90 border border-white/20 text-neutral-400 hover:text-amber-400 hover:border-amber-500/50 hover:bg-neutral-800 transition-colors shadow-xl"
            title="Super Like / Favorite"
          >
            <Star className="w-6 h-6" />
          </motion.button>

          {/* Like / Add to Watchlist */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onAction('like');
            }}
            className="p-4 rounded-full text-black transition-colors shadow-xl"
            style={{
              backgroundColor: activeMood.accentColor,
              boxShadow: `0 0 20px ${activeMood.accentColor}60`,
            }}
            title="Add to Watchlist"
          >
            <Bookmark className="w-6 h-6 fill-black" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};