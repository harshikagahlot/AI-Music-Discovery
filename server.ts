import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  InterpretRequest,
  InterpretResponse,
  RecommendRequest,
  RecommendResponse,
  TrackRecommendation,
} from './src/types/music.ts';
import { fallbackInterpret, fallbackRecommend } from './src/server/fallbackEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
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

const AI_TIMEOUT_MS = 4500;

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

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
});

app.post('/api/interpret', async (req: Request, res: Response) => {
  const body = req.body as Partial<InterpretRequest>;
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const selectedMoodChips = Array.isArray(body.selectedMoodChips)
    ? body.selectedMoodChips.filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
    : [];

  if (!prompt && selectedMoodChips.length === 0) {
    res.status(400).json({ error: 'Please describe the music you want or select at least one mood.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    const fallback = fallbackInterpret(
      { prompt, selectedMoodChips },
      'Live AI is not configured right now — showing smart local interpretation.'
    );
    res.json(fallback);
    return;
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
    const result: InterpretResponse = {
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
    };
    res.json(result);
  } catch (err) {
    console.error('Gemini /api/interpret error:', err);
    const fallback = fallbackInterpret(
      { prompt, selectedMoodChips },
      'AI took too long or was unavailable — showing smart local interpretation.'
    );
    res.json(fallback);
  }
});

app.post('/api/recommend', async (req: Request, res: Response) => {
  const body = req.body as Partial<RecommendRequest>;
  if (!body.preferences) {
    res.status(400).json({ error: 'Missing music preferences.' });
    return;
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
    const fallback = fallbackRecommend(
      recommendReq,
      'Live AI is not configured right now — showing curated offline recommendations.'
    );
    res.json(fallback);
    return;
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

    const result: RecommendResponse = {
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
    };

    res.json(result);
  } catch (err) {
    console.error('Gemini /api/recommend error:', err);
    const fallback = fallbackRecommend(
      recommendReq,
      'Could not reach live AI right now — showing curated offline tracks. You can retry with AI anytime.'
    );
    res.json(fallback);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sound / Space server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
