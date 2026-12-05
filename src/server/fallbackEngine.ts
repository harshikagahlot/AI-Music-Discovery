import type {
  ArtworkTheme,
  EnergyLevel,
  InterpretRequest,
  InterpretResponse,
  MusicPreferences,
  RecommendRequest,
  RecommendResponse,
  TempoLevel,
  TrackRecommendation,
  VocalsPreference,
} from '../types/music.ts';

interface FallbackCatalogItem {
  title: string;
  artist: string;
  genreOrMoodLabel: string;
  tags: string[];
  energy: EnergyLevel;
  tempo: TempoLevel;
  vocals: 'Vocals' | 'Instrumental' | 'Soft vocals';
  language: string;
  artworkTheme: ArtworkTheme;
  durationSeconds: number;
  bpmEstimate: number;
  baseDescription: string;
}

const FALLBACK_CATALOG: FallbackCatalogItem[] = [
  // Hindi Indie & South Asian Acoustic / Drive
  {
    title: 'Alag Aasmaan',
    artist: 'Anuv Jain',
    genreOrMoodLabel: 'Hindi Indie · Acoustic',
    tags: ['peaceful', 'hindi', 'indie', 'drive', 'acoustic', 'warm', 'romantic', 'soft'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Soft vocals',
    language: 'Hindi',
    artworkTheme: 'acoustic',
    durationSeconds: 213,
    bpmEstimate: 84,
    baseDescription: 'Gentle acoustic guitar and intimate Hindi vocals create an unhurried, reflective calm.',
  },
  {
    title: 'Kasoor',
    artist: 'Prateek Kuhad',
    genreOrMoodLabel: 'Hindi Indie · Mid-tempo',
    tags: ['peaceful', 'happy', 'hindi', 'indie', 'drive', 'rhythm', 'warm', 'romantic'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Vocals',
    language: 'Hindi',
    artworkTheme: 'dreamy',
    durationSeconds: 198,
    bpmEstimate: 104,
    baseDescription: 'Breezy strumming and a steady, uplifting pulse keep things peaceful without feeling sleepy.',
  },
  {
    title: 'Udd Gaye',
    artist: 'Ritviz',
    genreOrMoodLabel: 'Hindi Electronic · Indie',
    tags: ['hindi', 'indie', 'energetic', 'happy', 'drive', 'rhythm', 'upbeat', 'electronic'],
    energy: 'High',
    tempo: 'Upbeat',
    vocals: 'Vocals',
    language: 'Hindi',
    artworkTheme: 'electric',
    durationSeconds: 181,
    bpmEstimate: 118,
    baseDescription: 'Crisp electronic percussion blended with melodic Hindi vocals gives a buoyant forward motion.',
  },
  {
    title: 'Kho Gaye Hum Kahan',
    artist: 'Jasleen Royal & Prateek Kuhad',
    genreOrMoodLabel: 'Hindi Indie · Dreamy',
    tags: ['peaceful', 'dreamy', 'hindi', 'indie', 'drive', 'night', 'melancholic', 'soft'],
    energy: 'Low',
    tempo: 'Mid-tempo',
    vocals: 'Soft vocals',
    language: 'Hindi',
    artworkTheme: 'nocturne',
    durationSeconds: 224,
    bpmEstimate: 94,
    baseDescription: 'Soft dual vocals over a gentle rhythmic bed suit quiet night drives and wandering thoughts.',
  },
  {
    title: 'Riha',
    artist: 'Anuv Jain',
    genreOrMoodLabel: 'Hindi Indie · Folk',
    tags: ['peaceful', 'melancholic', 'hindi', 'indie', 'acoustic', 'focused', 'calm'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Soft vocals',
    language: 'Hindi',
    artworkTheme: 'rainy',
    durationSeconds: 266,
    bpmEstimate: 78,
    baseDescription: 'Minimalist acoustic fingerpicking leaves generous space around hushed, soothing vocals.',
  },
  {
    title: 'Faasle',
    artist: 'Kaavish',
    genreOrMoodLabel: 'Urdu / Hindi Indie · Soulful',
    tags: ['melancholic', 'peaceful', 'hindi', 'urdu', 'indie', 'romantic', 'night', 'drive'],
    energy: 'Low',
    tempo: 'Mid-tempo',
    vocals: 'Soft vocals',
    language: 'Hindi',
    artworkTheme: 'nocturne',
    durationSeconds: 288,
    bpmEstimate: 90,
    baseDescription: 'Velvety basslines and restrained percussion carry a serene, late-evening emotional warmth.',
  },
  {
    title: 'Noor',
    artist: 'When Chai Met Toast',
    genreOrMoodLabel: 'Indian Indie · Folk Pop',
    tags: ['happy', 'peaceful', 'hindi', 'indie', 'acoustic', 'rhythm', 'warm', 'drive'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Vocals',
    language: 'Hindi',
    artworkTheme: 'acoustic',
    durationSeconds: 205,
    bpmEstimate: 108,
    baseDescription: 'Warm acoustic textures and an easy groove deliver bright, grounded positivity.',
  },

  // Night Drive / Electronic / Mid-tempo Rhythm
  {
    title: 'Nightcall',
    artist: 'Kavinsky',
    genreOrMoodLabel: 'Synthwave · Nocturnal',
    tags: ['night', 'drive', 'electronic', 'dreamy', 'rhythm', 'energetic', 'dark'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'nocturne',
    durationSeconds: 258,
    bpmEstimate: 91,
    baseDescription: 'Analog synth pulses and a hypnotic mid-tempo beat built for empty late-night roads.',
  },
  {
    title: 'Midnight City',
    artist: 'M83',
    genreOrMoodLabel: 'Dream Pop · Electronic',
    tags: ['energetic', 'dreamy', 'drive', 'night', 'upbeat', 'electronic', 'happy'],
    energy: 'High',
    tempo: 'Upbeat',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'electric',
    durationSeconds: 243,
    bpmEstimate: 105,
    baseDescription: 'Shimmering synth hooks and driving drums bring cinematic momentum to any night journey.',
  },
  {
    title: 'Intro',
    artist: 'The xx',
    genreOrMoodLabel: 'Minimal Indie · Instrumental',
    tags: ['focused', 'peaceful', 'instrumental', 'night', 'drive', 'dreamy', 'rhythm', 'no vocals'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'nocturne',
    durationSeconds: 127,
    bpmEstimate: 100,
    baseDescription: 'Clean reverberant guitar and a steady heartbeat kick keep focus sharp without any vocals.',
  },
  {
    title: 'Kiara',
    artist: 'Bonobo',
    genreOrMoodLabel: 'Downtempo · Instrumental',
    tags: ['focused', 'peaceful', 'instrumental', 'electronic', 'rhythm', 'drive', 'no vocals'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'electric',
    durationSeconds: 230,
    bpmEstimate: 106,
    baseDescription: 'Crisp organic percussion and warm string samples maintain a calm yet propulsive groove.',
  },
  {
    title: 'Kusanagi',
    artist: 'ODESZA',
    genreOrMoodLabel: 'Ambient Electronic · Instrumental',
    tags: ['peaceful', 'dreamy', 'instrumental', 'focused', 'study', 'relax', 'no vocals'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'dreamy',
    durationSeconds: 208,
    bpmEstimate: 82,
    baseDescription: 'Soft analog pads and delicate textured beats float gently without demanding attention.',
  },
  {
    title: 'Awake',
    artist: 'Tycho',
    genreOrMoodLabel: 'Chillwave · Instrumental',
    tags: ['focused', 'peaceful', 'dreamy', 'instrumental', 'drive', 'rhythm', 'study', 'no vocals'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'dreamy',
    durationSeconds: 283,
    bpmEstimate: 112,
    baseDescription: 'Sunlit guitar arpeggios and crisp live drums balance calm clarity with steady forward momentum.',
  },

  // Peaceful / Acoustic / Melancholic / Dreamy / Romantic
  {
    title: 'Holocene',
    artist: 'Bon Iver',
    genreOrMoodLabel: 'Indie Folk · Atmospheric',
    tags: ['peaceful', 'melancholic', 'dreamy', 'acoustic', 'focused', 'calm'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Soft vocals',
    language: 'English',
    artworkTheme: 'rainy',
    durationSeconds: 336,
    bpmEstimate: 74,
    baseDescription: 'Layered acoustic guitars and fragile falsetto evoke wide, reflective quiet.',
  },
  {
    title: 'Space Song',
    artist: 'Beach House',
    genreOrMoodLabel: 'Dream Pop · Melancholic',
    tags: ['dreamy', 'melancholic', 'peaceful', 'romantic', 'night', 'drive'],
    energy: 'Low',
    tempo: 'Mid-tempo',
    vocals: 'Soft vocals',
    language: 'English',
    artworkTheme: 'dreamy',
    durationSeconds: 320,
    bpmEstimate: 74,
    baseDescription: 'Gliding slide guitar and hazy organ chords create a weightless, bittersweet atmosphere.',
  },
  {
    title: 'Dreams',
    artist: 'Fleetwood Mac',
    genreOrMoodLabel: 'Classic Soft Rock · Groove',
    tags: ['peaceful', 'dreamy', 'drive', 'rhythm', 'happy', 'familiar', 'classic'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'nocturne',
    durationSeconds: 257,
    bpmEstimate: 120,
    baseDescription: 'An iconic, unshakeable bass-and-drum groove paired with breezy, timeless vocals.',
  },
  {
    title: 'Electric Feel',
    artist: 'MGMT',
    genreOrMoodLabel: 'Indie Pop · Groovy',
    tags: ['happy', 'energetic', 'upbeat', 'rhythm', 'groove', 'workout', 'familiar'],
    energy: 'High',
    tempo: 'Upbeat',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'electric',
    durationSeconds: 229,
    bpmEstimate: 103,
    baseDescription: 'Playful synth bass and crisp, bouncy percussion bring instant upbeat energy.',
  },
  {
    title: 'Japanese Denim',
    artist: 'Daniel Caesar',
    genreOrMoodLabel: 'R&B Soul · Romantic',
    tags: ['romantic', 'peaceful', 'melancholic', 'soul', 'soft', 'night'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Soft vocals',
    language: 'English',
    artworkTheme: 'acoustic',
    durationSeconds: 270,
    bpmEstimate: 76,
    baseDescription: 'Warm electric guitar and unhurried soulful vocals set an intimate, romantic tone.',
  },
  {
    title: 'Nuvole Bianche',
    artist: 'Ludovico Einaudi',
    genreOrMoodLabel: 'Modern Classical · Piano',
    tags: ['peaceful', 'focused', 'instrumental', 'melancholic', 'piano', 'study', 'no vocals'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'rainy',
    durationSeconds: 357,
    bpmEstimate: 68,
    baseDescription: 'Expressive solo piano phrasing offers serene stillness for deep focus or quiet evenings.',
  },
  {
    title: 'Tadow',
    artist: 'Masego & FKJ',
    genreOrMoodLabel: 'Nu-Jazz · Groovy',
    tags: ['romantic', 'happy', 'rhythm', 'groove', 'mid-tempo', 'night', 'drive'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Soft vocals',
    language: 'English',
    artworkTheme: 'nocturne',
    durationSeconds: 301,
    bpmEstimate: 122,
    baseDescription: 'Smooth saxophone riffs and a laid-back pocket groove feel effortless and magnetic.',
  },
  {
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    genreOrMoodLabel: 'Synth Pop · High Energy',
    tags: ['energetic', 'upbeat', 'drive', 'night', 'workout', 'running', 'familiar'],
    energy: 'High',
    tempo: 'Upbeat',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'electric',
    durationSeconds: 200,
    bpmEstimate: 171,
    baseDescription: 'Fast, relentless synth-pop momentum built for high-energy runs or electric night drives.',
  },
  {
    title: 'Sunset Lover',
    artist: 'Petit Biscuit',
    genreOrMoodLabel: 'Chill Electronic · Instrumental',
    tags: ['happy', 'dreamy', 'peaceful', 'instrumental', 'rhythm', 'drive', 'no vocals'],
    energy: 'Medium',
    tempo: 'Mid-tempo',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'dreamy',
    durationSeconds: 237,
    bpmEstimate: 91,
    baseDescription: 'Warm vocal chops and buoyant tropical-leaning synths keep the mood light and moving.',
  },
  {
    title: 'River Flows in You',
    artist: 'Yiruma',
    genreOrMoodLabel: 'Acoustic Piano · Instrumental',
    tags: ['peaceful', 'romantic', 'focused', 'instrumental', 'study', 'piano', 'no vocals'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Instrumental',
    language: 'Instrumental',
    artworkTheme: 'rainy',
    durationSeconds: 188,
    bpmEstimate: 72,
    baseDescription: 'Flowing piano melodies provide gentle structure for studying, reading, or unwinding.',
  },
  {
    title: 'Motion Picture Soundtrack',
    artist: 'Radiohead',
    genreOrMoodLabel: 'Art Rock · Melancholic',
    tags: ['melancholic', 'dreamy', 'rainy', 'sad', 'emotional', 'night'],
    energy: 'Low',
    tempo: 'Slow',
    vocals: 'Soft vocals',
    language: 'English',
    artworkTheme: 'rainy',
    durationSeconds: 200,
    bpmEstimate: 70,
    baseDescription: 'Harp swells and aching vocals capture quiet, cinematic melancholy.',
  },
  {
    title: 'Get Lucky',
    artist: 'Daft Punk feat. Pharrell Williams',
    genreOrMoodLabel: 'Nu-Disco · Funk Pop',
    tags: ['happy', 'energetic', 'upbeat', 'groove', 'rhythm', 'familiar', 'dance'],
    energy: 'High',
    tempo: 'Upbeat',
    vocals: 'Vocals',
    language: 'English',
    artworkTheme: 'electric',
    durationSeconds: 248,
    bpmEstimate: 116,
    baseDescription: 'Crisp Nile Rodgers guitar funk and an irresistible groove elevate any upbeat session.',
  },
];

function detectPreferencesFromText(prompt: string, selectedMoodChips: string[]): MusicPreferences {
  const lower = prompt.toLowerCase();

  const moodMap: Array<{ keywords: string[]; mood: string }> = [
    { keywords: ['peaceful', 'calm', 'chill', 'relax', 'quiet', 'serene', 'soothing'], mood: 'Peaceful' },
    { keywords: ['happy', 'uplifting', 'joy', 'bright', 'cheerful', 'fun', 'sunny'], mood: 'Happy' },
    { keywords: ['melancholic', 'sad', 'bittersweet', 'lonely', 'heartbreak', 'blue', 'rainy'], mood: 'Melancholic' },
    { keywords: ['energetic', 'hype', 'workout', 'run', 'gym', 'pump', 'fast', 'party'], mood: 'Energetic' },
    { keywords: ['romantic', 'love', 'intimate', 'sensual', 'date', 'warm'], mood: 'Romantic' },
    { keywords: ['focused', 'focus', 'study', 'work', 'coding', 'read', 'concentrate'], mood: 'Focused' },
    { keywords: ['dreamy', 'hazy', 'ethereal', 'ambient', 'floating', 'spacey', 'night'], mood: 'Dreamy' },
  ];

  const moods = new Set<string>(selectedMoodChips);
  for (const entry of moodMap) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      moods.add(entry.mood);
    }
  }
  if (moods.size === 0) {
    moods.add('Balanced');
  }

  // Energy
  let energy: EnergyLevel = 'Medium';
  if (/(workout|gym|energetic|high energy|intense|party|pump|fast)/.test(lower)) {
    energy = 'High';
  } else if (/(peaceful|calm|sleep|quiet|melancholic|soft|gentle|ambient|slow)/.test(lower) && !/(not too slow|rhythm|upbeat|groove|beat)/.test(lower)) {
    energy = 'Low';
  }

  // Tempo
  let tempo: TempoLevel = 'Mid-tempo';
  if (/(upbeat|fast|high tempo|dance|workout|running)/.test(lower)) {
    tempo = 'Upbeat';
  } else if (/(not too slow|little rhythm|some rhythm|groove|steady beat|mid-tempo|driving)/.test(lower)) {
    tempo = 'Mid-tempo';
  } else if (/(very slow|slow|sleep|ballad|downtempo)/.test(lower)) {
    tempo = 'Slow';
  }

  // Vocals
  let vocals: VocalsPreference = 'Any';
  if (/(no vocals|instrumental|without lyrics|no lyrics|purely instrumental)/.test(lower)) {
    vocals = 'Instrumental';
  } else if (/(soft vocals|gentle vocals|whisper|hushed)/.test(lower)) {
    vocals = 'Soft vocals';
  } else if (/(singing|lyrics|vocals|vocal)/.test(lower)) {
    vocals = 'Vocals';
  }

  // Language / Genre detection
  let languageOrRegion = '';
  let genre = 'Indie & Alternative';

  if (lower.includes('hindi') && lower.includes('indie')) {
    languageOrRegion = 'Hindi';
    genre = 'Hindi Indie';
  } else if (lower.includes('hindi')) {
    languageOrRegion = 'Hindi';
    genre = 'Hindi Contemporary';
  } else if (lower.includes('urdu')) {
    languageOrRegion = 'Urdu / Hindi';
    genre = 'South Asian Indie';
  } else if (lower.includes('lo-fi') || lower.includes('lofi')) {
    genre = 'Lo-fi & Chillhop';
  } else if (lower.includes('jazz')) {
    genre = 'Nu-Jazz & Soul';
  } else if (lower.includes('synth') || lower.includes('electronic')) {
    genre = 'Electronic & Synth';
  } else if (lower.includes('acoustic') || lower.includes('folk')) {
    genre = 'Acoustic & Folk';
  } else if (lower.includes('piano') || lower.includes('classical')) {
    genre = 'Modern Classical';
  } else if (lower.includes('r&b') || lower.includes('soul')) {
    genre = 'R&B & Soul';
  } else if (lower.includes('rock')) {
    genre = 'Indie Rock';
  } else if (moods.has('Dreamy')) {
    genre = 'Dream Pop & Ambient';
  } else if (moods.has('Energetic')) {
    genre = 'Indie Electronic & Pop';
  }

  // Context
  let context = '';
  if (/(long drive|night drive|road trip|driving|drive)/.test(lower)) context = 'Driving';
  else if (/(study|studying|work|coding|focus)/.test(lower)) context = 'Focus & Study';
  else if (/(workout|gym|run|running)/.test(lower)) context = 'Workout';
  else if (/(sleep|bed|unwind|evening|rain)/.test(lower)) context = 'Unwinding';

  // Restrictions
  let restrictions = '';
  if (lower.includes('not too slow')) restrictions = 'Avoid overly slow tracks';
  else if (lower.includes('no vocals') || lower.includes('no lyrics')) restrictions = 'No vocals';

  return {
    moods: Array.from(moods).slice(0, 3),
    energy,
    tempo,
    vocals,
    genre,
    languageOrRegion,
    context,
    restrictions,
  };
}

export function fallbackInterpret(req: InterpretRequest, notice?: string): InterpretResponse {
  const preferences = detectPreferencesFromText(req.prompt, req.selectedMoodChips);
  const moodStr = preferences.moods.join(', ').toLowerCase();
  const contextPart = preferences.context ? ` suited for ${preferences.context.toLowerCase()}` : '';
  const genrePart = preferences.genre ? ` in ${preferences.genre}` : '';

  return {
    preferences,
    interpretationSummary: `Looking for ${moodStr} music${genrePart} with ${preferences.tempo.toLowerCase()} pacing and ${preferences.energy.toLowerCase()} energy${contextPart}.`,
    source: 'fallback',
    notice,
  };
}

export function fallbackRecommend(req: RecommendRequest, notice?: string): RecommendResponse {
  const { preferences, originalPrompt, refinementInstruction, previousTracks = [] } = req;
  const combinedText = `${originalPrompt} ${preferences.genre} ${preferences.languageOrRegion ?? ''} ${preferences.context ?? ''} ${refinementInstruction ?? ''}`.toLowerCase();
  const prevSet = new Set(previousTracks.map((t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}`));

  // Apply refinement shifts locally if fallback is active
  let targetEnergy = preferences.energy;
  let targetTempo = preferences.tempo;
  let targetVocals = preferences.vocals;
  const refineLower = (refinementInstruction ?? '').toLowerCase();

  if (refineLower.includes('upbeat') || refineLower.includes('faster') || refineLower.includes('more energy')) {
    targetEnergy = 'High';
    targetTempo = 'Upbeat';
  } else if (refineLower.includes('less slow') || refineLower.includes('more rhythm')) {
    targetTempo = targetTempo === 'Slow' ? 'Mid-tempo' : 'Upbeat';
    if (targetEnergy === 'Low') targetEnergy = 'Medium';
  }
  if (refineLower.includes('no vocals') || refineLower.includes('instrumental')) {
    targetVocals = 'Instrumental';
  }

  const scored = FALLBACK_CATALOG.map((item) => {
    let score = 0;

    // Avoid repeating previous tracks during refinement when possible
    if (prevSet.has(`${item.title.toLowerCase()}::${item.artist.toLowerCase()}`)) {
      score -= 12;
    }

    // Mood & keyword matching
    for (const m of preferences.moods) {
      if (item.tags.includes(m.toLowerCase())) score += 5;
    }
    for (const tag of item.tags) {
      if (combinedText.includes(tag)) score += 3;
    }

    // Language match
    if (preferences.languageOrRegion && item.language.toLowerCase().includes(preferences.languageOrRegion.toLowerCase())) {
      score += 10;
    }
    if (combinedText.includes('hindi') && item.language === 'Hindi') {
      score += 10;
    }

    // Energy & tempo match
    if (item.energy === targetEnergy) score += 4;
    if (item.tempo === targetTempo) score += 4;

    // Vocals match
    if (targetVocals === 'Instrumental') {
      if (item.vocals === 'Instrumental') score += 10;
      else score -= 8;
    } else if (targetVocals === 'Soft vocals') {
      if (item.vocals === 'Soft vocals') score += 5;
    } else if (targetVocals === 'Vocals') {
      if (item.vocals !== 'Instrumental') score += 3;
    }

    // Acoustic preference in refinement
    if (refineLower.includes('acoustic') && item.tags.includes('acoustic')) {
      score += 8;
    }

    // Different genre nudge
    if (refineLower.includes('different genre') && !item.genreOrMoodLabel.toLowerCase().includes(preferences.genre.toLowerCase())) {
      score += 4;
    }

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const selected = scored.slice(0, 6).map(({ item }, idx): TrackRecommendation => {
    const reasonParts: string[] = [item.baseDescription];
    if (preferences.context) {
      reasonParts.push(`Fits your ${preferences.context.toLowerCase()} vibe with ${item.tempo.toLowerCase()} pacing.`);
    }
    return {
      id: `fb-${idx}-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: item.title,
      artist: item.artist,
      genreOrMoodLabel: item.genreOrMoodLabel,
      explanation: reasonParts.join(' '),
      isVerifiedReal: true,
      artworkTheme: item.artworkTheme,
      durationSeconds: item.durationSeconds,
      bpmEstimate: item.bpmEstimate,
    };
  });

  const moodSummary = preferences.moods.join(' & ').toLowerCase();
  const vibeSummary = `Curated ${preferences.genre || moodSummary} tracks with ${targetTempo.toLowerCase()} pacing and ${targetEnergy.toLowerCase()} energy.`;

  let changeExplanation: string | undefined;
  if (refinementInstruction) {
    changeExplanation = `Adjusted the queue based on "${refinementInstruction}" while keeping your ${moodSummary} mood intact.`;
  } else if (req.isPreferenceUpdate) {
    changeExplanation = `Updated tracks to match your revised ${preferences.moods.join(', ')} · ${targetTempo} · ${targetVocals} preferences.`;
  }

  return {
    vibeSummary,
    changeExplanation,
    tracks: selected,
    source: 'fallback',
    notice,
  };
}
