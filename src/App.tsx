import { useEffect, useMemo, useState } from 'react';
import { MobileShell } from './components/MobileShell';
import { DiscoverScreen } from './components/DiscoverScreen';
import { PreferencesScreen } from './components/PreferencesScreen';
import { RecommendationsScreen } from './components/RecommendationsScreen';
import { NowPlayingScreen } from './components/NowPlayingScreen';
import { SavedSheet } from './components/SavedSheet';
import type {
  AppScreen,
  InterpretResponse,
  MusicPreferences,
  RecommendRequest,
  RecommendResponse,
  TrackRecommendation,
} from './types/music';
import { fallbackInterpret, fallbackRecommend } from './shared/fallbackEngine';

const DEFAULT_PREFERENCES: MusicPreferences = {
  moods: ['Peaceful'],
  energy: 'Medium',
  tempo: 'Mid-tempo',
  vocals: 'Any',
  genre: 'Indie',
  languageOrRegion: '',
  context: '',
  restrictions: '',
};

async function parseJsonSafe<T>(res: Response): Promise<{ ok: boolean; data: T | null }> {
  const text = await res.text();
  if (!text) return { ok: false, data: null };
  try {
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return { ok: false, data: null };
  }
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('discover');

  // Discover state
  const [prompt, setPrompt] = useState('');
  const [selectedMoodChips, setSelectedMoodChips] = useState<string[]>([]);

  // Interpret / Preferences state
  const [preferences, setPreferences] = useState<MusicPreferences>(DEFAULT_PREFERENCES);
  const [interpretationSummary, setInterpretationSummary] = useState('');
  const [interpretSource, setInterpretSource] = useState<'gemini' | 'fallback'>('gemini');
  const [interpretNotice, setInterpretNotice] = useState<string | null>(null);

  // Recommendations state
  const [tracks, setTracks] = useState<TrackRecommendation[]>([]);
  const [vibeSummary, setVibeSummary] = useState('');
  const [changeExplanation, setChangeExplanation] = useState<string | undefined>(undefined);
  const [recommendSource, setRecommendSource] = useState<'gemini' | 'fallback'>('gemini');
  const [recommendNotice, setRecommendNotice] = useState<string | null>(null);
  const [refinementHistory, setRefinementHistory] = useState<string[]>([]);

  // Session saved tracks
  const [savedTracks, setSavedTracks] = useState<TrackRecommendation[]>([]);
  const [isSavedSheetOpen, setIsSavedSheetOpen] = useState(false);

  // Now playing state (simulated playback)
  const [selectedTrack, setSelectedTrack] = useState<TrackRecommendation | null>(null);
  const [isSimPlaying, setIsSimPlaying] = useState(false);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);

  // Loading & error state
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [isRecommending, setIsRecommending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const savedTrackIds = useMemo(
    () => new Set(savedTracks.map((t) => t.id)),
    [savedTracks]
  );

  // Simulated playback timer
  useEffect(() => {
    if (!isSimPlaying || !selectedTrack) return;
    const timer = window.setInterval(() => {
      setPlaybackSeconds((prev) => {
        if (prev + 1 >= selectedTrack.durationSeconds) {
          setIsSimPlaying(false);
          return selectedTrack.durationSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSimPlaying, selectedTrack]);

  const handleToggleMoodChip = (mood: string) => {
    setSelectedMoodChips((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood]
    );
  };

  const applyInterpretData = (data: InterpretResponse) => {
    setPreferences(data.preferences);
    setInterpretationSummary(data.interpretationSummary);
    setInterpretSource(data.source);
    setInterpretNotice(data.notice ?? null);
    setRefinementHistory([]);
    setScreen('preferences');
  };

  const handleInterpretRequest = async () => {
    setIsInterpreting(true);
    setErrorMessage(null);
    const trimmedPrompt = prompt.trim();
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          selectedMoodChips,
        }),
      });
      const parsed = await parseJsonSafe<InterpretResponse & { error?: string }>(res);

      if (res.status === 400 && parsed.ok && parsed.data?.error) {
        throw new Error(parsed.data.error);
      }

      if (!res.ok || !parsed.ok || !parsed.data?.preferences) {
        const fallback = fallbackInterpret(
          { prompt: trimmedPrompt, selectedMoodChips },
          'AI service route was unavailable on this host — showing smart local interpretation.'
        );
        applyInterpretData(fallback);
        return;
      }

      applyInterpretData(parsed.data);
    } catch (err) {
      if (err instanceof Error && err.message.includes('Please describe')) {
        setErrorMessage(err.message);
      } else {
        const fallback = fallbackInterpret(
          { prompt: trimmedPrompt, selectedMoodChips },
          'Could not reach AI service — showing smart local interpretation.'
        );
        applyInterpretData(fallback);
      }
    } finally {
      setIsInterpreting(false);
    }
  };

  const fetchRecommendations = async (options?: {
    refinementInstruction?: string;
    isPreferenceUpdate?: boolean;
  }): Promise<boolean> => {
    setIsRecommending(true);
    setErrorMessage(null);

    const requestPayload: RecommendRequest = {
      originalPrompt: prompt.trim(),
      preferences,
      refinementInstruction: options?.refinementInstruction,
      isPreferenceUpdate: options?.isPreferenceUpdate,
      refinementHistory,
      previousTracks:
        options?.refinementInstruction || options?.isPreferenceUpdate
          ? tracks.map((t) => ({ title: t.title, artist: t.artist }))
          : undefined,
    };

    const applyRecommendData = (data: RecommendResponse) => {
      setTracks(data.tracks);
      setVibeSummary(data.vibeSummary);
      setChangeExplanation(data.changeExplanation);
      setRecommendSource(data.source);
      setRecommendNotice(data.notice ?? null);

      if (options?.refinementInstruction) {
        setRefinementHistory((prev) => [...prev, options.refinementInstruction!]);
      }

      setScreen('recommendations');
    };

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
      });
      const parsed = await parseJsonSafe<RecommendResponse & { error?: string }>(res);

      if (!res.ok || !parsed.ok || !Array.isArray(parsed.data?.tracks)) {
        const fallback = fallbackRecommend(
          requestPayload,
          'AI service route was unavailable on this host — showing curated local tracks.'
        );
        applyRecommendData(fallback);
        return true;
      }

      applyRecommendData(parsed.data);
      return true;
    } catch {
      const fallback = fallbackRecommend(
        requestPayload,
        'Could not reach AI service — showing curated local tracks.'
      );
      applyRecommendData(fallback);
      return true;
    } finally {
      setIsRecommending(false);
    }
  };

  const handleToggleSave = (track: TrackRecommendation) => {
    setSavedTracks((prev) => {
      const exists = prev.some((t) => t.id === track.id);
      if (exists) {
        return prev.filter((t) => t.id !== track.id);
      }
      return [...prev, track];
    });
  };

  const handleSelectTrack = (track: TrackRecommendation) => {
    if (selectedTrack?.id !== track.id) {
      setSelectedTrack(track);
      setPlaybackSeconds(0);
    }
    setIsSimPlaying(true);
    setScreen('nowPlaying');
  };

  const currentTrackIndex = selectedTrack
    ? tracks.findIndex((t) => t.id === selectedTrack.id)
    : -1;

  const handlePreviousTrack = () => {
    if (currentTrackIndex > 0) {
      const prev = tracks[currentTrackIndex - 1];
      setSelectedTrack(prev);
      setPlaybackSeconds(0);
      setIsSimPlaying(true);
    }
  };

  const handleNextTrack = () => {
    if (currentTrackIndex >= 0 && currentTrackIndex < tracks.length - 1) {
      const next = tracks[currentTrackIndex + 1];
      setSelectedTrack(next);
      setPlaybackSeconds(0);
      setIsSimPlaying(true);
    }
  };

  const shellBackConfig = (() => {
    if (screen === 'preferences') {
      return {
        showBack: true,
        backLabel: 'Discover',
        onBack: () => {
          setErrorMessage(null);
          setScreen('discover');
        },
        headerTitle: 'Preferences',
      };
    }
    if (screen === 'recommendations') {
      return {
        showBack: true,
        backLabel: 'New search',
        onBack: () => {
          setErrorMessage(null);
          setScreen('discover');
        },
        headerTitle: 'Sound / Space',
      };
    }
    if (screen === 'nowPlaying') {
      return {
        showBack: true,
        backLabel: 'Recommendations',
        onBack: () => setScreen('recommendations'),
        headerTitle: 'Now Playing',
      };
    }
    return {
      showBack: false,
      backLabel: '',
      onBack: undefined,
      headerTitle: undefined,
    };
  })();

  return (
    <MobileShell
      showBack={shellBackConfig.showBack}
      backLabel={shellBackConfig.backLabel}
      onBack={shellBackConfig.onBack}
      headerTitle={shellBackConfig.headerTitle}
      savedCount={savedTracks.length}
      onOpenSaved={() => setIsSavedSheetOpen(true)}
    >
      {screen === 'discover' ? (
        <DiscoverScreen
          prompt={prompt}
          onPromptChange={setPrompt}
          selectedMoods={selectedMoodChips}
          onToggleMood={handleToggleMoodChip}
          onSubmit={handleInterpretRequest}
          isLoading={isInterpreting}
          errorMessage={errorMessage}
        />
      ) : null}

      {screen === 'preferences' ? (
        <PreferencesScreen
          originalPrompt={prompt}
          interpretationSummary={interpretationSummary}
          preferences={preferences}
          onChangePreferences={setPreferences}
          onShowRecommendations={() =>
            fetchRecommendations({ isPreferenceUpdate: tracks.length > 0 })
          }
          onEditDescription={() => {
            setErrorMessage(null);
            setScreen('discover');
          }}
          isLoading={isRecommending}
          source={interpretSource}
          notice={interpretNotice}
          onRetryInterpretation={handleInterpretRequest}
          errorMessage={errorMessage}
        />
      ) : null}

      {screen === 'recommendations' ? (
        <RecommendationsScreen
          vibeSummary={vibeSummary}
          changeExplanation={changeExplanation}
          preferences={preferences}
          tracks={tracks}
          source={recommendSource}
          notice={recommendNotice}
          savedTrackIds={savedTrackIds}
          activeTrackId={selectedTrack?.id}
          onToggleSave={handleToggleSave}
          onSelectTrack={handleSelectTrack}
          onChangePreferences={() => {
            setErrorMessage(null);
            setScreen('preferences');
          }}
          onRefine={(instruction) =>
            fetchRecommendations({ refinementInstruction: instruction })
          }
          onRetryAi={() => fetchRecommendations({ isPreferenceUpdate: true })}
          isLoading={isRecommending}
          errorMessage={errorMessage}
        />
      ) : null}

      {screen === 'nowPlaying' && selectedTrack ? (
        <NowPlayingScreen
          track={selectedTrack}
          isPlaying={isSimPlaying}
          elapsedSeconds={playbackSeconds}
          isSaved={savedTrackIds.has(selectedTrack.id)}
          hasPrevious={currentTrackIndex > 0}
          hasNext={currentTrackIndex >= 0 && currentTrackIndex < tracks.length - 1}
          onTogglePlay={() => setIsSimPlaying((p) => !p)}
          onSeek={(sec) => setPlaybackSeconds(sec)}
          onPrevious={handlePreviousTrack}
          onNext={handleNextTrack}
          onToggleSave={() => handleToggleSave(selectedTrack)}
          onBackToRecommendations={() => setScreen('recommendations')}
        />
      ) : null}

      <SavedSheet
        isOpen={isSavedSheetOpen}
        savedTracks={savedTracks}
        onClose={() => setIsSavedSheetOpen(false)}
        onPlayTrack={handleSelectTrack}
        onRemoveTrack={handleToggleSave}
      />
    </MobileShell>
  );
}
