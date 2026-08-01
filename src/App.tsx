import React, { useState, useEffect } from 'react';
import { MOODS } from './data/moods';
import { AnimeItem, MoodConfig, UserSavedState, WatchlistStatus } from './types';
import { getSavedUserState, toggleWatchlistAnime, addRecentlyViewed } from './server/services/storage';
import { fetchTopAnime, fetchTrendingAnime, fetchSeasonalAnime } from './server/services/animeBackendApi';

import { ParticleBackground } from './components/ParticleBackground';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MoodWheelSection } from './components/MoodWheelSection';
import { AiRecommendationSection } from './components/AiRecommendationSection';
import { CuratedShelves } from './components/CuratedShelves';
import { SwipeCardDeck } from './components/SwipeCardDeck';
import { PersonalityQuizSection } from './components/PersonalityQuizSection';
import { AnimeDetailsModal } from './components/AnimeDetailsModal';
import { AnimeRouletteModal } from './components/AnimeRouletteModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [activeMood, setActiveMood] = useState<MoodConfig>(MOODS[8]); // Default Hidden Gems
  const [savedState, setSavedState] = useState<UserSavedState>(getSavedUserState());
  
  // Live Jikan API state
  const [animeList, setAnimeList] = useState<AnimeItem[]>([]);
  const [trendingAnime, setTrendingAnime] = useState<AnimeItem[]>([]);
  const [isLoadingLiveAnime, setIsLoadingLiveAnime] = useState<boolean>(true);
  const [heroSearchQuery, setHeroSearchQuery] = useState<string>('');

  // Modals & Drawers
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Load primary live anime from Jikan API v4 on mount
  useEffect(() => {
    async function loadInitialLiveAnime() {
      setIsLoadingLiveAnime(true);
      try {
        const [topRes, trendRes, seasonRes] = await Promise.allSettled([
          fetchTopAnime(25, 1),
          fetchTrendingAnime(20),
          fetchSeasonalAnime(20),
        ]);

        const top = topRes.status === 'fulfilled' ? topRes.value : [];
        const trend = trendRes.status === 'fulfilled' ? trendRes.value : [];
        const season = seasonRes.status === 'fulfilled' ? seasonRes.value : [];

        // Deduplicate combined anime pool
        const map = new Map<string, AnimeItem>();
        [...trend, ...top, ...season].forEach((item) => {
          if (item && item.id) map.set(item.id, item);
        });

        const combined = Array.from(map.values());
        setAnimeList(combined);
        setTrendingAnime(trend.length > 0 ? trend : combined.slice(0, 8));
      } catch (err) {
        console.error('Failed loading initial live Jikan anime:', err);
      } finally {
        setIsLoadingLiveAnime(false);
      }
    }

    loadInitialLiveAnime();
  }, []);

  // Audio synthesizer beep for interactions
  const playSoundEffect = (freq = 440) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // AudioContext muted/unsupported
    }
  };

  const handleSelectMood = (mood: MoodConfig) => {
    playSoundEffect(520);
    setActiveMood(mood);
  };

  const handleSelectAnime = (anime: AnimeItem) => {
    playSoundEffect(600);
    setSelectedAnime(anime);
    const updatedState = addRecentlyViewed(anime.id);
    setSavedState(updatedState);
  };

  const handleToggleWatchlist = (animeId: string, status: WatchlistStatus) => {
    playSoundEffect(700);
    const updatedState = toggleWatchlistAnime(animeId, status);
    setSavedState(updatedState);
  };

  const handleSearchSubmitFromHero = (query: string) => {
    playSoundEffect(480);
    setHeroSearchQuery(query);
    setActiveSection('ai-engine');
    // Small delay so the section has switched in before we scroll to it.
    requestAnimationFrame(() => {
      const el = document.getElementById('ai-engine');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
    // Clear the seeded query shortly after handoff so simply switching tabs
    // back to the AI engine later doesn't silently re-run the same search.
    setTimeout(() => setHeroSearchQuery(''), 1500);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans selection:bg-cyan-500 selection:text-black relative overflow-x-hidden">
      {/* Dynamic Particle Canvas Background */}
      <ParticleBackground accentColor={activeMood.accentColor} />

      {/* Precision Custom Cursor Follower */}
      <CustomCursor accentColor={activeMood.accentColor} />

      {/* Sticky Glassmorphic Navbar */}
      <Navbar
        activeSection={activeSection}
        setActiveSection={(sec) => {
          playSoundEffect(400);
          setActiveSection(sec);
        }}
        activeMood={activeMood}
        watchlistCount={savedState.watchlist.length}
        onOpenWatchlist={() => {
          playSoundEffect(500);
          setIsWatchlistOpen(true);
        }}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
      />

      {/* Main Page Views */}
      <main className="relative z-10 space-y-8">
        {activeSection === 'home' && (
          <>
            <HeroSection
              activeMood={activeMood}
              onSearchSubmit={handleSearchSubmitFromHero}
              trendingAnime={trendingAnime.length > 0 ? trendingAnime : animeList}
              onSelectAnime={handleSelectAnime}
              onOpenRoulette={() => setIsRouletteOpen(true)}
              onOpenQuiz={() => setActiveSection('quiz')}
            />

            <MoodWheelSection
              activeMood={activeMood}
              onSelectMood={handleSelectMood}
            />

            <AiRecommendationSection
              activeMood={activeMood}
              allAnime={animeList}
              onSelectAnime={handleSelectAnime}
              onUpdateFilteredList={() => {}}
              initialPrompt={heroSearchQuery}
            />

            <CuratedShelves
              allAnime={animeList}
              activeMood={activeMood}
              onSelectAnime={handleSelectAnime}
              watchlist={savedState.watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />

            <SwipeCardDeck
              animeList={animeList}
              activeMood={activeMood}
              onSelectAnime={handleSelectAnime}
              onToggleWatchlist={handleToggleWatchlist}
            />

            <PersonalityQuizSection
              activeMood={activeMood}
              allAnime={animeList}
              onSelectAnime={handleSelectAnime}
            />
          </>
        )}

        {activeSection === 'ai-engine' && (
          <div className="pt-8">
            <AiRecommendationSection
              activeMood={activeMood}
              allAnime={animeList}
              onSelectAnime={handleSelectAnime}
              onUpdateFilteredList={() => {}}
              initialPrompt={heroSearchQuery}
            />
            <CuratedShelves
              allAnime={animeList}
              activeMood={activeMood}
              onSelectAnime={handleSelectAnime}
              watchlist={savedState.watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </div>
        )}

        {activeSection === 'roulette' && (
          <div className="pt-8 min-h-[70vh] flex items-center justify-center">
            <AnimeRouletteModal
              isOpen={true}
              onClose={() => setActiveSection('home')}
              animeList={animeList}
              activeMood={activeMood}
              onSelectAnime={handleSelectAnime}
            />
          </div>
        )}

        {activeSection === 'swipe' && (
          <div className="pt-8">
            <SwipeCardDeck
              animeList={animeList}
              activeMood={activeMood}
              onSelectAnime={handleSelectAnime}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </div>
        )}

        {activeSection === 'quiz' && (
          <div className="pt-8">
            <PersonalityQuizSection
              activeMood={activeMood}
              allAnime={animeList}
              onSelectAnime={handleSelectAnime}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        activeMood={activeMood}
        setActiveSection={setActiveSection}
      />

      {/* Anime Details Modal */}
      {selectedAnime && (
        <AnimeDetailsModal
          anime={selectedAnime}
          onClose={() => setSelectedAnime(null)}
          activeMood={activeMood}
          watchlistStatus={savedState.watchlist.find((w) => w.animeId === selectedAnime.id)?.status}
          onToggleWatchlist={handleToggleWatchlist}
          allAnime={animeList}
          onSelectAnime={handleSelectAnime}
        />
      )}

      {/* Standalone Roulette Modal */}
      {isRouletteOpen && (
        <AnimeRouletteModal
          isOpen={isRouletteOpen}
          onClose={() => setIsRouletteOpen(false)}
          animeList={animeList}
          activeMood={activeMood}
          onSelectAnime={handleSelectAnime}
        />
      )}

      {/* Watchlist Drawer */}
      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        savedState={savedState}
        allAnime={animeList}
        activeMood={activeMood}
        onSelectAnime={handleSelectAnime}
        onToggleWatchlist={handleToggleWatchlist}
      />
    </div>
  );
}
