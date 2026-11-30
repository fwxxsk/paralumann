export interface IntroCodeToken {
  c: 'obj' | 'fn' | 'pu' | 'str' | 'key' | 'kw' | 'cm';
  s: string;
}

export interface IntroLineConfig {
  at: number;
  code: IntroCodeToken[];
}

export interface KindConfig {
  words: string[];
  col: string;
  amt?: number;
  bpm?: number;
  style?: 'glow' | 'glitch';
  thump?: boolean;
  hearts?: number;
  flash?: number;
  slice?: boolean;
}

export interface EndingScriptRow {
  at: number;
  type?: string;
  print?: string;
  cps?: number;
  cls?: string;
  prompt?: boolean;
  erase?: { after: number; cps: number };
  hit?: { amt?: number; red?: number; col?: string };
  status?: string;
  hearts?: number;
}

export interface SongConfig {
  title: string;
  artist: string;
  audio: string | null;
  start?: number;
  offset?: number;
  shake?: number;
  typos?: boolean;
  colors: {
    accent: string;
    cursor: string;
    keys: string;
    glow: string;
  };
  tabs: string[];
  file: string;
  problems: string;
  intro: IntroLineConfig[];
  kinds: Record<string, KindConfig>;
  decoys: string[];
  beats: Array<[number, number] | number>;
  pulse?: {
    from: number;
    every: number;
    glow?: number;
    until?: number;
    inEnding?: boolean;
  };
  ending: {
    mood: 'happy' | 'sad';
    after: number;
    fadeAt: number;
    powerOffAt: number;
    heartStops?: number;
    script: EndingScriptRow[];
  };
  lrc?: string;
  lrclib?: { artist: string; track: string };
  youtube?: { videoId: string; startAt: number };
}

/**
 * Song configuration for the Lyric Code engine:
 * "Paraluman" by Adie (bridge through final chorus & outro, 3:25.64 -> 5:04.43, 98.79s).
 *
 * Synced to the official studio recording (90 BPM, ~0.6667s per beat).
 * Plays synced YouTube audio (Official Lyric Video) or any drag-and-dropped local audio.mp3;
 * falls back seamlessly to the internal clock if offline.
 */
