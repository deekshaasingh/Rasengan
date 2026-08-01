import React, { useState } from 'react';
import { X, Bookmark, Trash2, Check, Star, Play, Share2 } from 'lucide-react';
import { AnimeItem, MoodConfig, UserSavedState, WatchlistStatus } from '../types';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedState: UserSavedState;
  allAnime: AnimeItem[];
  activeMood: MoodConfig;
  onSelectAnime: (anime: AnimeItem) => void;
  onToggleWatchlist: (animeId: string, status: WatchlistStatus) => void;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  isOpen,
  onClose,
  savedState,
  allAnime,
  activeMood,
  onSelectAnime,
  onToggleWatchlist,
}) => {
  const [filterStatus, setFilterStatus] = useState<WatchlistStatus | 'all'>('all');

  if (!isOpen) return null;

  const filteredItems = savedState.watchlist.filter((item) => {
    if (filterStatus === 'all') return true;
    return item.status === filterStatus;
  });

  const handleShare = () => {
    const text = `Check out my Rasengan Anime Watchlist! (${savedState.watchlist.length} anime saved)`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert('Watchlist summary copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex justify-end bg-neutral-950/80 backdrop-blur-md">
      <div className="w-full max-w-lg h-full bg-neutral-950 border-l border-white/15 flex flex-col justify-between shadow-2xl relative overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-center justify-between bg-neutral-900/60">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-bold shadow-lg"
              style={{ backgroundColor: activeMood.accentColor }}
            >
              <Bookmark className="w-5 h-5 fill-black" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-sans">My Local Watchlist</h3>
              <p className="text-[10px] font-mono text-neutral-400">
                {savedState.watchlist.length} Saved • Persistent Local Storage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
              title="Share Watchlist"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="p-3 border-b border-white/10 bg-neutral-900/40 flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'all', label: 'All Saved' },
            { id: 'plan-to-watch', label: 'Plan to Watch' },
            { id: 'watching', label: 'Watching' },
            { id: 'completed', label: 'Completed' },
            { id: 'favorites', label: 'Favorites' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all whitespace-nowrap ${
                filterStatus === tab.id
                  ? 'bg-white text-black font-bold'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Saved Anime List */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 font-sans">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const anime = allAnime.find((a) => a.id === item.animeId);
              if (!anime) return null;

              return (
                <div
                  key={item.animeId}
                  className="p-3 rounded-2xl bg-neutral-900 border border-white/10 hover:border-white/30 transition-all flex items-center justify-between gap-3 group"
                >
                  <div
                    onClick={() => {
                      onClose();
                      onSelectAnime(anime);
                    }}
                    className="flex items-center gap-3 cursor-pointer flex-1"
                  >
                    <img
                      src={anime.coverImage}
                      alt={anime.title}
                      className="w-12 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {anime.title}
                      </h4>
                      <p className="text-[10px] font-mono text-neutral-400 mt-0.5">
                        {anime.episodes} EP • ★ {anime.score}
                      </p>
                      <span className="inline-block mt-1 text-[9px] font-mono px-2 py-0.5 rounded bg-neutral-950 text-cyan-400 border border-white/10 uppercase">
                        {item.status}
                      </span>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => onToggleWatchlist(anime.id, item.status)}
                    className="p-2 rounded-xl bg-neutral-950 text-neutral-500 hover:text-red-400 hover:border-red-500/30 border border-white/10 transition-colors"
                    title="Remove from Watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 space-y-3">
              <Bookmark className="w-10 h-10 text-neutral-600 mx-auto" />
              <p className="text-sm text-neutral-400 font-sans">No anime saved under this status yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
