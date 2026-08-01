import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, Heart, Zap, Award, Film, Clock } from 'lucide-react';
import { AnimeItem, MoodConfig, WatchlistStatus } from '../types';
import { AnimeCard } from './AnimeCard';

interface CuratedShelvesProps {
  allAnime: AnimeItem[];
  activeMood: MoodConfig;
  onSelectAnime: (anime: AnimeItem) => void;
  watchlist: { animeId: string; status: WatchlistStatus }[];
  onToggleWatchlist: (animeId: string, status: WatchlistStatus) => void;
}

export const CuratedShelves: React.FC<CuratedShelvesProps> = ({
  allAnime,
  activeMood,
  onSelectAnime,
  watchlist,
  onToggleWatchlist,
}) => {
  const [activeTab, setActiveTab] = useState<'trending' | 'hidden' | 'emotional' | 'binge' | 'quick' | 'beginner'>('trending');

  const tabs = [
    { id: 'trending', label: 'Trending This Season', icon: Flame, filter: (a: AnimeItem) => a.isTrending },
    { id: 'hidden', label: 'Hidden Gems', icon: Sparkles, filter: (a: AnimeItem) => a.isHiddenGem || a.score >= 8.6 },
    { id: 'emotional', label: 'Emotional Damage', icon: Heart, filter: (a: AnimeItem) => a.moods.includes('tearjerker') || a.intensityRatings.psychological >= 7 },
    { id: 'binge', label: 'Weekend Binge (12-24 EP)', icon: Clock, filter: (a: AnimeItem) => a.isWeekendBinge || (a.episodes >= 10 && a.episodes <= 28) },
    { id: 'quick', label: 'Quick Movie / OVA', icon: Film, filter: (a: AnimeItem) => a.format === 'Movie' || a.isQuickWatch || a.episodes <= 12 },
    { id: 'beginner', label: 'Beginner Gateway', icon: Award, filter: (a: AnimeItem) => a.isBeginnerFriendly },
  ];

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];
  const filteredAnime = allAnime.filter(currentTab.filter);

  return (
    <section className="relative py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Category Shelf Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4"
      >
        <div>
          <span className="text-xs font-mono uppercase text-neutral-400 tracking-widest font-bold">
            Curated Collections • 特選アニメ
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-sans tracking-tight mt-1">
            Explore Handcrafted Shelves
          </h2>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: isActive ? 1.05 : 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${
                  isActive ? 'text-black' : 'bg-neutral-900 text-neutral-400 border border-white/10 hover:border-white/20 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="shelf-active-pill"
                    transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                    className="absolute inset-0 rounded-full -z-10"
                    style={{
                      backgroundColor: activeMood.accentColor,
                      boxShadow: `0 0 20px ${activeMood.accentColor}50`,
                    }}
                  />
                )}
                <Icon className="relative w-3.5 h-3.5" />
                <span className="relative">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Grid of Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {filteredAnime.map((anime) => {
            const wStatus = watchlist.find((w) => w.animeId === anime.id)?.status;
            return (
              <AnimeCard
                key={anime.id}
                anime={anime}
                activeMood={activeMood}
                onSelect={onSelectAnime}
                watchlistStatus={wStatus}
                onToggleWatchlist={onToggleWatchlist}
              />
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};