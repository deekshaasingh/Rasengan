import React from 'react';
import { Sparkles, Heart, Compass, Dices, Layers, HelpCircle } from 'lucide-react';
import { MoodConfig } from '../types';

interface FooterProps {
  activeMood: MoodConfig;
  setActiveSection: (sec: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ activeMood, setActiveSection }) => {
  return (
    <footer className="relative bg-neutral-950 border-t border-white/10 pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-neutral-400 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        
        {/* Brand Column */}
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold font-serif text-xl border border-white/20 shadow-lg"
              style={{ backgroundColor: `${activeMood.accentColor}30`, borderColor: activeMood.accentColor }}
            >
              螺旋
            </div>
            <span className="text-2xl font-black text-white tracking-widest uppercase font-sans">
              RASENGAN
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-sm leading-relaxed">
            The Next-Gen AI Anime Recommendation Platform. Built for fans who value emotion, cinematic beauty, and intelligent curation over endless database scrolling.
          </p>
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-500">
            <span>Powered by Gemini 3.6 & AniList GraphQL</span>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Discovery Modules
          </h4>
          <ul className="space-y-2 text-xs font-medium">
            <li>
              <button onClick={() => setActiveSection('home')} className="hover:text-white transition-colors">
                Discover Landing
              </button>
            </li>
            <li>
              <button onClick={() => setActiveSection('ai-engine')} className="hover:text-white transition-colors">
                AI Recommendation Matrix
              </button>
            </li>
            <li>
              <button onClick={() => setActiveSection('roulette')} className="hover:text-white transition-colors">
                Anime Fate Roulette
              </button>
            </li>
            <li>
              <button onClick={() => setActiveSection('swipe')} className="hover:text-white transition-colors">
                Anime Tinder Swiper
              </button>
            </li>
            <li>
              <button onClick={() => setActiveSection('quiz')} className="hover:text-white transition-colors">
                Personality Soul Quiz
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-neutral-500 gap-4">
        <p>© 2026 RASENGAN • Handcrafted for Anime Lovers Worldwide.</p>
        <p className="flex items-center gap-1">
          <span>Built with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          <span>& AI Intelligence</span>
        </p>
      </div>
    </footer>
  );
};
