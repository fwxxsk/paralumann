import type { SongConfig, IntroCodeToken, EndingScriptRow } from '../songs/paraluman';

interface CodeToken extends IntroCodeToken {
  start?: number;
  kind?: string | null;
}

interface KeyStep {
  n: number;
  wrong: string | null;
  w: number;
  key: string;
  t?: number;
}

interface LyricLine {
  t: number;
  text: string;
  intro?: boolean;
  blank?: boolean;
  code: CodeToken[];
  flat: string;
  len: number;
  steps: KeyStep[];
  theme: boolean;
}

interface Shot {
  z: number;
  rx: number;
  ry: number;
  rz: number;
  x: number;
  y: number;
}

interface HeartParticle {
  x: number;
  y: number;
  s: number;
  vy: number;
  sway: number;
  age: number;
  life: number;
  soft: boolean;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height?: string | number;
          width?: string | number;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function mountLyricCode(container: HTMLElement, S: SongConfig): () => void {
  const root = document.documentElement.style;
  let destroyed = false;
  let rafId = 0;

  const isLowPowerViewport = () =>
    window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

  // ================= config + defaults =================
  const SHAKE = S.shake ?? 1;
  const TYPOS = S.typos ?? true;
  const COLORS = {
    accent: '#ff6450',
    cursor: '#ff4a35',
    keys: '110,90,255',
    glow: '255,80,60',
    ...(S.colors || {}),
  };
  const TABS = S.tabs || ['main.js'];
  const FILE = S.file || TABS[0];
  const INTRO = S.intro || [];
  const KINDS = S.kinds || {};
  const DECOYS =
    S.decoys && S.decoys.length ? S.decoys : ['undefined', 'null', 'return', 'await', 'promise'];
  const PROBLEMS = S.problems || '0 problems';
  const END = {
    mood: 'sad' as const,
    script: [] as EndingScriptRow[],
    heartStops: 11,
    fadeAt: 13,
    powerOffAt: 16,
    after: 1.6,
    ...(S.ending || {}),
  };
  const OFFSET = S.offset || 0;
  const AUDIO_SRC = S.audio || null;
  const YT_CFG = S.youtube || null;
  const BEATS: Array<[number, number]> = Array.isArray(S.beats)
    ? S.beats
        .map((b): [number, number] => (Array.isArray(b) ? [b[0], b[1]] : [b, 1]))
        .sort((a, b) => a[0] - b[0])
    : [];

  const KIND_OF: Record<string, string> = {};
  for (const [k, v] of Object.entries(KINDS)) {
    v.words.forEach((w) => {
      KIND_OF[w] = k;
    });
  }

  const SHOTS: Record<string, Shot> = {
    standard: { z: 1.0, rx: 7, ry: -6, rz: -1.0, x: 0, y: 0 },
    close: { z: 1.3, rx: 5, ry: -3, rz: -0.5, x: -2, y: -1 },
    wide: { z: 0.86, rx: 9, ry: -9, rz: -1.5, x: 3, y: 2 },
    dutch: { z: 1.14, rx: 6, ry: -5, rz: -4.5, x: 0, y: 0 },
    side: { z: 1.06, rx: 4, ry: -16, rz: -1.0, x: 4, y: 0 },
    far: { z: 0.8, rx: 11, ry: -8, rz: -1.6, x: 4, y: 3 },
    warm: { z: 1.1, rx: 5, ry: -4, rz: -0.6, x: -1, y: 0 },
  };

  root.setProperty('--accent', COLORS.accent);
  root.setProperty('--cursor', COLORS.cursor);
  root.setProperty('--kc', COLORS.keys);
  root.setProperty('--glow', COLORS.glow);
  document.title = `${S.title || 'Lyric Code'} · lyric code`;

  const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const escAttr = (s: string) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const hasGate = Boolean(AUDIO_SRC || YT_CFG);

  container.innerHTML = `
    <div id="crt"><div id="world">
      <div id="screenGlow"></div>
      <div id="tilt">
        <div id="tabs">${TABS.map((t, i) => `<span class="${i === 0 ? 'on' : ''}">${escAttr(t)}</span>`).join('')}</div>
        <div id="mini"><div id="miniRows"></div><div id="miniView"></div></div>
        <div id="status">
          <span><span class="hb" id="hb">*</span> <b id="bpm">72</b> bpm</span>
          <span id="probs">${PROBLEMS}</span>
          <span id="pos">Ln 1, Col 1</span>
          <span>${escAttr(FILE)} · UTF-8</span>
          <button type="button" class="s-btn" id="btnPause">pause</button>
          <button type="button" class="s-btn" id="btnRestart">restart</button>
          <button type="button" class="s-btn" id="btnAudio">+ audio</button>
        </div>
        <div id="editor"><div id="lines"></div></div>
        <div id="term"></div>
      </div>
      <div id="glare"></div>
      <div id="kbWrap"><div id="kb"></div></div>
    </div></div>
    <canvas id="dust"></canvas>
    <div id="flash"></div><div id="dim"></div><div id="moire"></div><div id="grain"></div><div id="vignette"></div>
    <div id="hint">// couldn't load the lyrics<br>// check your internet, or put a <b>lyrics.lrc</b> next to this page</div>
    <input type="file" id="audioInput" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac" style="display:none" />
    <div id="yt-holder" aria-hidden="true" style="position:fixed;left:-9999px;top:0;width:200px;height:200px;opacity:0.01;pointer-events:none;overflow:hidden;"></div>
    ${
      hasGate
        ? `<div id="gate">
            <div class="dedication">for my baby, czairah ^^</div>
            <div><span class="p">$</span> node ${escAttr(FILE)}<span class="cursor blink"></span></div>
            <small>click, tap, or press any key to run</small>
            <button type="button" class="audio-pick" id="gatePick">+ attach local audio.mp3</button>
          </div>`
        : ''
    }`;

  // Cached DOM references (avoids getElementById inside 60fps loop)
  const crtEl = $('crt');
  const worldEl = $('world');
  const tiltEl = $('tilt');
  const glareEl = $('glare');
  const flashEl = $('flash');
  const dimEl = $('dim');
  const kbWrapEl = $('kbWrap');
  const linesEl = $('lines');
  const editorEl = $('editor');
  const termEl = $('term');
  const posEl = $('pos');
  const bpmEl = $('bpm');
  const hbEl = $('hb');
  const probsEl = $('probs');
  const miniRowsEl = $('miniRows');
  const miniViewEl = $('miniView');
  const btnPause = $('btnPause');
  const btnRestart = $('btnRestart');
  const btnAudio = $('btnAudio');
  const audioInput = $<HTMLInputElement>('audioInput');

  if (hasGate) crtEl.classList.add('wait');

  // ================= state =================
  let lines: LyricLine[] = [];
  let first = 0;
  let last = 0;
  let lyricFirst = 0;
  let audio: HTMLAudioElement | null = null;
  let audioLive = false;
  let localAudioSelected = false;
  let analyser: AnalyserNode | null = null;
  let freq: Uint8Array<ArrayBuffer> | null = null;
  let beatIdx = 0;
  let clockStart: number | null = null;
  let paused = false;
  let pausedAt = 0;
  let started = false;
  let rendered: string[] = [];
  const fired = new Set<string>();
  let lastKey = '';
  let lastT = -1;
  const timeouts: number[] = [];

  // YouTube audio state
  let ytPlayer: YTPlayerInstance | null = null;
  let ytReady = false;
  let ytActive = Boolean(YT_CFG);
  let ytUnmuted = false;
  let ytPrimed = false;
  let ytStartedPlayback = false;
  let lastYtSyncCheck = 0;

  const safeTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (!destroyed) fn();
    }, ms);
    timeouts.push(id);
    return id;
  };

  // ================= helpers =================
  const hash = (a: number, b: number) => {
    let h = (Math.floor(a * 1000) * 374761393 + b * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (t: number, s: number) =>
    Math.sin(t * 1.7 + s * 13.1) * 0.5 +
    Math.sin(t * 3.13 + s * 7.7) * 0.3 +
    Math.sin(t * 7.9 + s * 3.3) * 0.2;
  const words = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[’'-]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const snake = (ws: string[]) => ws.join('_');
  const kindOf = (s: string) => {
    for (const w of words(s.replace(/_/g, ' '))) {
      if (KIND_OF[w]) return KIND_OF[w];
    }
    return null;
  };

  // ================= YouTube IFrame API =================
  function initYouTube() {
    if (!YT_CFG || destroyed) return;
    const holder = document.getElementById('yt-holder');
    if (!holder) return;
    const target = document.createElement('div');
    target.id = 'yt-player-frame';
    holder.appendChild(target);

    const mountPlayer = () => {
      if (destroyed || !window.YT?.Player || ytPlayer) return;
      ytPlayer = new window.YT.Player(target, {
        width: '200',
        height: '200',
        videoId: YT_CFG.videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: Math.max(0, Math.floor(YT_CFG.startAt - 5)),
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            if (destroyed) return;
            ytReady = true;
            e.target.setVolume(100);
            if (started && ytActive && !localAudioSelected && !paused) {
              primeOrPlayYouTube(clockTime());
            }
          },
          onStateChange: (e) => {
            if (destroyed || !ytActive || localAudioSelected) return;
            // 1 = PLAYING, 0 = ENDED
            if (e.data === 1 && !ytStartedPlayback) {
              ytStartedPlayback = true;
            }
          },
          onError: () => {
            ytActive = false;
            ytReady = false;
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      mountPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  function primeOrPlayYouTube(songT: number) {
    if (!YT_CFG || !ytPlayer || !ytReady || !ytActive || localAudioSelected) return;
    const targetSec = Math.max(0, YT_CFG.startAt + songT);
    if (songT < 0) {
      ytPlayer.mute();
      ytUnmuted = false;
      ytPlayer.seekTo(targetSec, true);
      ytPlayer.playVideo();
      ytPrimed = true;
    } else {
      ytPlayer.seekTo(targetSec, true);
      ytPlayer.unMute();
      ytPlayer.setVolume(100);
      ytUnmuted = true;
      ytPlayer.playVideo();
      ytPrimed = true;
    }
  }

  // ================= lyrics -> code =================
  function toCode(text: string, i: number, gap: number): CodeToken[] {
    const T: CodeToken[] = [];
    const p = (c: IntroCodeToken['c'], s: string) => T.push({ c, s });
    const w = words(text);
    const n = w.length;
    if (!n) {
      p('cm', '// ' + '.'.repeat(Math.max(6, Math.min(14, Math.round(gap * 2)))));
      return T;
    }
    if (n === 1) {
      p('fn', w[0]);
      p('pu', '();');
      return T;
    }
    if (n === 2) {
      p('pu', '{ ');
      p('key', w[0]);
      p('pu', ': ');
      p('str', `"${w[1]}"`);
      p('pu', ' };');
      return T;
    }
    if (n === 3) {
      p('obj', w[0]);
      p('pu', '.');
      p('fn', w[1]);
      p('pu', '( ');
      p('str', `"${w[2]}"`);
      p('pu', ' );');
      return T;
    }
    const k = Math.min(n - 1, 2 + Math.ceil((n - 2) / 2));
    switch (i % 5) {
      case 0:
        p('obj', w[0]);
        p('pu', '.');
        p('fn', w[1]);
        p('pu', '( ');
        p('str', `"${snake(w.slice(2, k))}"`);
        p('pu', ' ){ ');
        p('key', w[k]);
        if (k + 1 < n) {
          p('pu', ': ');
          p('str', `"${snake(w.slice(k + 1))}"`);
        }
        p('pu', ' }');
        break;
      case 1:
        p('fn', w[0]);
        p('pu', '( ');
        p('str', `"${snake(w.slice(1, k))}"`);
        p('pu', ' ){ ');
        p('key', snake(w.slice(k)));
        p('pu', ' }');
        break;
      case 2:
        p('pu', '{ ');
        p('key', snake(w.slice(0, 2)));
        p('pu', ': ');
        p('str', `"${snake(w.slice(2))}"`);
        p('pu', ' };');
        break;
      case 3:
        p('kw', 'if');
        p('pu', ' ( ');
        p('obj', w[0]);
        p('pu', '.');
        p('fn', w[1]);
        p('pu', ' === ');
        p('str', `"${snake(w.slice(2, n - 1))}"`);
        p('pu', ' ) ');
        p('kw', 'return');
        p('pu', ' ');
        p('key', w[n - 1]);
        p('pu', ';');
        break;
      default:
        p('kw', 'const');
        p('pu', ' ');
        p('key', snake(w.slice(0, 2)));
        p('pu', ' = ');
        p('kw', 'await');
        p('pu', ' ');
        p('fn', w[2]);
        p('pu', '( ');
        p('str', `"${snake(w.slice(3))}"`);
        p('pu', ' );');
    }
    return T;
  }

  const tokenAt = (L: LyricLine, n: number) =>
    L.code.find((t) => n >= (t.start ?? 0) && n < (t.start ?? 0) + t.s.length) ||
    L.code[L.code.length - 1];

  function codeHTML(L: LyricLine, n: number, wrong: string | null) {
    let out = '';
    let left = n;
    const phase = `animation-delay:-${((performance.now() / 1000) % 2.6).toFixed(2)}s`;
    for (const t of L.code) {
      if (left <= 0) break;
      const s = t.s.slice(0, left);
      left -= s.length;
      const inner = `<span class="${t.c}">${esc(s)}</span>`;
      if (!t.kind) {
        out += inner;
        continue;
      }
      const K = KINDS[t.kind];
      out +=
        K.style === 'glow'
          ? `<span class="gl" style="--gw:${K.col};${phase}">${inner}</span>`
          : `<span class="g" style="${phase}">${inner}</span>`;
    }
    if (wrong) out += `<span class="${tokenAt(L, n).c} typo">${esc(wrong)}</span>`;
    return out;
  }

  // keystroke script
  const ROWS_Q = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const neighbor = (ch: string, r: number) => {
    for (const row of ROWS_Q) {
      const i = row.indexOf(ch);
      if (i >= 0) return row[Math.max(0, Math.min(row.length - 1, i + (r < 0.5 ? -1 : 1)))];
    }
    return 'x';
  };

  function keySteps(i: number, L: LyricLine, gap: number, allowTypo: boolean): KeyStep[] {
    const flat = L.flat;
    const len = flat.length;
    const steps: KeyStep[] = [];
    let typoAt = -1;
    if (allowTypo && TYPOS && hash(i, 777) < 0.5) {
      const cand: number[] = [];
      for (let j = 4; j < len - 2; j++) {
        if (/[a-z]/.test(flat[j]) && ['str', 'key', 'fn'].includes(tokenAt(L, j).c)) cand.push(j);
      }
      if (cand.length) typoAt = cand[Math.floor(hash(i, 778) * cand.length)];
    }
    for (let j = 0; j < len; j++) {
      let w = 0.55 + hash(i, j) * 0.95;
      const prev = flat[j - 1];
      if (prev === ' ') w *= 1.7;
      if ('({:='.includes(prev)) w *= 1.4;
      if (hash(i + 99, j) < 0.04) w *= 4;
      if (j === 0) w = 0.2;
      if (j === typoAt) {
        const wc = neighbor(flat[j], hash(i, 779));
        steps.push({ n: j, wrong: wc, w, key: wc });
        steps.push({ n: j, wrong: null, w: 3.2, key: '⌫' });
        steps.push({ n: j + 1, wrong: null, w: 1.8, key: flat[j] });
      } else {
        steps.push({ n: j + 1, wrong: null, w, key: flat[j] });
      }
    }
    const total = Math.min(
      gap * 0.66,
      len * 0.08 + (typoAt >= 0 ? 0.35 : 0),
      Math.max(len * 0.022, gap * 0.35)
    );
    const sum = steps.reduce((a, s) => a + s.w, 0) || 1;
    let acc = 0;
    steps.forEach((s) => {
      acc += (s.w / sum) * total;
      s.t = acc;
    });
    return steps;
  }

  // ================= loading =================
  function parseLRC(src: string) {
    const out: Array<{ t: number; text: string }> = [];
    for (const raw of src.split(/\r?\n/)) {
      const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      if (!stamps.length) continue;
      const text = raw.replace(/\[[^\]]*\]/g, '').trim();
      for (const s of stamps) out.push({ t: +s[1] * 60 + +s[2] + OFFSET, text });
    }
    return out.sort((a, b) => a.t - b.t);
  }

  function finishLine(
    partial: { t: number; text: string; intro?: boolean; blank?: boolean; code: CodeToken[] },
    i: number,
    gap: number,
    allowTypo: boolean
  ): LyricLine {
    let pos = 0;
    partial.code.forEach((tok) => {
      tok.start = pos;
      pos += tok.s.length;
    });
    const L: LyricLine = {
      ...partial,
      flat: partial.code.map((x) => x.s).join(''),
      len: 0,
      steps: [],
      theme: false,
    };
    L.len = L.flat.length;
    L.steps = keySteps(i, L, gap, allowTypo);
    L.theme = L.code.some((t) => Boolean(t.kind && KINDS[t.kind].style !== 'glow'));
    return L;
  }

  function setLyrics(src: string) {
    const parsed = parseLRC(src);
    if (!parsed.length) {
      $('hint').style.display = 'block';
      return;
    }
    lyricFirst = parsed[0].t;
    const intro = INTRO.map((x, k) =>
      finishLine(
        {
          t: lyricFirst + x.at,
          text: '',
          intro: true,
          code: x.code.map((c) => ({ ...c })),
        },
        k,
        (k + 1 < INTRO.length ? INTRO[k + 1].at : 0) - x.at,
        false
      )
    );
    const lyr = parsed.map((l, i) => {
      const gap = (i + 1 < parsed.length ? parsed[i + 1].t : l.t + 3) - l.t;
      const code = toCode(l.text, i, gap).map((tok) => ({
        ...tok,
        kind: tok.c !== 'pu' ? kindOf(tok.s) : null,
      }));
      return finishLine({ ...l, code, blank: !words(l.text).length }, i + 10, gap, true);
    });
    lines = [...intro, ...lyr];
    first = lines[0].t;
    last = lines[lines.length - 1].t;
    linesEl.innerHTML = lines
      .map((_, i) => `<div class="line" id="L${i}"><span class="ln">${i + 1}</span><span class="code"></span></div>`)
      .join('');
    rendered = lines.map(() => '');
    if (hasGate) armGate();
    else begin();
  }

  async function fetchLyrics(): Promise<string | null> {
    if (S.lrc && parseLRC(S.lrc).some((l) => words(l.text).length)) return S.lrc;
    if (location.protocol !== 'file:') {
      try {
        const r = await fetch('lyrics.lrc', { cache: 'no-store' });
        if (r.ok) {
          const t = await r.text();
          if (parseLRC(t).some((l) => words(l.text).length)) return t;
        }
      } catch {
        // ignore
      }
    }
    if (S.lrclib) {
      const base = 'https://lrclib.net/api/';
      try {
        const r = await fetch(
          base +
            'get?' +
            new URLSearchParams({ artist_name: S.lrclib.artist, track_name: S.lrclib.track })
        );
        if (r.ok) {
          const j = await r.json();
          if (j.syncedLyrics) return j.syncedLyrics;
        }
      } catch {
        // ignore
      }
    }
    return null;
  }

  async function loadLyrics(tries = 0) {
    if (destroyed) return;
    const src = await fetchLyrics();
    if (destroyed) return;
    if (src) return setLyrics(src);
    if (tries < 5) {
      safeTimeout(() => loadLyrics(tries + 1), 800);
      return;
    }
    $('hint').style.display = 'block';
  }

  // web-audio analyser for live beat detection (local file mode)
  function attachAnalyser(el: HTMLAudioElement) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = new AudioCtx();
      const src = ac.createMediaElementSource(el);
      analyser = ac.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.6;
      src.connect(analyser);
      analyser.connect(ac.destination);
      freq = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      analyser = null;
    }
  }

  function useAudio(el: HTMLAudioElement) {
    audio = el;
    audio.addEventListener('ended', () => {
      if (destroyed) return;
      audioLive = false;
      paused = false;
      clockStart = now() - (Number.isFinite(el.duration) ? el.duration : last);
    });
  }

  function attachAudioFile(f: File) {
    localAudioSelected = true;
    ytActive = false;
    if (ytPlayer && ytReady) {
      try {
        ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
    if (audio) audio.pause();
    const url = URL.createObjectURL(f);
    useAudio(new Audio(url));
    if (!BEATS.length && location.protocol !== 'file:' && audio) attachAnalyser(audio);
    const gate = document.getElementById('gate');
    if (gate) gate.remove();
    if (!started) {
      begin();
    } else if (audio) {
      const t = songTime();
      if (t >= 0) {
        audio.currentTime = t;
        audioLive = true;
        audio.play().catch(() => {
          audioLive = false;
        });
      }
    }
  }

  // ================= clock =================
  const now = () => performance.now() / 1000;
  const startTime = () => (typeof S.start === 'number' ? S.start : first - 0.3);
  function clockTime() {
    if (clockStart === null) return startTime();
    return paused ? pausedAt : now() - clockStart;
  }
  function songTime() {
    return audio && audioLive ? audio.currentTime : clockTime();
  }
  function syncAudio() {
    if (localAudioSelected || (!ytActive && audio)) {
      if (!audio || audioLive || paused || !started) return;
      const t = clockTime();
      const dur = audio.duration || Infinity;
      if (t < 0 || t >= dur - 0.05) return;
      audioLive = true;
      audio.currentTime = t;
      const p = audio.play();
      if (p && p.catch) {
        p.catch(() => {
          audioLive = false;
          clockStart = now() - t;
          audio = null;
        });
      }
      return;
    }

    if (YT_CFG && ytActive && ytPlayer && ytReady && started && !paused) {
      const t = clockTime();
      if (!ytPrimed) {
        primeOrPlayYouTube(t);
        return;
      }
      if (t >= 0 && !ytUnmuted) {
        ytUnmuted = true;
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        // Ensure playback is at exact 00:00.00 when lyrics start
        const ytT = ytPlayer.getCurrentTime() - YT_CFG.startAt;
        if (Math.abs(ytT - t) > 0.35) {
          ytPlayer.seekTo(YT_CFG.startAt + t, true);
        }
        if (ytPlayer.getPlayerState() !== 1) ytPlayer.playVideo();
      }
      // Smoothly lock local 60fps clock to YouTube playback position (checked every ~0.4s)
      const perf = now();
      if (t >= 0.3 && t < last + 3 && perf - lastYtSyncCheck > 0.4) {
        lastYtSyncCheck = perf;
        const state = ytPlayer.getPlayerState();
        if (state === 1) {
          const ytRel = ytPlayer.getCurrentTime() - YT_CFG.startAt;
          const drift = ytRel - t;
          if (Math.abs(drift) > 0.28) {
            clockStart = perf - ytRel;
          }
        }
      }
    }
  }

  function updatePauseLabel() {
    const isP = audio && audioLive ? audio.paused : paused;
    btnPause.textContent = isP ? 'play' : 'pause';
  }

  function togglePause() {
    if (!started) return;
    if (audio && audioLive) {
      if (audio.paused) audio.play().catch(() => {});
      else audio.pause();
    } else if (paused) {
      clockStart = now() - pausedAt;
      paused = false;
      if (ytActive && ytPlayer && ytReady && !localAudioSelected) {
        ytPlayer.playVideo();
      }
      syncAudio();
    } else {
      pausedAt = clockTime();
      paused = true;
      if (ytActive && ytPlayer && ytReady && !localAudioSelected) {
        ytPlayer.pauseVideo();
      }
    }
    updatePauseLabel();
  }

  function seek(t: number) {
    if (localAudioSelected && audio) {
      t = Math.max(Math.min(0, startTime()), t);
      const wasPaused = audioLive ? audio.paused : paused;
      audio.pause();
      audioLive = false;
      clockStart = now() - t;
      paused = wasPaused;
      pausedAt = t;
      syncAudio();
      updatePauseLabel();
      return;
    }

    t = Math.max(startTime(), t);
    if (paused) pausedAt = t;
    else clockStart = now() - t;

    if (YT_CFG && ytActive && ytPlayer && ytReady && !localAudioSelected) {
      const targetSec = Math.max(0, YT_CFG.startAt + t);
      if (t < 0) {
        ytPlayer.mute();
        ytUnmuted = false;
      } else {
        ytPlayer.unMute();
        ytPlayer.setVolume(100);
        ytUnmuted = true;
      }
      ytPlayer.seekTo(targetSec, true);
      if (!paused) ytPlayer.playVideo();
    }
    updatePauseLabel();
  }

  function restart() {
    paused = false;
    seek(startTime());
    updatePauseLabel();
  }

  const JUMP = parseFloat(new URLSearchParams(location.search).get('t') || '');
  function begin() {
    if (started) return;
    started = true;
    crtEl.classList.remove('wait');
    if (Number.isFinite(JUMP)) {
      clockStart = now() - JUMP;
      syncAudio();
      return;
    }
    clockStart = now() - startTime();
    crtEl.classList.add('boot');
    syncAudio();
    updatePauseLabel();
  }

  if (AUDIO_SRC) {
    const el = new Audio(AUDIO_SRC);
    el.preload = 'auto';
    el.addEventListener('error', () => {
      if (audio === el) {
        audio = null;
        audioLive = false;
      }
    });
    useAudio(el);
  }

  let cleanupGate: (() => void) | null = null;
  function armGate() {
    const gate = document.getElementById('gate');
    if (!gate) return;
    gate.classList.add('ready');
    const gatePick = document.getElementById('gatePick');

    const go = (e?: Event) => {
      if (e && e.type === 'keydown' && ['F5', 'F12'].includes((e as KeyboardEvent).key)) return;
      if (e && gatePick && (e.target === gatePick || gatePick.contains(e.target as Node))) return;
      cleanupGate?.();
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      gate.remove();

      // Prime audio inside the user gesture so mobile Safari/Chrome allow playback
      if (YT_CFG && ytActive && !localAudioSelected && ytPlayer && ytReady) {
        primeOrPlayYouTube(Number.isFinite(JUMP) ? JUMP : startTime());
      } else if (audio) {
        if (!BEATS.length && location.protocol !== 'file:') attachAnalyser(audio);
        audio.muted = true;
        const p = audio.play();
        const unmute = () => {
          if (!audio) return;
          if (!audioLive) {
            audio.pause();
            audio.currentTime = 0;
          }
          audio.muted = false;
        };
        if (p && p.then) p.then(unmute, () => { if (audio) audio.muted = false; });
        else unmute();
      }
      begin();
    };

    const onGatePick = (e: Event) => {
      e.stopPropagation();
      audioInput.click();
    };
    gatePick?.addEventListener('click', onGatePick);

    window.addEventListener('pointerdown', go);
    window.addEventListener('keydown', go, true);
    cleanupGate = () => {
      window.removeEventListener('pointerdown', go);
      window.removeEventListener('keydown', go, true);
      gatePick?.removeEventListener('click', onGatePick);
    };
  }

  // ================= camera fx =================
  let trauma = 0;
  let punch = 0;
  let flash = 0;
  let focus = 0;
  let panX = 0;
  let panTarget = 0;
  let kbGlow = 0;
  let beatAvg = 0;
  let beatCool = 0;
  let bpmBoost = 0;
  const bpmBase = 72;
  let beatPhase = 0;
  let flatlined = false;
  let kcIsBase = true;
  const cam: Shot = { ...SHOTS.wide };
  let shot: Shot = SHOTS.wide;
  let lastBpmText = '';
  let lastWorldFilter = '';
  let lastEditorFilter = '';

  function hit(
    amount: number,
    {
      zoom = 0,
      red = 0,
      blur = 0,
      slice = false,
      col = '255,40,30',
    }: { zoom?: number; red?: number; blur?: number; slice?: boolean; col?: string } = {}
  ) {
    trauma = Math.min(1, trauma + amount * SHAKE);
    punch = Math.max(punch, zoom * SHAKE);
    if (red > 0 && red >= flash) {
      root.setProperty('--fc', col);
      root.setProperty('--kc', col);
      kcIsBase = false;
      kbGlow = Math.max(kbGlow, red);
    }
    flash = Math.max(flash, red);
    focus = Math.max(focus, blur);
    if (slice) {
      const s = document.querySelector('.line.cur');
      if (s && !s.classList.contains('hit')) {
        s.classList.add('hit');
        safeTimeout(() => s.classList.remove('hit'), 270);
      }
    }
  }

  function lubDub(strength = 1) {
    punch = Math.max(punch, 0.012 * strength * SHAKE);
    safeTimeout(() => {
      punch = Math.max(punch, 0.008 * strength * SHAKE);
    }, 170);
    if (!hbEl.classList.contains('beat')) {
      hbEl.classList.add('beat');
      safeTimeout(() => hbEl.classList.remove('beat'), 320);
    }
  }

  function themeHit(kind: string) {
    const K = KINDS[kind];
    if (!K) return;
    const soft = K.style === 'glow';
    hit(K.amt ?? 0.4, {
      zoom: soft ? 0.015 : 0.03,
      red: K.flash ?? (soft ? 0.3 : 0.5),
      blur: soft ? 0.4 : 1.2,
      slice: K.slice ?? !soft,
      col: K.col,
    });
    bpmBoost += K.bpm || 0;
    if (K.thump) {
      lubDub(2.5);
      safeTimeout(() => lubDub(2), 420);
    }
    if (K.hearts) burstHearts(K.hearts);
  }

  function pickShot(i: number, L: LyricLine): { s: Shot; cut: boolean } {
    const raw = (() => {
      if (L.intro || L.blank) return { s: SHOTS.wide, cut: false };
      if (L.theme) return { s: hash(i, 5) < 0.5 ? SHOTS.close : SHOTS.dutch, cut: true };
      const pool = [SHOTS.standard, SHOTS.side, SHOTS.standard, SHOTS.wide, SHOTS.close];
      return { s: pool[Math.floor(hash(i, 6) * pool.length)], cut: false };
    })();
    if (innerWidth < 768) {
      return {
        cut: raw.cut,
        s: {
          z: 1 + (raw.s.z - 1) * 0.42,
          rx: raw.s.rx * 0.75,
          ry: raw.s.ry * 0.5,
          rz: raw.s.rz * 0.65,
          x: raw.s.x * 0.45,
          y: raw.s.y * 0.5,
        },
      };
    }
    return raw;
  }

  // ================= keyboard (zero synchronous reflows) =================
  const ROWS: Array<Array<string | [string, string]>> = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['⌫', 'w2']],
    [['Tab', 'w15'], 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', ['\\', 'w15']],
    [['Caps', 'w2'], 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", ['Enter', 'w2']],
    [['Shift', 'w25'], 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', ['Shift', 'w25']],
    [['Ctrl', 'w15'], 'Fn', '⊞', 'Alt', ['', 'sp'], 'Alt', 'Ctrl', '◀', '▼', '▶'],
  ];
  const keyEls: Record<string, HTMLElement> = {};
  const keyTimers: Record<string, number> = {};
  $('kb').innerHTML = ROWS.map(
    (r) =>
      `<div class="row">${r
        .map((k) => {
          const [label, cls] = Array.isArray(k) ? k : [k, ''];
          return `<div class="k ${cls}" data-k="${label === '' ? ' ' : escAttr(label)}">${esc(label)}</div>`;
        })
        .join('')}</div>`
  ).join('');
  document.querySelectorAll<HTMLElement>('.k').forEach((el) => {
    const key = el.dataset.k;
    if (key && !keyEls[key]) keyEls[key] = el;
  });
  const SHIFTED: Record<string, string> = {
    '"': "'",
    '(': '9',
    ')': '0',
    '{': '[',
    '}': ']',
    ':': ';',
    _: '-',
    '!': '1',
    $: '4',
    '>': '.',
    '*': '8',
    '+': '=',
  };
  function press(ch: string) {
    if (!ch) return;
    const named = ['⌫', 'Enter'].includes(ch);
    const keys = [named ? ch : ch === ' ' ? ' ' : SHIFTED[ch] || ch.toUpperCase()];
    if (!named && (SHIFTED[ch] || /[A-Z]/.test(ch))) keys.push('Shift');
    for (const k of keys) {
      const el = keyEls[k];
      if (!el) continue;
      if (keyTimers[k]) clearTimeout(keyTimers[k]);
      el.classList.add('hit');
      keyTimers[k] = safeTimeout(() => {
        el.classList.remove('hit');
        delete keyTimers[k];
      }, 110);
    }
  }

  // ================= autocomplete =================
  const ac = document.createElement('div');
  ac.className = 'ac';
  function showAC(lineEl: HTMLElement, cursorEl: HTMLElement, L: LyricLine, shown: number) {
    const tok = L.code.find(
      (t) => shown > (t.start ?? 0) && shown <= (t.start ?? 0) + t.s.length
    );
    if (!tok || !['str', 'key', 'fn'].includes(tok.c) || shown >= (tok.start ?? 0) + tok.s.length) {
      return hideAC();
    }
    const local = shown - (tok.start ?? 0);
    const typed = tok.s.slice(0, local).split(/[_"\s]/).pop() || '';
    const rest = tok.s.slice(local).split(/[_"\s]/)[0] || '';
    if (typed.length < 2 || !rest) return hideAC();
    const word = typed + rest;
    const seed = Math.floor(hash(L.t, tok.start ?? 0) * DECOYS.length);
    const pool = DECOYS.filter((d) => d[0] === word[0] && d !== word);
    const d1 = pool[seed % Math.max(1, pool.length)] || DECOYS[seed];
    const d2 = DECOYS[(seed + 7) % DECOYS.length];
    ac.innerHTML =
      `<div class="it sel"><i>abc</i><span><b>${esc(typed)}</b>${esc(rest)}</span><span class="ty">${tok.c === 'fn' ? 'method' : 'string'}</span></div>` +
      `<div class="it"><i>ƒ</i><span>${esc(d1)}</span><span class="ty">fn</span></div>` +
      `<div class="it"><i>◇</i><span>${esc(d2)}</span><span class="ty">var</span></div>`;
    ac.style.left = cursorEl.offsetLeft - typed.length * cursorEl.offsetWidth * 0.98 + 'px';
    if (ac.parentNode !== lineEl) lineEl.appendChild(ac);
  }
  function hideAC() {
    if (ac.parentNode) ac.remove();
  }

  // ================= minimap =================
  const MINI: Record<string, string> = {
    obj: COLORS.accent,
    fn: '#d8d8dc',
    pu: '#4a4e56',
    str: '#cfc4a8',
    key: '#6f9cff',
    cm: '#56804a',
    kw: '#a77fd0',
  };
  function drawMini(idx: number) {
    let html = '';
    for (let i = 0; i <= idx && i < lines.length; i++) {
      html += `<div class="mrow">${lines[i].code
        .map((t) => `<i style="width:${Math.min(100, t.s.length * 1.6)}%;background:${MINI[t.c]}"></i>`)
        .join('')}</div>`;
    }
    miniRowsEl.innerHTML = html;
    miniViewEl.style.top = Math.max(0, idx - 5) * 7 + 'px';
  }

  // ================= ending =================
  let endE: number | null = null;
  const endShown: Record<number, number> = {};
  function renderEnding(t: number) {
    const e = t - (last + END.after);
    if (e < 0) {
      endE = null;
      if (termEl.style.display !== 'none') {
        termEl.style.display = 'none';
        termEl.innerHTML = '';
        flatlined = false;
        editorEl.classList.remove('over');
        crtEl.classList.remove('off');
        hbEl.classList.remove('dead');
        probsEl.innerHTML = PROBLEMS;
        fired.forEach((f) => {
          if (f.startsWith('end')) fired.delete(f);
        });
        for (const k of Object.keys(endShown)) delete endShown[Number(k)];
      }
      return;
    }
    endE = e;
    if (termEl.style.display !== 'block') {
      termEl.style.display = 'block';
      editorEl.classList.add('over');
    }
    let html = '';
    let active = -1;
    END.script.forEach((row, r) => {
      if (e >= row.at) active = r;
    });
    END.script.forEach((row, r) => {
      if (e < row.at) return;
      const text = row.print ?? row.type ?? '';
      let n = text.length;
      let moving = false;
      if (row.type !== undefined) {
        const el = e - row.at;
        n = Math.min(text.length, Math.floor(el * (row.cps || 10)));
        moving = n < text.length;
        if (row.erase) {
          const eraseStart = text.length / (row.cps || 10) + row.erase.after;
          if (el > eraseStart) {
            n = Math.max(0, text.length - Math.floor((el - eraseStart) * row.erase.cps));
            moving = n > 0;
          }
        }
        const prev = endShown[r] ?? 0;
        if (n !== prev) {
          press(n > prev ? text[n - 1] : '⌫');
          endShown[r] = n;
        }
        if (!row.erase && text.length && n === text.length && !fired.has('endEnter' + r)) {
          fired.add('endEnter' + r);
          press('Enter');
        }
      }
      const dead = END.mood === 'sad' && e > END.heartStops;
      const body = `<span class="${row.cls || ''}">${esc(text.slice(0, n))}</span>`;
      const cursor =
        r === active
          ? `<span class="cursor${moving ? '' : ' blink'}${dead ? ' dead' : ''}"></span>`
          : '';
      html += (row.prompt ? '<span class="p">$</span> ' : '') + body + cursor + '\n';
      if (row.hit && !fired.has('end' + r)) {
        fired.add('end' + r);
        hit(row.hit.amt ?? 0.25, {
          red: row.hit.red ?? 0.3,
          blur: 1,
          col: row.hit.col || '200,40,50',
        });
        if (row.status) probsEl.innerHTML = row.status;
        if (row.hearts) burstHearts(row.hearts);
      }
    });
    termEl.innerHTML = html;
    if (e > END.powerOffAt && !fired.has('off')) {
      fired.add('off');
      crtEl.classList.add('off');
      if (ytPlayer && ytReady && ytActive && !localAudioSelected) {
        ytPlayer.pauseVideo();
      }
    }
  }

  // ================= dust + hearts (pre-baked sprite, zero ctx.filter lag) =================
  const dc = $<HTMLCanvasElement>('dust');
  const dx = dc.getContext('2d')!;
  let DW = 0;
  let DH = 0;

  // Pre-render one radial glow sprite once
  const dustSprite = document.createElement('canvas');
  dustSprite.width = 32;
  dustSprite.height = 32;
  const dsx = dustSprite.getContext('2d')!;
  const sg = dsx.createRadialGradient(16, 16, 0, 16, 16, 16);
  sg.addColorStop(0, 'rgba(255,240,230,1)');
  sg.addColorStop(1, 'rgba(255,240,230,0)');
  dsx.fillStyle = sg;
  dsx.fillRect(0, 0, 32, 32);

  const speckCount = isLowPowerViewport() ? 12 : 22;
  const specks = Array.from({ length: speckCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 3 + Math.random() * 9,
    a: 0.03 + Math.random() * 0.075,
    vx: (Math.random() - 0.5) * 0.008,
    vy: -0.004 - Math.random() * 0.01,
  }));
  const hearts: HeartParticle[] = [];

  function sizeDust() {
    const d = isLowPowerViewport() ? 1 : Math.min(2, devicePixelRatio || 1);
    DW = innerWidth;
    DH = innerHeight;
    dc.width = DW * d;
    dc.height = DH * d;
    dx.setTransform(d, 0, 0, d, 0, 0);
  }
  sizeDust();

  function spawnHeart(burst: boolean) {
    if (hearts.length > (isLowPowerViewport() ? 22 : 48)) return;
    hearts.push({
      x: burst ? 0.3 + Math.random() * 0.4 : Math.random(),
      y: burst ? 0.5 + Math.random() * 0.1 : 1.05,
      s: 10 + Math.random() * 20,
      vy: -(0.04 + Math.random() * 0.06),
      sway: Math.random() * 6,
      age: 0,
      life: 6 + Math.random() * 4,
      soft: Math.random() < 0.5,
    });
  }
  function burstHearts(n: number) {
    const count = isLowPowerViewport() ? Math.min(n, 10) : n;
    for (let i = 0; i < count; i++) spawnHeart(true);
  }
  function heartPath(X: number, Y: number, s: number) {
    dx.beginPath();
    dx.moveTo(X, Y + s * 0.35);
    dx.bezierCurveTo(X - s, Y - s * 0.3, X - s * 0.45, Y - s, X, Y - s * 0.45);
    dx.bezierCurveTo(X + s * 0.45, Y - s, X + s, Y - s * 0.3, X, Y + s * 0.35);
    dx.fill();
  }
  function drawDust(dt: number, T: number) {
    dx.clearRect(0, 0, DW, DH);
    for (const p of specks) {
      p.x = (p.x + p.vx * dt + 1) % 1;
      p.y = (p.y + p.vy * dt + 1) % 1;
      const X = p.x * DW;
      const Y = p.y * DH;
      const R = p.r * (1 + focus * 0.25);
      dx.globalAlpha = p.a;
      dx.drawImage(dustSprite, X - R, Y - R, R * 2, R * 2);
    }
    dx.globalAlpha = 1;
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.age += dt;
      h.y += h.vy * dt;
      if (h.age > h.life || h.y < -0.1) {
        hearts.splice(i, 1);
        continue;
      }
      const a = Math.min(1, h.age / 1.2) * Math.min(1, (h.life - h.age) / 1.5);
      dx.fillStyle = `rgba(255,${130 + Math.round(h.sway * 10)},170,${(a * (h.soft ? 0.42 : 0.85)).toFixed(3)})`;
      heartPath(h.x * DW + Math.sin(T * 0.8 + h.sway) * 18, h.y * DH, h.s);
    }
  }

  // ================= event listeners =================
  const onResize = () => {
    sizeDust();
    lineH = 0;
  };
  const onDragOver = (e: DragEvent) => e.preventDefault();
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer ? [...e.dataTransfer.files] : [];
    const f = files.find(
      (file) => file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(file.name)
    );
    if (f) attachAudioFile(f);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!started) return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePause();
    }
    if (e.code === 'ArrowRight') seek(songTime() + 5);
    if (e.code === 'ArrowLeft') seek(songTime() - 5);
    if (e.code === 'KeyR') restart();
    if (e.code === 'KeyF') {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  let touchStartX = 0;
  let touchStartY = 0;
  const onTouchStart = (e: TouchEvent) => {
    if (!started || !e.touches.length) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!started || !e.changedTouches.length) return;
    const dxSwipe = e.changedTouches[0].clientX - touchStartX;
    const dySwipe = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dxSwipe) > 60 && Math.abs(dxSwipe) > Math.abs(dySwipe) * 1.6) {
      seek(songTime() + (dxSwipe > 0 ? -5 : 5));
    }
  };

  const onEditorClick = () => {
    if (!started) return;
    if (endE !== null && endE > END.powerOffAt + 1.5) {
      restart();
      return;
    }
    togglePause();
  };

  const onAudioInput = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (f) attachAudioFile(f);
    input.value = '';
  };

  const onBtnPause = (e: Event) => {
    e.stopPropagation();
    togglePause();
  };
  const onBtnRestart = (e: Event) => {
    e.stopPropagation();
    restart();
  };
  const onBtnAudio = (e: Event) => {
    e.stopPropagation();
    audioInput.click();
  };

  window.addEventListener('resize', onResize);
  window.addEventListener('dragover', onDragOver);
  window.addEventListener('drop', onDrop);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  editorEl.addEventListener('click', onEditorClick);
  audioInput.addEventListener('change', onAudioInput);
  btnPause.addEventListener('click', onBtnPause);
  btnRestart.addEventListener('click', onBtnRestart);
  btnAudio.addEventListener('click', onBtnAudio);

  // ================= main loop =================
  let curIdx = -2;
  let lineH = 0;
  let lastFrame = now();
  let heartTimer = 0;

  function indexAt(t: number) {
    let idx = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].t <= t) idx = i;
      else break;
    }
    return idx;
  }
  function stepAt(L: LyricLine, el: number) {
    let s = -1;
    while (s + 1 < L.steps.length && (L.steps[s + 1].t ?? 0) <= el) s++;
    return s;
  }

  function frame() {
    if (destroyed) return;
    const T = now();
    const dt = Math.min(0.1, T - lastFrame);
    lastFrame = T;
    const mobileMode = isLowPowerViewport();

    if (started && lines.length) {
      syncAudio();
      const t = songTime();
      if (t < lastT - 0.05) {
        fired.clear();
        rendered = rendered.map(() => '');
        lines.forEach((_, i) => {
          const code = $('L' + i)?.querySelector('.code');
          if (code) code.innerHTML = '';
        });
        crtEl.classList.remove('off');
        beatIdx = 0;
      }

      while (beatIdx < BEATS.length && BEATS[beatIdx][0] <= t) {
        const [bt, s] = BEATS[beatIdx++];
        if (t - bt < 0.15 && t > lastT) {
          hit(0.06 + 0.16 * s, { zoom: 0.004 + 0.012 * s });
          kbGlow = Math.max(kbGlow, 0.35 + 0.55 * s);
        }
      }

      if (S.pulse && t >= S.pulse.from && (endE === null || S.pulse.inEnding)) {
        const n = Math.floor((t - S.pulse.from) / S.pulse.every);
        const pn = Math.floor((lastT - S.pulse.from) / S.pulse.every);
        if (
          n !== pn &&
          lastT >= S.pulse.from - 0.01 &&
          (!S.pulse.until || t < S.pulse.until)
        ) {
          kbGlow = Math.max(kbGlow, S.pulse.glow ?? 0.3);
        }
      }

      lastT = t;
      const idx = indexAt(t);
      if (!lineH) lineH = $('L0')?.offsetHeight || 0;

      if (idx !== curIdx) {
        const forward = idx > curIdx;
        curIdx = idx;
        linesEl.style.transform = `translateY(${-Math.max(0, idx) * lineH}px)`;
        lines.forEach((_, i) => {
          const el = $('L' + i);
          if (!el) return;
          const d = idx - i;
          el.classList.toggle('cur', d === 0);
          if (d < 0) {
            el.style.opacity = '0';
            return;
          }
          el.style.opacity = String(d === 0 ? 1 : Math.max(0, (mobileMode ? 0.45 : 0.6) - d * 0.13));
          if (!mobileMode) {
            el.style.filter = d === 0 ? 'none' : `blur(${Math.min(7, d * 1.7)}px)`;
          } else if (el.style.filter) {
            el.style.filter = 'none';
          }
        });
        hideAC();
        drawMini(idx);
        if (idx >= 0) {
          const pick = pickShot(idx, lines[idx]);
          shot = pick.s;
          if (pick.cut && forward) Object.assign(cam, shot);
          if (forward) {
            press('Enter');
            hit(lines[idx].blank ? 0.08 : 0.22, { zoom: 0.012, blur: pick.cut ? 5 : 3 });
          }
        }
      }

      for (let i = 0; i <= idx; i++) {
        const L = lines[i];
        const typing = i === idx;
        const si = i < idx ? L.steps.length - 1 : stepAt(L, t - L.t);
        const st = si >= 0 ? L.steps[si] : { n: 0, wrong: null, key: '' };
        const done = st.n >= L.len && !st.wrong;
        const state = si + (typing ? (done ? 'b' : 'c') : '');
        if (rendered[i] === state) continue;
        rendered[i] = state;
        const lineEl = $('L' + i);
        const codeEl = lineEl.querySelector('.code') as HTMLElement;
        codeEl.innerHTML =
          codeHTML(L, st.n, typing ? st.wrong : null) +
          (typing ? `<span class="cursor${done ? ' blink' : ''}"></span>` : '');
        if (!typing) continue;

        const stamp = i + ':' + si;
        if (si >= 0 && stamp !== lastKey) {
          lastKey = stamp;
          press(st.key);
          hit(st.key === '⌫' ? 0.08 : 0.025);
          L.code.forEach((tok, ti) => {
            const id = i + 'g' + ti;
            if (tok.kind && st.n > (tok.start ?? 0) && !fired.has(id)) {
              fired.add(id);
              themeHit(tok.kind);
            }
          });
        }
        posEl.textContent = `Ln ${i + 1}, Col ${st.n + 1}`;
        const cur = codeEl.querySelector('.cursor') as HTMLElement | null;
        if (cur) {
          const x = codeEl.offsetLeft + cur.offsetLeft;
          const W = innerWidth;
          const originX = W * (mobileMode ? 0.24 : 0.3);
          const edLeft = editorEl.offsetLeft || W * (mobileMode ? 0.05 : 0.07);
          const rightSafe = W * (mobileMode ? 0.88 : 0.7);
          const limitLocal = (rightSafe - originX) / cam.z + originX - edLeft;
          panTarget = Math.min(0, limitLocal - x);
          if (done || st.wrong) hideAC();
          else showAC(lineEl, cur, L, st.n);
        }
      }
      if (idx < 0) panTarget = 0;
      renderEnding(t);

      if (analyser && audio && !audio.paused && freq) {
        analyser.getByteFrequencyData(freq);
        let bass = 0;
        for (let b = 1; b < 12; b++) bass += freq[b];
        bass /= 11 * 255;
        beatAvg += (bass - beatAvg) * Math.min(1, dt * 2.5);
        beatCool -= dt;
        if (bass > beatAvg * 1.18 && bass > 0.45 && beatCool <= 0) {
          beatCool = 0.28;
          hit(0.18, { zoom: 0.01 });
          kbGlow = Math.max(kbGlow, 0.8);
        }
      }
    }

    const sadEnd = endE !== null && END.mood === 'sad';
    const happyEnd = endE !== null && END.mood === 'happy';

    // ---- heartbeat ----
    bpmBoost *= Math.exp(-dt * (endE !== null ? 1.5 : 0.35));
    const life = !sadEnd
      ? 1
      : Math.max(0, 1 - Math.max(0, (endE ?? 0) - 2.4) / (END.heartStops - 2.4));
    flatlined = life <= 0;
    const bpm = flatlined ? 0 : (bpmBase + bpmBoost + (happyEnd ? 6 : 0)) * (0.35 + 0.65 * life);
    const bpmStr = String(Math.round(bpm));
    if (bpmStr !== lastBpmText) {
      lastBpmText = bpmStr;
      bpmEl.textContent = bpmStr;
    }
    hbEl.classList.toggle('dead', flatlined);
    if (started && !flatlined && !paused) {
      beatPhase += (dt * bpm) / 60;
      if (beatPhase >= 1) {
        beatPhase -= 1;
        lubDub(0.25 + 0.75 * life);
      }
    }

    if (happyEnd && endE !== null && endE > 2.5 && endE < END.fadeAt + 1) {
      heartTimer -= dt;
      if (heartTimer <= 0) {
        heartTimer = mobileMode ? 0.28 : 0.18;
        spawnHeart(false);
      }
    }

    // ---- camera ----
    trauma = Math.max(0, trauma - dt * 1.5);
    punch *= Math.exp(-dt * 7);
    flash = Math.max(0, flash - dt * 3.2);
    focus = Math.max(0, focus - dt * 9);
    kbGlow = Math.max(kbGlow - dt * 2.5);
    if (kbGlow < 0.05 && !kcIsBase) {
      root.setProperty('--kc', COLORS.keys);
      kcIsBase = true;
    }
    panX += (panTarget - panX) * Math.min(1, dt * 7);
    if (endE !== null) shot = sadEnd ? SHOTS.far : SHOTS.warm;
    const k = 1 - Math.exp(-dt * (endE !== null ? 0.3 : 2.2));
    for (const p of ['z', 'rx', 'ry', 'rz', 'x', 'y'] as const) {
      cam[p] += (shot[p] - cam[p]) * k;
    }
    const mood = endE === null ? 0 : Math.min(1, endE / 9);
    const fade = endE === null ? 0 : Math.min(1, Math.max(0, (endE - END.fadeAt) / 3));

    const s = trauma * trauma;
    const ST = T * 28;
    const x = noise(T * 0.35, 4) * 7 + noise(ST, 1) * 30 * s;
    const y = noise(T * 0.3, 5) * 6 + noise(ST, 2) * 22 * s;
    const r = noise(T * 0.25, 6) * 0.5 + noise(ST, 3) * 2.2 * s;
    worldEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg) scale(${(1 + punch).toFixed(4)})`;

    if (mobileMode) {
      if (lastWorldFilter !== 'none') {
        lastWorldFilter = 'none';
        worldEl.style.filter = 'none';
      }
      if (lastEditorFilter !== 'none') {
        lastEditorFilter = 'none';
        editorEl.style.filter = 'none';
      }
    } else {
      const ca = (s * 9).toFixed(1);
      const moodF = !mood
        ? ''
        : sadEnd
          ? ` grayscale(${(mood * 0.92).toFixed(2)}) brightness(${(1 - mood * 0.3).toFixed(2)})`
          : ` sepia(${(mood * 0.22).toFixed(2)}) saturate(${(1 + mood * 0.3).toFixed(2)}) brightness(${(1 + mood * 0.08).toFixed(2)})`;
      const wf =
        (s > 0.02
          ? `drop-shadow(${ca}px 0 0 rgba(255,0,50,.45)) drop-shadow(-${ca}px 0 0 rgba(0,220,255,.4)) blur(${(s * 1.6).toFixed(2)}px)`
          : '') + moodF || 'none';
      if (wf !== lastWorldFilter) {
        lastWorldFilter = wf;
        worldEl.style.filter = wf;
      }
      const ef = focus > 0.08 ? `blur(${focus.toFixed(2)}px)` : 'none';
      if (ef !== lastEditorFilter) {
        lastEditorFilter = ef;
        editorEl.style.filter = ef;
      }
    }

    kbWrapEl.style.opacity = String(
      sadEnd ? 1 - Math.min(1, Math.max(0, ((endE ?? 0) - 4) / 6)) * 0.9 : 1
    );
    tiltEl.style.transform = `translate(${cam.x.toFixed(2)}vw, ${cam.y.toFixed(2)}vh) scale(${cam.z.toFixed(4)}) rotateX(${cam.rx.toFixed(2)}deg) rotateY(${cam.ry.toFixed(2)}deg) rotateZ(${cam.rz.toFixed(2)}deg)`;
    glareEl.style.transform = `translateX(${(noise(T * 0.2, 9) * 4 + cam.ry * 0.6).toFixed(2)}%)`;
    editorEl.style.transform = `translate3d(${panX.toFixed(2)}px, 0, 0)`;
    flashEl.style.opacity = flash.toFixed(3);
    dimEl.style.opacity = Math.min(
      0.92,
      0.03 + Math.abs(noise(T * 9, 8)) * 0.05 + fade * 0.8
    ).toFixed(3);
    root.setProperty('--kbGlow', (0.16 + kbGlow * 0.3).toFixed(3));
    drawDust(dt, T);

    rafId = requestAnimationFrame(frame);
  }

  initYouTube();
  loadLyrics();
  rafId = requestAnimationFrame(frame);

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    timeouts.forEach((id) => clearTimeout(id));
    cleanupGate?.();
    if (ytPlayer) {
      try {
        ytPlayer.destroy();
      } catch {
        // ignore
      }
      ytPlayer = null;
    }
    if (audio) {
      audio.pause();
      audio = null;
    }
    window.removeEventListener('resize', onResize);
    window.removeEventListener('dragover', onDragOver);
    window.removeEventListener('drop', onDrop);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    editorEl.removeEventListener('click', onEditorClick);
    audioInput.removeEventListener('change', onAudioInput);
    btnPause.removeEventListener('click', onBtnPause);
    btnRestart.removeEventListener('click', onBtnRestart);
    btnAudio.removeEventListener('click', onBtnAudio);
    container.innerHTML = '';
  };
}