export const PARALUMAN_SONG: SongConfig = {
  title: 'Paraluman',
  artist: 'Adie',
  audio: 'audio.mp3',
  youtube: {
    videoId: '1ozScYqgUgw',
    startAt: 205.64,
  },
  start: -4.3,
  shake: 0.9,
  typos: true,
  colors: {
    accent: '#ff8fbf',
    cursor: '#ffffff',
    keys: '205,205,228',
    glow: '255,160,205',
  },
  tabs: ['paraluman.js', 'kundiman.ts', 'paraiso.css', 'tadhana.md'],
  file: 'paraluman.js',
  problems: '0 doubts',
  intro: [
    { at: -3.6, code: [{ c: 'cm', s: '/** paraluman.js · adie // kundiman */' }] },
    {
      at: -2.5,
      code: [
        { c: 'kw', s: 'import' },
        { c: 'pu', s: ' { ' },
        { c: 'key', s: 'ikaw' },
        { c: 'pu', s: ' } ' },
        { c: 'kw', s: 'from' },
        { c: 'pu', s: ' ' },
        { c: 'str', s: '"./tadhana"' },
        { c: 'pu', s: ';' },
      ],
    },
    { at: -1.3, code: [{ c: 'cm', s: '// TODO: isayaw ka hanggang sa walang-hanggan' }] },
  ],
  kinds: {
    muse: {
      words: ['paraluman', 'parapapaparaparaluman'],
      col: '255,150,195',
      amt: 0.35,
      bpm: 10,
      style: 'glow',
    },
    destiny: {
      words: ['tadhana', 'himig', 'tumutugma'],
      col: '255,210,165',
      amt: 0.4,
      bpm: 8,
      style: 'glow',
    },
    heart: {
      words: ['mamahalin', 'isasayaw', 'akin'],
      col: '255,70,140',
      amt: 0.45,
      bpm: 14,
      thump: true,
      hearts: 6,
    },
    paradise: {
      words: ['paraiso', 'kundiman', 'aawitan', 'walanghanggan'],
      col: '255,225,240',
      amt: 0.5,
      bpm: 18,
      style: 'glow',
      hearts: 7,
    },
    vow: {
      words: ['magsasawa', 'pababayaan'],
      col: '170,150,255',
      amt: 0.35,
      bpm: 6,
    },
  },
  decoys: [
    'aawitan',
    'akin',
    'atin',
    'awit',
    'bituin',
    'buwan',
    'dadalhin',
    'di_magsasawa',
    'gunita',
    'habambuhay',
    'hanggang_sa',
    'himig',
    'ikaw',
    'inaasahan',
    'isasayaw',
    'kalawakan',
    'kamay',
    'kita',
    'kundiman',
    'langit',
    'ligaya',
    'liwanag',
    'mahika',
    'mahiwaga',
    'mamahalin',
    'mata',
    'nakakabighani',
    'ngiti',
    'oh_paraluman',
    'palagi',
    'pangako',
    'paraiso',
    'paraluman',
    'puso',
    'sinta',
    'tadhana',
    'tibok',
    'tumutugma',
    'walang_hanggan',
  ],
  beats: [
    [0.0, 0.85],
    [2.67, 0.72],
    [4.8, 0.9],
    [7.47, 0.74],
    [10.23, 0.92],
    [12.9, 0.75],
    [15.48, 0.88],
    [18.9, 0.95],
    [23.42, 0.86],
    [29.53, 0.94],
    [34.05, 0.86],
    [40.44, 0.95],
    [44.88, 0.88],
    [56.11, 0.65],
    [61.28, 0.98],
    [66.66, 0.92],
    [72.0, 0.85],
    [77.27, 0.94],
    [82.66, 0.9],
    [87.72, 0.96],
    [95.39, 1.0],
  ],
  pulse: { from: 0.0, every: 0.6667, glow: 0.28, until: 98.79 },
  ending: {
    mood: 'happy',
    after: 3.4,
    fadeAt: 13,
    powerOffAt: 16,
    script: [
      { at: 0.0, type: 'node paraluman.js', cps: 12, cls: 'cmdline', prompt: true },
      {
        at: 2.1,
        print: '? isasayaw mo ba ako hanggang sa walang-hanggan?  (Y/n)',
        cls: 'cmdline',
        hit: { amt: 0.2, red: 0.25, col: '255,150,195' },
        status: '<span class="bad">1 heart waiting</span>',
      },
      { at: 3.9, type: '> palagi', cps: 5, cls: 'ans' },
      {
        at: 6.2,
        print: 'himig ng tadhana: tumutugma na...',
        cls: 'pink',
        hit: { amt: 0.3, red: 0.45, col: '255,110,170' },
        status: '<span class="good" style="color:#ff9cc8">1 paraluman (forever)</span>',
        hearts: 16,
      },
      { at: 7.9, type: '// mamahalin kita hanggang sa walang-hanggan', cps: 9, cls: 'cmt', prompt: true },
    ],
  },
  lrc: [
    "[00:00.00] Pa-pa-para-pa-pa, para-pa-pa-para-Paraluman",
    "[00:04.80] Pa-pa-para-pa-pa, para-pa-pa-para-Paraluman",
    "[00:10.23] Pa-pa-para-pa-pa, para-pa-pa-para-Paraluman",
    "[00:15.48] Pa-pa-para-pa-pa, para-pa-pa-para-Paraluman",
    "[00:18.90] Himig ng tadhana",
    "[00:23.42] Sa atin ay tumutugma na",
    "[00:29.53] Himig ng tadhana",
    "[00:34.05] Sa atin ay tumutugma na",
    "[00:40.44] Himig ng tadhana",
    "[00:44.88] Sa atin ay tumutugma na",
    "[00:56.11] ",
    "[01:01.28] Oh, Paraluman, ika'y akin nang",
    "[01:06.66] Dadalhin sa 'di mo inaasahang paraiso",
    "[01:17.27] Palagi kitang aawitan ng Kundiman",
    "[01:22.66] 'Di magsasawa, 'di ka pababayaan",
    "[01:27.72] Isasayaw kita, mamahalin kita",
    "[01:35.39] Hanggang sa walang-hanggan",
  ].join('\n'),
};
