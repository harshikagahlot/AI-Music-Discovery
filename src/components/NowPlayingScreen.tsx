import { Bookmark, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import type { TrackRecommendation } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface NowPlayingScreenProps {
  track: TrackRecommendation;
  isPlaying: boolean;
  elapsedSeconds: number;
  isSaved: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleSave: () => void;
  onBackToRecommendations: () => void;
}

export function NowPlayingScreen({
  track,
  isPlaying,
  elapsedSeconds,
  isSaved,
  hasPrevious,
  hasNext,
  onTogglePlay,
  onSeek,
  onPrevious,
  onNext,
  onToggleSave,
  onBackToRecommendations,
}: NowPlayingScreenProps) {
  const duration = Math.max(60, track.durationSeconds);
  const progressPercent = Math.min(100, Math.max(0, (elapsedSeconds / duration) * 100));

  return (
    <div className="flex-1 overflow-y-auto md:overflow-visible phone-scroll px-4 sm:px-6 pt-3 pb-4 md:py-10 flex flex-col justify-between md:justify-center">
      <div className="w-full max-w-4xl mx-auto flex-1 md:flex-none flex flex-col justify-between md:grid md:grid-cols-12 md:gap-10 md:items-center">
        {/* Album Art Visual */}
        <div className="md:col-span-5 flex justify-center">
          <TrackArtwork
            theme={track.artworkTheme}
            title={track.title}
            className="w-[min(46vw,200px)] sm:w-[240px] md:w-full md:max-w-[340px] aspect-square rounded-3xl border border-[#344139] shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
            iconSize={48}
          />
        </div>

        {/* Track Details + Controls */}
        <div className="md:col-span-7 space-y-3.5 sm:space-y-5 mt-3 md:mt-0">
          {/* Title, Artist & Save */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-[20px] sm:text-[26px] leading-[1.18] font-bold text-white tracking-tight break-words">
                {track.title}
              </h1>
              <p className="mt-0.5 text-[14.5px] sm:text-[17px] text-[#A5ADA7] break-words">
                {track.artist}
              </p>
              <p className="mt-1 text-[12px] sm:text-[13px] font-medium text-[#29E58A]">
                {track.genreOrMoodLabel}
                {!track.isVerifiedReal ? ' · Illustrative discovery' : ''}
                {track.bpmEstimate ? ` · ~${track.bpmEstimate} BPM` : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from saved tracks' : 'Save track'}
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                isSaved
                  ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A]'
                  : 'bg-[#1B241E] border-[#344139] text-[#A5ADA7] hover:text-white'
              }`}
            >
              <Bookmark size={20} className={isSaved ? 'fill-[#1ED760] text-[#1ED760]' : ''} />
            </button>
          </div>

          {/* Simulated Playback Progress & Controls */}
          <div className="space-y-2.5 sm:space-y-3">
            <div>
              <label htmlFor="track-scrubber" className="sr-only">
                Playback progress
              </label>
              <input
                id="track-scrubber"
                type="range"
                min={0}
                max={duration}
                value={Math.min(duration, elapsedSeconds)}
                onChange={(e) => onSeek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #1ED760 0%, #1ED760 ${progressPercent}%, #344139 ${progressPercent}%, #344139 100%)`,
                }}
                className="soundspace-range w-full h-1.5 rounded-full"
              />
              <div className="mt-1 flex items-center justify-between text-[12px] text-[#A5ADA7] tabular-nums">
                <span>{formatTime(elapsedSeconds)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-6">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!hasPrevious}
                aria-label="Previous track"
                className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-white disabled:text-[#A5ADA7]/35 hover:bg-[#1B241E] transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760]"
              >
                <SkipBack size={20} className="fill-current" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause simulated playback' : 'Play simulated playback'}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.97] text-[#0A0F0C] flex items-center justify-center shadow-lg transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
              >
                {isPlaying ? (
                  <Pause size={22} className="fill-current" />
                ) : (
                  <Play size={22} className="fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="Next track"
                className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-white disabled:text-[#A5ADA7]/35 hover:bg-[#1B241E] transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760]"
              >
                <SkipForward size={20} className="fill-current" />
              </button>
            </div>

            <p className="text-center md:text-left text-[11.5px] sm:text-[12px] text-[#A5ADA7]">
              Simulated playback · No audio stream connected
            </p>
          </div>

          {/* Match Explanation */}
          <div className="rounded-2xl bg-[#1B241E] border border-[#344139] p-3 sm:p-4">
            <p className="text-[11.5px] sm:text-[12px] font-semibold text-[#A5ADA7]">
              Why this fits your vibe
            </p>
            <p className="mt-1 text-[13px] sm:text-[14px] leading-[1.45] text-[#D8DED9]">
              {track.explanation}
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onBackToRecommendations}
              className="w-full md:w-auto md:px-6 min-h-[44px] rounded-full bg-[#232E27] hover:bg-[#2C3A31] border border-[#344139] text-white font-semibold text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760]"
            >
              Back to recommendations
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
