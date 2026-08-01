import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, Dices, Sparkles, Play, Bookmark, RotateCcw } from 'lucide-react';
import { AnimeItem, MoodConfig } from '../types';

interface AnimeRouletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  animeList: AnimeItem[];
  activeMood: MoodConfig;
  onSelectAnime: (anime: AnimeItem) => void;
}

export const AnimeRouletteModal: React.FC<AnimeRouletteModalProps> = ({
  isOpen,
  onClose,
  animeList,
  activeMood,
  onSelectAnime,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [winner, setWinner] = useState<AnimeItem | null>(null);
  const [displayIndex, setDisplayIndex] = useState(0);

  if (!isOpen) return null;

  const filteredPool = selectedGenre === 'All'
    ? animeList
    : animeList.filter((a) => a.genres.includes(selectedGenre));

  const handleSpin = () => {
    if (isSpinning || filteredPool.length === 0) return;
    setIsSpinning(true);
    setWinner(null);

    let counter = 0;
    const totalFlips = 25;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * filteredPool.length);
      setDisplayIndex(randomIndex);
      counter++;

      if (counter >= totalFlips) {
        clearInterval(interval);
        const finalWinner = filteredPool[randomIndex];
        setWinner(finalWinner);
        setIsSpinning(false);

        // Confetti Burst!
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: [activeMood.accentColor, '#ffffff', activeMood.secondaryColor],
        });
      }
    }, 100);
  };

  const currentDisplay = filteredPool[displayIndex] || animeList[0];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-2xl">
      <div className="relative w-full max-w-2xl rounded-3xl bg-neutral-950 border border-white/20 p-6 sm:p-8 shadow-2xl overflow-hidden">
        
        {/* Background Aura */}
        <div
          className="absolute -top-20 -right-20 w-80 h-80 opacity-20 blur-3xl pointer-events-none"
          style={{ backgroundColor: activeMood.accentColor }}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white border border-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300">
            <Dices className="w-4 h-4 text-amber-400 animate-spin" />
            <span>Rasengan Anime Roulette • 運命のルーレット</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-sans">
            Let Fate Pick Your Next Anime
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Can't decide? Spin the chakra wheel and let Rasengan pick a winner.
          </p>
        </div>

        {/* Genre Filter Filter Tabs */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap mb-6">
          {['All', 'Action', 'Psychological', 'Romance', 'Fantasy', 'Cyberpunk', 'Comedy'].map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              disabled={isSpinning}
              className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                selectedGenre === genre
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/10'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Roulette Spinning Display Box */}
        <div className="relative rounded-2xl bg-neutral-900 border border-white/15 p-6 text-center overflow-hidden mb-6 flex flex-col items-center justify-center min-h-[220px]">
          {currentDisplay ? (
            <div className="flex flex-col sm:flex-row items-center gap-6 z-10 w-full text-left">
              <img
                src={winner ? winner.coverImage : currentDisplay.coverImage}
                alt="Roulette Pick"
                className={`w-28 h-40 rounded-xl object-cover shrink-0 border border-white/20 transition-all duration-300 ${
                  isSpinning ? 'scale-95 blur-[1px]' : 'scale-100'
                }`}
              />
              <div className="space-y-2 flex-1">
                <span
                  className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold text-black uppercase inline-block"
                  style={{ backgroundColor: activeMood.accentColor }}
                >
                  ★ {winner ? winner.score : currentDisplay.score} Score • {winner ? winner.episodes : currentDisplay.episodes} EP
                </span>
                <h3 className="text-xl font-bold text-white font-sans">
                  {winner ? winner.title : currentDisplay.title}
                </h3>
                <p className="text-xs text-neutral-400 line-clamp-2">
                  {winner ? winner.description : currentDisplay.description}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {(winner ? winner.genres : currentDisplay.genres).slice(0, 3).map((g) => (
                    <span key={g} className="text-[10px] font-mono bg-neutral-950 px-2 py-0.5 rounded text-neutral-300">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-neutral-400 font-mono">No anime matched this filter.</p>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleSpin}
            disabled={isSpinning || filteredPool.length === 0}
            className="flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-bold text-black transition-all shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50"
            style={{
              backgroundColor: activeMood.accentColor,
              boxShadow: `0 0 30px ${activeMood.accentColor}60`,
            }}
          >
            <RotateCcw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
            <span>{isSpinning ? 'Spinning Roulette...' : winner ? 'Spin Again' : 'Spin the Wheel'}</span>
          </button>

          {winner && (
            <button
              onClick={() => {
                onClose();
                onSelectAnime(winner);
              }}
              className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-neutral-900 border border-white/20 text-sm font-bold text-white hover:bg-neutral-800 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Watch Details</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
