import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  InterpretRequest,
  InterpretResponse,
  RecommendRequest,
  RecommendResponse,
  TrackRecommendation,
} from '../types/music.ts';
import { fallbackInterpret, fallbackRecommend } from '../shared/fallbackEngine.ts';

const AI_TIMEOUT_MS = 4500;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms = AI_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('AI request timed out')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function interpretMusicRequest(
  body: Partial<InterpretRequest>
): Promise<{ status: number; payload: InterpretResponse | { error: string } }> {
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const selectedMoodChips = Array.isArray(body.selectedMoodChips)
    ? body.selectedMoodChips.filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
    : [];

  if (!prompt && selectedMoodChips.length === 0) {
    return {
      status: 400,
      payload: { error: 'Please describe the music you want or select at least one mood.' },
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 200,
      payload: fallbackInterpret(
        { prompt, selectedMoodChips },
        'Live AI is not configured right now — showing smart local interpretation.'
      ),
    };
  }

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: JSON.stringify({
          userDescription: prompt || 'No free-text description provided.',
          selectedMoodShortcuts: selectedMoodChips,
        }),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: [
            'You are a music discovery interpreter for Sound / Space.',
            'Analyze the user description and any optional mood chips they picked.',
            'Respect the user description as the primary source of truth. Never assume a mood or restriction they did not imply.',
            'If they give a nuanced constraint like "peaceful, but not too slow" or "with a little rhythm", reflect that accurately (e.g., tempo: "Mid-tempo", energy: "Low" or "Medium", restrictions: "Not too slow").',
            'If they mention a language, region, or scene (e.g., "Hindi indie", "Japanese jazz fusion"), preserve it in genre and languageOrRegion.',
            'Keep moods to 1-3 concise words and interpretationSummary to 1 short natural sentence.',
          ].join(' '),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              moods: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              energy: {
                type: Type.STRING,
                enum: ['Low', 'Medium', 'High'],
              },
              tempo: {
                type: Type.STRING,
                enum: ['Slow', 'Mid-tempo', 'Upbeat'],
              },
              vocals: {
                type: Type.STRING,
                enum: ['Any', 'Vocals', 'Instrumental', 'Soft vocals'],
              },
              genre: { type: Type.STRING },
              languageOrRegion: { type: Type.STRING },
              context: { type: Type.STRING },
              restrictions: { type: Type.STRING },
              interpretationSummary: { type: Type.STRING },
            },
            required: ['moods', 'energy', 'tempo', 'vocals', 'genre', 'interpretationSummary'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return {
      status: 200,
      payload: {
        preferences: {
          moods: Array.isArray(parsed.moods) && parsed.moods.length > 0 ? parsed.moods.slice(0, 3) : ['Balanced'],
          energy: parsed.energy || 'Medium',
          tempo: parsed.tempo || 'Mid-tempo',
          vocals: parsed.vocals || 'Any',
          genre: parsed.genre || 'Indie & Alternative',
          languageOrRegion: parsed.languageOrRegion || '',
          context: parsed.context || '',
          restrictions: parsed.restrictions || '',
        },
        interpretationSummary:
          parsed.interpretationSummary || 'Tailored your preferences from your description.',
        source: 'gemini',
      },
    };
  } catch (err) {
    console.error('Gemini /api/interpret error:', err);
    return {
      status: 200,
      payload: fallbackInterpret(
        { prompt, selectedMoodChips },
        'AI took too long or was unavailable — showing smart local interpretation.'
      ),
    };
  }
}

