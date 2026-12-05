import type { ReactNode } from 'react';
import { ArrowLeft, Bookmark } from 'lucide-react';

interface MobileShellProps {
  children: ReactNode;
  showBack?: boolean;
  backLabel?: string;
  onBack?: () => void;
  headerTitle?: string;
  savedCount?: number;
  onOpenSaved?: () => void;
}

export function MobileShell({
  children,
  showBack = false,
  backLabel = 'Back',
  onBack,
  headerTitle,
  savedCount = 0,
  onOpenSaved,
}: MobileShellProps) {
  return (
    <div
      className="h-dvh md:h-auto md:min-h-dvh w-full bg-[#101512] text-white flex flex-col overflow-hidden md:overflow-visible relative"
      role="application"
      aria-label="Sound / Space Music Discovery"
    >
      <header className="h-12 sm:h-14 shrink-0 sticky top-0 z-30 border-b border-[#344139]/65 bg-[#101512]/95 backdrop-blur-md">
        <div className="h-full w-full max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center min-w-0">
            {showBack && onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] -ml-2 px-2.5 flex items-center gap-1.5 text-[14px] font-medium text-[#A5ADA7] hover:text-white transition-colors rounded-xl focus-visible:outline-2 focus-visible:outline-[#1ED760]"
              >
                <ArrowLeft size={18} strokeWidth={2} />
                <span className="truncate max-w-[180px] sm:max-w-none">{backLabel}</span>
              </button>
            ) : (
              <span className="text-[17px] sm:text-[18px] font-bold tracking-tight text-white whitespace-nowrap">
                Sound <span className="text-[#1ED760]">/</span> Space
              </span>
            )}
          </div>

          {headerTitle && showBack ? (
            <span className="text-[13px] sm:text-[14px] font-medium text-[#A5ADA7] truncate px-2">
              {headerTitle}
            </span>
          ) : null}

          <div className="flex items-center shrink-0">
            {onOpenSaved && savedCount > 0 ? (
              <button
                type="button"
                onClick={onOpenSaved}
                className="min-h-[44px] px-3 -mr-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#29E58A] hover:text-white transition-colors rounded-xl focus-visible:outline-2 focus-visible:outline-[#1ED760]"
                aria-label={`View ${savedCount} saved tracks`}
              >
                <Bookmark size={15} className="fill-[#1ED760] text-[#1ED760]" />
                <span className="tabular-nums whitespace-nowrap">Saved ({savedCount})</span>
              </button>
            ) : (
              <div className="w-6" aria-hidden="true" />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden md:overflow-visible">
        {children}
      </main>
    </div>
  );
}
