// High-precision 2D Kinetic & Apple-Keynote Monochrome Scenes (1920×1080 logical space).
// Zero fake brand logo; authentic WhatsApp iOS Sound-Sticker UI with real 10s video & audio activation.
import { TL, ROULETTE_STEPS, ROULETTE_STEPS_USER, WHEEL_ITEMS, WHEEL_ITEMS_USER, darkAt } from './timeline.js';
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

function drawAct4Ready(ctx, t, userMode = false) {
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

      const tagLbl = (userMode && i === 0) ? 'Sin marca de agua' : c.tag;
      fitTxt(ctx, c.title, -c.w / 2 + 26, c.h / 2 - 56, c.w - 52, 22, c.dark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
      rr(ctx, -c.w / 2 + 24, c.h / 2 - 36, 162, 24, 12);
      ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)';
      ctx.fill();
      txt(ctx, tagLbl, -c.w / 2 + 105, c.h / 2 - 24, 12, c.dark ? '#D4D4D8' : '#52525B', 700, 'center', 'JBM');
      ctx.restore();
    });
  }

  if (morph < 0.98) {
    const bp = E.outBack(prog(t, R.barIn, R.barIn + 0.45), 1.3);
    const sendPrs = t >= R.sendClick && t < R.sendClick + 0.24 ? Math.sin(prog(t, R.sendClick, R.sendClick + 0.24) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha *= (1 - morph) * clamp(bp * 1.4);
    ctx.translate(960, 510);
    const bsc = (0.88 + 0.12 * bp) * (1 - 0.18 * morph);
    ctx.scale(bsc, bsc);

    if (userMode) {
      txt(ctx, 'CERO COMANDOS  •  SIN CONFIGURAR NADA', 0, -96, 15, '#6E6E73', 800, 'center', 'JBM');

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
      ctx.shadowBlur = 48;
      ctx.shadowOffsetY = 18;
      rr(ctx, -390, -56, 780, 112, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      rr(ctx, -390, -56, 780, 112, 56);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawMinimalBadge(ctx, -326, 0, 64, 'whatsapp', true);
      txt(ctx, 'Vault Clips  •  Grupo Abierto', -276, -13, 24, '#111113', 800, 'left', 'SORA');
      txt(ctx, 'Solo entra al grupo y envía tus links o videos', -276, 18, 16.5, '#6E6E73', 600, 'left', 'MAN');

      ctx.save();
      ctx.translate(278, 0);
      ctx.scale(1 - 0.08 * sendPrs, 1 - 0.08 * sendPrs);
      rr(ctx, -96, -34, 192, 68, 34);
      ctx.fillStyle = '#111113';
      ctx.fill();
      txt(ctx, 'Entrar  →', 0, 0, 19, '#FFFFFF', 700, 'center', 'SORA');
      ctx.restore();

      if (t >= 16.2 && t <= 17.25) {
        drawCursor(ctx, lerp(160, 286, E.inOut(prog(t, 16.50, 16.95))), lerp(64, 10, E.inOut(prog(t, 16.50, 16.95))), sendPrs, 1.15);
      }
    } else {
      const str = typed('/ready', t, R.type[0], R.type[1]);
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
    }
    ctx.restore();
  }

  if (morph > 0.02) {
    ctx.save();
    ctx.globalAlpha *= clamp(morph * 1.4);
    ctx.translate(960, (userMode ? 452 : 465) - out * 24);
    const tsc = lerp(0.82, 1, E.outBack(morph, 1.3));
    ctx.scale(tsc, tsc);

    if (userMode) {
      const kOn = clamp(flip);
      txt(ctx, 'Solo entra y envía.', 0, -28, 72, '#111113', 800, 'center', 'SORA');

      // Dual clean capability pills: [Link de TikTok / IG] + [Video Directo]
      const pills = [
        ['tiktok', 'Link de TikTok o IG', -192],
        ['video',  'Video de tu Galería',  192],
      ];
      pills.forEach(([ic, lbl, px]) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.12)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, px - 176, 36, 352, 66, 33);
        ctx.fillStyle = px < 0 ? '#111113' : '#FFFFFF';
        ctx.fill();
        ctx.restore();
        rr(ctx, px - 176, 36, 352, 66, 33);
        ctx.strokeStyle = px < 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ICON(ctx, ic, px - 144, 57, 24, px < 0 ? '#FFFFFF' : '#111113', 2.2);
        txt(ctx, lbl, px - 106, 69, 19, px < 0 ? '#FFFFFF' : '#111113', 700, 'left', 'SORA');
        if (kOn > 0.35) {
          ctx.beginPath();
          ctx.arc(px + 144, 69, 16, 0, Math.PI * 2);
          ctx.fillStyle = px < 0 ? '#FFFFFF' : '#111113';
          ctx.fill();
          ICON(ctx, 'check', px + 135, 60, 18, px < 0 ? '#111113' : '#FFFFFF', 2.8);
        }
      });

      if (t >= R.headlineIn) {
        const hp = E.outQuint(prog(t, R.headlineIn, R.headlineIn + 0.45));
        ctx.globalAlpha *= hp;
        txt(ctx, 'Sin comandos: saca el video limpio sin marca de agua y lo convierte en sticker.', 0, 142 + (1 - hp) * 16, 20.5, '#52525B', 600, 'center', 'MAN');
      }
    } else {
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
    }

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 5 (20.60s – 28.00s): REAL iOS WHATSAPP CHAT + 0:28 SHHH VIDEO -> 10s STICKER + CLICK 🔇→🔊
// ============================================================================
function drawAct5Convert(ctx, t, userMode = false) {
  const CV = TL.convert;
  if (t < CV.in - 0.05 || t > 28.05) return;
  const inn = E.outExpo(prog(t, CV.in, CV.in + 0.5));
  const out = E.inOut(prog(t, 27.62, 27.98));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  const steps = userMode ? ROULETTE_STEPS_USER : ROULETTE_STEPS;
  let activeFloat = 0;
  for (let i = 1; i < steps.length; i++) {
    activeFloat += E.inOut(prog(t, steps[i].t - 0.12, steps[i].t + 0.24));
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

  steps.forEach((st, idx) => {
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
function drawAct7Wheel(ctx, t, userMode = false) {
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

  const items = userMode ? WHEEL_ITEMS_USER : WHEEL_ITEMS;
  for (let idx = -2; idx < items.length + 2; idx++) {
    const label = items[((idx % items.length) + items.length) % items.length];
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
function drawAct10CTA(ctx, t, userMode = false) {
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

    if (userMode) {
      const bw = 560, bh = 88, bx = 960 - bw / 2, by = 618;
      ctx.save();
      ctx.translate(960, by + bh / 2);
      ctx.scale(1 - 0.055 * prs, 1 - 0.055 * prs);
      ctx.translate(-960, -(by + bh / 2));
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 10;
      rr(ctx, bx, by, bw, bh, 24);
      ctx.fillStyle = prs > 0.08 ? '#222228' : '#18181C';
      ctx.fill();
      ctx.restore();
      rr(ctx, bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5, 23.2);
      ctx.strokeStyle = prs > 0.08 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawMinimalBadge(ctx, bx + 52, by + bh / 2, 52, 'whatsapp', true);
      txt(ctx, 'Entra al Grupo de WhatsApp', bx + 94, by + 31, 21, '#F5F5F7', 700, 'left', 'SORA');
      txt(ctx, 'chat.whatsapp.com/LXy0cShlRtTEFDzZQolIcg', bx + 94, by + 59, 13.5, '#A1A1AA', 600, 'left', 'JBM');
      ICON(ctx, 'arrow', bx + bw - 50, by + bh / 2 - 12, 24, '#E4E4E7', 2.4);
      ctx.restore();

      if (t >= 45.15 && t <= 46.55) {
        const mv = E.outQuint(prog(t, 45.15, 45.68));
        drawCursor(ctx, lerp(1120, bx + bw * 0.62, mv), lerp(800, by + bh * 0.62, mv), prs, 1.15);
      }
    } else {
      const bw = 420, bh = 72, bx = 960 - bw / 2, by = 626;
      ctx.save();
      ctx.translate(960, by + bh / 2);
      ctx.scale(1 - 0.055 * prs, 1 - 0.055 * prs);
      ctx.translate(-960, -(by + bh / 2));
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 8;
      rr(ctx, bx, by, bw, bh, 20);
      ctx.fillStyle = prs > 0.08 ? '#222228' : '#18181C';
      ctx.fill();
      ctx.restore();
      rr(ctx, bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5, 19.2);
      ctx.strokeStyle = prs > 0.08 ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ICON(ctx, 'discord', bx + 48, by + 22, 28, '#F5F5F7');
      txt(ctx, 'discord.gg/nexoauth2', bx + 92, by + 36, 21, '#F5F5F7', 700, 'left', 'SORA');
      ICON(ctx, 'arrow', bx + bw - 50, by + 24, 23, '#D4D4D8', 2.4);
      ctx.restore();

      if (t >= 45.15 && t <= 46.55) {
        const mv = E.outQuint(prog(t, 45.15, 45.68));
        drawCursor(ctx, lerp(1080, bx + bw * 0.62, mv), lerp(790, by + bh * 0.62, mv), prs, 1.15);
      }
    }

    ctx.restore();
  }

  if (t >= CT.buttons + 0.35) {
    const fp = E.outQuint(prog(t, CT.buttons + 0.35, CT.buttons + 0.85));
    ctx.save();
    ctx.globalAlpha = fp;
    ctx.translate(0, (1 - fp) * 14);

    if (userMode) {
      txt(ctx, 'Enlace directo en el perfil / descripción', 960, 774, 19.5, '#E4E4E7', 700, 'center', 'MAN');
      txt(ctx, 'Links de TikTok & IG sin marca  •  Videos a Sticker con Sonido  •  Gratis en el grupo', 960, 816, 17, '#8E8E93', 500, 'center', 'MAN');
    } else {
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
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// NATIVE VERTICAL 9:16 (1080×1920) OVERLAYS FOR TIKTOK / REELS
// ============================================================================
const VERT_COLLAGE_CARDS = [
  { x:  76, y: 204, w: 436, h: 198, title: 'Vault Clips',     tag: 'Auto-Sticker ON',     dark: true,  icon: 'volume' },
  { x: 568, y: 204, w: 436, h: 198, title: 'Clips Virales',   tag: 'Primeros 10s HD',     dark: false, icon: 'video' },
  { x:  76, y: 426, w: 436, h: 198, title: 'Beats & Música',  tag: '48 kHz Opus',         dark: true,  icon: 'music' },
  { x: 568, y: 426, w: 436, h: 198, title: 'Comunidad VIP',   tag: '1,420 miembros',      dark: false, icon: 'users' },
  { x:  76, y:1186, w: 436, h: 198, title: 'Memes 24/7',      tag: '10s + Audio',         dark: false, icon: 'sparkles' },
  { x: 568, y:1186, w: 436, h: 198, title: 'Anime & Edits',   tag: '24 FPS WebP',         dark: true,  icon: 'sparkles' },
  { x:  76, y:1408, w: 436, h: 198, title: 'Gaming & Clips',  tag: 'Reacciones con voz',  dark: true,  icon: 'zap' },
  { x: 568, y:1408, w: 436, h: 198, title: 'Fútbol & Reels',  tag: 'Sin borrar video',    dark: false, icon: 'zap' },
];

function drawVertChapterCaption(ctx, t, t0, t1, tag, line1, line2, dark = 1) {
  if (t < t0 || t > t1 + 0.25) return;
  const p = E.outExpo(prog(t, t0, t0 + 0.45));
  const out = E.in(prog(t, t1 - 0.28, t1 + 0.15));
  const al = clamp(p) * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  const X0 = 76, Y0 = 1664;

  const vg = ctx.createLinearGradient(0, 1460, 0, 1920);
  vg.addColorStop(0, mixRGBA('#F5F5F7', '#070709', dark, 0));
  vg.addColorStop(1, mixRGBA('#F5F5F7', '#070709', dark, 0.92));
  ctx.fillStyle = vg;
  ctx.fillRect(0, 1460, 1080, 460);

  rr(ctx, X0, Y0 - 68, 34 * p, 3.5, 1.75);
  ctx.fillStyle = mixHex('#111113', '#FFFFFF', dark);
  ctx.fill();
  mono(ctx, 15, 800);
  ctx.fillStyle = mixHex('#52525B', '#A1A1AA', dark);
  spaced(ctx, tag, X0 + 48, Y0 - 61, 3.5, 'left');

  ctx.save();
  ctx.beginPath();
  ctx.rect(X0 - 6, Y0 - 50, 930, 105);
  ctx.clip();
  sora(ctx, 34, 700);
  ctx.fillStyle = mixHex('#111113', '#F5F5F7', dark);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line1, X0, Y0 - 8 + (1 - p) * 44);
  txt(ctx, line2, X0, Y0 + 30 + (1 - p) * 44, 22, mixHex('#52525B', '#A1A1AA', dark), 500, 'left', 'MAN');
  ctx.restore();
  ctx.restore();
}

function drawVertAct1Hook(ctx, t) {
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
    ctx.translate(540, 960);
    const sc = 1 + rush * 0.72;
    ctx.scale(sc, sc);
    ctx.translate(-540, -960);

    if (swap < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - swap;
      ctx.translate(0, -swap * 36);
      maskedHeadline(ctx, 'Un sticker normal', 540, 344, 76, H.line1, t, { dark: 0, mutedWords: [0], weight: 800 });
      const subP = E.outQuint(prog(t, H.line1 + 0.16, H.line1 + 0.55));
      ctx.globalAlpha *= subP;
      txt(ctx, 'no tiene sonido.', 540, 408 + (1 - subP) * 14, 34, '#86868B', 700, 'center', 'SORA');
      ctx.restore();
    }
    if (swap > 0.01) {
      ctx.save();
      ctx.globalAlpha = swap;
      ctx.translate(0, (1 - swap) * 36);
      txt(ctx, 'Dale al icono.', 540, 310, 68, '#71717A', 800, 'center', 'SORA');
      txt(ctx, 'Y suena.', 540, 398, 84, '#111113', 800, 'center', 'SORA');
      txt(ctx, 'Sonido real integrado directo en el sticker.', 540, 464, 24, '#52525B', 600, 'center', 'MAN');
      ctx.restore();
    }

    const sp = E.outBack(prog(t, H.stickerIn, H.stickerIn + 0.52), 1.25);
    if (sp > 0) {
      const sw = 444, sh = 610;
      const sx = 540 - sw / 2, sy = 560 + (1 - sp) * 42;
      const popScale = (0.90 + 0.10 * sp) * (1 + 0.032 * tapPrs);

      ctx.save();
      ctx.globalAlpha = clamp(sp * 1.4);
      ctx.translate(540, sy + sh / 2);
      ctx.scale(popScale, popScale);
      ctx.translate(-540, -(sy + sh / 2));

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.20)';
      ctx.shadowBlur = 54;
      ctx.shadowOffsetY = 24;
      rr(ctx, sx, sy, sw, sh, 26);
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

      if (t >= 1.08 && t <= 2.75) {
        const enterA = clamp((t - 1.08) / 0.18) * (1 - prog(t, 2.45, 2.75));
        const mv = E.inOut(prog(t, 1.12, H.tapIcon - 0.03));
        const drift = E.outQuint(prog(t, H.tapIcon + 0.22, 2.55));
        const curX = lerp(sx + sw + 95, badgeX + 4, mv) - drift * 28;
        const curY = lerp(sy + sh - 40, badgeY + 5, mv) + drift * 20;
        ctx.save();
        ctx.globalAlpha *= enterA;
        drawCursor(ctx, curX, curY, tapPrs, 1.38);
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  if (t >= H.bam - 0.04) {
    const out = E.inOut(prog(t, 4.35, 4.66));
    ctx.save();
    ctx.globalAlpha = 1 - out;

    const bt = Math.max(0, t - H.bam);
    if (bt < 1.35) {
      const glowA = Math.exp(-bt * 2.2) * 0.20;
      const bgGlow = ctx.createRadialGradient(540, 920, 0, 540, 920, 740);
      bgGlow.addColorStop(0, `rgba(255, 255, 255, ${glowA})`);
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, 1080, 1920);
    }

    if (t >= H.meetText) {
      const mp = E.outExpo(prog(t, H.meetText, H.meetText + 0.48));
      ctx.save();
      ctx.translate(0, (1 - mp) * 30 - out * 26);
      ctx.globalAlpha *= mp;
      txt(ctx, 'Conoce', 540, 825, 72, '#8E8E93', 800, 'center', 'SORA');
      txt(ctx, 'StickerAudio.', 540, 932, 108, '#FFFFFF', 800, 'center', 'SORA');
      ctx.restore();
    }

    if (t >= H.subText) {
      const sp = E.outQuint(prog(t, H.subText, H.subText + 0.45));
      ctx.save();
      ctx.globalAlpha *= sp;
      txt(ctx, 'Envía cualquier video en WhatsApp', 540, 1048 + (1 - sp) * 16, 26, '#D4D4D8', 600, 'center', 'MAN');
      txt(ctx, 'Toma los primeros 10 segundos con audio', 540, 1088 + (1 - sp) * 16, 24, '#8E8E93', 500, 'center', 'MAN');
      ctx.restore();
    }

    const fl = t < H.bam - 0.02 ? 0 : Math.min(1, (t - H.bam + 0.02) / 0.025) * Math.exp(-Math.max(0, t - H.bam - 0.03) * 9);
    if (fl > 0.005) {
      ctx.fillStyle = `rgba(255,255,255,${fl})`;
      ctx.fillRect(0, 0, 1080, 1920);
    }
    ctx.restore();
  }
}

function drawVertAct2OrbitOverlay(ctx, t) {
  if (t < 4.55 || t > 9.30) return;
  const inn = E.outQuint(prog(t, 4.62, 5.15));
  const out = E.inOut(prog(t, 8.80, 9.22));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(0, -out * 30);
  maskedHeadline(ctx, 'Tus videos.', 540, 182, 70, 4.70, t, { dark: 0, mutedWords: [0, 1], weight: 800 });
  maskedHeadline(ctx, 'Ahora suenan.', 540, 258, 70, 4.82, t, { dark: 0, mutedWords: [], weight: 800 });
  ctx.restore();
}

function drawVertAct4Ready(ctx, t, userMode = false) {
  const R = TL.ready;
  if (t < R.in - 0.05 || t > 20.68) return;
  const out = E.inOut(prog(t, 20.22, 20.62));
  ctx.save();
  ctx.globalAlpha = 1 - out;

  const morph = E.inOut(prog(t, R.morphToggle[0], R.morphToggle[1]));
  const flip = E.outBack(prog(t, R.switchFlip, R.switchFlip + 0.42), 1.5);

  if (t >= R.collageIn) {
    VERT_COLLAGE_CARDS.forEach((c, i) => {
      const cp = E.outBack(prog(t, R.collageIn + i * 0.045, R.collageIn + 0.52 + i * 0.045), 1.32);
      if (cp <= 0) return;
      const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      const fx = lerp(540, cx, cp) + Math.sin(t * 1.6 + i) * 4;
      const fy = lerp(920, cy, cp) + Math.cos(t * 1.4 + i * 1.3) * 4;

      ctx.save();
      ctx.globalAlpha *= clamp(cp * 1.3);
      ctx.translate(fx, fy);
      ctx.rotate(((i % 2 ? 1 : -1) * 0.018) * cp);
      ctx.scale(0.6 + 0.4 * cp, 0.6 + 0.4 * cp);

      ctx.save();
      ctx.shadowColor = c.dark ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.10)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 12;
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
        rr(ctx, c.w / 2 - 78 + b * 9, -c.h / 2 + 45 - bh / 2, 4.5, bh, 2.2);
        ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.82)' : 'rgba(17,17,19,0.75)';
        ctx.fill();
      }

      const tagLbl = (userMode && i === 0) ? 'Sin marca de agua' : c.tag;
      fitTxt(ctx, c.title, -c.w / 2 + 26, c.h / 2 - 58, c.w - 52, 23, c.dark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
      rr(ctx, -c.w / 2 + 24, c.h / 2 - 36, 168, 24, 12);
      ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)';
      ctx.fill();
      txt(ctx, tagLbl, -c.w / 2 + 108, c.h / 2 - 24, 12, c.dark ? '#D4D4D8' : '#52525B', 700, 'center', 'JBM');
      ctx.restore();
    });
  }

  if (morph < 0.98) {
    const bp = E.outBack(prog(t, R.barIn, R.barIn + 0.45), 1.3);
    const sendPrs = t >= R.sendClick && t < R.sendClick + 0.24 ? Math.sin(prog(t, R.sendClick, R.sendClick + 0.24) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha *= (1 - morph) * clamp(bp * 1.4);
    ctx.translate(540, 940);
    const bsc = (0.88 + 0.12 * bp) * (1 - 0.18 * morph);
    ctx.scale(bsc, bsc);

    if (userMode) {
      txt(ctx, 'CERO COMANDOS  •  SIN CONFIGURAR NADA', 0, -98, 15.5, '#6E6E73', 800, 'center', 'JBM');

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 48;
      ctx.shadowOffsetY = 18;
      rr(ctx, -440, -58, 880, 116, 58);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      rr(ctx, -440, -58, 880, 116, 58);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawMinimalBadge(ctx, -374, 0, 66, 'whatsapp', true);
      txt(ctx, 'Vault Clips', -322, -14, 25, '#111113', 800, 'left', 'SORA');
      txt(ctx, 'Entra al grupo y envía tus links o videos', -322, 18, 17, '#6E6E73', 600, 'left', 'MAN');

      ctx.save();
      ctx.translate(324, 0);
      ctx.scale(1 - 0.08 * sendPrs, 1 - 0.08 * sendPrs);
      rr(ctx, -98, -36, 196, 72, 36);
      ctx.fillStyle = '#111113';
      ctx.fill();
      txt(ctx, 'Entrar  →', 0, 0, 19.5, '#FFFFFF', 700, 'center', 'SORA');
      ctx.restore();

      if (t >= 16.2 && t <= 17.25) {
        drawCursor(ctx, lerp(190, 334, E.inOut(prog(t, 16.50, 16.95))), lerp(66, 10, E.inOut(prog(t, 16.50, 16.95))), sendPrs, 1.18);
      }
    } else {
      const str = typed('/ready', t, R.type[0], R.type[1]);
      txt(ctx, 'DENTRO DE CUALQUIER GRUPO DE WHATSAPP', 0, -98, 15.5, '#6E6E73', 800, 'center', 'JBM');

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 48;
      ctx.shadowOffsetY = 18;
      rr(ctx, -430, -56, 860, 112, 56);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
      rr(ctx, -430, -56, 860, 112, 56);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ICON(ctx, 'whatsapp', -382, -20, 40, '#111113');
      mono(ctx, 44, 800);
      ctx.fillStyle = '#111113';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const tw = str ? ctx.measureText(str).width : 0;
      if (str) ctx.fillText(str, -316, 0);
      else txt(ctx, 'Escribe un comando...', -316, 0, 28, '#86868B', 500);

      if (t < R.sendClick + 0.05) {
        ctx.fillStyle = '#111113';
        rr(ctx, -310 + tw, -24, 4, 48, 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(370, 0);
      ctx.scale(1 - 0.12 * sendPrs, 1 - 0.12 * sendPrs);
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fillStyle = '#111113';
      ctx.fill();
      ICON(ctx, 'send', -14, -13, 28, '#FFFFFF', 2.5);
      ctx.restore();

      if (t >= 16.2 && t <= 17.25) {
        drawCursor(ctx, lerp(210, 374, E.inOut(prog(t, 16.55, 16.95))), lerp(64, 8, E.inOut(prog(t, 16.55, 16.95))), sendPrs, 1.15);
      }
    }
    ctx.restore();
  }

  if (morph > 0.02) {
    ctx.save();
    ctx.globalAlpha *= clamp(morph * 1.4);
    ctx.translate(540, (userMode ? 854 : 860) - out * 24);
    const tsc = lerp(0.82, 1, E.outBack(morph, 1.3));
    ctx.scale(tsc, tsc);

    if (userMode) {
      const kOn = clamp(flip);
      txt(ctx, 'Solo entra y envía.', 0, -46, 68, '#111113', 800, 'center', 'SORA');

      const pills = [
        ['tiktok', 'Link TikTok / IG', -218],
        ['video',  'Video Directo',     218],
      ];
      pills.forEach(([ic, lbl, px]) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.12)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, px - 204, 18, 408, 72, 36);
        ctx.fillStyle = px < 0 ? '#111113' : '#FFFFFF';
        ctx.fill();
        ctx.restore();
        rr(ctx, px - 204, 18, 408, 72, 36);
        ctx.strokeStyle = px < 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ICON(ctx, ic, px - 168, 42, 25, px < 0 ? '#FFFFFF' : '#111113', 2.2);
        txt(ctx, lbl, px - 128, 54, 21, px < 0 ? '#FFFFFF' : '#111113', 700, 'left', 'SORA');
        if (kOn > 0.35) {
          ctx.beginPath();
          ctx.arc(px + 168, 54, 17, 0, Math.PI * 2);
          ctx.fillStyle = px < 0 ? '#FFFFFF' : '#111113';
          ctx.fill();
          ICON(ctx, 'check', px + 159, 45, 18, px < 0 ? '#111113' : '#FFFFFF', 2.8);
        }
      });

      if (t >= R.headlineIn) {
        const hp = E.outQuint(prog(t, R.headlineIn, R.headlineIn + 0.45));
        ctx.globalAlpha *= hp;
        txt(ctx, 'Manda el link o el video en el grupo:', 0, 134 + (1 - hp) * 16, 22, '#111113', 700, 'center', 'MAN');
        txt(ctx, 'saca el video limpio sin marca y crea el sticker.', 0, 168 + (1 - hp) * 16, 21, '#6E6E73', 600, 'center', 'MAN');
      }
    } else {
      sora(ctx, 68, 800);
      const labelW = ctx.measureText('Auto-Sticker').width;
      const swW = 158, swH = 88, gap = 28;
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
        txt(ctx, 'Un solo /ready como admin.', 0, 94 + (1 - hp) * 16, 33, '#111113', 800, 'center', 'SORA');
        txt(ctx, 'Manda cualquier video: toma los primeros 10s', 0, 140 + (1 - hp) * 16, 20.5, '#6E6E73', 600, 'center', 'MAN');
        txt(ctx, 'con audio de forma 100% automática.', 0, 168 + (1 - hp) * 16, 20.5, '#6E6E73', 600, 'center', 'MAN');
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawVertAct5Convert(ctx, t, userMode = false) {
  const CV = TL.convert;
  if (t < CV.in - 0.05 || t > 28.05) return;
  const inn = E.outExpo(prog(t, CV.in, CV.in + 0.5));
  const out = E.inOut(prog(t, 27.62, 27.98));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  const steps = userMode ? ROULETTE_STEPS_USER : ROULETTE_STEPS;
  let activeFloat = 0;
  for (let i = 1; i < steps.length; i++) {
    activeFloat += E.inOut(prog(t, steps[i].t - 0.12, steps[i].t + 0.24));
  }

  // ---- TOP ACTIVE STEP HEADER (compact kinetic transition for 9:16) ----
  txt(ctx, 'FLUJO REAL EN WHATSAPP', 540, 178, 14.5, '#6E6E73', 800, 'center', 'JBM');

  steps.forEach((st, idx) => {
    const focus = clamp(1 - Math.abs(activeFloat - idx));
    if (focus <= 0.02) return;
    const dy = (idx - activeFloat) * 28;
    ctx.save();
    ctx.globalAlpha *= focus;
    ctx.translate(0, dy);
    txt(ctx, st.label, 540, 238, 48, '#111113', 800, 'center', 'SORA');
    txt(ctx, st.sub, 540, 286, 20.5, '#52525B', 600, 'center', 'MAN');
    ctx.restore();
  });

  // 4 progress dots
  for (let i = 0; i < 4; i++) {
    const f = clamp(1 - Math.abs(activeFloat - i));
    const dw = lerp(8, 28, f);
    rr(ctx, 540 - 44 + i * 24 - (dw - 8) / 2, 320, dw, 8, 4);
    ctx.fillStyle = mixHex('#D4D4D8', '#111113', f);
    ctx.fill();
  }

  // ---- MAIN AUTHENTIC iOS WHATSAPP CHAT FRAME ----
  const AX = 64, AY = 356, AW = 952, AH = 1284;
  ctx.save();
  ctx.translate(0, (1 - inn) * 70 + out * 44);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
  ctx.shadowBlur = 58;
  ctx.shadowOffsetY = 24;
  rr(ctx, AX, AY, AW, AH, 48);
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
  rr(ctx, CX, CY, CW, CH, 38);
  ctx.clip();

  ctx.fillStyle = '#060709';
  ctx.fillRect(CX, CY, CW, CH);
  const b1 = ctx.createRadialGradient(CX + 260, CY + 420, 20, CX + 260, CY + 420, 420);
  b1.addColorStop(0, 'rgba(60, 64, 78, 0.24)');
  b1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = b1;
  ctx.fillRect(CX, CY, CW, CH);

  // Header
  ctx.beginPath(); ctx.arc(CX + 46, CY + 50, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  ICON(ctx, 'chevL', CX + 34, CY + 38, 24, '#FFFFFF', 2.4);

  rr(ctx, CX + 84, CY + 24, 490, 52, 26);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  drawMinimalBadge(ctx, CX + 114, CY + 50, 38, 'volume', true);
  txt(ctx, 'Vault Clips', CX + 146, CY + 41, 18, '#FFFFFF', 700, 'left', 'MAN');
  txt(ctx, 'Demon, Kairo, Vex, Zeph...', CX + 146, CY + 61, 13, '#98989F', 500, 'left', 'MAN');

  rr(ctx, CX + CW - 108, CY + 24, 84, 52, 26);
  ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
  ICON(ctx, 'video', CX + CW - 90, CY + 39, 22, '#FFFFFF', 2);
  ICON(ctx, 'chevD', CX + CW - 56, CY + 42, 16, '#AEAEB2', 2.2);

  // 1. Incoming 0:28 Video Bubble on Top-Left
  const vp = E.outBack(prog(t, CV.videoArrive, CV.videoArrive + 0.42), 1.25);
  if (vp > 0) {
    const vx = CX + 36, vy = CY + 102 + (1 - vp) * 32, vw = 340, vh = 510;
    ctx.save();
    ctx.globalAlpha *= clamp(vp * 1.4);

    rr(ctx, vx, vy, vw, vh, 24);
    ctx.fillStyle = '#1E1E22';
    ctx.fill();
    txt(ctx, 'Demon', vx + 18, vy + 22, 15.5, '#E4E4E7', 700, 'left', 'MAN');

    ctx.save();
    rr(ctx, vx + 4, vy + 40, vw - 8, vh - 44, 20);
    ctx.clip();
    drawShhhFrame(ctx, ASSETS.shhhSheet, 0.15, vx + 4, vy + 40, vw - 8, vh - 44, { radius: 0, fit: 'cover' });
    const vg = ctx.createLinearGradient(vx, vy + vh - 76, vx, vy + vh);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.82)');
    ctx.fillStyle = vg;
    ctx.fillRect(vx, vy + vh - 76, vw, 76);

    ctx.beginPath(); ctx.arc(vx + vw / 2, vy + 40 + (vh - 44) / 2, 38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 225, 230, 0.86)'; ctx.fill();
    ICON(ctx, 'play', vx + vw / 2 - 15, vy + 40 + (vh - 44) / 2 - 16, 33, '#1C1C1E');

    ICON(ctx, 'videoSolid', vx + 18, vy + vh - 29, 16, '#FFFFFF');
    txt(ctx, '0:28', vx + 40, vy + vh - 20, 14, '#FFFFFF', 700, 'left', 'JBM');
    txt(ctx, '9:41 p. m.', vx + vw - 18, vy + vh - 20, 13, '#E5E5EA', 500, 'right', 'MAN');
    ctx.restore();

    ctx.beginPath(); ctx.arc(vx + vw + 28, vy + vh * 0.52, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60, 60, 67, 0.72)'; ctx.fill();
    ICON(ctx, 'forward', vx + vw + 19, vy + vh * 0.52 - 9, 19, '#E5E5EA', 2.2);

    if (t >= CV.reactWait) {
      const rp = E.outBack(prog(t, CV.reactWait, CV.reactWait + 0.32), 1.8);
      const done = t >= CV.reactDone;
      const rx = vx + 38, ry = vy + vh + 8;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(rp, rp);
      rr(ctx, -24, -15, 48, 30, 15);
      ctx.fillStyle = '#242428';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (done) ICON(ctx, 'check', -10, -10, 20, '#FFFFFF', 2.8);
      else ICON(ctx, 'clock', -10, -10, 20, '#D4D4D8', 2.3);
      ctx.restore();
    }

    ctx.restore();
  }

  // 2. Bot Quoted Sound-Sticker Reply on Bottom-Right
  if (t >= CV.stickerLand) {
    const sp = E.outBack(prog(t, CV.stickerLand, CV.stickerLand + 0.42), 1.32);
    const audioActive = t >= CV.soundBurst[0];
    const tapPrs = t >= CV.tapClick && t < CV.tapClick + 0.24 ? Math.sin(prog(t, CV.tapClick, CV.tapClick + 0.24) * Math.PI) : 0;
    const clipTime = audioActive ? (t - CV.soundBurst[0]) : ((t - CV.stickerLand) * 0.7) % 0.85;

    const sx = CX + 486, sy = CY + 586, sw = 406, sh = 554;
    ctx.save();
    ctx.globalAlpha *= clamp(sp * 1.4);
    ctx.translate(0, (1 - sp) * 36);

    const { badgeX, badgeY } = drawWhatsAppStickerReply(ctx, sx, sy, sw, sh, ASSETS.shhhSheet, {
      sender: 'Demon',
      clipTime,
      audioActive,
      timeLabel: '9:42 p. m.',
    });

    if (t >= 24.85 && t <= 26.35) {
      const mv = E.outQuint(prog(t, 24.85, CV.tapClick - 0.03));
      const curX = lerp(sx + 230, badgeX + 4, mv);
      const curY = lerp(sy + 290, badgeY + 4, mv);
      drawCursor(ctx, curX, curY, tapPrs, 1.24);
    }

    ctx.restore();
  }

  // Bottom Input Bar
  const by = CY + CH - 72;
  ctx.fillStyle = 'rgba(10, 10, 13, 0.94)';
  ctx.fillRect(CX, by - 8, CW, 80);
  ICON(ctx, 'plus', CX + 28, by + 16, 30, '#E5E5EA', 2.2);
  rr(ctx, CX + 76, by + 8, CW - 224, 48, 24);
  ctx.fillStyle = '#1C1C1E'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
  txt(ctx, 'Envía cualquier video o GIF...', CX + 102, by + 32, 16, '#71717A', 500, 'left', 'MAN');
  ICON(ctx, 'sticker', CX + CW - 188, by + 20, 24, '#AEAEB2', 2);
  ICON(ctx, 'camera', CX + CW - 122, by + 19, 26, '#E5E5EA', 2);
  ctx.beginPath(); ctx.arc(CX + CW - 54, by + 32, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#E5E5EA'; ctx.fill();
  ICON(ctx, 'mic', CX + CW - 66, by + 20, 24, '#09090B', 2.2);

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawVertAct6DayNight(ctx, t) {
  const DN = TL.daynight;
  if (t < DN.in - 0.05 || t > 31.45) return;
  const inn = E.outExpo(prog(t, DN.in, DN.in + 0.45));
  const out = E.inOut(prog(t, 31.05, 31.40));
  const night = E.inOut(prog(t, DN.nightSweep[0], DN.nightSweep[1]));

  ctx.save();
  ctx.globalAlpha = inn * (1 - out);

  const wallG = ctx.createLinearGradient(0, 0, 0, 1920);
  wallG.addColorStop(0, mixHex('#F2F2F5', '#0B0B0E', night));
  wallG.addColorStop(1, mixHex('#E4E4E7', '#060608', night));
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, 1080, 1920);

  if (night > 0.02) {
    const glow = ctx.createRadialGradient(540, 960, 40, 540, 960, 820);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.15 * night})`);
    glow.addColorStop(0.5, `rgba(161, 161, 170, ${0.06 * night})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1920);
  }

  // Top Header
  txt(ctx, 'Activo 24/7.', 540, 232, 68, mixHex('#111113', '#FFFFFF', night), 800, 'center', 'SORA');
  txt(ctx, 'Sin caídas ni desconexiones en tus grupos.', 540, 294, 23, mixHex('#6E6E73', '#A1A1AA', night), 600, 'center', 'MAN');

  // Architectural Pegboard
  const px = 84, py = 368, pw = 912, ph = 520;
  ctx.save();
  ctx.shadowColor = mixRGBA('#000000', '#000000', night, lerp(0.08, 0.55, night));
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  rr(ctx, px, py, pw, ph, 26);
  ctx.fillStyle = mixHex('#E8E8ED', '#131317', night);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = mixRGBA('#A1A1AA', '#3F3F46', night, 0.55);
  for (let gx = px + 42; gx < px + pw - 30; gx += 36) {
    for (let gy = py + 38; gy < py + ph - 30; gy += 36) {
      ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Mechanical keyboard on pegboard center-top
  const kx = 540 - 155, ky = py + 48;
  rr(ctx, kx, ky, 310, 104, 14);
  ctx.fillStyle = mixHex('#D4D4D8', '#1F1F24', night);
  ctx.fill();
  for (let kr = 0; kr < 4; kr++) {
    for (let kc = 0; kc < 11; kc++) {
      rr(ctx, kx + 16 + kc * 25.5, ky + 14 + kr * 20, 21, 16, 4);
      ctx.fillStyle = (kr === 0 && kc === 0) ? mixHex('#18181B', '#E4E4E7', night) : mixHex('#FAFAFA', '#2E2E36', night);
      ctx.fill();
    }
  }

  // Two Studio Speakers mounted on pegboard shelves
  for (const sx of [236, 844]) {
    const pulse = 1 + 0.04 * Math.sin(t * 12);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    rr(ctx, sx - 74, py + 178, 148, 224, 22);
    ctx.fillStyle = mixHex('#FFFFFF', '#18181D', night);
    ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(sx, py + 230, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#111113'; ctx.fill();
    ctx.beginPath(); ctx.arc(sx, py + 322, 42 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#1C1C21'; ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = mixHex('#A1A1AA', '#71717A', night);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, py + 322, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#09090B'; ctx.fill();
  }

  // Desk surface at bottom
  ctx.fillStyle = mixHex('#FAFAFC', '#0E0E12', night);
  ctx.fillRect(0, 1400, 1080, 520);
  ctx.fillStyle = mixHex('#D4D4D8', '#27272A', night);
  ctx.fillRect(0, 1400, 1080, 2);

  // Monitor stand + desk mat
  ctx.fillStyle = mixHex('#A1A1AA', '#3F3F46', night);
  ctx.fillRect(492, 1266, 96, 104);
  rr(ctx, 210, 1366, 660, 34, 10);
  ctx.fillStyle = mixHex('#FFFFFF', '#1C1C22', night);
  ctx.fill();

  // Center Studio Display Monitor
  const mx = 110, my = 766, mw = 860, mh = 512;
  ctx.save();
  ctx.shadowColor = night > 0.4 ? 'rgba(0, 0, 0, 0.65)' : 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 20;
  rr(ctx, mx, my, mw, mh, 28);
  ctx.fillStyle = '#09090B';
  ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ctx, mx + 14, my + 14, mw - 28, mh - 28, 16);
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
    ctx.translate(0, -night * 44);
    sora(ctx, 68, 800);
    ctx.fillStyle = '#111113';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Todo el Día', 506, cy);
    ICON(ctx, 'sun', 734, cy - 32, 56, '#52525B', 2.4);
    txt(ctx, 'Sesión activa las 24 horas  •  Cero desconexiones', 540, cy + 74, 20, '#6E6E73', 600, 'center', 'MAN');
    ctx.restore();
  }
  if (night > 0.02) {
    ctx.save();
    ctx.globalAlpha *= night;
    ctx.translate(0, (1 - night) * 44);
    sora(ctx, 66, 800);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Toda la Noche', 504, cy);
    ICON(ctx, 'moon', 758, cy - 30, 52, '#D4D4D8', 2.4);
    txt(ctx, 'Siempre listo en tus grupos  •  Stickers al instante', 540, cy + 74, 20, '#A1A1AA', 600, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawVertAct7Wheel(ctx, t, userMode = false) {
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

  txt(ctx, 'EXPERIENCIA SIN LÍMITES', 540, 256, 15.5, '#6E6E73', 800, 'center', 'JBM');
  maskedHeadline(ctx, 'Cero fricción. Puro sonido.', 540, 336, 54, W.in + 0.05, t, { dark: 0, mutedWords: [0, 1], weight: 800 });

  const centerY = 980, spacing = 136;

  // Sleek iOS Drum Selector highlight pill behind center row
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.09)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  rr(ctx, 64, centerY - 58, 952, 116, 30);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  rr(ctx, 64, centerY - 58, 952, 116, 30);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.11)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const items = userMode ? WHEEL_ITEMS_USER : WHEEL_ITEMS;
  for (let idx = -2; idx < items.length + 2; idx++) {
    const label = items[((idx % items.length) + items.length) % items.length];
    const rel = idx - pos;
    if (Math.abs(rel) > 2.65) continue;
    const focus = Math.pow(clamp(1 - Math.abs(rel)), 1.35);
    const y = centerY + Math.sin(rel * 0.44) * (spacing * 2.35);
    const scale = lerp(0.82, 1.0, clamp(1 - Math.abs(rel) * 0.28));
    const edgeFade = Math.pow(clamp(1 - Math.abs(rel) / 2.65), 1.45);
    const itemAlpha = edgeFade * lerp(0.56, 1.0, focus);

    ctx.save();
    ctx.globalAlpha *= itemAlpha;
    ctx.translate(540, y);
    ctx.scale(scale, scale);
    fitTxt(ctx, label, 0, 0, 892, 41, mixHex('#52525B', '#111113', focus), focus > 0.55 ? 800 : 600, 'center', 'SORA');
    ctx.restore();
  }

  ctx.restore();
}

function drawVertAct8Bento(ctx, t) {
  const S = TL.servers;
  if (t < S.bentoIn - 0.05 || t > S.panelSwitch + 0.35) return;
  const inn = E.outBack(prog(t, S.bentoIn, S.bentoIn + 0.36), 1.3);
  const split = E.outBack(prog(t, S.bentoSplit, S.bentoSplit + 0.52), 1.25);
  const out = E.inOut(prog(t, S.panelSwitch - 0.22, S.panelSwitch + 0.25));
  const al = clamp(inn) * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  ctx.translate(540, 960);
  ctx.scale(1 - 0.08 * out, 1 - 0.08 * out);
  ctx.translate(-540, -960);

  maskedHeadline(ctx, 'Cualquier video.', 540, 204, 62, S.bentoIn + 0.04, t, { dark: 0, mutedWords: [0, 1], weight: 800 });
  maskedHeadline(ctx, 'Primeros 10s en HD.', 540, 278, 62, S.bentoIn + 0.12, t, { dark: 0, mutedWords: [], weight: 800 });

  const cols = 2, cw = 448, ch = 396, gap = 28;
  const gridW = cols * cw + gap;
  const gx0 = 540 - gridW / 2, gy0 = 342;

  BENTO_TILES.forEach((tile, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const tx = gx0 + col * (cw + gap) + cw / 2;
    const ty = gy0 + row * (ch + gap) + ch / 2;
    const cx = lerp(540, tx, split);
    const cy = lerp(960, ty, split);
    const tileAlpha = i === 0 ? 1 : clamp(split * 1.35);
    if (tileAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha *= tileAlpha;
    ctx.translate(cx, cy);
    const sc = i === 0 ? lerp(1.08, 1.0, split) : (0.72 + 0.28 * split);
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

    drawMinimalBadge(ctx, 0, -40, 112, tile.icon, tile.dark);

    rr(ctx, cw / 2 - 104, -ch / 2 + 22, 82, 30, 15);
    ctx.fillStyle = tile.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)';
    ctx.fill();
    txt(ctx, tile.dur, cw / 2 - 63, -ch / 2 + 37, 13, tile.dark ? '#FFFFFF' : '#111113', 800, 'center', 'JBM');

    rr(ctx, -cw / 2 + 20, ch / 2 - 108, cw - 40, 88, 20);
    ctx.fillStyle = tile.dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.045)';
    ctx.fill();
    ICON(ctx, tile.icon, -cw / 2 + 40, ch / 2 - 77, 25, tile.dark ? '#FFFFFF' : '#111113', 2.2);
    fitTxt(ctx, tile.title, -cw / 2 + 78, ch / 2 - 75, cw - 104, 21, tile.dark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
    fitTxt(ctx, tile.sub, -cw / 2 + 78, ch / 2 - 47, cw - 104, 15, tile.dark ? '#A1A1AA' : '#6E6E73', 600, 'left', 'MAN');

    ctx.restore();
  });

  ctx.restore();
}

function drawVertAct8Favorites(ctx, t) {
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

  maskedHeadline(ctx, 'Añádelo a Favoritos.', 540, 198, 56, S.panelSwitch + 0.04, t, { dark: 1, mutedWords: [0, 1, 2], weight: 800 });
  maskedHeadline(ctx, 'Envíalo donde quieras.', 540, 264, 56, S.panelSwitch + 0.12, t, { dark: 1, mutedWords: [], weight: 800 });

  // ---- TOP PANEL: Authentic iOS WhatsApp Sticker Tap Sheet ----
  const lx = 84, ly = 316, lw = 912, lh = 532;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  rr(ctx, lx, ly, lw, lh, 36);
  ctx.fillStyle = '#121215';
  ctx.fill();
  ctx.restore();

  rr(ctx, lx + 0.75, ly + 0.75, lw - 1.5, lh - 1.5, 35.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(lx + lw - 48, ly + 48, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#343439';
  ctx.fill();
  ICON(ctx, 'close', lx + lw - 59, ly + 37, 22, '#E5E5EA', 2.5);

  const stW = 186, stH = 236;
  const stX = lx + (lw - stW) / 2, stY = ly + 32;
  const { dx: sdx, dy: sdy } = drawShhhFrame(ctx, ASSETS.shhhSheet, (t - S.panelSwitch) * 1.15 + 1.4, stX, stY, stW, stH, { radius: 6, fit: 'contain' });
  drawStickerAudioBadge(ctx, sdx - 10, sdy + 20, 17, favDone, t);

  txt(ctx, 'StickerAudio  •  Mrtyking', lx + lw / 2, ly + 298, 17, '#8E8E93', 600, 'center', 'MAN');

  const ax = lx + 34, ay = ly + 328, aw = lw - 68, ah = 176;
  rr(ctx, ax, ay, aw, ah, 22);
  ctx.fillStyle = '#1E1E22';
  ctx.fill();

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
  ctx.translate(ax + 46, ay + 44);
  ctx.scale(starScale, starScale);
  ICON(ctx, favDone ? 'starFill' : 'star', -14, -14, 28, '#FFFFFF', 2.1);
  ctx.restore();
  txt(ctx, 'Añadir a Favoritos', ax + 92, ay + 44, 20.5, '#FFFFFF', 600, 'left', 'MAN');
  if (favDone) {
    const cp = E.outBack(prog(t, clickT, clickT + 0.30), 1.4);
    ctx.save();
    ctx.translate(ax + aw - 78, ay + 44);
    ctx.scale(cp, cp);
    rr(ctx, -52, -15, 104, 30, 15);
    ctx.fillStyle = '#E4E4EA';
    ctx.fill();
    txt(ctx, '✓ LISTO', 0, 0, 12, '#09090B', 800, 'center', 'JBM');
    ctx.restore();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(ax + 24, ay + ah / 2, aw - 48, 1);

  ICON(ctx, 'sticker', ax + 32, ay + ah / 2 + 30, 27, '#FFFFFF', 2.0);
  txt(ctx, 'Crea el tuyo', ax + 92, ay + ah / 2 + 44, 20.5, '#FFFFFF', 600, 'left', 'MAN');

  // ---- BOTTOM PANEL: Authentic iOS WhatsApp `Favoritos` Sticker Tray ----
  const rx = 84, ry = 876, rw = 912, rh = 758;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 20;
  rr(ctx, rx, ry, rw, rh, 36);
  ctx.fillStyle = '#121215';
  ctx.fill();
  ctx.restore();

  rr(ctx, rx + 0.75, ry + 0.75, rw - 1.5, rh - 1.5, 35.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  rr(ctx, rx + rw / 2 - 24, ry + 14, 48, 5, 2.5);
  ctx.fillStyle = '#48484E';
  ctx.fill();

  const ty = ry + 60;
  ICON(ctx, 'search', rx + 36, ty - 12, 24, '#98989F', 2.2);

  const segW = 280, segH = 46, segX = rx + (rw - segW) / 2, segY = ty - segH / 2;
  rr(ctx, segX, segY, segW, segH, 23);
  ctx.fillStyle = '#202025';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();
  rr(ctx, segX + segW - 94, segY + 4, 90, segH - 8, 19);
  ctx.fillStyle = '#38383F';
  ctx.fill();
  rr(ctx, segX + 28, segY + 14, 34, 18, 4);
  ctx.strokeStyle = '#98989F';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  txt(ctx, 'GIF', segX + 45, segY + 23, 10, '#98989F', 800, 'center', 'JBM');
  ICON(ctx, 'wand', segX + segW / 2 - 11, segY + 12, 22, '#98989F', 2.0);
  ICON(ctx, 'sticker', segX + segW - 60, segY + 12, 22, '#FFFFFF', 2.1);

  txt(ctx, 'Administrar', rx + rw - 36, ty, 17, '#98989F', 600, 'right', 'MAN');
  txt(ctx, 'Favoritos', rx + 36, ry + 118, 18, '#98989F', 700, 'left', 'MAN');

  const cols = 4, cellW = 182, cellH = 212, gapX = 28, gapY = 24;
  const gx0 = rx + (rw - (cols * cellW + (cols - 1) * gapX)) / 2;
  const gy0 = ry + 148;

  const trayFrames = [1.8, 0.15, 3.6, 5.4, 7.1, 8.6, 2.5, 6.3];
  const trayIcons  = [null, 'music', null, 'zap', 'volume', null, 'sparkles', 'video'];

  for (let i = 0; i < 8; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    const cx = gx0 + col * (cellW + gapX);
    const cy = gy0 + row * (cellH + gapY);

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
      rr(ctx, cx + 6, cy + 4, cellW - 12, cellH - 8, 14);
      ctx.fillStyle = i % 2 === 1 ? '#1E1E24' : '#26262E';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ICON(ctx, trayIcons[i], cx + cellW / 2 - 22, cy + cellH / 2 - 22, 44, '#E4E4E7', 2.1);
    } else {
      const ft = i === 0 ? ((t - S.panelSwitch) * 1.15 + 1.4) : trayFrames[i];
      drawShhhFrame(ctx, ASSETS.shhhSheet, ft, cx + 6, cy + 4, cellW - 12, cellH - 8, { radius: 10, fit: 'cover' });
    }

    if (i === 0 && favDone) {
      rr(ctx, cx + 4, cy + 2, cellW - 8, cellH - 4, 12);
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    drawStickerTrayWaveBadge(ctx, cx + 26, cy + 24, 18);
    ctx.restore();
  }

  // Bottom Sticker Tray Tab Bar
  const barY = ry + rh - 82;
  ctx.fillStyle = '#17171B';
  ctx.save();
  rr(ctx, rx, ry, rw, rh, 36);
  ctx.clip();
  ctx.fillRect(rx, barY, rw, 82);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(rx, barY, rw, 1);

  ICON(ctx, 'clock', rx + 46, barY + 28, 26, '#8E8E93', 2.1);
  rr(ctx, rx + 118, barY + 16, 50, 50, 14);
  ctx.fillStyle = '#34343B';
  ctx.fill();
  ICON(ctx, 'starFill', rx + 130, barY + 28, 26, '#FFFFFF');

  ['volume', 'music', 'zap', 'sparkles', 'video'].forEach((ic, idx) => {
    const px = rx + 216 + idx * 108;
    rr(ctx, px, barY + 19, 44, 44, 12);
    ctx.fillStyle = '#222228';
    ctx.fill();
    ICON(ctx, ic, px + 11, barY + 30, 22, '#98989F', 2.0);
  });
  ICON(ctx, 'plus', rx + rw - 64, barY + 28, 26, '#98989F', 2.2);
  ctx.restore();

  if (t >= 37.05 && t <= 38.75) {
    const mv = E.inOut(prog(t, 37.08, clickT - 0.03));
    const drift = E.outQuint(prog(t, clickT + 0.25, 38.65));
    const curX = lerp(ax + aw - 50, ax + 240, mv) - drift * 60;
    const curY = lerp(ay + ah + 30, ay + 46, mv) + drift * 310;
    drawCursor(ctx, curX, curY, prs, 1.28);
  }

  ctx.restore();
}

function drawVertAct9Specs(ctx, t) {
  const SP = TL.specs;
  if (t < SP.in - 0.05 || t > 42.65) return;
  const inn = E.outQuint(prog(t, SP.in, SP.in + 0.35));
  const out = E.inOut(prog(t, 42.32, 42.62));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  const nBars = 9, bw = 1080 / nBars;
  const rise = E.outQuint(prog(t, SP.in, SP.in + 1.2));
  for (let i = 0; i < nBars; i++) {
    const frac = (i + 1) / nBars;
    const bh = (260 + frac * 620 + Math.sin(t * 5 + i * 0.6) * 28) * rise;
    const bx = i * bw + 6, by = 1920 - bh;
    rr(ctx, bx, by, bw - 12, bh + 40, 24);
    const bg = ctx.createLinearGradient(bx, by, bx, 1920);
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
    ctx.translate(540, 690);
    const sc = lerp(0.72, 1.0, pIn) * (1 + 0.08 * pOut);
    ctx.scale(sc, sc);

    sora(ctx, 126, 800);
    ctx.fillStyle = '#111113';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.big, 0, 0);

    rr(ctx, -430, 108, 860, 58, 29);
    ctx.fillStyle = '#111113';
    ctx.fill();
    fitTxt(ctx, s.sub, 0, 137, 810, 21, '#F5F5F7', 700, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
}

function drawVertAct10CTA(ctx, t, userMode = false) {
  const CT = TL.cta;
  if (t < CT.in - 0.1) return;

  const amb = E.inOut(prog(t, CT.in - 0.1, CT.in + 0.8));
  ctx.save();

  const g1 = ctx.createRadialGradient(540, 820, 10, 540, 860, 880);
  g1.addColorStop(0, `rgba(255, 255, 255, ${0.10 * amb})`);
  g1.addColorStop(0.5, `rgba(161, 161, 170, ${0.04 * amb})`);
  g1.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 1080, 1920);

  const ip = E.outBack(prog(t, CT.in + 0.12, CT.in + 0.65), 1.4);
  if (ip > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(ip);
    ctx.translate(540, 620);
    ctx.scale(ip, ip);
    drawMinimalBadge(ctx, 0, 0, 96, 'volume', true);
    ctx.restore();
  }

  if (t >= CT.wordmark) {
    const wp = E.outExpo(prog(t, CT.wordmark, CT.wordmark + 0.55));
    ctx.save();
    ctx.globalAlpha = wp;
    ctx.translate(0, (1 - wp) * 26);
    drawWordmark(ctx, 540, 774, 98, 1, 'center');
    ctx.restore();
  }

  if (t >= CT.headline) {
    maskedHeadline(ctx, 'Stickers con Sonido.', 540, 884, 46, CT.headline, t, { dark: 1, mutedWords: [0, 1, 2], weight: 700 });
    maskedHeadline(ctx, 'Reimaginados.', 540, 946, 46, CT.headline + 0.10, t, { dark: 1, mutedWords: [], weight: 800 });
  }

  if (t >= CT.buttons) {
    const bp = E.outBack(prog(t, CT.buttons, CT.buttons + 0.52), 1.65);
    const prs = t >= CT.clickPrimary && t < CT.clickPrimary + 0.25
      ? Math.sin(prog(t, CT.clickPrimary, CT.clickPrimary + 0.25) * Math.PI)
      : 0;

    ctx.save();
    ctx.globalAlpha = clamp(bp * 1.3);
    ctx.translate(540, 1066);
    ctx.scale(bp, bp);
    ctx.translate(-540, -1066);

    if (userMode) {
      const bw = 620, bh = 96, bx = 540 - bw / 2, by = 1020;
      ctx.save();
      ctx.translate(540, by + bh / 2);
      ctx.scale(1 - 0.055 * prs, 1 - 0.055 * prs);
      ctx.translate(-540, -(by + bh / 2));
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 12;
      rr(ctx, bx, by, bw, bh, 26);
      ctx.fillStyle = prs > 0.08 ? '#222228' : '#18181C';
      ctx.fill();
      ctx.restore();
      rr(ctx, bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5, 25.2);
      ctx.strokeStyle = prs > 0.08 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      drawMinimalBadge(ctx, bx + 56, by + bh / 2, 56, 'whatsapp', true);
      txt(ctx, 'Entra al Grupo de WhatsApp', bx + 102, by + 33, 23, '#F5F5F7', 700, 'left', 'SORA');
      txt(ctx, 'chat.whatsapp.com/LXy0cShlRtTEFDzZQolIcg', bx + 102, by + 65, 14.5, '#A1A1AA', 600, 'left', 'JBM');
      ICON(ctx, 'arrow', bx + bw - 54, by + bh / 2 - 12, 24, '#E4E4E7', 2.4);
      ctx.restore();

      if (t >= 45.15 && t <= 46.55) {
        const mv = E.outQuint(prog(t, 45.15, 45.68));
        drawCursor(ctx, lerp(740, bx + bw * 0.62, mv), lerp(1240, by + bh * 0.62, mv), prs, 1.24);
      }
    } else {
      const bw = 456, bh = 78, bx = 540 - bw / 2, by = 1027;
      ctx.save();
      ctx.translate(540, by + bh / 2);
      ctx.scale(1 - 0.055 * prs, 1 - 0.055 * prs);
      ctx.translate(-540, -(by + bh / 2));
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 34;
      ctx.shadowOffsetY = 10;
      rr(ctx, bx, by, bw, bh, 22);
      ctx.fillStyle = prs > 0.08 ? '#222228' : '#18181C';
      ctx.fill();
      ctx.restore();
      rr(ctx, bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5, 21.2);
      ctx.strokeStyle = prs > 0.08 ? 'rgba(255,255,255,0.40)' : 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ICON(ctx, 'discord', bx + 50, by + 24, 30, '#F5F5F7');
      txt(ctx, 'discord.gg/nexoauth2', bx + 98, by + 39, 22, '#F5F5F7', 700, 'left', 'SORA');
      ICON(ctx, 'arrow', bx + bw - 54, by + 27, 24, '#D4D4D8', 2.4);
      ctx.restore();

      if (t >= 45.15 && t <= 46.55) {
        const mv = E.outQuint(prog(t, 45.15, 45.68));
        drawCursor(ctx, lerp(720, bx + bw * 0.62, mv), lerp(1220, by + bh * 0.62, mv), prs, 1.24);
      }
    }

    ctx.restore();
  }

  if (t >= CT.buttons + 0.35) {
    const fp = E.outQuint(prog(t, CT.buttons + 0.35, CT.buttons + 0.85));
    ctx.save();
    ctx.globalAlpha = fp;
    ctx.translate(0, (1 - fp) * 14);

    if (userMode) {
      txt(ctx, 'Enlace directo en el perfil / descripción', 540, 1196, 20.5, '#E4E4E7', 700, 'center', 'MAN');
      txt(ctx, 'Links de TikTok & IG sin marca  •  Videos a Sticker', 540, 1242, 18, '#8E8E93', 600, 'center', 'MAN');
      txt(ctx, 'Entra al grupo y empieza a enviar', 540, 1276, 17, '#71717A', 500, 'center', 'MAN');
    } else {
      if (ASSETS.nexoLogo) {
        ctx.save();
        ctx.filter = 'saturate(0)';
        const nh = 34, nw = nh * (ASSETS.nexoLogo.width / ASSETS.nexoLogo.height);
        ctx.drawImage(ASSETS.nexoLogo, 540 - 134, 1206 - nh / 2, nw, nh);
        ctx.restore();
      }
      mono(ctx, 22, 800);
      ctx.fillStyle = '#F5F5F7';
      spaced(ctx, 'nexoauth2.com', 540 + 18, 1206, 2.5, 'center');
      txt(ctx, 'Primeros 10s con audio  •  WhatsApp & Discord', 540, 1262, 18.5, '#8E8E93', 600, 'center', 'MAN');
      txt(ctx, 'by NexOAuth2', 540, 1294, 17, '#71717A', 600, 'center', 'MAN');
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 3 USER MODE (9.20s – 16.00s): STEP-BY-STEP APPLE WHITE iPHONE-MESSAGES MODAL
//   01 (9.55s)  User sends TikTok/IG link (or video) on right bubble
//   02 (11.05s) Bot reacts on the message with Wait Hourglass (⏳) + typing dots
//   03 (12.28s) Bot sends Sound Sticker (12.28s) & Clean Video without watermark (13.32s)
//   04 (14.35s) Bot flips reaction to Check (✓) — Done!
// ============================================================================
const ACT3_MODAL_STEPS = [
  { t:  9.30, tag: '01', label: 'Envías link o video',     sub: 'Pega un link de TikTok o IG, o manda tu video', badge: 'PASO 1' },
  { t: 11.00, tag: '02', label: 'Reacciona en espera',     sub: 'El bot marca tu mensaje mientras lo procesa',   badge: 'ESPERA' },
  { t: 12.25, tag: '03', label: 'Manda sticker y video',   sub: 'Entrega el sticker con sonido y el video limpio', badge: 'ENVÍO' },
  { t: 14.32, tag: '04', label: 'Listo con un check',      sub: 'Cambia la reacción a check cuando termina',     badge: 'LISTO ✓' },
];

function drawAppleMessagesModalCard(ctx, t, mx, my, mw, mh, isVert = false) {
  const sendP   = E.outBack(prog(t, 9.54, 9.96), 1.28);
  const waitP   = E.outBack(prog(t, 11.02, 11.38), 1.65);
  const sticP   = E.outBack(prog(t, 12.26, 12.68), 1.28);
  const vidP    = E.outBack(prog(t, 13.30, 13.72), 1.25);
  const checkP  = E.outBack(prog(t, 14.34, 14.70), 1.70);
  const isCheck = t >= 14.34;

  // Outer Apple White Elevated Modal
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
  ctx.shadowBlur = 64;
  ctx.shadowOffsetY = 26;
  rr(ctx, mx, my, mw, mh, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  rr(ctx, mx + 0.75, my + 0.75, mw - 1.5, mh - 1.5, 43.2);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.09)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  rr(ctx, mx + 1.5, my + 1.5, mw - 3, mh - 3, 42.5);
  ctx.clip();

  // Pure luminous Apple light canvas
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(mx, my, mw, mh);

  // ---- TOP iPHONE MESSAGES HEADER (`< 18` | Center Avatar + `Vault Clips ›` | `📹`) ----
  const headH = isVert ? 128 : 114;
  ctx.fillStyle = '#F8F8FA';
  ctx.fillRect(mx, my, mw, headH);
  ctx.fillStyle = '#E5E5EA';
  ctx.fillRect(mx, my + headH, mw, 1);

  // Left `< 18` back pill (exact iPhone Messages style)
  rr(ctx, mx + 26, my + (isVert ? 38 : 34), 88, 42, 21);
  ctx.fillStyle = '#EFEFF4';
  ctx.fill();
  ICON(ctx, 'chevL', mx + 36, my + (isVert ? 48 : 44), 22, '#111113', 2.5);
  rr(ctx, mx + 64, my + (isVert ? 47 : 43), 38, 24, 12);
  ctx.fillStyle = '#111113';
  ctx.fill();
  txt(ctx, '18', mx + 83, my + (isVert ? 59 : 55), 12.5, '#FFFFFF', 800, 'center', 'SORA');

  // Center circular avatar + contact capsule underneath
  const hcx = mx + mw / 2;
  ctx.beginPath();
  ctx.arc(hcx, my + (isVert ? 44 : 38), isVert ? 25 : 22, 0, Math.PI * 2);
  ctx.fillStyle = '#111113';
  ctx.fill();
  ICON(ctx, 'volume', hcx - (isVert ? 12 : 11), my + (isVert ? 32 : 27), isVert ? 24 : 22, '#FFFFFF');

  rr(ctx, hcx - 78, my + (isVert ? 78 : 68), 156, 32, 16);
  ctx.fillStyle = '#EFEFF4';
  ctx.fill();
  txt(ctx, 'Vault Clips  ›', hcx, my + (isVert ? 94 : 84), 14, '#111113', 700, 'center', 'SORA');

  // Right video icon circle
  ctx.beginPath();
  ctx.arc(mx + mw - 50, my + (isVert ? 59 : 55), 21, 0, Math.PI * 2);
  ctx.fillStyle = '#EFEFF4';
  ctx.fill();
  ICON(ctx, 'video', mx + mw - 61, my + (isVert ? 48 : 44), 22, '#111113', 2.1);

  // ---- PASO 1: USER'S SENT MESSAGE BUBBLE ON RIGHT (with iMessage tail + Link/Video) ----
  if (sendP > 0.01) {
    const bw = isVert ? 524 : 488;
    const bh = isVert ? 122 : 108;
    const bx = mx + mw - bw - 38;
    const by = my + headH + (isVert ? 34 : 24);

    ctx.save();
    ctx.globalAlpha *= clamp(sendP * 1.4);
    ctx.translate(bx + bw / 2, by + bh / 2);
    ctx.scale(0.86 + 0.14 * sendP, 0.86 + 0.14 * sendP);
    ctx.translate(-(bx + bw / 2), -(by + bh / 2));

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.10)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    rr(ctx, bx, by, bw, bh, 26);
    ctx.fillStyle = '#111113';
    ctx.fill();
    // Authentic iMessage bottom-right bubble tail
    ctx.beginPath();
    ctx.moveTo(bx + bw - 6, by + bh - 18);
    ctx.quadraticCurveTo(bx + bw + 2, by + bh + 2, bx + bw + 14, by + bh + 4);
    ctx.quadraticCurveTo(bx + bw - 8, by + bh + 4, bx + bw - 20, by + bh - 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Platform badge strip inside sent bubble (inset cleanly past top-left tapback corner)
    ICON(ctx, 'tiktok', bx + 34, by + (isVert ? 20 : 17), 20, '#FFFFFF');
    ICON(ctx, 'instagram', bx + 60, by + (isVert ? 20 : 17), 20, '#D4D4D8', 2.0);
    txt(ctx, 'Link de TikTok / IG  •  o Video', bx + 90, by + (isVert ? 30 : 27), isVert ? 14 : 13, '#A1A1AA', 600, 'left', 'MAN');
    txt(ctx, 'https://vm.tiktok.com/ZMk9x7Q2/', bx + 34, by + (isVert ? 78 : 69), isVert ? 19.5 : 18, '#FFFFFF', 700, 'left', 'JBM');

    // Delivery receipt below user bubble
    txt(
      ctx,
      isCheck ? 'Procesado ✓' : 'Enviado',
      bx + bw - 4,
      by + bh + (isVert ? 20 : 17),
      12.5,
      isCheck ? '#111113' : '#8E8E93',
      isCheck ? 700 : 600,
      'right',
      'MAN'
    );

    // ---- PASO 2 & PASO 4: iMESSAGE TAPBACK REACTION BADGE ON TOP-LEFT CORNER (⏳ -> ✓) ----
    if (waitP > 0.01) {
      const rx = bx - 4, ry = by - 4;
      const rScale = isCheck ? (0.78 + 0.22 * checkP) : waitP;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(rScale, rScale);

      // Two tiny iMessage thought-bubble connector dots
      ctx.beginPath();
      ctx.arc(18, 22, 5.5, 0, Math.PI * 2);
      ctx.arc(25, 29, 3.0, 0, Math.PI * 2);
      ctx.fillStyle = isCheck ? '#111113' : '#FFFFFF';
      ctx.fill();

      // Main circular Tapback pill
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.arc(0, 0, isVert ? 28 : 25, 0, Math.PI * 2);
      ctx.fillStyle = isCheck ? '#111113' : '#FFFFFF';
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, isVert ? 28 : 25, 0, Math.PI * 2);
      ctx.strokeStyle = isCheck ? '#FFFFFF' : '#111113';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      if (isCheck) {
        ICON(ctx, 'check', -13, -13, 26, '#FFFFFF', 3.2);
      } else {
        ctx.save();
        ctx.rotate(Math.sin((t - 11.0) * 6) * 0.14);
        ICON(ctx, 'hourglass', -12, -12, 24, '#111113', 2.3);
        ctx.restore();
      }
      ctx.restore();

      // Floating status callout beside the tapback badge so the reaction is crystal-clear!
      const pillAlpha = isCheck ? clamp(checkP * 1.4) : clamp(waitP * 1.4);
      ctx.save();
      ctx.globalAlpha *= pillAlpha;
      const px = rx - (isVert ? 196 : 186), py = ry - 16, pw = isVert ? 156 : 148, ph = 32;
      rr(ctx, px, py, pw, ph, 16);
      ctx.fillStyle = isCheck ? '#111113' : '#F2F2F7';
      ctx.fill();
      ctx.strokeStyle = isCheck ? '#111113' : '#D1D1D6';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      txt(
        ctx,
        isCheck ? '✓ Listo' : 'En espera...',
        px + pw / 2,
        py + ph / 2,
        13,
        isCheck ? '#FFFFFF' : '#111113',
        800,
        'center',
        'SORA'
      );
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- TYPING INDICATOR BUBBLE (`• • •`) WHILE BOT PREPARES REPLIES (11.12s – 12.26s) ----
  if (t >= 11.10 && t < 12.30) {
    const tp = clamp((t - 11.10) / 0.22) * (1 - prog(t, 12.12, 12.30));
    const tx = mx + 44, ty = my + headH + (isVert ? 206 : 172);
    ctx.save();
    ctx.globalAlpha *= tp;
    rr(ctx, tx, ty, 92, 48, 24);
    ctx.fillStyle = '#EFEFF4';
    ctx.fill();
    for (let d = 0; d < 3; d++) {
      const dy = Math.sin(t * 9 - d * 1.1) * 4;
      ctx.beginPath();
      ctx.arc(tx + 28 + d * 18, ty + 24 + dy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#8E8E93';
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- PASO 3: BOT REPLIES WITH (A) SOUND STICKER + (B) CLEAN VIDEO! ----
  if (sticP > 0.01) {
    // Authentic iMessage Thread Quote Pill + Curved Reply Connector (`╰─`) on Left
    const qx = mx + 44, qy = my + headH + (isVert ? 174 : 148);
    ctx.save();
    ctx.globalAlpha *= clamp(sticP * 1.3);
    rr(ctx, qx, qy, 212, 30, 15);
    ctx.fillStyle = '#F2F2F7';
    ctx.fill();
    ctx.strokeStyle = '#E5E5EA';
    ctx.lineWidth = 1;
    ctx.stroke();
    txt(ctx, 'vm.tiktok.com/ZMk9x7Q2/', qx + 106, qy + 15, 11.5, '#6E6E73', 600, 'center', 'JBM');

    // Curved iOS connector line `╰─`
    ctx.beginPath();
    ctx.moveTo(qx + 22, qy + 30);
    ctx.quadraticCurveTo(qx + 22, qy + 50, qx + 44, qy + 50);
    ctx.strokeStyle = '#D1D1D6';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    if (isVert) {
      // ---- VERTICAL 9:16 STACKED CONVERSATION LAYOUT ----
      // Reply #1: Sound Sticker Bubble (y = headH + 232)
      const sx = mx + 44, sy = my + headH + 232 + (1 - sticP) * 26, sw = 248, sh = 316;
      ctx.save();
      ctx.globalAlpha *= clamp(sticP * 1.4);
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      rr(ctx, sx, sy, sw, sh, 24);
      ctx.fillStyle = '#1C1C1E';
      ctx.fill();
      ctx.restore();
      drawShhhFrame(ctx, ASSETS.shhhSheet, Math.max(0, (t - 12.26) * 1.15), sx + 8, sy + 8, sw - 16, sh - 16, { radius: 18, fit: 'cover' });
      drawStickerAudioBadge(ctx, sx + 34, sy + 34, 18, t >= 12.60, t);

      // Label pill beside Reply #1
      rr(ctx, sx + sw + 24, sy + sh / 2 - 34, 336, 68, 22);
      ctx.fillStyle = '#F5F5F7';
      ctx.fill();
      ctx.strokeStyle = '#E5E5EA';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ICON(ctx, 'volume', sx + sw + 46, sy + sh / 2 - 12, 24, '#111113');
      txt(ctx, '1. Manda el Sticker', sx + sw + 82, sy + sh / 2 - 10, 19, '#111113', 800, 'left', 'SORA');
      txt(ctx, 'Primeros 10s con sonido real', sx + sw + 82, sy + sh / 2 + 15, 14.5, '#6E6E73', 600, 'left', 'MAN');
      ctx.restore();

      // Reply #2: Clean No-Watermark Video Bubble right below (`vidP`, y = headH + 572)
      if (vidP > 0.01) {
        const vx = mx + 44, vy = my + headH + 572 + (1 - vidP) * 26, vw = 344, vh = 374;
        ctx.save();
        ctx.globalAlpha *= clamp(vidP * 1.4);

        // Light-gray iMessage bubble container + bottom-left tail
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.10)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, vx, vy, vw, vh, 26);
        ctx.fillStyle = '#EFEFF4';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(vx + 6, vy + vh - 18);
        ctx.quadraticCurveTo(vx - 2, vy + vh + 2, vx - 14, vy + vh + 4);
        ctx.quadraticCurveTo(vx + 8, vy + vh + 4, vx + 20, vy + vh - 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        txt(ctx, 'Video Limpio  •  Sin marca de agua', vx + 18, vy + 22, 13.5, '#111113', 700, 'left', 'SORA');
        ctx.save();
        rr(ctx, vx + 10, vy + 40, vw - 20, vh - 50, 18);
        ctx.clip();
        drawShhhFrame(ctx, ASSETS.shhhSheet, Math.max(0, (t - 13.30) * 1.1 + 0.4), vx + 10, vy + 40, vw - 20, vh - 50, { radius: 0, fit: 'cover' });
        const vg = ctx.createLinearGradient(vx, vy + vh - 74, vx, vy + vh);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.78)');
        ctx.fillStyle = vg;
        ctx.fillRect(vx, vy + vh - 74, vw, 74);

        ctx.beginPath();
        ctx.arc(vx + vw / 2, vy + 40 + (vh - 50) / 2, 32, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.fill();
        ICON(ctx, 'play', vx + vw / 2 - 12, vy + 40 + (vh - 50) / 2 - 14, 28, '#111113');

        rr(ctx, vx + vw - 134, vy + 52, 112, 26, 13);
        ctx.fillStyle = 'rgba(17, 17, 19, 0.82)';
        ctx.fill();
        txt(ctx, '✓ SIN MARCA', vx + vw - 78, vy + 65, 10.5, '#FFFFFF', 800, 'center', 'JBM');

        ICON(ctx, 'videoSolid', vx + 22, vy + vh - 33, 15, '#FFFFFF');
        txt(ctx, '0:28 · HD', vx + 44, vy + vh - 25, 13, '#FFFFFF', 700, 'left', 'JBM');
        ctx.restore();

        // Label pill beside Reply #2
        rr(ctx, vx + vw + 24, vy + vh / 2 - 34, 456, 68, 22);
        ctx.fillStyle = '#F5F5F7';
        ctx.fill();
        ctx.strokeStyle = '#E5E5EA';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ICON(ctx, 'download', vx + vw + 46, vy + vh / 2 - 12, 24, '#111113', 2.2);
        txt(ctx, '2. Y manda el Video', vx + vw + 82, vy + vh / 2 - 10, 19, '#111113', 800, 'left', 'SORA');
        txt(ctx, 'Limpio en HD sin logos ni marca', vx + vw + 82, vy + vh / 2 + 15, 14.5, '#6E6E73', 600, 'left', 'MAN');

        ctx.restore();
      }
    } else {
      // ---- HORIZONTAL 16:9 CLEAN SIDE-BY-SIDE REPLY BUBBLES ----
      const baseY = my + headH + 196;

      // Reply #1: Sound Sticker on Left
      const sx = mx + 44, sy = baseY + (1 - sticP) * 24, sw = 300, sh = 386;
      ctx.save();
      ctx.globalAlpha *= clamp(sticP * 1.4);
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      rr(ctx, sx, sy, sw, sh, 24);
      ctx.fillStyle = '#1C1C1E';
      ctx.fill();
      ctx.restore();
      drawShhhFrame(ctx, ASSETS.shhhSheet, Math.max(0, (t - 12.26) * 1.15), sx + 8, sy + 8, sw - 16, sh - 56, { radius: 18, fit: 'cover' });
      drawStickerAudioBadge(ctx, sx + 34, sy + 34, 18, t >= 12.60, t);
      txt(ctx, '1. Sticker con Sonido (10s)', sx + sw / 2, sy + sh - 24, 14.5, '#F5F5F7', 700, 'center', 'SORA');
      ctx.restore();

      // Reply #2: Clean No-Watermark Video right beside it
      if (vidP > 0.01) {
        const vx = mx + 372, vy = baseY + (1 - vidP) * 24, vw = 340, vh = 386;
        ctx.save();
        ctx.globalAlpha *= clamp(vidP * 1.4);
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.10)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        rr(ctx, vx, vy, vw, vh, 24);
        ctx.fillStyle = '#EFEFF4';
        ctx.fill();
        ctx.restore();

        txt(ctx, '2. Video Limpio (Sin Marca)', vx + vw / 2, vy + sh - 24, 14.5, '#111113', 700, 'center', 'SORA');
        ctx.save();
        rr(ctx, vx + 8, vy + 8, vw - 16, vh - 56, 18);
        ctx.clip();
        drawShhhFrame(ctx, ASSETS.shhhSheet, Math.max(0, (t - 13.30) * 1.1 + 0.4), vx + 8, vy + 8, vw - 16, vh - 56, { radius: 0, fit: 'cover' });
        ctx.beginPath();
        ctx.arc(vx + vw / 2, vy + 8 + (vh - 56) / 2, 30, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.fill();
        ICON(ctx, 'play', vx + vw / 2 - 11, vy + 8 + (vh - 56) / 2 - 13, 26, '#111113');

        rr(ctx, vx + vw - 128, vy + 20, 108, 26, 13);
        ctx.fillStyle = 'rgba(17, 17, 19, 0.82)';
        ctx.fill();
        txt(ctx, '✓ SIN MARCA', vx + vw - 74, vy + 33, 10.5, '#FFFFFF', 800, 'center', 'JBM');
        ctx.restore();
        ctx.restore();
      }
    }
  }

  // ---- BOTTOM iPHONE iMESSAGE INPUT BAR (`+` | `Mensaje • Link o video` | waveform) ----
  const footH = isVert ? 88 : 78;
  const fy = my + mh - footH;
  ctx.fillStyle = '#F9F9FB';
  ctx.fillRect(mx, fy, mw, footH);
  ctx.fillStyle = '#E5E5EA';
  ctx.fillRect(mx, fy, mw, 1);

  ctx.beginPath();
  ctx.arc(mx + 46, fy + footH / 2, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#EFEFF4';
  ctx.fill();
  ICON(ctx, 'plus', mx + 34, fy + footH / 2 - 12, 24, '#111113', 2.3);

  rr(ctx, mx + 82, fy + (footH - 44) / 2, mw - 112, 44, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#D1D1D6';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  txt(ctx, 'Mensaje  •  Pega un link o envía un video', mx + 106, fy + footH / 2, 15, '#8E8E93', 500, 'left', 'MAN');

  // Mini iMessage voice-waveform bars on right of input pill
  for (let b = 0; b < 5; b++) {
    const bh = [8, 16, 22, 14, 9][b];
    rr(ctx, mx + mw - 68 + b * 5.5, fy + footH / 2 - bh / 2, 2.6, bh, 1.3);
    ctx.fillStyle = '#8E8E93';
    ctx.fill();
  }

  ctx.restore();
}

function drawAct3UserModal(ctx, t) {
  if (t < 9.15 || t > 16.05) return;
  const inn = E.outExpo(prog(t, 9.20, 9.68));
  const out = E.inOut(prog(t, 15.62, 16.00));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  let activeFloat = 0;
  for (let i = 1; i < ACT3_MODAL_STEPS.length; i++) {
    activeFloat += E.inOut(prog(t, ACT3_MODAL_STEPS[i].t - 0.10, ACT3_MODAL_STEPS[i].t + 0.24));
  }

  // Left Column: Apple Kinetic Step-by-Step Selector
  const LX = 116, baseY = 294, rowGap = 152;
  txt(ctx, 'CÓMO FUNCIONA  •  PASO A PASO', LX, 182, 14.5, '#6E6E73', 800, 'left', 'JBM');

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

  ACT3_MODAL_STEPS.forEach((st, idx) => {
    const focus = clamp(1 - Math.abs(activeFloat - idx));
    const ry = baseY + idx * rowGap;
    sora(ctx, lerp(38, 48, focus), focus > 0.5 ? 800 : 700);
    ctx.fillStyle = mixRGBA('#A1A1AA', '#111113', focus, lerp(0.42, 1, focus));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lw = ctx.measureText(st.label).width;
    ctx.fillText(st.label, LX + focus * 8, ry);

    if (focus > 0.35) {
      ctx.save();
      ctx.globalAlpha *= (focus - 0.35) / 0.65;
      const bx = LX + focus * 8 + lw + 16;
      rr(ctx, bx, ry - 15, 86, 30, 15);
      ctx.fillStyle = '#111113';
      ctx.fill();
      txt(ctx, st.badge, bx + 43, ry, 11.5, '#FFFFFF', 800, 'center', 'JBM');
      ctx.restore();
    }

    if (focus > 0.08) {
      ctx.save();
      ctx.globalAlpha *= focus;
      txt(ctx, st.sub, LX + 8, ry + 42, 17.5, '#6E6E73', 600, 'left', 'MAN');
      ctx.restore();
    }
  });

  // Right Column: Floating Apple White iPhone-Messages Modal
  ctx.save();
  ctx.translate((1 - inn) * 70, out * 36);
  drawAppleMessagesModalCard(ctx, t, 856, 68, 968, 944, false);
  ctx.restore();

  ctx.restore();
}

function drawVertAct3UserModal(ctx, t) {
  if (t < 9.15 || t > 16.05) return;
  const inn = E.outExpo(prog(t, 9.20, 9.68));
  const out = E.inOut(prog(t, 15.62, 16.00));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  let activeFloat = 0;
  for (let i = 1; i < ACT3_MODAL_STEPS.length; i++) {
    activeFloat += E.inOut(prog(t, ACT3_MODAL_STEPS[i].t - 0.10, ACT3_MODAL_STEPS[i].t + 0.24));
  }

  // Top Step-by-Step Header
  txt(ctx, 'CÓMO FUNCIONA  •  PASO A PASO', 540, 178, 14.5, '#6E6E73', 800, 'center', 'JBM');

  ACT3_MODAL_STEPS.forEach((st, idx) => {
    const focus = clamp(1 - Math.abs(activeFloat - idx));
    if (focus <= 0.02) return;
    const dy = (idx - activeFloat) * 28;
    ctx.save();
    ctx.globalAlpha *= focus;
    ctx.translate(0, dy);
    txt(ctx, `${st.tag}. ${st.label}`, 540, 238, 46, '#111113', 800, 'center', 'SORA');
    txt(ctx, st.sub, 540, 286, 20.5, '#52525B', 600, 'center', 'MAN');
    ctx.restore();
  });

  for (let i = 0; i < 4; i++) {
    const f = clamp(1 - Math.abs(activeFloat - i));
    const dw = lerp(8, 30, f);
    rr(ctx, 540 - 46 + i * 25 - (dw - 8) / 2, 320, dw, 8, 4);
    ctx.fillStyle = mixHex('#D4D4D8', '#111113', f);
    ctx.fill();
  }

  // Center Floating Apple White iPhone-Messages Modal
  ctx.save();
  ctx.translate(0, (1 - inn) * 68 + out * 40);
  drawAppleMessagesModalCard(ctx, t, 68, 356, 944, 1284, true);
  ctx.restore();

  ctx.restore();
}

function drawVerticalOverlay(ctx, t, userMode = false) {
  const DK = darkAt(t, userMode);
  drawVertAct1Hook(ctx, t);
  drawVertAct2OrbitOverlay(ctx, t);
  if (userMode) {
    drawVertAct3UserModal(ctx, t);
  } else {
    drawVertChapterCaption(ctx, t, 10.95, 15.80, 'DISCORD SYNC', 'Panel /setuppanel en Discord', 'QR 4K y código de 8 dígitos al instante.', DK);
  }
  drawVertAct4Ready(ctx, t, userMode);
  drawVertAct5Convert(ctx, t, userMode);
  drawVertAct6DayNight(ctx, t);
  drawVertAct7Wheel(ctx, t, userMode);
  drawVertAct8Bento(ctx, t);
  drawVertAct8Favorites(ctx, t);
  drawVertAct9Specs(ctx, t);
  drawVertAct10CTA(ctx, t, userMode);
}

export function drawMasterOverlay(ctx, t, vert = false, userMode = false) {
  if (vert) {
    drawVerticalOverlay(ctx, t, userMode);
    return;
  }
  const DK = darkAt(t, userMode);
  drawAct1Hook(ctx, t);
  drawAct2OrbitOverlay(ctx, t);
  if (userMode) {
    drawAct3UserModal(ctx, t);
  } else {
    drawChapterCaption(ctx, t, 10.95, 15.80, 'DISCORD SYNC', 'Panel /setuppanel con QR 4K, código de 8 dígitos y estado en vivo.', DK);
  }
  drawAct4Ready(ctx, t, userMode);
  drawAct5Convert(ctx, t, userMode);
  drawAct6DayNight(ctx, t);
  drawAct7Wheel(ctx, t, userMode);
  drawAct8Bento(ctx, t);
  drawAct8Favorites(ctx, t);
  drawAct9Specs(ctx, t);
  drawAct10CTA(ctx, t, userMode);
}