export async function recommendMusicTracks(
  body: Partial<RecommendRequest>
): Promise<{ status: number; payload: RecommendResponse | { error: string } }> {
  if (!body.preferences) {
    return { status: 400, payload: { error: 'Missing music preferences.' } };
  }

  const recommendReq: RecommendRequest = {
    originalPrompt: typeof body.originalPrompt === 'string' ? body.originalPrompt : '',
    preferences: body.preferences,
    refinementInstruction:
      typeof body.refinementInstruction === 'string' ? body.refinementInstruction.trim() : undefined,
    previousTracks: Array.isArray(body.previousTracks) ? body.previousTracks : undefined,
    refinementHistory: Array.isArray(body.refinementHistory) ? body.refinementHistory : undefined,
    isPreferenceUpdate: Boolean(body.isPreferenceUpdate),
  };

  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 200,
      payload: fallbackRecommend(
        recommendReq,
        'Live AI is not configured right now — showing curated offline recommendations.'
      ),
    };
  }

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: JSON.stringify({
          originalRequest: recommendReq.originalPrompt,
          currentPreferences: recommendReq.preferences,
          refinementInstruction: recommendReq.refinementInstruction || null,
          earlierRefinements: recommendReq.refinementHistory || [],
          isPreferenceUpdate: recommendReq.isPreferenceUpdate || false,
          avoidRepeatingPreviousTracks: recommendReq.previousTracks || [],
        }),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction: [
            'You are Sound / Space, a concise AI music discovery curator.',
            'Return exactly 6 diverse, relevant songs matching the request, preferences, and any refinement.',
            'Suggest real songs and real artists when confident; never invent fake titles or misattribute artists. Set isVerifiedReal to false only if uncertain.',
            'Keep each explanation to 1 crisp sentence referencing rhythm, vocals, or instrumentation.',
            'Avoid repeating tracks in avoidRepeatingPreviousTracks.',
            'If refinementInstruction or isPreferenceUpdate is set, add a 1-sentence changeExplanation.',
            'Pick artworkTheme from: nocturne, acoustic, electric, rainy, dreamy.',
          ].join(' '),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vibeSummary: { type: Type.STRING },
              changeExplanation: { type: Type.STRING },
              tracks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    artist: { type: Type.STRING },
                    genreOrMoodLabel: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    isVerifiedReal: { type: Type.BOOLEAN },
                    artworkTheme: {
                      type: Type.STRING,
                      enum: ['nocturne', 'acoustic', 'electric', 'rainy', 'dreamy'],
                    },
                    durationSeconds: { type: Type.INTEGER },
                    bpmEstimate: { type: Type.INTEGER },
                  },
                  required: [
                    'title',
                    'artist',
                    'genreOrMoodLabel',
                    'explanation',
                    'isVerifiedReal',
                    'artworkTheme',
                    'durationSeconds',
                  ],
                },
              },
            },
            required: ['vibeSummary', 'tracks'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const rawTracks = Array.isArray(parsed.tracks) ? parsed.tracks : [];
    if (rawTracks.length === 0) {
      throw new Error('Model returned empty tracks array.');
    }

    const tracks: TrackRecommendation[] = rawTracks.slice(0, 8).map((t: Record<string, unknown>, idx: number) => ({
      id: `ai-${Date.now()}-${idx}`,
      title: String(t.title || 'Untitled Discovery'),
      artist: String(t.artist || 'Independent Artist'),
      genreOrMoodLabel: String(t.genreOrMoodLabel || recommendReq.preferences.genre),
      explanation: String(t.explanation || 'Selected to match your current mood and pacing.'),
      isVerifiedReal: typeof t.isVerifiedReal === 'boolean' ? t.isVerifiedReal : true,
      artworkTheme: (['nocturne', 'acoustic', 'electric', 'rainy', 'dreamy'].includes(String(t.artworkTheme))
        ? String(t.artworkTheme)
        : 'nocturne') as TrackRecommendation['artworkTheme'],
      durationSeconds:
        typeof t.durationSeconds === 'number' && t.durationSeconds >= 60 && t.durationSeconds <= 600
          ? Math.round(t.durationSeconds)
          : 214,
      bpmEstimate: typeof t.bpmEstimate === 'number' ? Math.round(t.bpmEstimate) : undefined,
    }));

    return {
      status: 200,
      payload: {
        vibeSummary:
          typeof parsed.vibeSummary === 'string' && parsed.vibeSummary.trim()
            ? parsed.vibeSummary.trim()
            : 'Tailored recommendations matching your request and preferences.',
        changeExplanation:
          typeof parsed.changeExplanation === 'string' && parsed.changeExplanation.trim()
            ? parsed.changeExplanation.trim()
            : undefined,
        tracks,
        source: 'gemini',
      },
    };
  } catch (err) {
    console.error('Gemini /api/recommend error:', err);
    return {
      status: 200,
      payload: fallbackRecommend(
        recommendReq,
        'Could not reach live AI right now — showing curated offline tracks. You can retry with AI anytime.'
      ),
    };
  }
}
