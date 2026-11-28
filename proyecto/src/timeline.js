// Master precision timeline for StickerAudio Promo (48.0s @ 60 fps = 2880 frames).
// Shared by both WebGL/Canvas visual engine (src/*.js) and Node DSP sound engine (audio.js).
export const FPS = 60;
export const DUR = 48.0;

// 10 distinct visual acts — never repeating the same layout twice in a row
export const ACTS = [
  ['hook',     0.00,  4.60], // 01 Kinetic hook + morphing aurora pill → BAM! Peeled-corner StickerAudio 3D mark
  ['orbit',    4.60,  9.20], // 02 Hero 3D Titanium iPhone rising + 6 depth-sorted orbiting spec badges
  ['discord',  9.20, 16.00], // 03 Macro /setuppanel bar → 3D Discord Components V2 window + 3D pop-out 4K QR & Pairing Code
  ['ready',   16.00, 20.60], // 04 Macro /ready input → Giant Autopilot toggle switch + 8-group perimeter collage
  ['convert', 20.60, 28.00], // 05 Left kinetic dot-roulette + Right aurora WhatsApp HD Sound Sticker conversion & live tap playback
  ['daynight',28.00, 31.40], // 06 Architectural studio desk: Todo el Día ☀️ → Toda la Noche 🌙 (24/7 Veltramon)
  ['wheel',   31.40, 34.60], // 07 High-speed vertical kinetic capability drum-roll wheel
  ['servers', 34.60, 39.40], // 08 6-card Sound Sticker Bento split → 3D Discord /servers & /status multi-group telemetry
  ['specs',   39.40, 42.60], // 09 Rising aurora bars + Giant Apple hardware-spec slam (512×512 · 48 kHz · PTS=0)
  ['cta',     42.60, 48.00], // 10 Obsidian Apple × NexOAuth2 finale lockup + interactive CTA buttons
];

export const actAt = t => {
  for (let i = ACTS.length - 1; i >= 0; i--) if (t >= ACTS[i][1]) return ACTS[i];
  return ACTS[0];
};

export const TL = {
  hook: {
    line1: 0.14,
    muteCard: 0.42,
    pillMorph: [1.52, 1.92],
    pillText: 1.72,
    bam: 3.18,
    logoIn: [3.20, 3.85],
    meetText: 3.55,
    subText: 3.92,
  },
  orbit: {
    in: 4.60,
    title: 4.72,
    phoneRise: [4.75, 5.65],
    badgesIn: 5.15,
    wavePulse: 6.40,
  },
  discord: {
    in: 9.20,
    cmdPill: 9.28,
    cmdType: [9.48, 10.02], // "/setuppanel"
    cmdEnter: 10.18,
    winIn: [10.30, 10.95],
    panelLand: 10.85,
    clickQr: 12.65,
    liftQr: [12.75, 15.85],
    clickPair: 13.75,
    liftPair: [13.85, 15.85],
    onlineFlip: 14.75,
  },
  ready: {
    in: 16.00,
    barIn: 16.08,
    type: [16.28, 16.78], // "/ready"
    sendClick: 16.98,
    morphToggle: [17.12, 17.55],
    switchFlip: 17.62,
    collageIn: 17.75,
    headlineIn: 18.05,
  },
  convert: {
    in: 20.60,
    step0: 20.75, // 01 Envía video
    videoArrive: 21.05,
    step1: 22.30, // 02 Reacción ⏳
    reactWait: 22.52,
    step2: 23.75, // 03 Audio + WebP
    xrayIn: [23.85, 25.25],
    step3: 25.30, // 04 Toca y suena ✅
    stickerLand: 25.45,
    reactDone: 25.58,
    tapClick: 26.05,
    soundBurst: [26.08, 27.85],
  },
  daynight: {
    in: 28.00,
    nightSweep: [29.55, 30.25],
  },
  wheel: {
    in: 31.40,
    snaps: [31.55, 32.02, 32.49, 32.96, 33.43, 33.90],
  },
  servers: {
    bentoIn: 34.60,
    bentoSplit: 34.92,
    panelSwitch: 36.75,
    rowsIn: 37.15,
  },
  specs: {
    in: 39.40,
    slam0: 39.55, // 512×512 HD
    slam1: 40.55, // 48 kHz Opus
    slam2: 41.55, // 0 Duplicados
  },
  cta: {
    in: 42.60,
    logoIn: [42.72, 43.55],
    shine: [43.95, 44.75],
    wordmark: 43.40,
    headline: 43.88,
    buttons: 44.45,
    clickPrimary: 45.85,
    discordPing: 45.15,
  },
};

export const ROULETTE_STEPS = [
  { t: 20.75, tag: '01', label: 'Envía tu video',       sub: 'MP4 o GIF hasta 15s · sin borrar el original', badge: 'MP4' },
  { t: 22.30, tag: '02', label: 'Reacción al instante', sub: 'Confirmación inmediata mientras codifica',      badge: 'SYNC' },
  { t: 23.75, tag: '03', label: 'WebP + Opus HD',       sub: '512×512 24fps + 48kHz sincronizados a PTS=0',   badge: '48kHz' },
  { t: 25.30, tag: '04', label: 'Toca y suena',         sub: 'Sticker con Sonido nativo listo para todos',    badge: 'LIVE' },
];

export const WHEEL_ITEMS = [
  'Conserva el video original en el chat',
  'Deduplicación SHA-256 + doble stanza HEVC',
  'Multi-Grupo y Comunidades simultáneas',
  'Whitelist estricta por Servidor y Rol',
  'Cola asíncrona de 4 workers FFmpeg',
  'Menos de 1 MB garantizado en WhatsApp',
];

export const WORDS = [
  [0.00,  'STICKER'],
  [4.60,  'SONIDO'],
  [9.20,  'DISCORD'],
  [16.00, 'READY'],
  [20.60, 'SYNC'],
  [28.00, '24 / 7'],
  [31.40, 'MOTOR'],
  [34.60, 'SERVERS'],
  [39.40, 'ULTRA HD'],
  [42.60, 'AUDIO'],
];

// Studio lighting curve: 0 = Apple gallery white (#F6F7FB), 1 = Obsidian graphite (#07080D)
export const THEME = [
  [0.00,  0, 0.01],
  [3.18,  1, 0.06], // BAM! Sonic ignition
  [4.58,  0, 0.55], // White studio for 3D iPhone orbit
  [9.18,  1, 0.65], // Graphite studio for Discord V2 3D panel
  [15.95, 0, 0.55], // White studio for /ready Autopilot toggle + collage
  [27.95, 0, 0.35], // Day studio desk
  [29.55, 1, 0.70], // Night studio desk sweep
  [31.35, 0, 0.45], // White studio for kinetic wheel + bento split
  [36.70, 1, 0.55], // Graphite studio for 3D /servers telemetry
  [39.35, 0, 0.40], // High-contrast white spec slam with aurora bars
  [42.55, 1, 0.65], // Obsidian finale CTA
];

export function darkAt(t) {
  let v = THEME[0][1];
  for (let i = 1; i < THEME.length; i++) {
    const [ts, d, dur = 0.6] = THEME[i];
    if (t < ts) break;
    const p = Math.min(1, (t - ts) / dur);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    v += (d - v) * e;
  }
  return v;
}
