import { Bookmark, Play, X } from 'lucide-react';
import type { TrackRecommendation } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

interface SavedSheetProps {
  isOpen: boolean;
  savedTracks: TrackRecommendation[];
  onClose: () => void;
  onPlayTrack: (track: TrackRecommendation) => void;
  onRemoveTrack: (track: TrackRecommendation) => void;
}

export function SavedSheet({
  isOpen,
  savedTracks,
  onClose,
  onPlayTrack,
  onRemoveTrack,
}: SavedSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end sm:items-center sm:justify-center bg-black/65 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Saved tracks from this session"
    >
      <div
        className="flex-1 sm:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#1B241E] border-t sm:border border-[#344139] max-h-[78dvh] flex flex-col overflow-hidden shadow-2xl">
        <div className="pt-3 pb-1 flex justify-center sm:hidden">
          <div className="w-10 h-1 rounded-full bg-[#344139]" />
        </div>
        <div className="px-5 py-3 flex items-center justify-between border-b border-[#344139]/70">
          <div>
            <h2 className="text-[17px] font-bold text-white">Saved in this session</h2>
            <p className="text-[12.5px] text-[#A5ADA7] tabular-nums">
              {savedTracks.length} {savedTracks.length === 1 ? 'track' : 'tracks'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved tracks"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#A5ADA7] hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto phone-scroll p-4 space-y-2.5">
          {savedTracks.length === 0 ? (
            <p className="text-center py-8 text-[14px] text-[#A5ADA7]">
              No saved tracks yet. Tap Save on any recommendation to keep it handy here.
            </p>
          ) : (
            savedTracks.map((track) => (
              <div
                key={track.id}
                className="rounded-2xl bg-[#232E27] border border-[#344139] p-3 flex items-center gap-3"
              >
                <TrackArtwork
                  theme={track.artworkTheme}
                  title={track.title}
                  className="w-11 h-11 rounded-xl shrink-0"
                  iconSize={18}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-bold text-white truncate">{track.title}</p>
                  <p className="text-[13px] text-[#A5ADA7] truncate">{track.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onPlayTrack(track);
                    onClose();
                  }}
                  aria-label={`Play ${track.title}`}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#1ED760] text-[#0A0F0C] flex items-center justify-center"
                >
                  <Play size={16} className="fill-current ml-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTrack(track)}
                  aria-label={`Remove ${track.title} from saved`}
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#1B241E] border border-[#344139] text-[#29E58A] flex items-center justify-center"
                >
                  <Bookmark size={16} className="fill-[#1ED760] text-[#1ED760]" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
