// Master precision timeline for StickerAudio Promo (48.0s @ 60 fps = 2880 frames).
// Shared by both WebGL/Canvas visual engine (src/*.js) and Node DSP sound engine (audio.js).
export const FPS = 60;
export const DUR = 48.0;

export const ACTS = [
  ['hook',     0.00,  4.60], // 01 Kinetic monochrome hook + obsidian capsule → Conoce StickerAudio (no fake logo)
  ['orbit',    4.60,  9.20], // 02 Hero 3D Titanium iPhone (real iOS WhatsApp UI) + 6 monochrome badges
  ['discord',  9.20, 16.00], // 03 Macro /setuppanel → 3D Discord Components V2 + 3D pop-out 4K QR & Pairing Code
  ['ready',   16.00, 20.60], // 04 Macro /ready input → Giant Space-Black Auto-Sticker switch + 8-group monochrome collage
  ['convert', 20.60, 28.00], // 05 Real WhatsApp 0:28 video → 10s auto-trim → Quoted Sound Sticker + click 🔇→🔊 plays real audio!
  ['daynight',28.00, 31.40], // 06 Architectural monochrome studio desk: Todo el Día → Toda la Noche (24/7 Veltramon)
  ['wheel',   31.40, 34.60], // 07 High-speed vertical kinetic user-experience wheel
  ['servers', 34.60, 39.40], // 08 6-card monochrome Bento split → Save to WhatsApp Favorites & use anywhere!
  ['specs',   39.40, 42.60], // 09 Monolithic graphite bars + Giant Apple hardware-spec slam (10s HD · 48 kHz · Nativo)
  ['cta',     42.60, 48.00], // 10 Pure typographic Apple × NexOAuth2 finale (no fake logo) + white/obsidian CTA buttons
];

export const actAt = t => {
  for (let i = ACTS.length - 1; i >= 0; i--) if (t >= ACTS[i][1]) return ACTS[i];
  return ACTS[0];
};

export const TL = {
  hook: {
    line1: 0.12,
    stickerIn: 0.34,
    tapIcon: 1.68,
    hookAudio: [1.70, 3.12],
    bam: 3.18,
    meetText: 3.32,
    subText: 3.74,
  },
  orbit: {
    in: 4.60,
    title: 4.72,
    phoneRise: [4.75, 5.65],
    badgesIn: 5.15,
  },
  discord: {
    in: 9.20,
    cmdPill: 9.28,
    cmdType: [9.48, 10.02],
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
    type: [16.28, 16.78],
    sendClick: 16.98,
    morphToggle: [17.12, 17.55],
    switchFlip: 17.62,
    collageIn: 17.75,
    headlineIn: 18.05,
  },
  convert: {
    in: 20.60,
    step0: 20.75,      // 01 Envía cualquier video (0:28)
    videoArrive: 21.00,
    step1: 22.15,      // 02 Toma los primeros 10s
    reactWait: 22.30,
    xrayIn: [22.45, 24.45],
    step2: 23.60,      // 03 Responde con el Sticker
    stickerLand: 24.25,
    reactDone: 24.40,
    step3: 25.10,      // 04 Toca 🔇 y suena el audio real!
    tapClick: 25.35,
    soundBurst: [25.38, 27.88], // 2.50s of real shhh_10s.wav playback!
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
    slam0: 39.55,
    slam1: 40.55,
    slam2: 41.55,
  },
  cta: {
    in: 42.60,
    wordmark: 42.95,
    headline: 43.50,
    buttons: 44.15,
    discordPing: 44.95,
    clickPrimary: 45.75,
  },
};

export const ROULETTE_STEPS = [
  { t: 20.75, tag: '01', label: 'Envía cualquier video', sub: 'Sin importar cuánto dure (ej. 0:28), sin borrarlo', badge: 'VIDEO' },
  { t: 22.15, tag: '02', label: 'Primeros 10s + audio',  sub: 'Recorta los 10 primeros segundos en 512×512 HD',  badge: '10 SEG' },
  { t: 23.60, tag: '03', label: 'Responde citándolo',    sub: 'Entrega el Sticker con Sonido listo en el chat',  badge: 'SYNC' },
  { t: 25.10, tag: '04', label: 'Activa el sonido',      sub: 'Toca el botón de audio del sticker y escúchalo',  badge: 'AUDIO' },
];

