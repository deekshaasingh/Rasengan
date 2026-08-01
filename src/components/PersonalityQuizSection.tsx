import React, { useState } from 'react';
import { HelpCircle, Sparkles, Check, RefreshCw, ArrowRight, Bot } from 'lucide-react';
import { AnimeItem, MoodConfig, QuizQuestion, QuizResult } from '../types';
import { analyzePersonalityQuiz } from '../server/services/ai';
import { saveQuizResult } from '../server/services/storage';

interface PersonalityQuizSectionProps {
  activeMood: MoodConfig;
  allAnime: AnimeItem[];
  onSelectAnime: (anime: AnimeItem) => void;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'In a dystopian futuristic Tokyo, what is your role?',
    japaneseSubtitle: '未来の役割',
    options: [
      { label: 'Rogue Hacker / Cyberpunk Netrunner', description: 'Jacked into the grid searching for hidden truths.', moodAffinity: 'dark', icon: '💻' },
      { label: 'Undercover Detective investigating time paradoxes', description: 'Solving crime with logic and obsession.', moodAffinity: 'mind-bending', icon: '🕵️' },
      { label: 'Exiled Blade Master protecting the weak', description: 'High-stakes sakuga katana battles.', moodAffinity: 'hyped', icon: '⚔️' },
      { label: 'Quiet Ramen Shop Owner playing jazz', description: 'Cozy sanctuary for weary travelers.', moodAffinity: 'cozy', icon: '🍜' },
    ],
  },
  {
    id: 2,
    question: 'How do you handle a rainy Sunday evening?',
    japaneseSubtitle: '雨の休日の過ごし方',
    options: [
      { label: 'Listen to melancholic piano OSTs with hot tea', description: 'Reflecting on life, nostalgia, and lost time.', moodAffinity: 'tearjerker', icon: '🌧️' },
      { label: 'Binge-watch an entire 12-episode anime in one sitting', description: 'Non-stop adrenaline and cliffhangers.', moodAffinity: 'hyped', icon: '🍿' },
      { label: 'Read deep philosophical dark fantasy lore', description: 'Seeking complex morally grey narratives.', moodAffinity: 'dark', icon: '📖' },
      { label: 'Laugh at chaotic memes and absurd comedy', description: 'Pure unhinged brain-rot dopamine.', moodAffinity: 'brain-rot', icon: '🔥' },
    ],
  },
  {
    id: 3,
    question: 'What type of character relationship drives you crazy?',
    japaneseSubtitle: '心惹かれる絆',
    options: [
      { label: 'Enemies-to-lovers with intense yearning', description: 'Bitter rivals who would die for each other.', moodAffinity: 'romantic', icon: '💖' },
      { label: 'Found family brought together by fate', description: 'Warm wholesome bonds that heal trauma.', moodAffinity: 'wholesome', icon: '🌸' },
      { label: 'The tragic hero and their inevitable downfall', description: 'Bittersweet destiny that makes you cry.', moodAffinity: 'tearjerker', icon: '🥀' },
      { label: 'The secret mastermind pulling strings in the shadows', description: 'Unfathomable 4D chess mind games.', moodAffinity: 'mind-bending', icon: '♟️' },
    ],
  },
];

