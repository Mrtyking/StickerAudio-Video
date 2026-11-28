// High-precision 2D Kinetic & Apple-Keynote Monochrome Scenes (1920×1080 logical space).
// Zero fake brand logo; authentic WhatsApp iOS Sound-Sticker UI with real 10s video & audio activation.
import { TL, ROULETTE_STEPS, WHEEL_ITEMS, darkAt } from './timeline.js';
import {
  E, clamp, lerp, prog, rr, mixHex, mixRGBA,
  sora, mono, txt, fitTxt, spaced, typed,
  ICON, drawMinimalBadge, drawShhhFrame, drawStickerAudioBadge, drawWhatsAppStickerReply, drawStickerTrayWaveBadge, drawWordmark, drawCursor,
} from './lib.js';

let ASSETS = { nexoLogo: null, shhhSheet: null };
export function setOverlayAssets(a) { ASSETS = { ...ASSETS, ...a }; }

function maskedHeadline(ctx, text, cx, y, size, t0, t, { dark = 0, mutedWords = [], weight = 800 } = {}) {
  sora(ctx, size, weight);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const words = text.split(' ');
  const sp = ctx.measureText(' ').width;
  const ws = words.map(w => ctx.measureText(w).width);
  const tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let px = cx - tot / 2;

  words.forEach((w, i) => {
    const p = E.outExpo(prog(t, t0 + i * 0.065, t0 + 0.55 + i * 0.065));
    if (p <= 0) { px += ws[i] + sp; return; }
    ctx.save();
    ctx.beginPath();
    ctx.rect(px - 10, y - size * 1.12, ws[i] + 20, size * 1.45);
    ctx.clip();
    if (mutedWords.includes(i)) {
      ctx.fillStyle = mixHex('#86868B', '#8E8E93', dark);
    } else {
      const g = ctx.createLinearGradient(0, y - size, 0, y + 6);
      g.addColorStop(0, mixHex('#111113', '#FFFFFF', dark));
      g.addColorStop(1, mixHex('#27272A', '#D4D4D8', dark));
      ctx.fillStyle = g;
    }
    ctx.fillText(w, px, y + (1 - p) * size * 1.18);
    ctx.restore();
    px += ws[i] + sp;
  });
}

