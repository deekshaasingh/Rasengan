import React from 'react';
import { MOODS } from '../data/moods';
import { MoodConfig, MoodType } from '../types';
import { Sparkles, Zap, Brain, CloudRain, Coffee, Skull, Smile, Heart, Flame, Compass } from 'lucide-react';

interface MoodWheelSectionProps {
  activeMood: MoodConfig;
  onSelectMood: (mood: MoodConfig) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Zap,
  Brain,
  CloudRain,
  Coffee,
  Skull,
  Smile,
  Heart,
  Flame,
  Sparkles,
  Compass,
};

export const MoodWheelSection: React.FC<MoodWheelSectionProps> = ({ activeMood, onSelectMood }) => {
  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* Section Header */}
      <div className="text-center space-y-3 mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300">
          <Sparkles className="w-3.5 h-3.5" style={{ color: activeMood.accentColor }} />
          <span>Interactive Emotional Wheel • 感情ホイール</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-sans">
          Select Your Current Vibe
        </h2>
        <p className="text-neutral-400 max-w-xl mx-auto text-sm sm:text-base">
          Click any mood to recalibrate the Rasengan AI theme, color aura, and personalized anime recommendations.
        </p>
      </div>

      {/* Mood Grid Matrix / Radial Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
        {MOODS.map((m) => {
          const IconComponent = ICON_MAP[m.iconName] || Sparkles;
          const isSelected = activeMood.id === m.id;

          return (
            <button
              key={m.id}
              onClick={() => onSelectMood(m)}
              className={`group relative p-4 sm:p-5 rounded-2xl border text-left transition-all duration-500 overflow-hidden ${
                isSelected
                  ? 'border-white/40 bg-neutral-900 shadow-2xl scale-[1.03]'
                  : 'border-white/10 bg-neutral-950/60 hover:border-white/25 hover:bg-neutral-900/80 hover:-translate-y-1'
              }`}
              style={{
                borderColor: isSelected ? m.accentColor : undefined,
                boxShadow: isSelected ? `0 0 30px ${m.accentColor}40` : undefined,
              }}
            >
              {/* Background Accent Glow */}
              <div
                className="absolute -right-8 -bottom-8 w-24 h-24 rounded-full opacity-20 blur-xl transition-all duration-500 group-hover:scale-150"
                style={{ backgroundColor: m.accentColor }}
              />

              {/* Japanese Subtitle Badge */}
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `${m.accentColor}20`,
                    borderColor: `${m.accentColor}40`,
                  }}
                >
                  <IconComponent className="w-5 h-5" style={{ color: m.accentColor }} />
                </div>
                <span className="text-[11px] font-mono tracking-widest text-neutral-500 font-bold uppercase">
                  {m.japaneseLabel}
                </span>
              </div>

              {/* Mood Label */}
              <h3 className="text-sm sm:text-base font-bold text-white font-sans group-hover:text-white transition-colors">
                {m.label}
              </h3>

              {/* Short Description */}
              <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 font-sans leading-snug">
                {m.description}
              </p>

              {/* Selected Active Indicator */}
              {isSelected && (
                <div className="mt-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: m.accentColor }} />
                  <span className="text-[10px] font-mono uppercase tracking-wider font-bold" style={{ color: m.accentColor }}>
                    Active Aura
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
