import React, { useState, useEffect } from 'react';
import { Sparkles, Sliders, Filter, RefreshCw, Layers, Check, Bot } from 'lucide-react';
import { AnimeItem, MoodConfig } from '../types';
import { fetchAiRecommendations } from '../server/services/ai';

interface AiRecommendationSectionProps {
  activeMood: MoodConfig;
  allAnime: AnimeItem[];
  onSelectAnime: (anime: AnimeItem) => void;
  onUpdateFilteredList: (animeList: AnimeItem[]) => void;
  initialPrompt?: string;
}

export const AiRecommendationSection: React.FC<AiRecommendationSectionProps> = ({
  activeMood,
  allAnime,
  onSelectAnime,
  initialPrompt = '',
}) => {
  const [prompt, setPrompt] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [episodePref, setEpisodePref] = useState<string>('Any');
  const [intensity, setIntensity] = useState({
    romance: 5,
    horror: 3,
    psychological: 5,
    violence: 5,
    fanService: 2,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [aiResults, setAiResults] = useState<Partial<AnimeItem>[] | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const availableGenres = [
    'Action',
    'Psychological',
    'Romance',
    'Cyberpunk',
    'Comedy',
    'Fantasy',
    'Sci-Fi',
    'Slice of Life',
    'Mystery',
    'Horror',
    'Drama',
    'Music',
  ];

  // Seed the prompt when the person searches from the Hero search bar / quick vibe chips,
  // and automatically kick off a generation so it feels like one continuous action.
  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
      handleGenerate(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleGenerate = async (promptOverride?: string) => {
    setIsLoading(true);
    try {
      const res = await fetchAiRecommendations({
        prompt: promptOverride || prompt || `Recommendations for mood ${activeMood.label}`,
        mood: activeMood.id,
        genres: selectedGenres,
        episodePref,
        intensityLevels: intensity,
      });

      if (res.recommendations && res.recommendations.length > 0) {
        setAiResults(res.recommendations);
        setAiInsight(res.aiPersonaInsight || null);
      }
    } catch (e) {
      console.error('AI Generate Error, falling back to local dataset filtering:', e);
      // Fallback local filter
      const filtered = allAnime.filter((a) => {
        if (selectedGenres.length > 0 && !selectedGenres.some((g) => a.genres.includes(g))) return false;
        return true;
      });
      setAiResults(filtered);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="ai-engine" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-3xl bg-neutral-950/90 border border-white/15 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
        
        {/* Glow Accent Ambient Aura */}
        <div
          className="absolute top-0 right-0 w-96 h-96 opacity-15 blur-3xl pointer-events-none transition-colors duration-700"
          style={{ backgroundColor: activeMood.accentColor }}
        />

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300 mb-2">
              <Bot className="w-4 h-4" style={{ color: activeMood.accentColor }} />
              <span>Hyper-Personalized Recommendation Matrix</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-sans tracking-tight">
              Calibrate Your Anime Parameters
            </h2>
          </div>

          <button
            onClick={() => handleGenerate()}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-black transition-all shadow-xl hover:brightness-110 active:scale-95 disabled:opacity-50"
            style={{
              backgroundColor: activeMood.accentColor,
              boxShadow: `0 0 25px ${activeMood.accentColor}50`,
            }}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Chakra Calibrating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate AI Recommendations</span>
              </>
            )}
          </button>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 border-t border-white/10">
          
          {/* Column 1: Specific Cravings Input & Genres */}
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-300 font-bold mb-2">
                Hyper-Specific Cravings or Trope
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'Masterpiece with beautiful piano music and a bittersweet ending' or 'Cyberpunk dystopian thrillers'"
                rows={3}
                className="w-full bg-neutral-900/90 border border-white/15 rounded-2xl p-3.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/40 font-sans"
              />
            </div>

            {/* Genre Selectors */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-300 font-bold mb-2">
                Target Genres ({selectedGenres.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {availableGenres.map((genre) => {
                  const isSelected = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-white text-black font-bold shadow-md'
                          : 'bg-neutral-900 text-neutral-400 border border-white/10 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                      <span>{genre}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2: Episode Length & Format */}
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-neutral-300 font-bold mb-2">
                Episode Length Preference
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'Any', label: 'Any Length' },
                  { id: 'Quick Watch (< 12 EP / Movie)', label: 'Quick Movie / OVA' },
                  { id: 'Weekend Binge (12-24 EP)', label: '12-24 Ep Weekend' },
                  { id: 'Epic Saga (25+ EP)', label: 'Long Epic Saga' },
                ].map((pref) => (
                  <button
                    key={pref.id}
                    onClick={() => setEpisodePref(pref.id)}
                    className={`p-3 rounded-2xl text-xs font-medium border text-left transition-all ${
                      episodePref === pref.id
                        ? 'bg-neutral-800 text-white font-bold border-white/40 shadow-lg'
                        : 'bg-neutral-900/60 text-neutral-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {pref.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 3: Intensity Level Gauges */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-bold">
                Content Intensity Gauges
              </label>
              <span className="text-[10px] text-neutral-500 font-mono">Scale 1-10</span>
            </div>

            {/* Romance Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-neutral-300 font-sans">
                <span>Romance Level</span>
                <span className="font-mono text-pink-400 font-bold">{intensity.romance}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={intensity.romance}
                onChange={(e) => setIntensity({ ...intensity, romance: parseInt(e.target.value) })}
                className="w-full accent-pink-500 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
              />
            </div>

            {/* Horror Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-neutral-300 font-sans">
                <span>Horror & Gore</span>
                <span className="font-mono text-red-400 font-bold">{intensity.horror}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={intensity.horror}
                onChange={(e) => setIntensity({ ...intensity, horror: parseInt(e.target.value) })}
                className="w-full accent-red-500 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
              />
            </div>

            {/* Psychological Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-neutral-300 font-sans">
                <span>Psychological Depth</span>
                <span className="font-mono text-purple-400 font-bold">{intensity.psychological}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={intensity.psychological}
                onChange={(e) => setIntensity({ ...intensity, psychological: parseInt(e.target.value) })}
                className="w-full accent-purple-500 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
              />
            </div>

            {/* Violence Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-neutral-300 font-sans">
                <span>Violence Level</span>
                <span className="font-mono text-orange-400 font-bold">{intensity.violence}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={intensity.violence}
                onChange={(e) => setIntensity({ ...intensity, violence: parseInt(e.target.value) })}
                className="w-full accent-orange-500 bg-neutral-800 rounded-lg cursor-pointer h-1.5"
              />
            </div>
          </div>
        </div>

        {/* AI Insight Note & Results Display */}
        {aiInsight && (
          <div className="mt-8 p-4 rounded-2xl bg-neutral-900 border border-white/15 flex items-start gap-3">
            <Bot className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-neutral-200 font-sans leading-relaxed">
              <span className="font-bold text-white">AI Vibe Analysis: </span>
              {aiInsight}
            </p>
          </div>
        )}

        {/* AI Results Grid */}
        {aiResults && aiResults.length > 0 && (
          <div className="mt-10 pt-8 border-t border-white/10 space-y-6">
            <h3 className="text-xl font-bold text-white font-sans flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>AI Crated Recommendations ({aiResults.length} Matched)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiResults.map((item, idx) => {
                // Find matching item in local dataset or render generated card
                const matchedLocal = allAnime.find((a) => a.title.toLowerCase().includes(item.title?.toLowerCase() || ''));
                const displayAnime: AnimeItem = matchedLocal || {
                  id: `ai-${idx}`,
                  title: item.title || 'Recommended Anime',
                  englishTitle: item.englishTitle || item.title,
                  japaneseTitle: item.japaneseTitle || '',
                  coverImage: item.coverImage || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop',
                  bannerImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
                  description: item.whyRecommended || item.synopsis || '',
                  synopsis: item.synopsis || item.whyRecommended || '',
                  score: item.score || 8.8,
                  episodes: item.episodes || 12,
                  durationPerEp: 24,
                  format: item.format || 'TV',
                  status: 'Finished',
                  year: item.year || 2023,
                  genres: item.genres || ['Action', 'Fantasy'],
                  studios: [item.studio || 'Madhouse'],
                  moods: [activeMood.id],
                  intensityRatings: item.intensityRating || { romance: 5, horror: 3, psychological: 5, violence: 5, fanService: 1 },
                  characters: [],
                  streamingLinks: [{ platform: 'Crunchyroll', url: 'https://www.crunchyroll.com', icon: 'Crunchyroll' }],
                  trailerYoutubeId: item.trailerYoutubeId || 'qgQunED06yE',
                  vibeKeywords: item.vibeKeywords || ['Masterpiece', 'AI Matched'],
                  matchPercentage: item.matchPercentage || 98 - idx * 2,
                  whyRecommended: item.whyRecommended,
                  moodFitTagline: item.moodFitTagline,
                };

                return (
                  <div
                    key={displayAnime.id}
                    onClick={() => onSelectAnime(displayAnime)}
                    className="group rounded-2xl bg-neutral-900 border border-white/15 p-4 hover:border-white/40 transition-all cursor-pointer hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span
                          className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold text-black uppercase"
                          style={{ backgroundColor: activeMood.accentColor }}
                        >
                          {item.matchPercentage || 98 - idx * 3}% Soul Match
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-400">
                          ★ {displayAnime.score}
                        </span>
                      </div>

                      <div className="flex gap-3">
                        <img
                          src={displayAnime.coverImage}
                          alt={displayAnime.title}
                          className="w-16 h-24 rounded-xl object-cover shrink-0 border border-white/10"
                        />
                        <div>
                          <h4 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-1">
                            {displayAnime.title}
                          </h4>
                          <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
                            {displayAnime.studios[0]} • {displayAnime.episodes} Episodes
                          </p>
                          <p className="text-xs text-neutral-300 font-sans italic line-clamp-2 mt-1.5">
                            "{item.moodFitTagline || displayAnime.vibeKeywords.join(' • ')}"
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed border-t border-white/5 pt-2">
                        {item.whyRecommended || displayAnime.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                      <span>Click for Full Cinematic View</span>
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
