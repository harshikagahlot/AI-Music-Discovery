import { useState } from 'react';
import { Disc3 } from 'lucide-react';
import type { ArtworkTheme } from '../types/music';

const ARTWORK_MAP: Record<ArtworkTheme, string> = {
  nocturne: '/src/assets/images/art_nocturne_drive_1796465827803.jpg',
  acoustic: '/src/assets/images/art_warm_acoustic_1796465828804.jpg',
  electric: '/src/assets/images/art_electric_pulse_1796465828278.jpg',
  rainy: '/src/assets/images/art_rainy_melancholy_1796465828836.jpg',
  dreamy: '/src/assets/images/art_dreamy_horizon_1796465829742.jpg',
};

const FALLBACK_GRADIENTS: Record<ArtworkTheme, string> = {
  nocturne: 'from-[#1B241E] via-[#131D17] to-[#0D130F]',
  acoustic: 'from-[#2A261E] via-[#1B241E] to-[#121714]',
  electric: 'from-[#163022] via-[#1B241E] to-[#0F1813]',
  rainy: 'from-[#1E2726] via-[#17201C] to-[#101512]',
  dreamy: 'from-[#232E27] via-[#1B241E] to-[#141A16]',
};

interface TrackArtworkProps {
  theme: ArtworkTheme;
  title: string;
  className?: string;
  iconSize?: number;
}

export function TrackArtwork({
  theme,
  title,
  className = '',
  iconSize = 24,
}: TrackArtworkProps) {
  const [failed, setFailed] = useState(false);
  const src = ARTWORK_MAP[theme] || ARTWORK_MAP.nocturne;
  const gradient = FALLBACK_GRADIENTS[theme] || FALLBACK_GRADIENTS.nocturne;

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${gradient} flex items-center justify-center border border-[#344139] ${className}`}
        aria-label={`${title} artwork`}
      >
        <Disc3 size={iconSize} className="text-[#29E58A]/70" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1B241E] ${className}`}>
      <img
        src={src}
        alt={`Atmospheric cover art for ${title}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover scale-[1.06] select-none"
      />
    </div>
  );
}