export const ROULETTE_STEPS_USER = [
  { t: 20.75, tag: '01', label: 'Envía video o link',    sub: 'Desde tu galería, TikTok o Instagram, sin borrarlo', badge: 'ENVÍA' },
  { t: 22.15, tag: '02', label: 'Primeros 10s + audio',  sub: 'Recorta los 10 primeros segundos en 512×512 HD',     badge: '10 SEG' },
  { t: 23.60, tag: '03', label: 'Responde citándolo',    sub: 'Entrega el Sticker con Sonido listo en el grupo',    badge: 'LISTO' },
  { t: 25.10, tag: '04', label: 'Activa el sonido',      sub: 'Toca el botón de audio del sticker y escúchalo',     badge: 'AUDIO' },
];

export const WHEEL_ITEMS = [
  'Toma los primeros 10 segundos con audio',
  'Conserva el video original en el chat',
  'Guárdalos en Favoritos con un solo toque',
  'Úsalos en cualquier chat o comunidad',
  'Acepta videos largos, cortos y GIFs',
  'Conversión instantánea en alta definición',
];

export const WHEEL_ITEMS_USER = [
  'Links de TikTok e Instagram sin marca de agua',
  'Toma los primeros 10 segundos con audio',
  'Conserva el video limpio en el chat',
  'Guárdalos en Favoritos con un solo toque',
  'Úsalos en cualquier chat o comunidad',
  'Solo entra al grupo y envía sin comandos',
];

export const WORDS = [
  [0.00,  'STICKER'],
  [4.60,  'SONIDO'],
  [9.20,  'DISCORD'],
  [16.00, 'READY'],
  [20.60, '10 SEG'],
  [28.00, '24 / 7'],
  [31.40, 'SIMPLE'],
  [34.60, 'FAVORITOS'],
  [39.40, 'ULTRA HD'],
  [42.60, 'AUDIO'],
];

export const WORDS_USER = [
  [0.00,  'STICKER'],
  [4.60,  'SONIDO'],
  [9.20,  'LINKS'],
  [16.00, 'GRUPOS'],
  [20.60, '10 SEG'],
  [28.00, '24 / 7'],
  [31.40, 'SIMPLE'],
  [34.60, 'FAVORITOS'],
  [39.40, 'ULTRA HD'],
  [42.60, 'AUDIO'],
];

export const THEME = [
  [0.00,  0, 0.01],
  [3.18,  1, 0.06],
  [4.58,  0, 0.55],
  [9.18,  1, 0.65],
  [15.95, 0, 0.55],
  [27.95, 0, 0.35],
  [29.55, 1, 0.70],
  [31.35, 0, 0.45],
  [36.70, 1, 0.55],
  [39.35, 0, 0.40],
  [42.55, 1, 0.65],
];

export const THEME_USER = [
  [0.00,  0, 0.01],
  [3.18,  1, 0.06],
  [4.58,  0, 0.55],
  // Stays luminous Apple White (#F5F5F7) across Act 2, Act 3 (Apple White Chat Modal), Act 4 & Act 5!
  [27.95, 0, 0.35],
  [29.55, 1, 0.70],
  [31.35, 0, 0.45],
  [36.70, 1, 0.55],
  [39.35, 0, 0.40],
  [42.55, 1, 0.65],
];

export function darkAt(t, userMode = false) {
  const th = userMode ? THEME_USER : THEME;
  let v = th[0][1];
  for (let i = 1; i < th.length; i++) {
    const [ts, d, dur = 0.6] = th[i];
    if (t < ts) break;
    const p = Math.min(1, (t - ts) / dur);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    v += (d - v) * e;
  }
  return v;
}
