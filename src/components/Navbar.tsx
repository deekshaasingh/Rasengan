import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Dices, Layers, HelpCircle, Bookmark, Volume2, VolumeX, Compass } from 'lucide-react';
import { MoodConfig } from '../types';

interface NavbarProps {
  activeSection: string;
  setActiveSection: (sec: string) => void;
  activeMood: MoodConfig;
  watchlistCount: number;
  onOpenWatchlist: () => void;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  setActiveSection,
  activeMood,
  watchlistCount,
  onOpenWatchlist,
  soundEnabled,
  setSoundEnabled,
}) => {
  const navItems = [
    { id: 'home', label: 'Discover', icon: Compass },
    { id: 'ai-engine', label: 'AI Engine', icon: Sparkles },
    { id: 'roulette', label: 'Roulette', icon: Dices },
    { id: 'swipe', label: 'Anime Tinder', icon: Layers },
    { id: 'quiz', label: 'Soul Quiz', icon: HelpCircle },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-50 w-full backdrop-blur-xl bg-neutral-950/70 border-b border-white/10 transition-colors duration-500"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setActiveSection('home')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden bg-neutral-900 border border-white/15 transition-transform group-hover:scale-105">
            {/* Spinning Aura Glow */}
            <div
              className="absolute inset-0 opacity-60 blur-md animate-spin-slow transition-colors duration-700"
              style={{
                background: `conic-gradient(from 0deg, ${activeMood.accentColor}, ${activeMood.secondaryColor}, ${activeMood.accentColor})`,
              }}
            />
            <span className="relative z-10 font-bold text-xl text-white font-serif tracking-tighter">
              螺旋
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-wider text-white font-sans uppercase">
                RASENGAN
              </span>
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/15 text-neutral-300 transition-colors duration-500 hidden sm:inline-block"
                style={{ backgroundColor: `${activeMood.accentColor}20`, color: activeMood.accentColor }}
              >
                Jikan v4
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">
              Live Anime Engine
            </p>
          </div>
        </motion.button>

        {/* Desktop Nav Items */}
        <nav className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-neutral-900/80 border border-white/10 backdrop-blur-md">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`relative px-3.5 py-2 rounded-full text-xs font-medium tracking-wide transition-colors duration-300 flex items-center gap-1.5 ${
                  isActive
                    ? 'text-white font-semibold shadow-lg'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                    className="absolute inset-0 rounded-full -z-10"
                    style={{
                      backgroundColor: `${activeMood.accentColor}25`,
                      boxShadow: `0 0 15px ${activeMood.accentColor}30`,
                    }}
                  />
                )}
                <Icon
                  className="relative w-3.5 h-3.5 transition-colors"
                  style={{ color: isActive ? activeMood.accentColor : undefined }}
                />
                <span className="relative">{item.label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full animate-pop-in"
                    style={{ backgroundColor: activeMood.accentColor }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Vibe Mood Pill */}
          <div
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 text-xs font-mono backdrop-blur-sm transition-colors duration-500"
            style={{ backgroundColor: `${activeMood.accentColor}15`, borderColor: `${activeMood.accentColor}40` }}
          >
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: activeMood.accentColor }} />
            <span className="text-neutral-300 text-[11px]">{activeMood.japaneseLabel}</span>
            <span className="font-semibold text-white">{activeMood.label.split('/')[0]}</span>
          </div>

          {/* Sound Toggle */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-300 hover:text-white transition-all"
            title={soundEnabled ? 'Mute Interface Sounds' : 'Enable Interface Sounds'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
          </motion.button>

          {/* Watchlist Drawer Toggle */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={onOpenWatchlist}
            className="relative flex items-center justify-center p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-200 transition-all"
          >
            <Bookmark className="w-4 h-4" />
            {watchlistCount > 0 && (
              <span
                key={watchlistCount}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-bold text-black flex items-center justify-center shadow-lg font-mono animate-pop-in"
                style={{ backgroundColor: activeMood.accentColor }}
              >
                {watchlistCount}
              </span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="lg:hidden flex items-center justify-around py-2.5 px-2 bg-neutral-950/90 border-t border-white/10 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 text-[10px] font-medium transition-colors whitespace-nowrap ${
                isActive ? 'text-white' : 'text-neutral-400'
              }`}
            >
              <Icon
                className="w-4 h-4"
                style={{ color: isActive ? activeMood.accentColor : undefined }}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </motion.header>
  );
};