export const PersonalityQuizSection: React.FC<PersonalityQuizSectionProps> = ({
  activeMood,
  allAnime,
  onSelectAnime,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  const handleSelectOption = (questionId: number, option: any) => {
    const updated = { ...answers, [questionId]: option };
    setAnswers(updated);

    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Analyze Quiz Results with Gemini
      submitQuizForAnalysis(updated);
    }
  };

  const submitQuizForAnalysis = async (quizAnswers: Record<number, any>) => {
    setIsAnalyzing(true);
    try {
      const quizRes = await analyzePersonalityQuiz(quizAnswers);
      setResult(quizRes);
      saveQuizResult(quizRes);
    } catch (e) {
      console.error('Quiz analysis error, generating fallback result:', e);
      const fallback: QuizResult = {
        archetype: 'The Wandering Cyber-Samurai',
        japaneseTitle: 'サイバー侍の魂',
        personalitySummary: 'You crave stories with deep philosophical weight, breathtaking visuals, and emotional resonance. You value honor, quiet contemplation, and epic climaxes.',
        topTraits: ['Philosophical', 'Sakuga Lover', 'Bittersweet Cravings'],
        signatureVibeColor: activeMood.accentColor,
        recommendedAnimeTitles: ['Frieren: Beyond Journey\'s End', 'Steins;Gate', 'Cyberpunk: Edgerunners'],
        matchingReason: 'Your choices reflect an appreciation for high-stakes emotion paired with deep character arcs.',
      };
      setResult(fallback);
      saveQuizResult(fallback);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers({});
    setResult(null);
  };

  const question = QUIZ_QUESTIONS[currentStep];

  return (
    <section id="quiz" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="rounded-3xl bg-neutral-950 border border-white/15 p-6 sm:p-10 shadow-2xl relative overflow-hidden text-center">
        
        {/* Glow Aura */}
        <div
          className="absolute -top-20 -left-20 w-80 h-80 opacity-20 blur-3xl pointer-events-none"
          style={{ backgroundColor: activeMood.accentColor }}
        />

        {/* Section Header */}
        <div className="space-y-2 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-white/10 text-xs font-mono text-neutral-300">
            <HelpCircle className="w-4 h-4 text-purple-400" />
            <span>Personality Soul Analyzer • 霊魂診断</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-sans">
            Which Anime Universe Belongs To You?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 font-sans max-w-md mx-auto">
            Answer 3 scenario questions. Rasengan AI will compute your exact anime archetype and soul match.
          </p>
        </div>

        {/* Quiz Steps or Result Reveal */}
        {!result && !isAnalyzing && (
          <div className="space-y-6 text-left max-w-2xl mx-auto">
            
            {/* Progress Bar */}
            <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full transition-all duration-500 rounded-full"
                style={{
                  width: `${((currentStep + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                  backgroundColor: activeMood.accentColor,
                }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
              <span>Question {currentStep + 1} of {QUIZ_QUESTIONS.length}</span>
              <span>{question.japaneseSubtitle}</span>
            </div>

            {/* Question Text */}
            <h3 className="text-lg sm:text-xl font-bold text-white font-sans">
              {question.question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {question.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(question.id, opt)}
                  className="group relative p-4 rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-white/40 text-left transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{opt.icon}</span>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {opt.label}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1">{opt.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Analyzing Loading State */}
        {isAnalyzing && (
          <div className="py-16 space-y-4">
            <Bot className="w-12 h-12 text-cyan-400 mx-auto animate-spin" />
            <h3 className="text-xl font-bold text-white font-sans">Analyzing Soul Frequency...</h3>
            <p className="text-xs text-neutral-400 font-mono">
              Rasengan AI is correlating your responses with 10,000+ anime narratives.
            </p>
          </div>
        )}

        {/* Quiz Result Reveal */}
        {result && (
          <div className="space-y-6 text-left max-w-2xl mx-auto pt-4">
            <div className="p-6 rounded-3xl bg-neutral-900 border border-white/20 space-y-4 relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
                    Your Anime Soul Archetype
                  </span>
                  <h3 className="text-2xl font-black text-white font-sans mt-0.5">
                    {result.archetype}
                  </h3>
                </div>
                <span className="text-sm font-mono text-cyan-400 font-bold bg-neutral-950 px-3 py-1 rounded-full border border-white/10">
                  {result.japaneseTitle}
                </span>
              </div>

              <p className="text-sm text-neutral-300 leading-relaxed font-sans">
                {result.personalitySummary}
              </p>

              {/* Traits */}
              <div className="flex flex-wrap gap-2 pt-2">
                {result.topTraits?.map((trait, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-mono font-bold text-black"
                    style={{ backgroundColor: activeMood.accentColor }}
                  >
                    ✦ {trait}
                  </span>
                ))}
              </div>

              {/* Matches */}
              <div className="pt-4 border-t border-white/10 space-y-2">
                <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-wider font-bold">
                  Recommended Soul Matches:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {result.recommendedAnimeTitles?.map((title, i) => {
                    const matched = allAnime.find((a) => a.title.toLowerCase().includes(title.toLowerCase()));
                    return (
                      <button
                        key={i}
                        onClick={() => matched && onSelectAnime(matched)}
                        className="p-3 rounded-xl bg-neutral-950 border border-white/10 text-xs text-white font-bold text-left hover:border-white/40 transition-colors"
                      >
                        {title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-900 border border-white/15 text-xs text-neutral-300 hover:text-white mx-auto font-mono"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
