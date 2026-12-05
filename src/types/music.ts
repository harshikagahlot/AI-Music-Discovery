export type EnergyLevel = 'Low' | 'Medium' | 'High';
export type TempoLevel = 'Slow' | 'Mid-tempo' | 'Upbeat';
export type VocalsPreference = 'Any' | 'Vocals' | 'Instrumental' | 'Soft vocals';
export type ArtworkTheme = 'nocturne' | 'acoustic' | 'electric' | 'rainy' | 'dreamy';

export interface MusicPreferences {
  moods: string[];
  energy: EnergyLevel;
  tempo: TempoLevel;
  vocals: VocalsPreference;
  genre: string;
  languageOrRegion?: string;
  context?: string;
  restrictions?: string;
}

export interface InterpretRequest {
  prompt: string;
  selectedMoodChips: string[];
}

export interface InterpretResponse {
  preferences: MusicPreferences;
  interpretationSummary: string;
  source: 'gemini' | 'fallback';
  notice?: string;
}

export interface TrackRecommendation {
  id: string;
  title: string;
  artist: string;
  genreOrMoodLabel: string;
  explanation: string;
  isVerifiedReal: boolean;
  artworkTheme: ArtworkTheme;
  durationSeconds: number;
  bpmEstimate?: number;
}

export interface RecommendRequest {
  originalPrompt: string;
  preferences: MusicPreferences;
  refinementInstruction?: string;
  previousTracks?: Array<{ title: string; artist: string }>;
  refinementHistory?: string[];
  isPreferenceUpdate?: boolean;
}

export interface RecommendResponse {
  vibeSummary: string;
  changeExplanation?: string;
  tracks: TrackRecommendation[];
  source: 'gemini' | 'fallback';
  notice?: string;
}

export type AppScreen = 'discover' | 'preferences' | 'recommendations' | 'nowPlaying';
