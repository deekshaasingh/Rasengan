import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Sparkles, Flame, Dices, ArrowRight, Play } from 'lucide-react';
import { AnimeItem, MoodConfig } from '../types';

interface HeroSectionProps {
  activeMood: MoodConfig;
  onSearchSubmit: (query: string) => void;
  trendingAnime: AnimeItem[];
  onSelectAnime: (anime: AnimeItem) => void;
  onOpenRoulette: () => void;
  onOpenQuiz: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  activeMood,
  onSearchSubmit,
  trendingAnime,
  onSelectAnime,
  onOpenRoulette,
  onOpenQuiz,
}) => {
  const [query, setQuery] = useState('');

  const quickVibes = [
    'I want something mind-blowing that will make me question reality',
    'Cozy rainy day vibe with beautiful music',
    'God-tier Sakuga animation fights with hype energy',
    'Enemies to lovers romance with deep emotional damage',
    'I only have 2 hours for an incredible anime movie',
    'Underrated hidden gems with zero brain rot',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearchSubmit(query.trim());
    }
  };

  const handleVibeClick = (vibeText: string) => {
    setQuery(vibeText);
    onSearchSubmit(vibeText);
  };

  return (
    <section className="relative min-h-[90vh] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-16 overflow-hidden">
      
      {/* Background Animated Chakra Glow Matrix */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div
          className="w-[600px] sm:w-[900px] h-[600px] sm:h-[900px] rounded-full opacity-25 blur-[120px] transition-all duration-1000 animate-glow-breathe"
          style={{
            background: `radial-gradient(circle, ${activeMood.accentColor} 0%, ${activeMood.secondaryColor} 50%, transparent 70%)`,
          }}
        />
      </div>

      {/* Hero Header Content */}
      <div className="relative z-10 max-w-4xl text-center space-y-6">
        
        {/* Badge Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/90 border border-white/15 backdrop-blur-md shadow-xl"
        >
          <Sparkles className="w-4 h-4" style={{ color: activeMood.accentColor }} />
          <span className="text-xs font-mono tracking-widest text-neutral-300 uppercase">
            Rasengan AI • Conversational Anime Engine
          </span>
        </motion.div>

        {/* Cinematic Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.08] font-sans"
        >
          Stop scrolling endlessly.{' '}
          <span
            className="text-shimmer bg-clip-text text-transparent transition-all duration-700 block sm:inline"
            style={{
              backgroundImage: `linear-gradient(135deg, #ffffff 0%, ${activeMood.accentColor} 50%, ${activeMood.secondaryColor} 100%)`,
            }}
          >
            Discover anime by soul.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-base sm:text-xl text-neutral-300 max-w-2xl mx-auto font-normal leading-relaxed"
        >
          Tell Rasengan your exact mood, emotional cravings, time constraints, or favorite trope. Our AI engine curates unforgettable watches instantly.
        </motion.p>

        {/* GIANT SEARCH BAR */}
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleSubmit}
          className="relative max-w-3xl mx-auto mt-8 group transition-transform duration-300 focus-within:scale-[1.02]"
        >
          <div
            className="absolute -inset-1 rounded-2xl opacity-75 blur-lg transition duration-500 group-hover:opacity-100 animate-glow-breathe"
            style={{
              background: `linear-gradient(90deg, ${activeMood.accentColor}, ${activeMood.secondaryColor})`,
            }}
          />
          
          <div className="relative flex items-center bg-neutral-950 border border-white/20 rounded-2xl p-2 sm:p-3 shadow-2xl backdrop-blur-2xl">
            <Search className="w-6 h-6 ml-3 text-neutral-400 group-focus-within:text-white transition-colors" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="How are you feeling today? (e.g., 'Loved Death Note, want happier short anime')"
              className="w-full bg-transparent px-4 py-3 text-sm sm:text-lg text-white placeholder-neutral-500 focus:outline-none font-sans"
            />
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl text-xs sm:text-sm font-bold text-black transition-all shadow-lg hover:brightness-110 shrink-0"
              style={{
                backgroundColor: activeMood.accentColor,
                boxShadow: `0 0 20px ${activeMood.accentColor}60`,
              }}
            >
              <span>Ask AI</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.form>

        {/* Quick Vibe Chips */}
        <div className="pt-3 flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
          <span className="text-xs font-mono text-neutral-400 mr-2 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" /> Quick Vibe:
          </span>
          {quickVibes.map((vibe, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleVibeClick(vibe)}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-neutral-300 bg-neutral-900/80 border border-white/10 hover:border-white/30 hover:bg-neutral-800 transition-all hover:text-white text-left"
            >
              {vibe}
            </motion.button>
          ))}
        </div>

        {/* Alternative Discovery CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="pt-6 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenRoulette}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <Dices className="w-4 h-4 text-amber-400" />
            <span>Spin Anime Roulette</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpenQuiz}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Take Personality Soul Quiz</span>
          </motion.button>
        </motion.div>
      </div>

      {/* Floating Trending Preview Cards Carousel */}
      <div className="relative z-10 w-full max-w-7xl mt-16">
        <div className="flex items-center justify-between mb-6 px-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: activeMood.accentColor }} />
            <h2 className="text-lg font-bold text-white tracking-wide uppercase font-sans">
              Trending Anime This Season
            </h2>
          </div>
          <span className="text-xs font-mono text-neutral-400">Hover for instant preview</span>
        </div>

        {/* Horizontal Card Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 px-2">
          {trendingAnime.slice(0, 6).map((anime, idx) => (
            <motion.div
              key={anime.id}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -8, boxShadow: '0 25px 45px -15px rgba(0,0,0,0.6)' }}
              onClick={() => onSelectAnime(anime)}
              className="group relative rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 hover:border-white/40 transition-colors duration-500 cursor-pointer"
            >
              {/* Cover Image */}
              <div className="aspect-[3/4] w-full relative overflow-hidden">
                <img
                  src={anime.coverImage}
                  alt={anime.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                {/* Score Badge */}
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-neutral-950/80 border border-white/20 backdrop-blur-md text-[11px] font-mono font-bold text-amber-400">
                  ★ {anime.score}
                </div>

                {/* Format / Ep count */}
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-neutral-950/80 border border-white/20 backdrop-blur-md text-[10px] font-mono text-neutral-300">
                  {anime.episodes} EP
                </div>

                {/* Play Trailer Hover Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-neutral-950/40 backdrop-blur-[2px]">
                  <div className="w-10 h-10 rounded-full bg-white/20 border border-white/40 flex items-center justify-center text-white backdrop-blur-md transform scale-75 group-hover:scale-100 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              {/* Title Info */}
              <div className="p-3">
                <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-1 group-hover:text-cyan-400 transition-colors">
                  {anime.title}
                </h3>
                <p className="text-[10px] font-mono text-neutral-400 line-clamp-1 mt-0.5">
                  {anime.studios[0]} • {anime.genres.slice(0, 2).join(', ')}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