function drawChapterCaption(ctx, t, t0, t1, tag, title, dark = 1) {
  if (t < t0 || t > t1 + 0.25) return;
  const p = E.outExpo(prog(t, t0, t0 + 0.45));
  const out = E.in(prog(t, t1 - 0.28, t1 + 0.15));
  const al = clamp(p) * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  const X0 = 88, Y0 = 988;

  const vg = ctx.createLinearGradient(0, 810, 0, 1080);
  vg.addColorStop(0, mixRGBA('#F5F5F7', '#070709', dark, 0));
  vg.addColorStop(1, mixRGBA('#F5F5F7', '#070709', dark, 0.90));
  ctx.fillStyle = vg;
  ctx.fillRect(0, 810, 1920, 270);

  rr(ctx, X0, Y0 - 58, 34 * p, 3.5, 1.75);
  ctx.fillStyle = mixHex('#111113', '#FFFFFF', dark);
  ctx.fill();
  mono(ctx, 15.5, 800);
  ctx.fillStyle = mixHex('#52525B', '#A1A1AA', dark);
  spaced(ctx, tag, X0 + 48, Y0 - 51, 3.5, 'left');

  ctx.save();
  ctx.beginPath();
  ctx.rect(X0 - 6, Y0 - 40, 1480, 58);
  ctx.clip();
  sora(ctx, 34, 700);
  ctx.fillStyle = mixHex('#111113', '#F5F5F7', dark);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, X0, Y0 + (1 - p) * 44);
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ACT 1 (0.00s – 4.60s): REAL SOUND STICKER HOOK (TAP 🔇 → 🔊) → PURE TYPOGRAPHIC REVEAL
// ============================================================================
function drawAct1Hook(ctx, t) {
  const H = TL.hook;
  if (t > 4.68) return;

  if (t < H.bam + 0.05) {
    const rush = E.in(prog(t, H.bam - 0.18, H.bam + 0.02));
    const swap = E.inOut(prog(t, H.tapIcon - 0.06, H.tapIcon + 0.28));
    const audioOn = t >= H.tapIcon;
    const tapPrs = t >= H.tapIcon - 0.04 && t < H.tapIcon + 0.24
      ? Math.sin(prog(t, H.tapIcon - 0.04, H.tapIcon + 0.24) * Math.PI)
      : 0;

    ctx.save();
    ctx.translate(960, 540);
    const sc = 1 + rush * 0.72;
    ctx.scale(sc, sc);
    ctx.translate(-960, -540);

    // 1. Top Kinetic Headline: "Un sticker normal / no tiene sonido." → "Dale al icono. Y suena."
    if (swap < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - swap;
      ctx.translate(0, -swap * 34);
      maskedHeadline(ctx, 'Un sticker normal', 960, 224, 84, H.line1, t, { dark: 0, mutedWords: [0], weight: 800 });
      const subP = E.outQuint(prog(t, H.line1 + 0.16, H.line1 + 0.55));
      ctx.globalAlpha *= subP;
      txt(ctx, 'no tiene sonido.', 960, 276 + (1 - subP) * 14, 28, '#86868B', 600, 'center', 'SORA');
      ctx.restore();
    }
    if (swap > 0.01) {
      ctx.save();
      ctx.globalAlpha = swap;
      ctx.translate(0, (1 - swap) * 34);
      sora(ctx, 84, 800);
      const wA = ctx.measureText('Dale al icono. ').width;
      const wB = ctx.measureText('Y suena.').width;
      const hx = 960 - (wA + wB) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#71717A';
      ctx.fillText('Dale al icono. ', hx, 224);
      ctx.fillStyle = '#111113';
      ctx.fillText('Y suena.', hx + wA, 224);
      txt(ctx, 'Sonido real integrado directo en el sticker.', 960, 276, 26, '#52525B', 600, 'center', 'MAN');
      ctx.restore();
    }

    // 2. Hero Authentic WhatsApp Sound-Sticker Card (NO voice-note bar — real square sticker + top-left 🔇 → 🔊!)
    const sp = E.outBack(prog(t, H.stickerIn, H.stickerIn + 0.52), 1.25);
    if (sp > 0) {
      const sw = 316, sh = 434;
      const sx = 960 - sw / 2, sy = 336 + (1 - sp) * 36;
      const popScale = (0.90 + 0.10 * sp) * (1 + 0.032 * tapPrs);

      ctx.save();
      ctx.globalAlpha = clamp(sp * 1.4);
      ctx.translate(960, sy + sh / 2);
      ctx.scale(popScale, popScale);
      ctx.translate(-960, -(sy + sh / 2));

      // Soft studio pedestal shadow around the dark WhatsApp sticker bubble
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
      ctx.shadowBlur = 48;
      ctx.shadowOffsetY = 20;
      rr(ctx, sx, sy, sw, sh, 22);
      ctx.fillStyle = '#2C2C2E';
      ctx.fill();
      ctx.restore();

      const clipTime = audioOn ? (t - H.tapIcon) : 0.15;
      const { badgeX, badgeY } = drawWhatsAppStickerReply(ctx, sx, sy, sw, sh, ASSETS.shhhSheet, {
        sender: 'Demon',
        clipTime,
        audioActive: audioOn,
        timeLabel: '9:41 p. m.',
      });

      // Sleek Apple Pro pointer gliding in and clicking the sticker's top-left sound icon (`🔇` → `🔊`)!
      if (t >= 1.08 && t <= 2.75) {
        const enterA = clamp((t - 1.08) / 0.18) * (1 - prog(t, 2.45, 2.75));
        const mv = E.inOut(prog(t, 1.12, H.tapIcon - 0.03));
        const drift = E.outQuint(prog(t, H.tapIcon + 0.22, 2.55));
        const curX = lerp(sx + sw + 115, badgeX + 3, mv) - drift * 26;
        const curY = lerp(sy + sh - 35, badgeY + 4, mv) + drift * 18;
        ctx.save();
        ctx.globalAlpha *= enterA;
        drawCursor(ctx, curX, curY, tapPrs, 1.28);
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // Phase B (3.18 – 4.60s): Pure Apple Typographic Reveal (no fake logo, no circle lines, no eyebrow pills!)
  if (t >= H.bam - 0.04) {
    const out = E.inOut(prog(t, 4.35, 4.66));
    ctx.save();
    ctx.globalAlpha = 1 - out;

    const bt = Math.max(0, t - H.bam);
    if (bt < 1.35) {
      const glowA = Math.exp(-bt * 2.2) * 0.18;
      const bgGlow = ctx.createRadialGradient(960, 520, 0, 960, 520, 680);
      bgGlow.addColorStop(0, `rgba(255, 255, 255, ${glowA})`);
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, 1920, 1080);
    }

    if (t >= H.meetText) {
      const mp = E.outExpo(prog(t, H.meetText, H.meetText + 0.48));
      ctx.save();
      ctx.translate(0, (1 - mp) * 28 - out * 25);
      ctx.globalAlpha *= mp;
      sora(ctx, 112, 800);
      const wMeet = ctx.measureText('Conoce ').width;
      const wBrand = ctx.measureText('StickerAudio.').width;
      const x0 = 960 - (wMeet + wBrand) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#8E8E93';
      ctx.fillText('Conoce ', x0, 508);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('StickerAudio.', x0 + wMeet, 508);
      ctx.restore();
    }

    if (t >= H.subText) {
      const sp = E.outQuint(prog(t, H.subText, H.subText + 0.45));
      ctx.save();
      ctx.globalAlpha *= sp;
      txt(ctx, 'Envía cualquier video en WhatsApp  •  Toma los primeros 10 segundos con audio', 960, 608 + (1 - sp) * 16, 25, '#A1A1AA', 600, 'center', 'MAN');
      ctx.restore();
    }

    const fl = t < H.bam - 0.02 ? 0 : Math.min(1, (t - H.bam + 0.02) / 0.025) * Math.exp(-Math.max(0, t - H.bam - 0.03) * 9);
    if (fl > 0.005) {
      ctx.fillStyle = `rgba(255,255,255,${fl})`;
      ctx.fillRect(0, 0, 1920, 1080);
    }
    ctx.restore();
  }
}

// ============================================================================
// ACT 2 (4.60s – 9.20s): HEADER OVER 3D TITANIUM IPHONE ORBIT
// ============================================================================
function drawAct2OrbitOverlay(ctx, t) {
  if (t < 4.55 || t > 9.30) return;
  const inn = E.outQuint(prog(t, 4.62, 5.15));
  const out = E.inOut(prog(t, 8.80, 9.22));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(0, -out * 30);

  maskedHeadline(ctx, 'Tus videos. Ahora suenan.', 960, 152, 80, 4.70, t, { dark: 0, mutedWords: [0, 1], weight: 800 });
  ctx.restore();
}

// ============================================================================
// ACT 4 (16.00s – 20.60s): MACRO /ready → SPACE-BLACK TOGGLE + MONOCHROME COLLAGE
// ============================================================================
const COLLAGE_CARDS = [
  { x:  64, y:  62, w: 340, h: 196, title: 'Vault Clips',     tag: 'Auto-Sticker ON',   dark: true,  icon: 'volume' },
  { x: 454, y:  42, w: 330, h: 168, title: 'Clips Virales',   tag: 'Primeros 10s HD',  dark: false, icon: 'video' },
  { x:1136, y:  42, w: 330, h: 168, title: 'Beats & Música',  tag: '48 kHz Opus',      dark: true,  icon: 'music' },
  { x:1516, y:  62, w: 340, h: 196, title: 'Comunidad VIP',   tag: '1,420 miembros',   dark: false, icon: 'users' },
  { x:  52, y: 442, w: 304, h: 204, title: 'Memes 24/7',      tag: '10s + Audio',      dark: false, icon: 'sparkles' },
  { x:1564, y: 442, w: 304, h: 204, title: 'Anime & Edits',   tag: '24 FPS WebP',      dark: true,  icon: 'sparkles' },
  { x: 110, y: 822, w: 360, h: 196, title: 'Gaming & Clips',  tag: 'Reacciones con voz', dark: true,  icon: 'zap' },
  { x:1450, y: 822, w: 360, h: 196, title: 'Fútbol & Reels',  tag: 'Sin borrar video', dark: false, icon: 'zap' },
];

function drawAct4Ready(ctx, t) {
  const R = TL.ready;
  if (t < R.in - 0.05 || t > 20.68) return;
  const out = E.inOut(prog(t, 20.22, 20.62));
  ctx.save();
  ctx.globalAlpha = 1 - out;

  const morph = E.inOut(prog(t, R.morphToggle[0], R.morphToggle[1]));
  const flip = E.outBack(prog(t, R.switchFlip, R.switchFlip + 0.42), 1.5);

  if (t >= R.collageIn) {
    COLLAGE_CARDS.forEach((c, i) => {
      const cp = E.outBack(prog(t, R.collageIn + i * 0.045, R.collageIn + 0.52 + i * 0.045), 1.32);
      if (cp <= 0) return;
      const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      const fx = lerp(960, cx, cp) + Math.sin(t * 1.6 + i) * 4;
      const fy = lerp(520, cy, cp) + Math.cos(t * 1.4 + i * 1.3) * 4;

      ctx.save();
      ctx.globalAlpha *= clamp(cp * 1.3);
      ctx.translate(fx, fy);
      ctx.rotate(((i % 2 ? 1 : -1) * 0.022) * cp);
      ctx.scale(0.6 + 0.4 * cp, 0.6 + 0.4 * cp);

      ctx.save();
      ctx.shadowColor = c.dark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.10)';
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 14;
      rr(ctx, -c.w / 2, -c.h / 2, c.w, c.h, 26);
      const cg = ctx.createLinearGradient(-c.w / 2, -c.h / 2, c.w / 2, c.h / 2);
      if (c.dark) {
        cg.addColorStop(0, '#222227');
        cg.addColorStop(1, '#0C0C0F');
      } else {
        cg.addColorStop(0, '#FFFFFF');
        cg.addColorStop(1, '#F2F2F5');
      }
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();

      rr(ctx, -c.w / 2, -c.h / 2, c.w, c.h, 26);
      ctx.strokeStyle = c.dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      rr(ctx, -c.w / 2 + 24, -c.h / 2 + 22, 46, 46, 14);
      ctx.fillStyle = c.dark ? '#27272A' : '#E4E4E7';
      ctx.fill();
      ICON(ctx, c.icon, -c.w / 2 + 35, -c.h / 2 + 33, 24, c.dark ? '#FFFFFF' : '#111113', 2.2);

      for (let b = 0; b < 6; b++) {
        const bh = 12 + 22 * Math.abs(Math.sin(t * 7 + i + b * 0.8));
        rr(ctx, c.w / 2 - 74 + b * 9, -c.h / 2 + 45 - bh / 2, 4.5, bh, 2.2);
        ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.82)' : 'rgba(17,17,19,0.75)';
        ctx.fill();
      }

      fitTxt(ctx, c.title, -c.w / 2 + 26, c.h / 2 - 56, c.w - 52, 22, c.dark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
      rr(ctx, -c.w / 2 + 24, c.h / 2 - 36, 152, 24, 12);
      ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)';
      ctx.fill();
      txt(ctx, c.tag, -c.w / 2 + 100, c.h / 2 - 24, 12, c.dark ? '#D4D4D8' : '#52525B', 700, 'center', 'JBM');
      ctx.restore();
    });
  }

  if (morph < 0.98) {
    const bp = E.outBack(prog(t, R.barIn, R.barIn + 0.45), 1.3);
    const str = typed('/ready', t, R.type[0], R.type[1]);
    const sendPrs = t >= R.sendClick && t < R.sendClick + 0.24 ? Math.sin(prog(t, R.sendClick, R.sendClick + 0.24) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha *= (1 - morph) * clamp(bp * 1.4);
    ctx.translate(960, 510);
    const bsc = (0.88 + 0.12 * bp) * (1 - 0.18 * morph);
    ctx.scale(bsc, bsc);

    txt(ctx, 'DENTRO DE CUALQUIER GRUPO DE WHATSAPP', 0, -96, 15, '#6E6E73', 800, 'center', 'JBM');

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 18;
    rr(ctx, -370, -54, 740, 108, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    rr(ctx, -370, -54, 740, 108, 54);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ICON(ctx, 'whatsapp', -326, -20, 40, '#111113');
    mono(ctx, 44, 800);
    ctx.fillStyle = '#111113';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tw = str ? ctx.measureText(str).width : 0;
    if (str) ctx.fillText(str, -262, 0);
    else txt(ctx, 'Escribe un comando...', -262, 0, 28, '#86868B', 500);

    if (t < R.sendClick + 0.05) {
      ctx.fillStyle = '#111113';
      rr(ctx, -256 + tw, -24, 4, 48, 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(312, 0);
    ctx.scale(1 - 0.12 * sendPrs, 1 - 0.12 * sendPrs);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#111113';
    ctx.fill();
    ICON(ctx, 'send', -14, -13, 28, '#FFFFFF', 2.5);
    ctx.restore();

    if (t >= 16.2 && t <= 17.25) {
      drawCursor(ctx, lerp(180, 316, E.inOut(prog(t, 16.55, 16.95))), lerp(58, 8, E.inOut(prog(t, 16.55, 16.95))), sendPrs, 1.1);
    }
    ctx.restore();
  }

  if (morph > 0.02) {
    ctx.save();
    ctx.globalAlpha *= clamp(morph * 1.4);
    ctx.translate(960, 465 - out * 24);
    const tsc = lerp(0.82, 1, E.outBack(morph, 1.3));
    ctx.scale(tsc, tsc);

    sora(ctx, 74, 800);
    const labelW = ctx.measureText('Auto-Sticker').width;
    const swW = 166, swH = 92, gap = 30;
    const totalW = labelW + gap + swW;
    const startX = -totalW / 2;

    ctx.fillStyle = '#111113';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Auto-Sticker', startX, 0);

    const sx = startX + labelW + gap, sy = -swH / 2;
    const kOn = clamp(flip);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    rr(ctx, sx, sy, swW, swH, swH / 2);
    ctx.fillStyle = mixHex('#D4D4D8', '#111113', kOn);
    ctx.fill();
    ctx.restore();

    const knobR = (swH - 14) / 2;
    const knobX = lerp(sx + 7 + knobR, sx + swW - 7 - knobR, clamp(flip, 0, 1.06));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.arc(knobX, 0, knobR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    if (kOn > 0.5) ICON(ctx, 'check', knobX - 13, -13, 26, '#111113', 3);

    if (t >= R.headlineIn) {
      const hp = E.outQuint(prog(t, R.headlineIn, R.headlineIn + 0.45));
      ctx.globalAlpha *= hp;
      txt(ctx, 'Un solo /ready como admin.', 0, 92 + (1 - hp) * 16, 32, '#111113', 800, 'center', 'SORA');
      txt(ctx, 'Manda cualquier video: el bot recorta los primeros 10s con audio en automático.', 0, 136 + (1 - hp) * 16, 19.5, '#6E6E73', 600, 'center', 'MAN');
    }

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 5 (20.60s – 28.00s): REAL iOS WHATSAPP CHAT + 0:28 SHHH VIDEO -> 10s STICKER + CLICK 🔇→🔊
// ============================================================================
function drawAct5Convert(ctx, t) {
  const CV = TL.convert;
  if (t < CV.in - 0.05 || t > 28.05) return;
  const inn = E.outExpo(prog(t, CV.in, CV.in + 0.5));
  const out = E.inOut(prog(t, 27.62, 27.98));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  let activeFloat = 0;
  for (let i = 1; i < ROULETTE_STEPS.length; i++) {
    activeFloat += E.inOut(prog(t, ROULETTE_STEPS[i].t - 0.12, ROULETTE_STEPS[i].t + 0.24));
  }

  // ---- LEFT SIDE: Monochrome Apple Kinetic Selector ----
  const LX = 126, baseY = 296, rowGap = 152;
  txt(ctx, 'FLUJO REAL EN WHATSAPP', LX, 184, 14.5, '#6E6E73', 800, 'left', 'JBM');

  const dotY = baseY + activeFloat * rowGap;
  ctx.save();
  const dg = ctx.createRadialGradient(LX - 34, dotY, 2, LX - 34, dotY, 26);
  dg.addColorStop(0, 'rgba(17,17,19,0.28)');
  dg.addColorStop(1, 'rgba(17,17,19,0)');
  ctx.fillStyle = dg;
  ctx.beginPath(); ctx.arc(LX - 34, dotY, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(LX - 34, dotY, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#111113';
  ctx.fill();
  ctx.restore();

  ROULETTE_STEPS.forEach((st, idx) => {
    const dist = Math.abs(activeFloat - idx);
    const focus = clamp(1 - dist);
    const ry = baseY + idx * rowGap;
    const sz = lerp(40, 50, focus);
    sora(ctx, sz, focus > 0.5 ? 800 : 700);
    ctx.fillStyle = mixRGBA('#A1A1AA', '#111113', focus, lerp(0.42, 1, focus));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lw = ctx.measureText(st.label).width;
    ctx.fillText(st.label, LX + focus * 8, ry);

    if (focus > 0.35 && st.badge) {
      ctx.save();
      ctx.globalAlpha *= (focus - 0.35) / 0.65;
      const bx = LX + focus * 8 + lw + 16;
      rr(ctx, bx, ry - 15, 76, 30, 15);
      ctx.fillStyle = '#111113';
      ctx.fill();
      txt(ctx, st.badge, bx + 38, ry, 12, '#FFFFFF', 800, 'center', 'JBM');
      ctx.restore();
    }

    if (focus > 0.08) {
      ctx.save();
      ctx.globalAlpha *= focus;
      txt(ctx, st.sub, LX + 8, ry + 42, 17.5, '#6E6E73', 600, 'left', 'MAN');
      ctx.restore();
    }
  });

  // ---- RIGHT SIDE: Authentic iOS WhatsApp Chat Frame (`Sticker Audio`) ----
  const AX = 860, AY = 72, AW = 964, AH = 936;
  ctx.save();
  ctx.translate((1 - inn) * 80, out * 40);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
  ctx.shadowBlur = 58;
  ctx.shadowOffsetY = 24;
  rr(ctx, AX, AY, AW, AH, 44);
  const bezelG = ctx.createLinearGradient(AX, AY, AX + AW, AY + AH);
  bezelG.addColorStop(0.0, '#71717A');
  bezelG.addColorStop(0.3, '#27272A');
  bezelG.addColorStop(0.7, '#3F3F46');
  bezelG.addColorStop(1.0, '#18181B');
  ctx.fillStyle = bezelG;
  ctx.fill();
  ctx.restore();

  const CX = AX + 12, CY = AY + 12, CW = AW - 24, CH = AH - 24;
  ctx.save();
  rr(ctx, CX, CY, CW, CH, 34);
  ctx.clip();

  // Dark smoky organic glass WhatsApp wallpaper (from screenshots!)
  ctx.fillStyle = '#060709';
  ctx.fillRect(CX, CY, CW, CH);
  const b1 = ctx.createRadialGradient(CX + 260, CY + 310, 20, CX + 260, CY + 310, 320);
  b1.addColorStop(0, 'rgba(60, 64, 78, 0.22)');
  b1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = b1; ctx.fillRect(CX, CY, CW, CH);

  // Authentic iOS WhatsApp Liquid-Glass Header (`<` | `Sticker Audio · Charlie, NexOAuth2, Popolin...` | `📹 ⌄`)
  ctx.beginPath(); ctx.arc(CX + 46, CY + 48, 23, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  ICON(ctx, 'chevL', CX + 34, CY + 36, 24, '#FFFFFF', 2.4);

  rr(ctx, CX + 82, CY + 23, 470, 50, 25);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  drawMinimalBadge(ctx, CX + 110, CY + 48, 38, 'volume', true);
  txt(ctx, 'Vault Clips', CX + 140, CY + 40, 17, '#FFFFFF', 700, 'left', 'MAN');
  txt(ctx, 'Demon, Kairo, Vex, Zeph...', CX + 140, CY + 59, 12.5, '#98989F', 500, 'left', 'MAN');

  rr(ctx, CX + CW - 104, CY + 23, 80, 50, 25);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  ICON(ctx, 'video', CX + CW - 88, CY + 37, 22, '#FFFFFF', 2);
  ICON(ctx, 'chevD', CX + CW - 56, CY + 40, 16, '#AEAEB2', 2.2);

  // 1. Incoming/Sent Vertical Video Message on Left (`Demon`, `0:28` video!)
  const vp = E.outBack(prog(t, CV.videoArrive, CV.videoArrive + 0.42), 1.25);
  if (vp > 0) {
    const vx = CX + 42, vy = CY + 96 + (1 - vp) * 30, vw = 286, vh = 436;
    ctx.save();
    ctx.globalAlpha *= clamp(vp * 1.4);

    // Bubble container (#1E1E22 header strip + portrait video)
    rr(ctx, vx, vy, vw, vh, 22);
    ctx.fillStyle = '#1E1E22';
    ctx.fill();
    txt(ctx, 'Demon', vx + 16, vy + 21, 14.5, '#E4E4E7', 700, 'left', 'MAN');

    ctx.save();
    rr(ctx, vx + 4, vy + 38, vw - 8, vh - 42, 18);
    ctx.clip();
    // Show live preview of first frames of ssstik.io video!
    drawShhhFrame(ctx, ASSETS.shhhSheet, 0.15, vx + 4, vy + 38, vw - 8, vh - 42, { radius: 0, fit: 'cover' });
    const vg = ctx.createLinearGradient(vx, vy + vh - 70, vx, vy + vh);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.80)');
    ctx.fillStyle = vg;
    ctx.fillRect(vx, vy + vh - 70, vw, 70);

    // Center translucent white play circle `▶`
    ctx.beginPath(); ctx.arc(vx + vw / 2, vy + 38 + (vh - 42) / 2, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 225, 230, 0.86)'; ctx.fill();
    ICON(ctx, 'play', vx + vw / 2 - 14, vy + 38 + (vh - 42) / 2 - 15, 30, '#1C1C1E');

    // Bottom-left `📹 0:28` (shows bot accepts ANY length video and takes first 10s!) + bottom-right timestamp
    ICON(ctx, 'videoSolid', vx + 16, vy + vh - 27, 15, '#FFFFFF');
    txt(ctx, '0:28', vx + 36, vy + vh - 19, 13, '#FFFFFF', 700, 'left', 'JBM');
    txt(ctx, '9:41 p. m.', vx + vw - 16, vy + vh - 19, 12, '#E5E5EA', 500, 'right', 'MAN');
    ctx.restore();

    // Forward button circle on right of incoming video (exact match to Screenshot #1!)
    ctx.beginPath(); ctx.arc(vx + vw + 26, vy + vh * 0.52, 17, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60, 60, 67, 0.72)'; ctx.fill();
    ICON(ctx, 'forward', vx + vw + 17, vy + vh * 0.52 - 9, 18, '#E5E5EA', 2.2);

    // Reaction pill hanging on bottom-left of video (`⏳` -> `✅`, exact match to Screenshot #1!)
    if (t >= CV.reactWait) {
      const rp = E.outBack(prog(t, CV.reactWait, CV.reactWait + 0.32), 1.8);
      const done = t >= CV.reactDone;
      const rx = vx + 34, ry = vy + vh + 6;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(rp, rp);
      rr(ctx, -22, -14, 44, 28, 14);
      ctx.fillStyle = '#242428';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (done) ICON(ctx, 'check', -9, -9, 18, '#FFFFFF', 2.8);
      else ICON(ctx, 'clock', -9, -9, 18, '#D4D4D8', 2.3);
      ctx.restore();
    }

    ctx.restore();
  }

  // 2. Bot Quoted Sound-Sticker Reply on Bottom-Right (`24.25 – 28.00s`)!
  //    Starts with `🔇` muted badge; at `tapClick = 25.35s` cursor clicks the `🔇` badge -> turns `🔊` and plays real audio!
  if (t >= CV.stickerLand) {
    const sp = E.outBack(prog(t, CV.stickerLand, CV.stickerLand + 0.42), 1.32);
    const audioActive = t >= CV.soundBurst[0];
    const tapPrs = t >= CV.tapClick && t < CV.tapClick + 0.24 ? Math.sin(prog(t, CV.tapClick, CV.tapClick + 0.24) * Math.PI) : 0;

    // Sticker clip time: before click it loops gently at 0.0..0.8s; on click at 25.38s it plays 0.0 -> 2.50s 1:1 with shhh_10s.wav!
    const clipTime = audioActive
      ? (t - CV.soundBurst[0])
      : ((t - CV.stickerLand) * 0.7) % 0.85;

    const sx = CX + 548, sy = CY + 366, sw = 342, sh = 466;
    ctx.save();
    ctx.globalAlpha *= clamp(sp * 1.4);
    ctx.translate(0, (1 - sp) * 34);

    const { badgeX, badgeY } = drawWhatsAppStickerReply(ctx, sx, sy, sw, sh, ASSETS.shhhSheet, {
      sender: 'Demon',
      clipTime,
      audioActive,
      timeLabel: '9:42 p. m.',
    });

    // Cursor moving straight onto the sticker's top-left `🔇` button and clicking it!
    if (t >= 24.85 && t <= 26.35) {
      const mv = E.outQuint(prog(t, 24.85, CV.tapClick - 0.03));
      const curX = lerp(sx + 210, badgeX + 4, mv);
      const curY = lerp(sy + 260, badgeY + 4, mv);
      drawCursor(ctx, curX, curY, tapPrs, 1.15);
    }

    ctx.restore();
  }

  // Bottom iOS WhatsApp Input Bar inside card
  const by = CY + CH - 64;
  ctx.fillStyle = 'rgba(10, 10, 13, 0.92)';
  ctx.fillRect(CX, by - 8, CW, 72);
  ICON(ctx, 'plus', CX + 28, by + 14, 28, '#E5E5EA', 2.2);
  rr(ctx, CX + 74, by + 6, CW - 216, 44, 22);
  ctx.fillStyle = '#1C1C1E'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
  txt(ctx, 'Envía cualquier video o GIF...', CX + 98, by + 28, 15, '#71717A', 500, 'left', 'MAN');
  ICON(ctx, 'sticker', CX + CW - 182, by + 17, 22, '#AEAEB2', 2);
  ICON(ctx, 'camera', CX + CW - 120, by + 16, 25, '#E5E5EA', 2);
  ctx.beginPath(); ctx.arc(CX + CW - 52, by + 28, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#E5E5EA'; ctx.fill();
  ICON(ctx, 'mic', CX + CW - 63, by + 17, 22, '#09090B', 2.2);

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ACT 6 (28.00s – 31.40s): ALL DAY / ALL NIGHT ARCHITECTURAL MONOCHROME DESK
// ============================================================================
function drawAct6DayNight(ctx, t) {
  const DN = TL.daynight;
  if (t < DN.in - 0.05 || t > 31.45) return;
  const inn = E.outExpo(prog(t, DN.in, DN.in + 0.45));
  const out = E.inOut(prog(t, 31.05, 31.40));
  const night = E.inOut(prog(t, DN.nightSweep[0], DN.nightSweep[1]));

  ctx.save();
  ctx.globalAlpha = inn * (1 - out);

  const wallG = ctx.createLinearGradient(0, 0, 0, 1080);
  wallG.addColorStop(0, mixHex('#F2F2F5', '#0B0B0E', night));
  wallG.addColorStop(1, mixHex('#E4E4E7', '#060608', night));
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, 1920, 1080);

  if (night > 0.02) {
    const glow = ctx.createRadialGradient(960, 490, 40, 960, 490, 760);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.14 * night})`);
    glow.addColorStop(0.5, `rgba(161, 161, 170, ${0.06 * night})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1920, 1080);
  }

  const px = 220, py = 74, pw = 1480, ph = 470;
  ctx.save();
  ctx.shadowColor = mixRGBA('#000000', '#000000', night, lerp(0.08, 0.55, night));
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  rr(ctx, px, py, pw, ph, 22);
  ctx.fillStyle = mixHex('#E8E8ED', '#131317', night);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = mixRGBA('#A1A1AA', '#3F3F46', night, 0.55);
  for (let gx = px + 44; gx < px + pw - 30; gx += 36) {
    for (let gy = py + 38; gy < py + ph - 30; gy += 36) {
      ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  rr(ctx, px + 88, py + 76, 310, 104, 14);
  ctx.fillStyle = mixHex('#D4D4D8', '#1F1F24', night);
  ctx.fill();
  for (let kr = 0; kr < 4; kr++) {
    for (let kc = 0; kc < 11; kc++) {
      rr(ctx, px + 104 + kc * 25.5, py + 90 + kr * 20, 21, 16, 4);
      ctx.fillStyle = (kr === 0 && kc === 0) ? mixHex('#18181B', '#E4E4E7', night) : mixHex('#FAFAFA', '#2E2E36', night);
      ctx.fill();
    }
  }

  ctx.fillStyle = mixHex('#FAFAFC', '#0E0E12', night);
  ctx.fillRect(0, 828, 1920, 252);
  ctx.fillStyle = mixHex('#D4D4D8', '#27272A', night);
  ctx.fillRect(0, 828, 1920, 2);

  for (const sx of [404, 1516]) {
    const pulse = 1 + 0.04 * Math.sin(t * 12);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.26)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    rr(ctx, sx - 82, 566, 164, 258, 22);
    ctx.fillStyle = mixHex('#FFFFFF', '#18181D', night);
    ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(sx, 626, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#111113'; ctx.fill();
    ctx.beginPath(); ctx.arc(sx, 732, 48 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#1C1C21'; ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = mixHex('#A1A1AA', '#71717A', night);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, 732, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#09090B'; ctx.fill();
  }

  ctx.fillStyle = mixHex('#A1A1AA', '#3F3F46', night);
  ctx.fillRect(916, 706, 88, 92);
  rr(ctx, 560, 796, 800, 32, 10);
  ctx.fillStyle = mixHex('#FFFFFF', '#1C1C22', night);
  ctx.fill();

  const mx = 620, my = 310, mw = 680, mh = 406;
  ctx.save();
  ctx.shadowColor = night > 0.4 ? 'rgba(0, 0, 0, 0.65)' : 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetY = 18;
  rr(ctx, mx, my, mw, mh, 24);
  ctx.fillStyle = '#09090B';
  ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ctx, mx + 14, my + 14, mw - 28, mh - 28, 14);
  ctx.clip();
  const scrG = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  scrG.addColorStop(0, mixHex('#FFFFFF', '#141418', night));
  scrG.addColorStop(1, mixHex('#F4F4F5', '#0B0B0E', night));
  ctx.fillStyle = scrG;
  ctx.fillRect(mx, my, mw, mh);

  const cy = my + mh / 2 - 14;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= (1 - night);
    ctx.translate(0, -night * 42);
    sora(ctx, 64, 800);
    ctx.fillStyle = '#111113';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Todo el Día', 930, cy);
    ICON(ctx, 'sun', 1138, cy - 30, 54, '#52525B', 2.4);
    txt(ctx, 'Sesión activa las 24 horas  •  Cero desconexiones', 960, cy + 68, 18.5, '#6E6E73', 600, 'center', 'MAN');
    ctx.restore();
  }
  if (night > 0.02) {
    ctx.save();
    ctx.globalAlpha *= night;
    ctx.translate(0, (1 - night) * 42);
    sora(ctx, 62, 800);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Toda la Noche', 928, cy);
    ICON(ctx, 'moon', 1166, cy - 28, 50, '#D4D4D8', 2.4);
    txt(ctx, 'Siempre listo en tus grupos  •  Stickers al instante', 960, cy + 68, 18.5, '#A1A1AA', 600, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ACT 7 (31.40s – 34.60s): MONOCHROME KINETIC CAPABILITY WHEEL
// ============================================================================
function drawAct7Wheel(ctx, t) {
  const W = TL.wheel;
  if (t < W.in - 0.05 || t > 34.65) return;
  const inn = E.outQuint(prog(t, W.in, W.in + 0.35));
  const out = E.inOut(prog(t, 34.28, 34.60));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  let pos = 0;
  for (let i = 1; i < W.snaps.length; i++) {
    pos += E.outExpo(prog(t, W.snaps[i] - 0.04, W.snaps[i] + 0.18));
  }

  txt(ctx, 'EXPERIENCIA SIN LÍMITES', 960, 126, 15, '#6E6E73', 800, 'center', 'JBM');

  const centerX = 380, centerY = 544, spacing = 114;

  const dg = ctx.createRadialGradient(centerX - 54, centerY, 2, centerX - 54, centerY, 30);
  dg.addColorStop(0, 'rgba(17,17,19,0.22)');
  dg.addColorStop(1, 'rgba(17,17,19,0)');
  ctx.fillStyle = dg;
  ctx.beginPath(); ctx.arc(centerX - 54, centerY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(centerX - 54, centerY, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#111113';
  ctx.fill();

  for (let idx = -2; idx < WHEEL_ITEMS.length + 2; idx++) {
    const label = WHEEL_ITEMS[((idx % WHEEL_ITEMS.length) + WHEEL_ITEMS.length) % WHEEL_ITEMS.length];
    const rel = idx - pos;
    if (Math.abs(rel) > 2.65) continue;
    const focus = Math.pow(clamp(1 - Math.abs(rel)), 1.35);
    const y = centerY + Math.sin(rel * 0.44) * (spacing * 2.35);
    const scale = lerp(0.78, 1.0, clamp(1 - Math.abs(rel) * 0.32));
    const edgeFade = Math.pow(clamp(1 - Math.abs(rel) / 2.65), 1.75);
    const itemAlpha = edgeFade * lerp(0.34, 1.0, focus);

    ctx.save();
    ctx.globalAlpha *= itemAlpha;
    ctx.translate(centerX + focus * 12, y);
    ctx.scale(scale, scale);
    sora(ctx, 58, focus > 0.55 ? 800 : 600);
    ctx.fillStyle = mixHex('#86868B', '#111113', focus);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 8A (34.60s – 36.85s): MONOCHROME BENTO GRID WITH MINIMALIST VECTOR ICONS (NO FAKE LOGO!)
// ============================================================================
const BENTO_TILES = [
  { title: 'Drops & Música',     sub: 'Primeros 10s · Opus 48 kHz', dur: '0:10', dark: true,  icon: 'music' },
  { title: 'Clips de Gaming',    sub: '512×512 · 24 FPS fluidos',   dur: '0:10', dark: false, icon: 'zap' },
  { title: 'Memes con Audio',    sub: 'Botón de sonido integrado',  dur: '0:08', dark: true,  icon: 'volume' },
  { title: 'Anime & Edits',      sub: 'Escalado Lanczos nítido',    dur: '0:10', dark: false, icon: 'video' },
  { title: 'Frases & Reacciones',sub: 'PTS=0 sincronización',       dur: '0:06', dark: true,  icon: 'sticker' },
  { title: 'GIFs Animados',      sub: 'Conversión al instante',     dur: 'LOOP', dark: false, icon: 'sparkles' },
];

function drawAct8Bento(ctx, t) {
  const S = TL.servers;
  if (t < S.bentoIn - 0.05 || t > S.panelSwitch + 0.35) return;
  const inn = E.outBack(prog(t, S.bentoIn, S.bentoIn + 0.36), 1.3);
  const split = E.outBack(prog(t, S.bentoSplit, S.bentoSplit + 0.52), 1.25);
  const out = E.inOut(prog(t, S.panelSwitch - 0.22, S.panelSwitch + 0.25));
  const al = clamp(inn) * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(960, 540);
  ctx.scale(1 - 0.08 * out, 1 - 0.08 * out);
  ctx.translate(-960, -540);

  maskedHeadline(ctx, 'Cualquier video. Primeros 10s en HD.', 960, 134, 58, S.bentoIn + 0.05, t, { dark: 0, mutedWords: [0, 1], weight: 800 });

  const cols = 3, cw = 486, ch = 364, gap = 28;
  const gridW = cols * cw + (cols - 1) * gap;
  const gx0 = 960 - gridW / 2, gy0 = 196;

  BENTO_TILES.forEach((tile, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const tx = gx0 + col * (cw + gap) + cw / 2;
    const ty = gy0 + row * (ch + gap) + ch / 2;
    const cx = lerp(960, tx, split);
    const cy = lerp(555, ty, split);
    const tileAlpha = i === 1 ? 1 : clamp(split * 1.35);
    if (tileAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha *= tileAlpha;
    ctx.translate(cx, cy);
    const sc = i === 1 ? lerp(1.08, 1.0, split) : (0.72 + 0.28 * split);
    ctx.scale(sc, sc);

    ctx.save();
    ctx.shadowColor = tile.dark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.10)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 30);
    const bg = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    if (tile.dark) {
      bg.addColorStop(0, '#1F1F24');
      bg.addColorStop(1, '#0B0B0E');
    } else {
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(1, '#EFEFF3');
    }
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    rr(ctx, -cw / 2, -ch / 2, cw, ch, 30);
    ctx.strokeStyle = tile.dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Minimalist monochrome Apple icon badge in center (zero fake logo!)
    drawMinimalBadge(ctx, 0, -36, 108, tile.icon, tile.dark);

    rr(ctx, cw / 2 - 104, -ch / 2 + 22, 82, 30, 15);
    ctx.fillStyle = tile.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)';
    ctx.fill();
    txt(ctx, tile.dur, cw / 2 - 63, -ch / 2 + 37, 13, tile.dark ? '#FFFFFF' : '#111113', 800, 'center', 'JBM');

    rr(ctx, -cw / 2 + 20, ch / 2 - 106, cw - 40, 86, 20);
    ctx.fillStyle = tile.dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.045)';
    ctx.fill();
    ICON(ctx, tile.icon, -cw / 2 + 42, ch / 2 - 76, 26, tile.dark ? '#FFFFFF' : '#111113', 2.2);
    txt(ctx, tile.title, -cw / 2 + 82, ch / 2 - 74, 22, tile.dark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
    txt(ctx, tile.sub, -cw / 2 + 82, ch / 2 - 46, 15, tile.dark ? '#A1A1AA' : '#6E6E73', 600, 'left', 'MAN');

    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// ACT 8B (36.75s – 39.40s): REAL iOS WHATSAPP FAVORITES SHEET + TRAY (`|||||` SOUND STICKERS)
// ============================================================================
function drawAct8Favorites(ctx, t) {
  const S = TL.servers;
  if (t < S.panelSwitch - 0.10 || t > 39.45) return;
  const inn = E.outExpo(prog(t, S.panelSwitch, S.panelSwitch + 0.45));
  const out = E.inOut(prog(t, 39.05, 39.40));
  const al = clamp(inn) * (1 - out);
  if (al <= 0.01) return;

  const clickT = 37.62;
  const favDone = t >= clickT;
  const prs = t >= clickT - 0.04 && t < clickT + 0.24
    ? Math.sin(prog(t, clickT - 0.04, clickT + 0.24) * Math.PI)
    : 0;

  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(0, (1 - inn) * 28 - out * 24);

  // Top Apple Headline
  maskedHeadline(ctx, 'Añádelo a Favoritos. Envíalo donde quieras.', 960, 134, 54, S.panelSwitch + 0.05, t, {
    dark: 1,
    mutedWords: [0, 1, 2],
    weight: 800,
  });
  txt(ctx, 'Toca cualquier sticker del bot, guárdalo en Favoritos y úsalo con sonido en todos tus chats.', 960, 182, 21, '#98989F', 500, 'center', 'MAN');

  // ---------------------------------------------------------------------------
  // LEFT PANEL: Authentic iOS WhatsApp Sticker Tap Bottom Sheet (matches screenshot #1!)
  //   - Top-right `✕` circle, centered sticker + `🔇`/`🔊` icon, `StickerAudio • Mrtyking`,
  //   - 2-row rounded card: `☆ Añadir a Favoritos` / `🗒️ Crea el tuyo`
  // ---------------------------------------------------------------------------
  const lx = 396, ly = 232, lw = 516, lh = 668;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  rr(ctx, lx, ly, lw, lh, 34);
  ctx.fillStyle = '#121215';
  ctx.fill();
  ctx.restore();

  rr(ctx, lx + 0.75, ly + 0.75, lw - 1.5, lh - 1.5, 33.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Top-right circular Close `✕` button
  ctx.beginPath();
  ctx.arc(lx + lw - 46, ly + 46, 23, 0, Math.PI * 2);
  ctx.fillStyle = '#343439';
  ctx.fill();
  ICON(ctx, 'close', lx + lw - 57, ly + 35, 22, '#E5E5EA', 2.5);

  // Centered live Sound Sticker inside the sheet
  const stW = 216, stH = 278;
  const stX = lx + (lw - stW) / 2, stY = ly + 56;
  const { dx: sdx, dy: sdy } = drawShhhFrame(ctx, ASSETS.shhhSheet, (t - S.panelSwitch) * 1.15 + 1.4, stX, stY, stW, stH, { radius: 6, fit: 'contain' });
  drawStickerAudioBadge(ctx, sdx - 10, sdy + 22, 18, favDone, t);

  // Exact pack & author subtitle below sticker: `StickerAudio • Mrtyking`
  txt(ctx, 'StickerAudio  •  Mrtyking', lx + lw / 2, ly + 372, 16.5, '#8E8E93', 600, 'center', 'MAN');

  // Authentic 2-row rounded iOS action card (`Añadir a Favoritos` / `Crea el tuyo`)
  const ax = lx + 26, ay = ly + 412, aw = lw - 52, ah = 216;
  rr(ctx, ax, ay, aw, ah, 22);
  ctx.fillStyle = '#1E1E22';
  ctx.fill();

  // Row 1: `☆ / ★ Añadir a Favoritos` (interactive click highlight!)
  ctx.save();
  if (prs > 0.01 || favDone) {
    ctx.save();
    rr(ctx, ax, ay, aw, ah / 2, 22);
    ctx.clip();
    ctx.fillStyle = favDone ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.10)';
    ctx.fillRect(ax, ay, aw, ah / 2);
    ctx.restore();
  }
  const starScale = 1 + 0.22 * prs;
  ctx.save();
  ctx.translate(ax + 44, ay + 54);
  ctx.scale(starScale, starScale);
  ICON(ctx, favDone ? 'starFill' : 'star', -14, -14, 28, '#FFFFFF', 2.1);
  ctx.restore();
  txt(ctx, 'Añadir a Favoritos', ax + 88, ay + 54, 19.5, '#FFFFFF', 600, 'left', 'MAN');
  if (favDone) {
    const cp = E.outBack(prog(t, clickT, clickT + 0.30), 1.4);
    ctx.save();
    ctx.translate(ax + aw - 72, ay + 54);
    ctx.scale(cp, cp);
    rr(ctx, -48, -14, 96, 28, 14);
    ctx.fillStyle = '#E4E4EA';
    ctx.fill();
    txt(ctx, '✓ LISTO', 0, 0, 11.5, '#09090B', 800, 'center', 'JBM');
    ctx.restore();
  }
  ctx.restore();

  // Divider line
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(ax + 24, ay + ah / 2, aw - 48, 1);

  // Row 2: `🗒️ Crea el tuyo`
  ICON(ctx, 'sticker', ax + 30, ay + ah / 2 + 40, 27, '#FFFFFF', 2.0);
  txt(ctx, 'Crea el tuyo', ax + 88, ay + ah / 2 + 54, 19.5, '#FFFFFF', 600, 'left', 'MAN');

  // ---------------------------------------------------------------------------
  // RIGHT PANEL: Authentic iOS WhatsApp `Favoritos` Sticker Tray (matches screenshot #2!)
  //   - Top `[ GIF | ✦ | 🗒️ ]` pill + `🔍` + `Administrar`
  //   - `Favoritos` grid where every Sound Sticker carries the `|||||` waveform circle badge!
  //   - Bottom bar with `🕒` and active rounded-square `★` Favorites tab!
  // ---------------------------------------------------------------------------
  const rx = 956, ry = 232, rw = 568, rh = 668;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  rr(ctx, rx, ry, rw, rh, 34);
  ctx.fillStyle = '#121215';
  ctx.fill();
  ctx.restore();

  rr(ctx, rx + 0.75, ry + 0.75, rw - 1.5, rh - 1.5, 33.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Top sheet grabber bar
  rr(ctx, rx + rw / 2 - 22, ry + 14, 44, 5, 2.5);
  ctx.fillStyle = '#48484E';
  ctx.fill();

  // Search icon + `[ GIF | ✦ | 🗒️ ]` segmented bar + `Administrar`
  const ty = ry + 56;
  ICON(ctx, 'search', rx + 30, ty - 11, 23, '#98989F', 2.2);

  const segW = 236, segH = 44, segX = rx + (rw - segW) / 2 - 18, segY = ty - segH / 2;
  rr(ctx, segX, segY, segW, segH, 22);
  ctx.fillStyle = '#202025';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();
  // Active right segment (`🗒️` Sticker tab)
  rr(ctx, segX + segW - 82, segY + 4, 78, segH - 8, 18);
  ctx.fillStyle = '#38383F';
  ctx.fill();
  // GIF box on left
  rr(ctx, segX + 24, segY + 13, 32, 18, 4);
  ctx.strokeStyle = '#98989F';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  txt(ctx, 'GIF', segX + 40, segY + 22, 9.5, '#98989F', 800, 'center', 'JBM');
  // Center wand/sparkles icon
  ICON(ctx, 'wand', segX + segW / 2 - 10, segY + 12, 20, '#98989F', 2.0);
  // Active sticker icon
  ICON(ctx, 'sticker', segX + segW - 53, segY + 11, 21, '#FFFFFF', 2.1);

  txt(ctx, 'Administrar', rx + rw - 30, ty, 16, '#98989F', 600, 'right', 'MAN');

  // `Favoritos` section header
  txt(ctx, 'Favoritos', rx + 30, ry + 112, 16.5, '#98989F', 700, 'left', 'MAN');

  // 4×2 Grid of Sound Stickers (clean anonymized slots + live `shhh` sticker popping into Slot #0!)
  const cols = 4, cellW = 114, cellH = 148, gapX = 18, gapY = 20;
  const gx0 = rx + (rw - (cols * cellW + (cols - 1) * gapX)) / 2;
  const gy0 = ry + 138;

  const trayFrames = [1.8, 0.15, 3.6, 5.4, 7.1, 8.6, 2.5, 6.3];
  const trayIcons  = [null, 'music', null, 'zap', 'volume', null, 'sparkles', 'video'];

  for (let i = 0; i < 8; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    const cx = gx0 + col * (cellW + gapX);
    const cy = gy0 + row * (cellH + gapY);

    // Slot 0 pops in dynamically right when "Añadir a Favoritos" is clicked!
    let slotScale = 1, slotAlpha = 1;
    if (i === 0) {
      const popP = E.outBack(prog(t, clickT + 0.04, clickT + 0.42), 1.45);
      slotScale = 0.55 + 0.45 * popP;
      slotAlpha = clamp(popP * 1.6);
    }
    if (slotAlpha <= 0.02) continue;

    ctx.save();
    ctx.globalAlpha *= slotAlpha;
    ctx.translate(cx + cellW / 2, cy + cellH / 2);
    ctx.scale(slotScale, slotScale);
    ctx.translate(-(cx + cellW / 2), -(cy + cellH / 2));

    if (trayIcons[i]) {
      // Sleek monochrome editorial Sound-Sticker tile (privacy-safe, zero personal faces!)
      rr(ctx, cx + 6, cy + 4, cellW - 12, cellH - 8, 12);
      ctx.fillStyle = i % 2 === 1 ? '#1E1E24' : '#26262E';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ICON(ctx, trayIcons[i], cx + cellW / 2 - 18, cy + cellH / 2 - 18, 36, '#E4E4E7', 2.1);
    } else {
      // Sample clean frames from `shhh_sheet.jpg`
      const ft = i === 0 ? ((t - S.panelSwitch) * 1.15 + 1.4) : trayFrames[i];
      drawShhhFrame(ctx, ASSETS.shhhSheet, ft, cx + 6, cy + 4, cellW - 12, cellH - 8, { radius: 8, fit: 'cover' });
    }

    // Highlight ring on Slot #0 when newly added to Favorites!
    if (i === 0 && favDone) {
      rr(ctx, cx + 4, cy + 2, cellW - 8, cellH - 4, 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Top-left WhatsApp `|||||` Waveform Circle Badge on EVERY Sound Sticker in Favoritos!
    drawStickerTrayWaveBadge(ctx, cx + 22, cy + 20, 15.5);
    ctx.restore();
  }

  // Bottom Sticker Tray Tab Bar (`🕒` | `[ ★ ]` active Favorites | pack icons | `+`)
  const barY = ry + rh - 72;
  ctx.fillStyle = '#17171B';
  ctx.save();
  rr(ctx, rx, ry, rw, rh, 34);
  ctx.clip();
  ctx.fillRect(rx, barY, rw, 72);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(rx, barY, rw, 1);

  ICON(ctx, 'clock', rx + 38, barY + 24, 24, '#8E8E93', 2.1);

  // Active rounded-square `★` Favorites tab!
  rr(ctx, rx + 96, barY + 13, 46, 46, 13);
  ctx.fillStyle = '#34343B';
  ctx.fill();
  ICON(ctx, 'starFill', rx + 106, barY + 23, 26, '#FFFFFF');

  // Monochrome pack placeholders + right `+` button
  ['volume', 'music', 'zap', 'sparkles'].forEach((ic, idx) => {
    const px = rx + 178 + idx * 68;
    rr(ctx, px, barY + 17, 38, 38, 10);
    ctx.fillStyle = '#222228';
    ctx.fill();
    ICON(ctx, ic, px + 9, barY + 26, 20, '#98989F', 2.0);
  });
  ICON(ctx, 'plus', rx + rw - 54, barY + 24, 24, '#98989F', 2.2);
  ctx.restore();

  // Sleek Apple Pro cursor clicking `☆ Añadir a Favoritos` on the left sheet!
  if (t >= 37.05 && t <= 38.75) {
    const mv = E.inOut(prog(t, 37.08, clickT - 0.03));
    const drift = E.outQuint(prog(t, clickT + 0.25, 38.65));
    const curX = lerp(ax + aw - 40, ax + 210, mv) + drift * 340;
    const curY = lerp(ay + ah + 20, ay + 58, mv) - drift * 120;
    drawCursor(ctx, curX, curY, prs, 1.2);
  }

  ctx.restore();
}

// ============================================================================
// ACT 9 (39.40s – 42.60s): MONOLITHIC GRAPHITE BARS + GIANT SPEC SLAM
// ============================================================================
const SPEC_SLAMS = [
  { t: 39.50, end: 40.52, big: '10 Segundos', sub: 'Recorta automáticamente los primeros 10s con audio' },
  { t: 40.52, end: 41.52, big: '48 kHz Opus', sub: '512×512 HD + audio sincronizado a PTS = 0' },
  { t: 41.52, end: 42.58, big: '100% Nativo', sub: 'Activa el sonido desde el propio sticker en WhatsApp' },
];

function drawAct9Specs(ctx, t) {
  const SP = TL.specs;
  if (t < SP.in - 0.05 || t > 42.65) return;
  const inn = E.outQuint(prog(t, SP.in, SP.in + 0.35));
  const out = E.inOut(prog(t, 42.32, 42.62));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  const nBars = 14, bw = 1920 / nBars;
  const rise = E.outQuint(prog(t, SP.in, SP.in + 1.2));
  for (let i = 0; i < nBars; i++) {
    const frac = (i + 1) / nBars;
    const bh = (150 + frac * 430 + Math.sin(t * 5 + i * 0.6) * 24) * rise;
    const bx = i * bw + 6, by = 1080 - bh;
    rr(ctx, bx, by, bw - 12, bh + 40, 24);
    const bg = ctx.createLinearGradient(bx, by, bx, 1080);
    bg.addColorStop(0.0, i % 2 === 0 ? '#3F3F46' : '#27272A');
    bg.addColorStop(0.35, '#18181B');
    bg.addColorStop(1.0, '#09090B');
    ctx.fillStyle = bg;
    ctx.fill();

    rr(ctx, bx + 1, by + 1, bw - 14, bh + 38, 23);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (const s of SPEC_SLAMS) {
    if (t < s.t - 0.04 || t > s.end + 0.08) continue;
    const pIn = E.outBack(prog(t, s.t, s.t + 0.28), 1.9);
    const pOut = E.in(prog(t, s.end - 0.14, s.end + 0.04));
    const vis = clamp(pIn) * (1 - pOut);
    ctx.save();
    ctx.globalAlpha *= vis;
    ctx.translate(960, 390);
    const sc = lerp(0.72, 1.0, pIn) * (1 + 0.08 * pOut);
    ctx.scale(sc, sc);

    sora(ctx, 164, 800);
    ctx.fillStyle = '#111113';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.big, 0, 0);

    rr(ctx, -350, 114, 700, 52, 26);
    ctx.fillStyle = '#111113';
    ctx.fill();
    txt(ctx, s.sub, 0, 140, 21, '#F5F5F7', 700, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 10 (42.60s – 48.00s): CLEAN LOGO-FREE APPLE × NEXOAUTH2 END CARD
// ============================================================================
function drawAct10CTA(ctx, t) {
  const CT = TL.cta;
  if (t < CT.in - 0.1) return;

  const amb = E.inOut(prog(t, CT.in - 0.1, CT.in + 0.8));
  ctx.save();

  const g1 = ctx.createRadialGradient(960, 440, 10, 960, 480, 880);
  g1.addColorStop(0, `rgba(255, 255, 255, ${0.09 * amb})`);
  g1.addColorStop(0.5, `rgba(161, 161, 170, ${0.04 * amb})`);
  g1.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 1920, 1080);

  // Minimalist Sound-Sticker icon badge above clean typography (zero fake logo!)
  const ip = E.outBack(prog(t, CT.in + 0.12, CT.in + 0.65), 1.4);
  if (ip > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(ip);
    ctx.translate(960, 290);
    ctx.scale(ip, ip);
    drawMinimalBadge(ctx, 0, 0, 88, 'volume', true);
    ctx.restore();
  }

  if (t >= CT.wordmark) {
    const wp = E.outExpo(prog(t, CT.wordmark, CT.wordmark + 0.55));
    ctx.save();
    ctx.globalAlpha = wp;
    ctx.translate(0, (1 - wp) * 26);
    drawWordmark(ctx, 960, 426, 108, 1, 'center');
    ctx.restore();
  }

  if (t >= CT.headline) {
    maskedHeadline(ctx, 'Stickers con Sonido. Reimaginados.', 960, 536, 42, CT.headline, t, {
      dark: 1,
      mutedWords: [0, 1],
      weight: 700,
    });
  }

  if (t >= CT.buttons) {
    const bp = E.outBack(prog(t, CT.buttons, CT.buttons + 0.52), 1.65);
    const prs = t >= CT.clickPrimary && t < CT.clickPrimary + 0.25
      ? Math.sin(prog(t, CT.clickPrimary, CT.clickPrimary + 0.25) * Math.PI)
      : 0;

    ctx.save();
    ctx.globalAlpha = clamp(bp * 1.3);
    ctx.translate(960, 662);
    ctx.scale(bp, bp);
    ctx.translate(-960, -662);

    const b1x = 960 - 418, b1y = 626, bw = 398, bh = 72;
    ctx.save();
    ctx.translate(b1x + bw / 2, b1y + bh / 2);
    ctx.scale(1 - 0.06 * prs, 1 - 0.06 * prs);
    ctx.translate(-(b1x + bw / 2), -(b1y + bh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 255, 0.22)';
    ctx.shadowBlur = 32 + 16 * prs;
    ctx.shadowOffsetY = 6;
    rr(ctx, b1x, b1y, bw, bh, 18);
    ctx.fillStyle = '#F5F5F7';
    ctx.fill();
    ctx.restore();
    ICON(ctx, 'github', b1x + 34, b1y + 22, 28, '#09090B');
    txt(ctx, 'Mrtyking / StickerAudio', b1x + 76, b1y + 36, 20, '#09090B', 800, 'left', 'SORA');
    ICON(ctx, 'arrow', b1x + bw - 48, b1y + 24, 24, '#09090B', 2.6);
    ctx.restore();

    const b2x = 960 + 20, b2y = 626;
    ctx.save();
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 6;
    rr(ctx, b2x, b2y, bw, bh, 18);
    ctx.fillStyle = '#18181C';
    ctx.fill();
    ctx.restore();
    rr(ctx, b2x + 0.75, b2y + 0.75, bw - 1.5, bh - 1.5, 17.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ICON(ctx, 'discord', b2x + 52, b2y + 22, 28, '#F5F5F7');
    txt(ctx, 'discord.gg/nexoauth2', b2x + 96, b2y + 36, 21, '#F5F5F7', 700, 'left', 'SORA');
    ctx.restore();

    if (t >= 45.15 && t <= 46.55) {
      const mv = E.outQuint(prog(t, 45.15, 45.68));
      drawCursor(ctx, lerp(960, b1x + bw * 0.62, mv), lerp(790, b1y + bh * 0.6, mv), prs, 1.15);
    }

    ctx.restore();
  }

  if (t >= CT.buttons + 0.35) {
    const fp = E.outQuint(prog(t, CT.buttons + 0.35, CT.buttons + 0.85));
    ctx.save();
    ctx.globalAlpha = fp;
    ctx.translate(0, (1 - fp) * 14);

    if (ASSETS.nexoLogo) {
      ctx.save();
      ctx.filter = 'saturate(0)';
      const nh = 34, nw = nh * (ASSETS.nexoLogo.width / ASSETS.nexoLogo.height);
      ctx.drawImage(ASSETS.nexoLogo, 960 - 134, 780 - nh / 2, nw, nh);
      ctx.restore();
    }
    mono(ctx, 22, 800);
    ctx.fillStyle = '#F5F5F7';
    spaced(ctx, 'nexoauth2.com', 960 + 18, 780, 2.5, 'center');
    txt(ctx, 'Primeros 10s con audio  •  WhatsApp & Discord Sync  •  by NexOAuth2', 960, 832, 17.5, '#8E8E93', 600, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
}

export function drawMasterOverlay(ctx, t) {
  const DK = darkAt(t);
  drawAct1Hook(ctx, t);
  drawAct2OrbitOverlay(ctx, t);
  drawChapterCaption(ctx, t, 10.95, 15.80, 'DISCORD SYNC', 'Panel /setuppanel con QR 4K, código de 8 dígitos y estado en vivo.', DK);
  drawAct4Ready(ctx, t);
  drawAct5Convert(ctx, t);
  drawAct6DayNight(ctx, t);
  drawAct7Wheel(ctx, t);
  drawAct8Bento(ctx, t);
  drawAct8Favorites(ctx, t);
  drawAct9Specs(ctx, t);
  drawAct10CTA(ctx, t);
}
