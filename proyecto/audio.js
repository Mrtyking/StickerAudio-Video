// StickerAudio Promo — Precision 48 kHz Stereo Sound Design + Minimal Apple/Holo Groove + Musical Sticker Playback
// Reads exact timings from src/timeline.js so every transient, whoosh peak, keystroke, toggle, and chord is frame-locked.
// Outputs: stems/mix.wav (48 kHz 16-bit stereo PCM, true-peak limited <= -1.3 dBFS) + cues.csv
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SR = 48000;
const HERE = __dirname;
const SFX_DIR = path.join(HERE, 'sfx');
const OUT_DIR = path.join(HERE, 'stems');
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const tlRes = spawnSync(process.execPath, ['--input-type=module', '-e', `import * as T from './src/timeline.js'; console.log(JSON.stringify(T));`], { cwd: HERE, encoding: 'utf8' });
  const { DUR, TL, ROULETTE_STEPS, WHEEL_ITEMS } = JSON.parse(tlRes.stdout);
  const N = Math.round(SR * DUR);

  // ---------------- Decode WAVs via FFmpeg to 48 kHz stereo float32 ----------------
  const cache = new Map();
  function loadSfx(name, a = 0, b = null, fade = 0.03) {
    const p = path.join(SFX_DIR, name);
    if (!fs.existsSync(p)) return null;
    if (!cache.has(p)) {
      const res = spawnSync('ffmpeg', ['-v', 'error', '-i', p, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 64 * 1024 * 1024 });
      if (res.status !== 0 || !res.stdout || res.stdout.length < 8) return null;
      const f32 = new Float32Array(res.stdout.buffer, res.stdout.byteOffset, Math.floor(res.stdout.byteLength / 4));
      const frames = Math.floor(f32.length / 2);
      const L = new Float64Array(frames), R = new Float64Array(frames);
      let mL = 0, mR = 0;
      for (let i = 0; i < frames; i++) { L[i] = f32[i * 2]; R[i] = f32[i * 2 + 1]; mL += L[i]; mR += R[i]; }
      mL /= frames; mR /= frames;
      let pk = 1e-9;
      for (let i = 0; i < frames; i++) {
        L[i] -= mL; R[i] -= mR;
        const a0 = Math.max(Math.abs(L[i]), Math.abs(R[i]));
        if (a0 > pk) pk = a0;
      }
      for (let i = 0; i < frames; i++) { L[i] /= pk; R[i] /= pk; }
      cache.set(p, { L, R, frames });
    }
    const raw = cache.get(p);
    const i0 = Math.max(0, Math.floor(a * SR));
    const i1 = b == null ? raw.frames : Math.min(raw.frames, Math.floor(b * SR));
    const len = Math.max(1, i1 - i0);
    const L = raw.L.slice(i0, i0 + len), R = raw.R.slice(i0, i0 + len);
    const gIn = Math.min(Math.floor(0.002 * SR), Math.floor(len / 2));
    for (let i = 0; i < gIn; i++) { const k = i / gIn; L[i] *= k; R[i] *= k; }
    if (b != null && fade > 0) {
      const gOut = Math.min(Math.floor(fade * SR), Math.floor(len / 2));
      for (let i = 0; i < gOut; i++) { const k = i / gOut; L[len - 1 - i] *= k; R[len - 1 - i] *= k; }
    }
    let pk = 1e-9;
    for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    for (let i = 0; i < len; i++) { L[i] /= pk; R[i] /= pk; }
    return { L, R, frames: len };
  }

  function pitchShift(snd, semitones) {
    if (!snd || semitones === 0) return snd;
    const ratio = Math.pow(2, semitones / 12);
    const outLen = Math.max(1, Math.floor((snd.frames - 1) / ratio));
    const L = new Float64Array(outLen), R = new Float64Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio, idx = Math.floor(pos), frac = pos - idx;
      const nx = Math.min(snd.frames - 1, idx + 1);
      L[i] = snd.L[idx] * (1 - frac) + snd.L[nx] * frac;
      R[i] = snd.R[idx] * (1 - frac) + snd.R[nx] * frac;
    }
    return { L, R, frames: outLen };
  }

  function onsetSec(snd) {
    if (!snd) return 0;
    for (let i = 0; i < snd.frames; i++) {
      if (Math.max(Math.abs(snd.L[i]), Math.abs(snd.R[i])) > 0.06) return i / SR;
    }
    return 0;
  }

  function peakSec(snd) {
    if (!snd) return 0;
    const win = 480;
    let bestE = -1, bestI = 0, cur = 0;
    for (let i = 0; i < snd.frames; i++) {
      cur += snd.L[i] * snd.L[i] + snd.R[i] * snd.R[i];
      if (i >= win) cur -= snd.L[i - win] * snd.L[i - win] + snd.R[i - win] * snd.R[i - win];
      if (cur > bestE) { bestE = cur; bestI = Math.max(0, i - Math.floor(win / 2)); }
    }
    return bestI / SR;
  }

  // ---------------- Stereo Mix Buffers & Cue Registry ----------------
  const musL = new Float64Array(N), musR = new Float64Array(N);
  const cues = [];

  class Pool {
    constructor(...items) { this.items = items.filter(Boolean); this.i = 0; }
    next() { if (!this.items.length) return null; const v = this.items[this.i % this.items.length]; this.i++; return v; }
  }

  function makeBus() {
    return { sfxL: new Float64Array(N), sfxR: new Float64Array(N), sidechain: new Float64Array(N) };
  }
  const busFull = makeBus();
  const busUser = makeBus();

  function addSfxTo(bus, sndOrPool, t, db = -6, pan = 0, align = 'onset', desc = '', duckAmt = 0) {
    const snd = sndOrPool instanceof Pool ? sndOrPool.next() : sndOrPool;
    if (!snd) return;
    const off = align === 'onset' ? onsetSec(snd) : align === 'peak' ? peakSec(snd) : 0;
    const t0 = t - off;
    const startIdx = Math.round(t0 * SR);
    const gain = Math.pow(10, db / 20);
    const th = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4;
    const gL = Math.cos(th) * 1.4142 * gain;
    const gR = Math.sin(th) * 1.4142 * gain;

    for (let i = 0; i < snd.frames; i++) {
      const dst = startIdx + i;
      if (dst < 0 || dst >= N) continue;
      bus.sfxL[dst] += snd.L[i] * gL;
      bus.sfxR[dst] += snd.R[i] * gR;
      if (duckAmt > 0) {
        const env = Math.max(Math.abs(snd.L[i]), Math.abs(snd.R[i])) * duckAmt;
        if (env > bus.sidechain[dst]) bus.sidechain[dst] = env;
      }
    }
    if (desc) cues.push([t.toFixed(2), desc]);
  }

  // Shared helper adds to BOTH full & user buses; mode-specific cues use addSfxTo(busFull/busUser, ...)
  function addSfx(sndOrPool, t, db = -6, pan = 0, align = 'onset', desc = '', duckAmt = 0) {
    const snd = sndOrPool instanceof Pool ? sndOrPool.next() : sndOrPool;
    addSfxTo(busFull, snd, t, db, pan, align, desc, duckAmt);
    addSfxTo(busUser, snd, t, db, pan, align, '', duckAmt);
  }

  // ---------------- Load Curated Studio SFX Palette ----------------
  const KEY_SINGLE = loadSfx('typing_raw.wav', 0.172, 0.263, 0.028) || loadSfx('type_letter_1.wav');
  const TYPE_POOL = new Pool(
    KEY_SINGLE,
    loadSfx('type_letter_1.wav'),
    loadSfx('type_letter_2.wav'),
    loadSfx('type_letter_3.wav'),
    loadSfx('type_letter_4.wav')
  );
  const CLICK = loadSfx('click_clean.wav') || loadSfx('ui_click.wav');
  const UI_CLICK = loadSfx('ui_click.wav');
  const SWITCH_ON = loadSfx('switch_on.wav');
  const SNAP = loadSfx('snap.wav');
  const POP = loadSfx('ui_pop.wav');
  const MSG_POP = loadSfx('message_pop.wav');
  const TILE_POOL = new Pool(
    loadSfx('tile_pop_1.wav'),
    loadSfx('tile_pop_2.wav'),
    loadSfx('tile_pop_3.wav'),
    loadSfx('tile_pop_4.wav')
  );
  const WHOOSH_POOL = new Pool(
    loadSfx('deep_whoosh.wav'),
    loadSfx('woosh_clean.wav'),
    loadSfx('whoosh_transition.wav'),
    loadSfx('cinematic_woosh.wav')
  );
  const WHOOSH_SHORT = loadSfx('whoosh_short.wav');
  const RISER = loadSfx('riser.wav', 0.9, 2.36, 0.05);
  const UI_RISER = loadSfx('ui_riser.wav', 0, 1.3, 0.05);
  const HIT = loadSfx('reverb_hit.wav');
  const BASSCRACK = loadSfx('basscrack.wav', 0, 0.95, 0.3);
  const SHARP_HIT = loadSfx('sharp_hit.wav');
  const SPARKLE = loadSfx('sparkle_ui.wav') || loadSfx('logo_sparkle.wav');
  const SUCCESS = loadSfx('success_ui.wav') || loadSfx('success_chime.wav');
  const DISCORD = loadSfx('discord_notif.wav');
  const DATA_LOAD = loadSfx('data_load.wav', 0, 1.15, 0.25);
  const SCAN = loadSfx('scan_ui.wav', 0, 1.2, 0.25);
  const TICK = loadSfx('select_clean.wav', 0, 0.28, 0.08) || loadSfx('swatch_click.wav');

  function typeTextBus(bus, str, a, b, db = -13, label = '') {
    const len = str.length;
    let last = -1;
    for (let k = 1; k <= len; k++) {
      const t = a + ((k - 0.5) / len) * (b - a);
      if (t - last < 0.048) continue;
      last = t;
      addSfxTo(bus, TYPE_POOL, t, db, ((k * 31) % 9 - 4) * 0.04, 'onset', k === 1 ? label : '');
    }
  }

  // =========================================================================
  // 1. REAL TRACK BED: "MONTAGEM ALQUIMIA" (h6itam, n7san7os & Mc Menor Do Alvorada)
  //    Calibrated low & warm ("musica bajita todo equilibrado bien") with silky
  //    8.5 kHz warmth filter AND smooth 3.7s cosine fade-out at the finale (44.1s -> 47.85s)
  //    so the ending breathes cleanly with zero audio clutter!
  // =========================================================================
  const MONTAGEM = loadSfx('montagem_alquimia.wav');
  if (MONTAGEM) {
    let pk = 1e-6;
    for (let i = 0; i < MONTAGEM.L.length; i++) {
      pk = Math.max(pk, Math.abs(MONTAGEM.L[i]), Math.abs(MONTAGEM.R[i]));
    }
    const norm = 1 / pk;
    const aLP = Math.exp(-2 * Math.PI * 8500 / SR);
    let lpL = 0, lpR = 0;
    const len = Math.min(N, MONTAGEM.L.length);
    for (let i = 0; i < len; i++) {
      const tSec = i / SR;
      const nightDip = (tSec >= 29.0 && tSec <= 31.2) ? 0.78 : 1.0;
      // Silky musical wind-down in Act 10 so ending is calm & uncluttered (no rebound after last voice line!)
      const endTaper = tSec <= 42.6 ? 1.0 : 0.5 * (1 + Math.cos(Math.PI * Math.min(1, (tSec - 42.6) / 4.8)));
      const rawL = MONTAGEM.L[i] * norm * nightDip * endTaper;
      const rawR = MONTAGEM.R[i] * norm * nightDip * endTaper;
      lpL = rawL * (1 - aLP) + lpL * aLP;
      lpR = rawR * (1 - aLP) + lpR * aLP;
      musL[i] = lpL;
      musR[i] = lpR;
    }
    cues.push(['0.00', 'musica de fondo suave: MONTAGEM ALQUIMIA (h6itam, n7san7os & Mc Menor Do Alvorada)']);
  }

  // SPECIAL HERO MOMENTS: When cursor clicks the sticker's 🔇 -> 🔊 audio icon in Act 1 (1.70s) and Act 5 (25.38s),
  // play the ACTUAL REAL AUDIO from ssstik.io_1795885755856.mov (shhh_10s.wav) synced 1:1 with the sticker's video frames!
  const SHHH_HOOK = loadSfx('shhh_10s.wav', 0.0, 1.40, 0.16);
  if (SHHH_HOOK) {
    addSfx(SHHH_HOOK, TL.hook.hookAudio[0], -2.0, 0.0, 'start', 'suena el Sticker al pulsar icono de audio en Acto 1', 0.90);
  }
  const SHHH_CLIP = loadSfx('shhh_10s.wav', 0.0, 2.52, 0.22);
  if (SHHH_CLIP) {
    addSfx(SHHH_CLIP, TL.convert.soundBurst[0], -1.5, 0.12, 'start', 'suena el audio real del Sticker con Sonido (shhh_10s.wav)', 0.90);
  }

  // =========================================================================
  // 2. FRAME-ACCURATE STUDIO FOLEY & MOTION GRAPHICS SFX
  // =========================================================================
  // ACT 1: Real Sticker Hook (Tap 🔇 -> 🔊 activates sticker audio!) + BAM Ignition
  const H = TL.hook;
  addSfx(WHOOSH_SHORT, H.line1, -12, -0.1, 'peak', 'aparece "Un sticker normal"');
  addSfx(POP, H.stickerIn + 0.06, -8.5, 0, 'onset', 'entra Sticker de WhatsApp en silencio');
  addSfx(CLICK, H.tapIcon, -4.5, -0.1, 'onset', 'clic en el icono de sonido del sticker (activa audio)');
  addSfx(RISER, H.bam, -5, 0, 'peak', 'riser hacia ignicion sonica', 0.4);
  addSfx(BASSCRACK, H.bam, -2.5, 0, 'onset', 'BAM: Conoce StickerAudio en estudio obsidiana', 0.85);
  addSfx(HIT, H.bam + 0.01, -4, 0, 'onset', '', 0.7);
  addSfx(SNAP, H.bam, -7, 0, 'onset');
  addSfx(SPARKLE, H.meetText + 0.08, -11, 0.15, 'onset', 'brillo de marca "Conoce StickerAudio."');

  // ACT 2: Hero 3D Titanium iPhone + 6 Orbiting Badges
  const O = TL.orbit;
  addSfx(WHOOSH_POOL, O.in + 0.08, -7, 0, 'peak', 'transicion al estudio blanco con iPhone 3D');
  addSfx(WHOOSH_SHORT, O.phoneRise[0] + 0.25, -8, 0, 'peak', 'sube el iPhone 16 Pro en 3D');
  for (let i = 0; i < 6; i++) {
    addSfx(pitchShift(TILE_POOL.next(), i * 1.5), 5.12 + i * 0.09, -11, -0.45 + i * 0.18, 'onset', i === 0 ? 'entran las 6 insignias 3D en orbita' : '');
  }

  // ACT 3: Full mode (Discord /setuppanel) vs User mode (TikTok & Instagram Link -> Clean Video + Sticker)
  const D = TL.discord;
  // Full mode Act 3 cues
  addSfxTo(busFull, WHOOSH_POOL, D.in + 0.05, -7, 0, 'peak', 'entra barra flotante');
  addSfxTo(busFull, POP, D.cmdPill + 0.05, -10, 0, 'onset');
  typeTextBus(busFull, '/setuppanel', D.cmdType[0], D.cmdType[1], -11, 'escribe "/setuppanel"');
  addSfxTo(busFull, CLICK, D.cmdEnter, -6, 0.15, 'onset', 'presiona ENTER');
  addSfxTo(busFull, WHOOSH_POOL, D.winIn[0] + 0.22, -6, 0, 'peak', 'despliega ventana 3D');
  addSfxTo(busFull, MSG_POP, D.panelLand + 0.05, -8, 0, 'onset');
  addSfxTo(busFull, CLICK, D.clickQr, -6, 0.2, 'onset');
  addSfxTo(busFull, WHOOSH_SHORT, D.liftQr[0] + 0.14, -8, -0.28, 'peak');
  addSfxTo(busFull, SCAN, D.liftQr[0] + 0.25, -15, -0.25, 'onset');
  addSfxTo(busFull, CLICK, D.clickPair, -6, 0.2, 'onset');
  addSfxTo(busFull, WHOOSH_SHORT, D.liftPair[0] + 0.14, -8, 0.28, 'peak');
  addSfxTo(busFull, SUCCESS, D.onlineFlip, -6, 0.2, 'onset', '', 0.40);

  // User mode Act 3 cues: Copy TikTok/IG link -> Send in WhatsApp -> Clean Video pop-out + Sound Sticker pop-out
  addSfxTo(busUser, WHOOSH_POOL, D.in + 0.05, -7.5, 0, 'peak');
  addSfxTo(busUser, POP, D.cmdPill + 0.08, -9.5, 0, 'onset');
  typeTextBus(busUser, 'tiktok.com', D.cmdType[0], D.cmdType[1], -12.5);
  addSfxTo(busUser, CLICK, D.cmdEnter, -6, 0.18, 'onset');
  addSfxTo(busUser, WHOOSH_POOL, D.winIn[0] + 0.22, -6.5, 0, 'peak');
  addSfxTo(busUser, MSG_POP, D.panelLand + 0.05, -7.5, -0.15, 'onset');
  addSfxTo(busUser, MSG_POP, D.clickQr, -7.0, -0.2, 'onset');
  addSfxTo(busUser, WHOOSH_SHORT, D.liftQr[0] + 0.14, -8.5, -0.25, 'peak');
  addSfxTo(busUser, MSG_POP, D.clickPair, -7.0, 0.2, 'onset');
  addSfxTo(busUser, WHOOSH_SHORT, D.liftPair[0] + 0.14, -8.5, 0.25, 'peak');
  addSfxTo(busUser, SUCCESS, D.onlineFlip, -6.5, 0.15, 'onset', '', 0.35);

  // ACT 4: Full mode (/ready) vs User mode (Solo entra al grupo y envía)
  const R = TL.ready;
  addSfxTo(busFull, WHOOSH_POOL, R.in + 0.05, -7, 0, 'peak', 'cambio a estudio blanco');
  typeTextBus(busFull, '/ready', R.type[0], R.type[1], -10.5, 'escribe "/ready"');
  addSfxTo(busFull, CLICK, R.sendClick, -6, 0.22, 'onset');
  addSfxTo(busFull, SWITCH_ON, R.switchFlip, -3.5, 0, 'onset', '', 0.55);
  addSfxTo(busFull, SNAP, R.switchFlip + 0.01, -8, 0, 'onset');

  addSfxTo(busUser, WHOOSH_POOL, R.in + 0.05, -7.5, 0, 'peak');
  addSfxTo(busUser, POP, R.barIn + 0.12, -9.0, 0, 'onset');
  addSfxTo(busUser, CLICK, R.sendClick, -5.5, 0.18, 'onset');
  addSfxTo(busUser, WHOOSH_SHORT, R.morphToggle[0] + 0.15, -9.0, 0, 'peak');
  addSfxTo(busUser, SUCCESS, R.switchFlip, -6.5, 0, 'onset', '', 0.35);

  for (let i = 0; i < 8; i++) {
    addSfx(pitchShift(TILE_POOL.next(), -2 + i * 1.1), R.collageIn + i * 0.048, -12.5, -0.5 + i * 0.14, 'onset', i === 0 ? 'collage de 8 categorias' : '');
  }

  // ACT 5: Kinetic Dot-Roulette + Live Video-to-Sound-Sticker Conversion
  const CV = TL.convert;
  addSfx(WHOOSH_POOL, CV.in + 0.06, -7, 0, 'peak', 'entra selector cinetico + chat WhatsApp macro');
  ROULETTE_STEPS.forEach((st, idx) => {
    addSfx(pitchShift(TICK, idx * 2), st.t, -9, -0.35, 'onset', `paso ${st.tag}: ${st.label}`);
  });
  addSfx(MSG_POP, CV.videoArrive + 0.05, -7, 0.22, 'onset', 'miembro envia video con audio al grupo');
  addSfx(POP, CV.reactWait + 0.03, -8, 0.3, 'onset', 'bot reacciona al instante con reloj');
  addSfx(MSG_POP, CV.stickerLand + 0.04, -5.5, 0.2, 'onset', 'bot responde citando el video con el Sticker con Sonido');
  addSfx(pitchShift(TICK, 9), CV.reactDone, -8, 0.28, 'onset', 'reaccion cambia a check verde sin borrar el video');
  addSfx(CLICK, CV.tapClick, -4.5, 0.18, 'onset', 'usuario toca el Sticker con Sonido para reproducirlo', 0.4);
  addSfx(SPARKLE, CV.soundBurst[0] + 0.03, -10, 0.15, 'onset');

  // ACT 6: Todo el Día ☀️ -> Toda la Noche 🌙 (24/7 Studio Desk)
  const DN = TL.daynight;
  addSfx(WHOOSH_POOL, DN.in + 0.05, -7, 0, 'peak', 'escena escritorio de estudio: Todo el Dia');
  addSfx(WHOOSH_SHORT, DN.nightSweep[0] + 0.22, -8, 0, 'peak', 'transicion de iluminacion a Toda la Noche 24/7');
  addSfx(SPARKLE, DN.nightSweep[1] - 0.05, -13, 0.2, 'onset', 'modo nocturno Veltramon 99.98% uptime');

  // ACT 7: High-Speed Kinetic Capability Wheel (6 precision snaps!)
  const W = TL.wheel;
  addSfx(WHOOSH_POOL, W.in + 0.04, -8, 0, 'peak', 'rueda cinetica de ingenieria');
  W.snaps.forEach((ts, idx) => {
    addSfx(pitchShift(UI_CLICK || TICK, idx * 1.4), ts, -8.5, 0, 'onset', `rueda [${idx + 1}/6]: ${WHEEL_ITEMS[idx]}`);
  });

  // ACT 8: 6-Card Bento Split -> Save Sound Sticker to WhatsApp Favorites!
  const SV = TL.servers;
  addSfx(POP, SV.bentoIn + 0.04, -8, 0, 'onset', 'entra tarjeta central de formatos');
  addSfx(WHOOSH_SHORT, SV.bentoSplit + 0.12, -8, 0, 'peak', 'se divide en cuadricula Bento de 6 Sound Stickers');
  for (let i = 0; i < 6; i++) {
    addSfx(pitchShift(TILE_POOL.next(), i * 1.2), SV.bentoSplit + 0.05 + i * 0.04, -13, -0.4 + i * 0.16, 'onset');
  }
  addSfx(WHOOSH_POOL, SV.panelSwitch + 0.08, -6.5, 0, 'peak', 'escena Favoritos de WhatsApp');
  addSfx(CLICK, 37.62, -5, -0.12, 'onset', 'clic en Añadir a Favoritos en WhatsApp');
  addSfx(POP, 37.68, -7, 0.20, 'onset', 'entra Sticker con Sonido en bandeja Favoritos');
  addSfx(SUCCESS, 37.74, -6, 0.12, 'onset', 'Sticker con Sonido guardado en Favoritos', 0.35);

  // ACT 9: Rising Aurora Bars + 3 Giant Apple Spec Slams
  const SP = TL.specs;
  addSfx(UI_RISER, SP.in + 0.15, -10, 0, 'peak', 'suben barras aurora de especificaciones');
  [
    [SP.slam0, 'golpe spec: 512 x 512 HD'],
    [SP.slam1, 'golpe spec: 48 kHz Opus'],
    [SP.slam2, 'golpe spec: 100% Nativo'],
  ].forEach(([ts, lbl], i) => {
    addSfx(SHARP_HIT || HIT, ts, -4.5, 0, 'onset', lbl, 0.65);
    addSfx(pitchShift(SNAP, i * 2), ts + 0.01, -9, 0, 'onset');
  });

  // ACT 10: Minimalist Uncluttered Obsidian Finale & CTA
  // (Cleaned up per user feedback: removed stacked riser + reverb hit + sparkle + loud notification pile-up at the end!)
  const CT = TL.cta;
  addSfx(WHOOSH_SHORT, CT.in + 0.10, -13.5, 0, 'peak', 'transicion limpia al cierre obsidiana');
  addSfx(POP, CT.buttons + 0.08, -12.5, 0, 'onset', 'aparece boton final CTA');
  addSfx(CLICK, CT.clickPrimary, -8.0, 0.0, 'onset', 'clic limpio en boton CTA final');

  // =========================================================================
  // 3. TIKTOK SPANISH VOICEOVER BUILDER (supports `vo/` and `vo_user/`)
  // =========================================================================
  function buildVoiceTrack(folder, startOverrides = {}) {
    const voL = new Float64Array(N), voR = new Float64Array(N), voDuck = new Float64Array(N);
    const segs = [
      [`${folder}/vo_01.wav`, startOverrides[1] ??  0.06],
      [`${folder}/vo_02.wav`, startOverrides[2] ??  3.24],
      [`${folder}/vo_03.wav`, startOverrides[3] ??  4.70],
      [`${folder}/vo_04.wav`, startOverrides[4] ??  9.34],
      [`${folder}/vo_05.wav`, startOverrides[5] ?? 16.10],
      [`${folder}/vo_06.wav`, startOverrides[6] ?? 20.72],
      [`${folder}/vo_07.wav`, startOverrides[7] ?? 28.08],
      [`${folder}/vo_08.wav`, startOverrides[8] ?? 31.50],
      [`${folder}/vo_09.wav`, startOverrides[9] ?? 36.82],
      [`${folder}/vo_10.wav`, startOverrides[10] ?? 39.54],
      [`${folder}/vo_11.wav`, startOverrides[11] ?? 42.95],
    ];
    for (const [vf, vt] of segs) {
      const clip = loadSfx(vf);
      if (!clip) continue;
      let pk = 1e-6;
      for (let i = 0; i < clip.L.length; i++) pk = Math.max(pk, Math.abs(clip.L[i]), Math.abs(clip.R[i]));
      const gVo = Math.pow(10, -2.2 / 20) / pk;
      const i0 = Math.max(0, Math.round(vt * SR));
      const len = Math.min(N - i0, clip.L.length);
      const fade = Math.min(Math.floor(0.015 * SR), Math.floor(len / 4));
      for (let i = 0; i < len; i++) {
        let env = 1;
        if (i < fade) env = i / fade;
        else if (i > len - fade) env = (len - i) / fade;
        voL[i0 + i] += clip.L[i] * gVo * env;
        voR[i0 + i] += clip.R[i] * gVo * env;
        voDuck[i0 + i] = Math.max(voDuck[i0 + i], 0.58);
      }
    }
    return { voL, voR, voDuck };
  }
  const voFull = buildVoiceTrack('vo', { 3: 4.72, 10: 39.56, 11: 43.05 });
  const voUser = buildVoiceTrack('vo_user');

  // =========================================================================
  // 4. MASTERING HELPER: BALANCED MUSIC BED + SIDECHAIN + 35Hz HPF + LIMITER
  // =========================================================================
  function highPass35(x) {
    const w0 = 2 * Math.PI * 35 / SR, cosw = Math.cos(w0), alpha = Math.sin(w0) / Math.SQRT2;
    const b0 = (1 + cosw) / 2, b1 = -(1 + cosw), b2 = (1 + cosw) / 2;
    const a0 = 1 + alpha, a1 = -2 * cosw, a2 = 1 - alpha;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
      const x0 = x[i];
      const y0 = (b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1; x1 = x0; y2 = y1; y1 = y0;
      x[i] = y0;
    }
  }

  function renderMasterWav(outFileName, { bus = busFull, vo = null, musicDb = -16.5, sfxGainDb = 0.0 } = {}) {
    const musGain = Math.pow(10, musicDb / 20);
    const sfxGain = Math.pow(10, sfxGainDb / 20);
    const att = Math.exp(-1 / (0.008 * SR)), rel = Math.exp(-1 / (0.22 * SR));
    let env = 0;
    const mixL = new Float64Array(N), mixR = new Float64Array(N);

    for (let i = 0; i < N; i++) {
      const tSec = i / SR;
      const inSticker1 = tSec >= TL.hook.hookAudio[0] - 0.04 && tSec <= TL.hook.hookAudio[1] + 0.06;
      const inSticker2 = tSec >= TL.convert.soundBurst[0] - 0.04 && tSec <= TL.convert.soundBurst[1] + 0.08;
      let target = Math.min(0.42, bus.sidechain[i] * 0.65);
      if (vo && vo.voDuck[i] > target) target = vo.voDuck[i];
      if (vo && tSec >= 45.2) target = Math.max(target, 0.58);
      if (inSticker1 || inSticker2) target = 0.90;

      env = target > env ? target + (env - target) * att : target + (env - target) * rel;
      const duck = 1 - env;
      mixL[i] = musL[i] * musGain * duck + bus.sfxL[i] * sfxGain + (vo ? vo.voL[i] : 0);
      mixR[i] = musR[i] * musGain * duck + bus.sfxR[i] * sfxGain + (vo ? vo.voR[i] : 0);
    }

    highPass35(mixL);
    highPass35(mixR);

    // 4 ms Lookahead Brickwall Safety Limiter (-1.2 dBFS ceiling)
    const ceil = Math.pow(10, -1.2 / 20);
    const blk = Math.floor(SR / 1000);
    const nb = Math.ceil(N / blk);
    const pkBlk = new Float64Array(nb);
    for (let b = 0; b < nb; b++) {
      let m = 0;
      const end = Math.min(N, (b + 1) * blk);
      for (let i = b * blk; i < end; i++) m = Math.max(m, Math.abs(mixL[i]), Math.abs(mixR[i]));
      pkBlk[b] = m;
    }
    const need = new Float64Array(nb);
    for (let b = 0; b < nb; b++) {
      let minG = 1;
      for (let k = Math.max(0, b - 1); k <= Math.min(nb - 1, b + 5); k++) {
        const g = Math.min(1, ceil / Math.max(pkBlk[k], 1e-9));
        if (g < minG) minG = g;
      }
      need[b] = minG;
    }
    const gCurve = new Float64Array(nb);
    let curG = 1;
    const kRel = Math.exp(-1 / 85);
    for (let b = 0; b < nb; b++) {
      curG = need[b] < curG ? need[b] : need[b] + (curG - need[b]) * kRel;
      gCurve[b] = curG;
    }

    const fadeInSamples = Math.floor(0.04 * SR);
    const fadeOutSamples = Math.floor(1.15 * SR);
    for (let i = 0; i < N; i++) {
      const bf = i / blk, b0 = Math.min(nb - 1, Math.floor(bf)), b1 = Math.min(nb - 1, b0 + 1);
      let g = gCurve[b0] + (gCurve[b1] - gCurve[b0]) * (bf - b0);
      if (i < fadeInSamples) g *= i / fadeInSamples;
      if (i > N - fadeOutSamples) g *= (N - i) / fadeOutSamples;
      mixL[i] *= g;
      mixR[i] *= g;
    }

    const wavBuf = Buffer.alloc(44 + N * 4);
    wavBuf.write('RIFF', 0);
    wavBuf.writeUInt32LE(36 + N * 4, 4);
    wavBuf.write('WAVE', 8);
    wavBuf.write('fmt ', 12);
    wavBuf.writeUInt32LE(16, 16);
    wavBuf.writeUInt16LE(1, 20);
    wavBuf.writeUInt16LE(2, 22);
    wavBuf.writeUInt32LE(SR, 24);
    wavBuf.writeUInt32LE(SR * 4, 28);
    wavBuf.writeUInt16LE(4, 32);
    wavBuf.writeUInt16LE(16, 34);
    wavBuf.write('data', 36);
    wavBuf.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) {
      wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixL[i])) * 32767), 44 + i * 4);
      wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mixR[i])) * 32767), 44 + i * 4 + 2);
    }
    fs.writeFileSync(path.join(OUT_DIR, outFileName), wavBuf);
  }

  // 1) Full/Owner versions (`stems/mix.wav` & `stems/mix_tiktok.wav`)
  renderMasterWav('mix.wav',             { bus: busFull, vo: null,   musicDb: -16.5, sfxGainDb: 2.0 });
  renderMasterWav('mix_tiktok.wav',      { bus: busFull, vo: voFull, musicDb: -18.5, sfxGainDb: 1.4 });

  // 2) Public/User versions — ZERO Discord/ready (`stems/mix_user.wav` & `stems/mix_user_tiktok.wav`)
  renderMasterWav('mix_user.wav',        { bus: busUser, vo: null,   musicDb: -16.5, sfxGainDb: 2.0 });
  renderMasterWav('mix_user_tiktok.wav', { bus: busUser, vo: voUser, musicDb: -18.5, sfxGainDb: 1.4 });

  cues.sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]));
  const csvRows = ['segundo,que_suena', ...cues.map(([s, d]) => `${s},"${String(d).replace(/"/g, '""')}"`)];
  fs.writeFileSync(path.join(HERE, 'cues.csv'), csvRows.join('\n') + '\n', 'utf8');

  console.log(`  Audio master OK   mix.wav, mix_tiktok.wav, mix_user.wav, mix_user_tiktok.wav (${DUR.toFixed(1)} s · 48 kHz stereo)`);
})();
