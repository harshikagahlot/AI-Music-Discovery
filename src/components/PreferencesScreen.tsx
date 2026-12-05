import { Check, Loader2, RefreshCw } from 'lucide-react';
import type {
  EnergyLevel,
  MusicPreferences,
  TempoLevel,
  VocalsPreference,
} from '../types/music';
import { MOOD_SUGGESTIONS } from './DiscoverScreen';

const ENERGY_OPTIONS: EnergyLevel[] = ['Low', 'Medium', 'High'];
const TEMPO_OPTIONS: TempoLevel[] = ['Slow', 'Mid-tempo', 'Upbeat'];
const VOCALS_OPTIONS: VocalsPreference[] = ['Any', 'Vocals', 'Soft vocals', 'Instrumental'];

interface PreferencesScreenProps {
  originalPrompt: string;
  interpretationSummary: string;
  preferences: MusicPreferences;
  onChangePreferences: (updated: MusicPreferences) => void;
  onShowRecommendations: () => void;
  onEditDescription: () => void;
  isLoading: boolean;
  source: 'gemini' | 'fallback';
  notice?: string | null;
  onRetryInterpretation?: () => void;
  errorMessage: string | null;
}

export function PreferencesScreen({
  originalPrompt,
  interpretationSummary,
  preferences,
  onChangePreferences,
  onShowRecommendations,
  onEditDescription,
  isLoading,
  source,
  notice,
  onRetryInterpretation,
  errorMessage,
}: PreferencesScreenProps) {
  const allMoodChips = Array.from(new Set([...MOOD_SUGGESTIONS, ...preferences.moods]));

  const toggleMood = (mood: string) => {
    const exists = preferences.moods.includes(mood);
    const nextMoods = exists
      ? preferences.moods.filter((m) => m !== mood)
      : [...preferences.moods, mood];
    onChangePreferences({ ...preferences, moods: nextMoods });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden md:overflow-visible">
      <div className="flex-1 overflow-y-auto md:overflow-visible phone-scroll px-4 sm:px-6 pt-4 pb-5 md:py-10">
        <div className="w-full max-w-3xl mx-auto space-y-4 sm:space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[24px] sm:text-[30px] leading-[1.16] font-bold tracking-[-0.02em] text-white text-balance">
              Let&apos;s get your vibe right.
            </h1>
            <p className="text-[14px] sm:text-[15px] leading-[1.45] text-[#A5ADA7]">
              {interpretationSummary}
            </p>
          </div>

          {originalPrompt.trim() ? (
            <div className="rounded-2xl bg-[#1B241E] border border-[#344139] px-4 py-2.5 sm:py-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-[#A5ADA7]">Your request</p>
                <p className="text-[13.5px] sm:text-[14px] text-white leading-snug mt-0.5 break-words">
                  &ldquo;{originalPrompt.trim()}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={onEditDescription}
                className="min-h-[36px] shrink-0 px-2.5 text-[13px] font-semibold text-[#29E58A] hover:text-white transition-colors rounded-lg"
              >
                Edit
              </button>
            </div>
          ) : null}

          {source === 'fallback' && notice ? (
            <div className="rounded-2xl bg-[#232E27] border border-[#344139] px-4 py-2.5 flex items-center justify-between gap-3">
              <p className="text-[12.5px] leading-snug text-[#A5ADA7]">{notice}</p>
              {onRetryInterpretation ? (
                <button
                  type="button"
                  onClick={onRetryInterpretation}
                  className="min-h-[36px] shrink-0 px-2.5 rounded-lg bg-[#1B241E] border border-[#344139] text-[12px] font-semibold text-[#29E58A] flex items-center gap-1"
                >
                  <RefreshCw size={12} />
                  <span>Retry AI</span>
                </button>
              ) : null}
            </div>
          ) : null}

          {errorMessage ? (
            <p
              role="alert"
              className="text-[13px] text-amber-300 bg-amber-950/35 border border-amber-700/40 rounded-xl px-3.5 py-2.5"
            >
              {errorMessage}
            </p>
          ) : null}

          {/* Mood */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[13.5px] sm:text-[14px] font-semibold text-white">Mood</label>
              <span className="text-[12px] text-[#A5ADA7]">Select one or more</span>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {allMoodChips.map((mood) => {
                const selected = preferences.moods.includes(mood);
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => toggleMood(mood)}
                    aria-pressed={selected}
                    className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full text-[13px] sm:text-[13.5px] font-medium border transition-colors flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                      selected
                        ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A]'
                        : 'bg-[#1B241E] border-[#344139] text-white hover:bg-[#232E27]'
                    }`}
                  >
                    {selected ? <Check size={13} strokeWidth={2.5} /> : null}
                    <span>{mood}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Energy */}
            <section className="space-y-2">
              <label className="text-[13.5px] sm:text-[14px] font-semibold text-white block">
                Energy
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#1B241E] border border-[#344139]">
                {ENERGY_OPTIONS.map((option) => {
                  const active = preferences.energy === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onChangePreferences({ ...preferences, energy: option })}
                      aria-pressed={active}
                      className={`min-h-[42px] sm:min-h-[44px] rounded-xl text-[13.5px] sm:text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                        active
                          ? 'bg-[#1ED760] text-[#0A0F0C]'
                          : 'text-[#A5ADA7] hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Tempo */}
            <section className="space-y-2">
              <label className="text-[13.5px] sm:text-[14px] font-semibold text-white block">
                Tempo
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#1B241E] border border-[#344139]">
                {TEMPO_OPTIONS.map((option) => {
                  const active = preferences.tempo === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onChangePreferences({ ...preferences, tempo: option })}
                      aria-pressed={active}
                      className={`min-h-[42px] sm:min-h-[44px] rounded-xl text-[13.5px] sm:text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                        active
                          ? 'bg-[#1ED760] text-[#0A0F0C]'
                          : 'text-[#A5ADA7] hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {/* Vocals */}
            <section className="space-y-2">
              <label className="text-[13.5px] sm:text-[14px] font-semibold text-white block">
                Vocals
              </label>
              <div className="grid grid-cols-2 gap-2">
                {VOCALS_OPTIONS.map((option) => {
                  const active = preferences.vocals === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onChangePreferences({ ...preferences, vocals: option })}
                      aria-pressed={active}
                      className={`min-h-[42px] sm:min-h-[44px] px-3 rounded-xl text-[13.5px] sm:text-[14px] font-medium border transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                        active
                          ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A] font-semibold'
                          : 'bg-[#1B241E] border-[#344139] text-white hover:bg-[#232E27]'
                      }`}
                    >
                      {active ? <Check size={14} strokeWidth={2.5} /> : null}
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Genre / Style */}
            <section className="space-y-2">
              <label htmlFor="pref-genre" className="text-[13.5px] sm:text-[14px] font-semibold text-white block">
                Genre or sound
              </label>
              <input
                id="pref-genre"
                type="text"
                value={preferences.genre}
                onChange={(e) => onChangePreferences({ ...preferences, genre: e.target.value })}
                placeholder="e.g. Hindi Indie, Ambient Electronic, Jazz"
                className="w-full min-h-[44px] rounded-xl bg-[#1B241E] border border-[#344139] focus:border-[#1ED760] px-3.5 text-[14.5px] text-white placeholder:text-[#A5ADA7]/70 focus:outline-none"
              />
              {preferences.languageOrRegion || preferences.context ? (
                <p className="text-[12.5px] text-[#A5ADA7]">
                  {[
                    preferences.languageOrRegion ? `Language: ${preferences.languageOrRegion}` : '',
                    preferences.context ? `Context: ${preferences.context}` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              ) : null}
            </section>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:block pt-2">
            <button
              type="button"
              onClick={onShowRecommendations}
              disabled={isLoading}
              className="w-full min-h-[52px] rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.99] disabled:opacity-70 text-[#0A0F0C] font-bold text-[16px] flex items-center justify-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Finding tracks for you...</span>
                </>
              ) : (
                <span>Show recommendations</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile thumb-zone CTA */}
      <div className="md:hidden shrink-0 px-4 pt-2.5 pb-4 bg-[#101512] border-t border-[#344139]/50">
        <button
          type="button"
          onClick={onShowRecommendations}
          disabled={isLoading}
          className="w-full min-h-[48px] rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.99] disabled:opacity-70 text-[#0A0F0C] font-bold text-[16px] flex items-center justify-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Finding tracks for you...</span>
            </>
          ) : (
            <span>Show recommendations</span>
          )}
        </button>
      </div>
    </div>
  );
}
