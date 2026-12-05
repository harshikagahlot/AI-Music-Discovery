import { useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronRight,
  Loader2,
  Play,
  RefreshCw,
} from 'lucide-react';
import type { MusicPreferences, TrackRecommendation } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

const QUICK_REFINEMENTS = [
  'More upbeat',
  'Less slow',
  'No vocals',
  'More acoustic',
  'Different genre',
  'More familiar artists',
] as const;

interface RecommendationsScreenProps {
  vibeSummary: string;
  changeExplanation?: string;
  preferences: MusicPreferences;
  tracks: TrackRecommendation[];
  source: 'gemini' | 'fallback';
  notice?: string | null;
  savedTrackIds: Set<string>;
  activeTrackId?: string;
  onToggleSave: (track: TrackRecommendation) => void;
  onSelectTrack: (track: TrackRecommendation) => void;
  onChangePreferences: () => void;
  onRefine: (instruction: string) => Promise<boolean>;
  onRetryAi: () => void;
  isLoading: boolean;
  errorMessage: string | null;
}

export function RecommendationsScreen({
  vibeSummary,
  changeExplanation,
  preferences,
  tracks,
  source,
  notice,
  savedTrackIds,
  activeTrackId,
  onToggleSave,
  onSelectTrack,
  onChangePreferences,
  onRefine,
  onRetryAi,
  isLoading,
  errorMessage,
}: RecommendationsScreenProps) {
  const [refineText, setRefineText] = useState('');
  const [selectedRefineChips, setSelectedRefineChips] = useState<string[]>([]);
  const [refineValidation, setRefineValidation] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const toggleRefineChip = (chip: string) => {
    setSelectedRefineChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
    if (refineValidation) setRefineValidation(null);
  };

  const handleUpdateSubmit = async () => {
    const parts: string[] = [];
    if (selectedRefineChips.length > 0) {
      parts.push(selectedRefineChips.join(', '));
    }
    if (refineText.trim()) {
      parts.push(refineText.trim());
    }

    const combinedInstruction = parts.join('. ');
    if (!combinedInstruction) {
      setRefineValidation('Pick a quick adjustment or describe what you want changed.');
      return;
    }

    setRefineValidation(null);
    const ok = await onRefine(combinedInstruction);
    if (ok) {
      setRefineText('');
      setSelectedRefineChips([]);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const preferenceSummaryLine = [
    preferences.moods.join(', '),
    preferences.energy ? `${preferences.energy} energy` : '',
    preferences.tempo,
    preferences.vocals !== 'Any' ? preferences.vocals : '',
    preferences.genre,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto md:overflow-visible phone-scroll px-4 sm:px-6 pt-4 pb-8 md:py-8"
    >
      <div className="w-full max-w-5xl mx-auto">
        {/* Top Vibe Summary + Prominent Change Preferences */}
        <section className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-8">
          <div className="space-y-2 flex-1">
            <h1 className="text-[24px] sm:text-[30px] leading-[1.18] font-bold tracking-[-0.02em] text-white text-balance">
              Made for your vibe
            </h1>
            <p className="text-[14.5px] sm:text-[15.5px] leading-[1.5] text-[#D4DAD5] max-w-2xl">
              {vibeSummary}
            </p>

            {preferenceSummaryLine ? (
              <p className="text-[12.5px] leading-relaxed text-[#A5ADA7]">
                {preferenceSummaryLine}
              </p>
            ) : null}
          </div>

          <div className="md:w-[270px] shrink-0">
            <button
              type="button"
              onClick={onChangePreferences}
              disabled={isLoading}
              className="w-full min-h-[48px] rounded-2xl border-2 border-[#1ED760] bg-[#1ED760]/14 hover:bg-[#1ED760]/22 active:scale-[0.99] px-4 py-2.5 flex items-center justify-between text-[#29E58A] font-bold text-[15px] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
            >
              <span>&#9998; Change preferences</span>
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
        </section>

        {changeExplanation ? (
          <div className="mt-4 rounded-xl bg-[#232E27] border border-[#1ED760]/40 px-3.5 py-2.5">
            <p className="text-[13px] leading-snug text-[#29E58A] font-medium">
              {changeExplanation}
            </p>
          </div>
        ) : null}

        {source === 'fallback' ? (
          <div className="mt-4 rounded-xl bg-[#1B241E] border border-[#344139] px-3.5 py-2.5 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-white">
                Offline fallback recommendations
              </p>
              <p className="text-[12px] text-[#A5ADA7] leading-snug">
                {notice || 'Live AI was unavailable, so these tracks were matched locally.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onRetryAi}
              disabled={isLoading}
              className="min-h-[38px] shrink-0 px-3 rounded-lg bg-[#232E27] hover:bg-[#2C3A31] border border-[#344139] text-[12px] font-semibold text-[#29E58A] flex items-center gap-1.5"
            >
              <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
              <span>Retry AI</span>
            </button>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-amber-950/35 border border-amber-700/40 px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <p className="text-[13px] text-amber-300">{errorMessage}</p>
            <button
              type="button"
              onClick={onRetryAi}
              className="min-h-[36px] shrink-0 px-2.5 rounded-lg bg-amber-900/40 text-amber-200 text-[12px] font-semibold"
            >
              Retry
            </button>
          </div>
        ) : null}

        {/* Recommendations Grid (1-col mobile, 2-col tablet/desktop) */}
        <section className="mt-5" aria-label="Recommended tracks">
          {isLoading ? (
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4"
              aria-busy="true"
              aria-label="Updating recommendations"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#1B241E] border border-[#344139] p-4 animate-pulse space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#232E27]" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-[#232E27]" />
                      <div className="h-3 w-1/2 rounded bg-[#232E27]" />
                    </div>
                  </div>
                  <div className="h-3 w-full rounded bg-[#232E27]" />
                  <div className="h-3 w-4/5 rounded bg-[#232E27]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {tracks.map((track) => {
                const isSaved = savedTrackIds.has(track.id);
                const isActive = activeTrackId === track.id;

                return (
                  <article
                    key={track.id}
                    className={`rounded-2xl bg-[#1B241E] border p-3.5 sm:p-4 flex flex-col justify-between transition-colors ${
                      isActive ? 'border-[#1ED760]' : 'border-[#344139]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <TrackArtwork
                          theme={track.artworkTheme}
                          title={track.title}
                          className="w-12 h-12 rounded-xl shrink-0"
                          iconSize={20}
                        />
                        <div className="min-w-0 flex-1">
                          <h2 className="text-[15.5px] sm:text-[16px] font-bold text-white leading-snug break-words">
                            {track.title}
                          </h2>
                          <p className="text-[13.5px] sm:text-[14px] text-[#A5ADA7] leading-snug break-words">
                            {track.artist}
                          </p>
                          <p className="mt-1 text-[12px] text-[#29E58A]/90 font-medium">
                            {track.genreOrMoodLabel}
                            {!track.isVerifiedReal ? ' · Illustrative discovery' : ''}
                          </p>
                        </div>
                      </div>

                      <p className="mt-2.5 sm:mt-3 text-[13.5px] leading-[1.48] text-[#D8DED9]">
                        {track.explanation}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectTrack(track)}
                        className={`min-h-[44px] flex-1 px-4 rounded-xl font-semibold text-[14px] flex items-center justify-center gap-2 border transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                          isActive
                            ? 'bg-[#1ED760]/18 border-[#1ED760] text-[#29E58A]'
                            : 'bg-[#232E27] hover:bg-[#2B3930] border-[#344139] text-white'
                        }`}
                      >
                        <Play size={15} className="fill-current" />
                        <span>{isActive ? 'Now playing' : 'Play'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(track)}
                        aria-pressed={isSaved}
                        className={`min-h-[44px] px-4 rounded-xl font-semibold text-[14px] flex items-center justify-center gap-1.5 border transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                          isSaved
                            ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A]'
                            : 'bg-transparent hover:bg-[#232E27] border-[#344139] text-[#A5ADA7] hover:text-white'
                        }`}
                      >
                        <Bookmark
                          size={15}
                          className={isSaved ? 'fill-[#1ED760] text-[#1ED760]' : ''}
                        />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Refine Recommendations Section */}
        <section
          className="mt-7 sm:mt-10 pt-6 border-t border-[#344139]/70"
          aria-label="Refine recommendations"
        >
          <div className="max-w-2xl space-y-3.5 sm:space-y-4">
            <div className="space-y-1">
              <h2 className="text-[20px] sm:text-[22px] font-bold text-white tracking-tight">
                Not quite your vibe?
              </h2>
              <p className="text-[13.5px] sm:text-[14px] text-[#A5ADA7]">
                Tell us what to adjust and we&apos;ll update your tracks while keeping what works.
              </p>
            </div>

            <div>
              <label htmlFor="refine-input" className="sr-only">
                Describe how to refine recommendations
              </label>
              <textarea
                id="refine-input"
                rows={2}
                maxLength={300}
                value={refineText}
                onChange={(e) => {
                  setRefineText(e.target.value);
                  if (refineValidation) setRefineValidation(null);
                }}
                placeholder="Try something with more rhythm, fewer vocals, or a different genre..."
                className="w-full rounded-2xl bg-[#1B241E] border border-[#344139] focus:border-[#1ED760] px-4 py-3 text-[14.5px] leading-[1.45] text-white placeholder:text-[#A5ADA7]/75 resize-none focus:outline-none sm:min-h-[88px]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_REFINEMENTS.map((chip) => {
                const active = selectedRefineChips.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleRefineChip(chip)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3 py-1.5 rounded-full text-[13px] font-medium border transition-colors flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                      active
                        ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A]'
                        : 'bg-[#1B241E] border-[#344139] text-white hover:bg-[#232E27]'
                    }`}
                  >
                    {active ? <Check size={13} strokeWidth={2.5} /> : null}
                    <span>{chip}</span>
                  </button>
                );
              })}
            </div>

            {refineValidation ? (
              <p role="alert" className="text-[13px] font-medium text-[#29E58A]">
                {refineValidation}
              </p>
            ) : null}

            <button
              type="button"
              onClick={handleUpdateSubmit}
              disabled={isLoading}
              className="w-full sm:w-auto sm:min-w-[240px] px-7 min-h-[48px] sm:min-h-[50px] rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.99] disabled:opacity-70 text-[#0A0F0C] font-bold text-[15px] flex items-center justify-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Updating recommendations...</span>
                </>
              ) : (
                <span>Update recommendations</span>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
