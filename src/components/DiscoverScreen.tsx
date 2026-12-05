import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Mic, MicOff } from 'lucide-react';

export const MOOD_SUGGESTIONS = [
  'Peaceful',
  'Happy',
  'Melancholic',
  'Energetic',
  'Romantic',
  'Focused',
  'Dreamy',
] as const;

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface DiscoverScreenProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  selectedMoods: string[];
  onToggleMood: (mood: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  errorMessage: string | null;
}

export function DiscoverScreen({
  prompt,
  onPromptChange,
  selectedMoods,
  onToggleMood,
  onSubmit,
  isLoading,
  errorMessage,
}: DiscoverScreenProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setVoiceSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleVoiceToggle = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i]?.[0]?.transcript;
          if (item) chunks.push(item);
        }
        const transcript = chunks.join(' ').trim();
        if (transcript) {
          const next = prompt.trim() ? `${prompt.trim()} ${transcript}` : transcript;
          onPromptChange(next);
          setValidationError(null);
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleDiscoverClick = () => {
    if (!prompt.trim() && selectedMoods.length === 0) {
      setValidationError('Describe what you want to hear or pick a mood below.');
      return;
    }
    setValidationError(null);
    onSubmit();
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden md:overflow-visible">
      <div className="flex-1 overflow-y-auto md:overflow-visible phone-scroll px-4 sm:px-6 pt-4 pb-3 md:py-12 md:flex md:flex-col md:justify-center">
        <div className="w-full max-w-2xl mx-auto">
          <div className="space-y-1.5 sm:space-y-2.5">
            <h1 className="text-[24px] sm:text-[34px] leading-[1.15] font-bold tracking-[-0.02em] text-white text-balance">
              What do you feel like listening to?
            </h1>
            <p className="text-[14px] sm:text-[16px] leading-[1.45] text-[#A5ADA7]">
              Describe the music you&apos;re looking for. We&apos;ll help you discover something new.
            </p>
          </div>

          <div className="mt-4 sm:mt-6">
            <label htmlFor="music-prompt" className="sr-only">
              Describe the music you want to listen to
            </label>
            <div
              onClick={() => textareaRef.current?.focus()}
              className="rounded-2xl bg-[#1B241E] border border-[#344139] focus-within:border-[#1ED760] focus-within:ring-1 focus-within:ring-[#1ED760]/40 transition-colors cursor-text"
            >
              <textarea
                ref={textareaRef}
                id="music-prompt"
                value={prompt}
                onChange={(e) => {
                  onPromptChange(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleDiscoverClick();
                  }
                }}
                rows={3}
                maxLength={400}
                placeholder="Try something like peaceful music for a night drive, but not too slow..."
                className="w-full bg-transparent px-4 pt-3.5 pb-2 text-[15px] leading-[1.45] text-white placeholder:text-[#A5ADA7]/75 resize-none focus:outline-none sm:min-h-[112px]"
              />

              <div className="px-3.5 pb-2.5 flex items-center justify-between gap-2 select-none">
                <span className="text-[12px] text-[#A5ADA7]/80">
                  {isListening ? 'Listening...' : 'Type anything in your own words'}
                </span>

                {voiceSupported ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVoiceToggle();
                    }}
                    className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                      isListening
                        ? 'bg-[#1ED760]/20 text-[#29E58A] border border-[#1ED760]'
                        : 'bg-[#232E27] text-[#A5ADA7] hover:text-white border border-[#344139]'
                    }`}
                    aria-label={isListening ? 'Stop voice input' : 'Use voice input'}
                  >
                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                ) : null}
              </div>
            </div>

            {validationError ? (
              <p role="alert" className="mt-2 text-[13px] font-medium text-[#29E58A]">
                {validationError}
              </p>
            ) : null}

            {errorMessage ? (
              <p
                role="alert"
                className="mt-2 text-[13px] text-amber-300 bg-amber-950/35 border border-amber-700/40 rounded-xl px-3.5 py-2.5"
              >
                {errorMessage}
              </p>
            ) : null}
          </div>

          <section className="mt-4 sm:mt-6" aria-label="Optional mood suggestions">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[13px] font-semibold text-[#A5ADA7]">
                Mood shortcuts <span className="font-normal">(optional)</span>
              </h2>
              {selectedMoods.length > 0 ? (
                <span className="text-[12px] font-medium text-[#29E58A] tabular-nums">
                  {selectedMoods.length} selected
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {MOOD_SUGGESTIONS.map((mood) => {
                const isSelected = selectedMoods.includes(mood);
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => {
                      onToggleMood(mood);
                      if (validationError) setValidationError(null);
                    }}
                    aria-pressed={isSelected}
                    className={`min-h-[40px] sm:min-h-[42px] px-3 sm:px-3.5 py-1.5 rounded-full text-[13.5px] sm:text-[14px] font-medium border transition-colors flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#1ED760] ${
                      isSelected
                        ? 'bg-[#1ED760]/16 border-[#1ED760] text-[#29E58A]'
                        : 'bg-[#1B241E] border-[#344139] text-white hover:bg-[#232E27]'
                    }`}
                  >
                    {isSelected ? <Check size={14} strokeWidth={2.5} /> : null}
                    <span>{mood}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Desktop inline CTA */}
          <div className="hidden md:block mt-8">
            <button
              type="button"
              onClick={handleDiscoverClick}
              disabled={isLoading}
              className="w-full min-h-[52px] rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.99] disabled:opacity-70 text-[#0A0F0C] font-bold text-[16px] flex items-center justify-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Understanding your vibe...</span>
                </>
              ) : (
                <span>Discover music</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile thumb-zone CTA */}
      <div className="md:hidden shrink-0 px-4 pt-2.5 pb-4 bg-[#101512] border-t border-[#344139]/50">
        <button
          type="button"
          onClick={handleDiscoverClick}
          disabled={isLoading}
          className="w-full min-h-[48px] rounded-full bg-[#1ED760] hover:bg-[#29E58A] active:scale-[0.99] disabled:opacity-70 text-[#0A0F0C] font-bold text-[16px] flex items-center justify-center gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1ED760]"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Understanding your vibe...</span>
            </>
          ) : (
            <span>Discover music</span>
          )}
        </button>
      </div>
    </div>
  );
}
