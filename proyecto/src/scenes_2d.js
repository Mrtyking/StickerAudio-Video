// High-precision 2D Kinetic & Apple-Launch Overlay Scenes (1920×1080 logical space, scaled to 4K/1080p).
// Fuses the dynamic variety of v14044g50000dbdoljnog65iohhemqr0.mov (Holo) with Apple Keynote polish.
import { TL, ROULETTE_STEPS, WHEEL_ITEMS, darkAt } from './timeline.js';
import {
  C, E, clamp, lerp, prog, hash, rr, rgba, mixHex, mixRGBA,
  font, sora, outfit, mono, txt, fitTxt, spaced, typed,
  ICON, drawStickerLogo, drawWordmark, drawCursor, auroraGrad,
} from './lib.js';

let NEXO_LOGO = null;
export function setOverlayLogo(img) { NEXO_LOGO = img; }

// Masked word-by-word Apple Keynote headline reveal
function maskedHeadline(ctx, text, cx, y, size, t0, t, { dark = 0, accentWords = [], weight = 800 } = {}) {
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
    if (accentWords.includes(i)) {
      ctx.fillStyle = auroraGrad(ctx, px, y - size, px + ws[i], y, 1);
    } else {
      const g = ctx.createLinearGradient(0, y - size, 0, y + 6);
      g.addColorStop(0, mixHex('#0F1117', '#FFFFFF', dark));
      g.addColorStop(1, mixHex('#334155', '#CBD5E1', dark));
      ctx.fillStyle = g;
    }
    ctx.fillText(w, px, y + (1 - p) * size * 1.18);
    ctx.restore();
    px += ws[i] + sp;
  });
}

// Bottom-left Apple/NexOAuth2 frosted telemetry caption for 3D chapters
function drawChapterCaption(ctx, t, t0, t1, tag, title, dark = 1) {
  if (t < t0 || t > t1 + 0.25) return;
  const p = E.outExpo(prog(t, t0, t0 + 0.45));
  const out = E.in(prog(t, t1 - 0.28, t1 + 0.15));
  const al = clamp(p) * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;
  const X0 = 88, Y0 = 988;

  // Subtle floor gradient veil for readability
  const vg = ctx.createLinearGradient(0, 810, 0, 1080);
  vg.addColorStop(0, mixRGBA('#F6F7FB', '#07080D', dark, 0));
  vg.addColorStop(1, mixRGBA('#F6F7FB', '#07080D', dark, 0.88));
  ctx.fillStyle = vg;
  ctx.fillRect(0, 810, 1920, 270);

  // Accent bar + tag
  rr(ctx, X0, Y0 - 58, 34 * p, 4, 2);
  ctx.fillStyle = '#25D366';
  ctx.fill();
  mono(ctx, 16, 800);
  ctx.fillStyle = '#34EB7A';
  spaced(ctx, tag, X0 + 48, Y0 - 51, 3.5, 'left');

  ctx.save();
  ctx.beginPath();
  ctx.rect(X0 - 6, Y0 - 40, 1480, 58);
  ctx.clip();
  sora(ctx, 34, 700);
  ctx.fillStyle = mixHex('#0F1117', '#F8FAFC', dark);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, X0, Y0 + (1 - p) * 44);
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ACT 1 (0.00s – 4.60s): KINETIC HOOK + MORPHING AURORA PILL → SONIC IGNITION
// ============================================================================
function drawAct1Hook(ctx, t) {
  const H = TL.hook;
  if (t > 4.68) return;

  // Phase A (0.00 – 3.18s): White studio kinetic problem -> Holo aurora columns + morphing pill!
  if (t < H.bam + 0.05) {
    const morph = E.inOut(prog(t, H.pillMorph[0], H.pillMorph[1]));
    const rush = E.in(prog(t, H.bam - 0.18, H.bam + 0.02));

    ctx.save();
    ctx.translate(960, 540);
    const sc = 1 + rush * 0.85;
    ctx.scale(sc, sc);
    ctx.translate(-960, -540);

    // Holo-inspired vertical iridescent aurora columns rising behind center during morph!
    if (t >= 1.15) {
      const colIn = E.outQuint(prog(t, 1.15, 1.85)) * (1 - morph * 0.42);
      const cols = ['#25D366', '#06B6D4', '#5865F2', '#8B5CF6', '#EC4899', '#38BDF8'];
      for (let i = 0; i < 6; i++) {
        const cw = 132, cx = 960 - (6 * cw) / 2 + i * cw;
        const waveH = (460 + 140 * Math.sin(t * 3.5 + i * 0.9)) * colIn;
        const cg = ctx.createLinearGradient(cx, 540 - waveH / 2, cx, 540 + waveH / 2);
        cg.addColorStop(0, rgba(cols[i], 0));
        cg.addColorStop(0.25, rgba(cols[i], 0.22 * colIn));
        cg.addColorStop(0.5, rgba(cols[i], 0.36 * colIn));
        cg.addColorStop(0.75, rgba(cols[i], 0.22 * colIn));
        cg.addColorStop(1, rgba(cols[i], 0));
        ctx.fillStyle = cg;
        ctx.fillRect(cx, 540 - waveH / 2, cw + 2, waveH);
      }
    }

    // Sub-phase A1 (before pill morph completes): "Un sticker normal" + dead silent sticker bubble
    if (morph < 0.98) {
      ctx.save();
      ctx.globalAlpha = 1 - morph;
      ctx.translate(0, -morph * 60);
      maskedHeadline(ctx, 'Un sticker normal', 960, 415, 98, H.line1, t, { dark: 0, weight: 800 });

      // Muted grey flatline sticker card
      const mp = E.outBack(prog(t, H.muteCard, H.muteCard + 0.5), 1.4);
      if (mp > 0) {
        ctx.save();
        ctx.translate(960, 585 + (1 - mp) * 35);
        ctx.scale(0.88 + 0.12 * mp, 0.88 + 0.12 * mp);
        ctx.globalAlpha *= clamp(mp * 1.4);
        ctx.save();
        ctx.shadowColor = 'rgba(15,23,42,0.10)';
        ctx.shadowBlur = 36;
        ctx.shadowOffsetY = 14;
        rr(ctx, -250, -64, 500, 128, 34);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
        rr(ctx, -250, -64, 500, 128, 34);
        ctx.strokeStyle = 'rgba(15,23,42,0.08)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Muted icon circle
        ctx.beginPath(); ctx.arc(-172, 0, 38, 0, Math.PI * 2);
        ctx.fillStyle = '#F1F5F9'; ctx.fill();
        ICON(ctx, 'mute', -190, -18, 36, '#94A3B8', 2.3);

        // Dead flat audio line (0 amplitude)
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(-108, -8); ctx.lineTo(140, -8); ctx.stroke();
        ctx.setLineDash([]);
        txt(ctx, '0:00  •  Sin sonido', -108, 26, 20, '#94A3B8', 700, 'left', 'JBM');
        txt(ctx, 'ESTÁTICO', 186, 0, 15, '#94A3B8', 800, 'center', 'JBM');
        ctx.restore();
      }
      ctx.restore();
    }

    // Sub-phase A2 (1.52 – 3.18s): Holo's signature morphing aurora capsule ("no suena a nada.")
    if (morph > 0.02) {
      const pw = lerp(420, 880, E.outBack(morph, 1.15));
      const ph = lerp(128, 178, morph);
      const px = 960 - pw / 2, py = 540 - ph / 2;

      ctx.save();
      ctx.globalAlpha = clamp(morph * 1.5);
      ctx.shadowColor = 'rgba(99, 102, 241, 0.35)';
      ctx.shadowBlur = 52;
      ctx.shadowOffsetY = 18;
      rr(ctx, px, py, pw, ph, ph / 2);
      const pg = ctx.createLinearGradient(px, py, px + pw, py + ph);
      pg.addColorStop(0.00, '#10B981');
      pg.addColorStop(0.35, '#06B6D4');
      pg.addColorStop(0.70, '#5865F2');
      pg.addColorStop(1.00, '#9333EA');
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.restore();

      // Clip text strictly inside capsule (just like Holo 0:02!)
      ctx.save();
      rr(ctx, px, py, pw, ph, ph / 2);
      ctx.clip();
      // Shimmering vertical bands inside capsule
      for (let k = 0; k < 8; k++) {
        const bx = px + k * (pw / 8) + Math.sin(t * 4 + k) * 18;
        ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(bx, py, pw / 8, ph);
      }
      const tp = E.outExpo(prog(t, H.pillText - 0.1, H.pillText + 0.45));
      sora(ctx, 82, 800);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('no suena a nada.', 960, 542 + (1 - tp) * 58);
      ctx.restore();
    }

    ctx.restore();
  }

  // Phase B (3.18 – 4.60s): BAM! Flash → Obsidian Sonic Ignition + Giant Peeled-Corner StickerAudio Reveal!
  if (t >= H.bam - 0.04) {
    const out = E.inOut(prog(t, 4.35, 4.66));
    ctx.save();
    ctx.globalAlpha = 1 - out;

    // Radial sonic shockwaves erupting at bam
    const bt = t - H.bam;
    if (bt >= 0 && bt < 1.15) {
      for (let i = 0; i < 3; i++) {
        const rp = prog(bt, i * 0.08, 0.85 + i * 0.1);
        if (rp <= 0 || rp >= 1) continue;
        const rad = E.outExpo(rp) * (540 + i * 180);
        ctx.beginPath();
        ctx.arc(960, 440, rad, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 ? `rgba(37,211,102,${(1 - rp) * 0.55})` : `rgba(99,102,241,${(1 - rp) * 0.6})`;
        ctx.lineWidth = 4 * (1 - rp) + 1;
        ctx.stroke();
      }
    }

    // Logo zoom-lock into center
    const lp = E.outBack(prog(t, H.logoIn[0], H.logoIn[1]), 1.35);
    if (lp > 0) {
      ctx.save();
      ctx.translate(960, 360 - out * 40);
      const lsc = lerp(0.35, 1, lp);
      ctx.scale(lsc, lsc);
      drawStickerLogo(ctx, 0, 0, 290, t, { ring: true, pulse: 1.4, shine: prog(t, 3.65, 4.25), emeraldMix: 0.25 });
      ctx.restore();
    }

    // "Conoce StickerAudio."
    if (t >= H.meetText) {
      const mp = E.outExpo(prog(t, H.meetText, H.meetText + 0.45));
      ctx.save();
      ctx.translate(0, (1 - mp) * 26 - out * 25);
      ctx.globalAlpha *= mp;
      sora(ctx, 84, 800);
      const wMeet = ctx.measureText('Conoce ').width;
      ctx.font = '800 84px SORA';
      const wBrand = ctx.measureText('StickerAudio.').width;
      const x0 = 960 - (wMeet + wBrand) / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('Conoce ', x0, 610);
      ctx.fillStyle = auroraGrad(ctx, x0 + wMeet, 570, x0 + wMeet + wBrand, 650, 1);
      ctx.fillText('StickerAudio.', x0 + wMeet, 610);
      ctx.restore();
    }

    if (t >= H.subText) {
      const sp = E.outQuint(prog(t, H.subText, H.subText + 0.45));
      ctx.save();
      ctx.globalAlpha *= sp;
      txt(ctx, 'Stickers con Sonido HD nativos en WhatsApp  •  Sincronizados desde Discord', 960, 694 + (1 - sp) * 16, 25, '#94A3B8', 600, 'center', 'MAN');
      ctx.restore();
    }

    // Crisp white flash transient right on BAM (3.18s)
    const fl = t < H.bam - 0.02 ? 0 : Math.min(1, (t - H.bam + 0.02) / 0.025) * Math.exp(-Math.max(0, t - H.bam - 0.03) * 9);
    if (fl > 0.005) {
      ctx.fillStyle = `rgba(255,255,255,${fl})`;
      ctx.fillRect(0, 0, 1920, 1080);
    }
    ctx.restore();
  }
}

// ============================================================================
// ACT 2 (4.60s – 9.20s): AURORA BACKDROP + HEADER OVER 3D IPHONE ORBIT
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

  // Top pill tag
  const bp = E.outBack(prog(t, 4.68, 5.10), 1.4);
  if (bp > 0) {
    ctx.save();
    ctx.translate(960, 86);
    ctx.scale(bp, bp);
    rr(ctx, -175, -20, 350, 40, 20);
    ctx.fillStyle = 'rgba(37, 211, 102, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(37, 211, 102, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    txt(ctx, 'SOUND STICKERS NATIVOS', 0, 0, 14, '#059669', 800, 'center', 'JBM');
    ctx.restore();
  }

  maskedHeadline(ctx, 'Tus videos. Ahora suenan.', 960, 174, 78, 4.74, t, { dark: 0, accentWords: [2, 3], weight: 800 });
  ctx.restore();
}

// ============================================================================
// ACT 4 (16.00s – 20.60s): MACRO /ready → GIANT AUTOPILOT TOGGLE + 8-CARD COLLAGE
// ============================================================================
const COLLAGE_CARDS = [
  // Positioned cleanly in an outer ring so center [460..1460, 300..780] is 100% unobstructed!
  { x:  64, y:  62, w: 340, h: 196, title: 'Squad Gaming',     tag: '512 miembros', col1: '#4F46E5', col2: '#06B6D4', icon: 'zap' },
  { x: 454, y:  42, w: 330, h: 168, title: 'Clips Virales',    tag: 'Auto-Sticker ON', col1: '#10B981', col2: '#059669', icon: 'video' },
  { x:1136, y:  42, w: 330, h: 168, title: 'Beats & Música',   tag: '48 kHz Opus',  col1: '#8B5CF6', col2: '#EC4899', icon: 'music' },
  { x:1516, y:  62, w: 340, h: 196, title: 'Comunidad VIP',    tag: '1,420 miembros',col1:'#0EA5E9', col2: '#6366F1', icon: 'users' },
  { x:  52, y: 442, w: 304, h: 204, title: 'Memes 24/7',       tag: '0:09 · HD',    col1: '#F59E0B', col2: '#EF4444', icon: 'sparkles' },
  { x:1564, y: 442, w: 304, h: 204, title: 'Anime & Edits',    tag: '24 FPS WebP',  col1: '#EC4899', col2: '#8B5CF6', icon: 'sparkles' },
  { x: 110, y: 822, w: 360, h: 196, title: 'Staff Oficial',    tag: '/addadmin listo',col1:'#059669', col2: '#14B8A6', icon: 'shield' },
  { x:1450, y: 822, w: 360, h: 196, title: ' Fútbol & Reels',  tag: 'Sin borrar video',col1:'#2563EB', col2: '#10B981', icon: 'volume' },
];

function drawAct4Ready(ctx, t) {
  const R = TL.ready;
  if (t < R.in - 0.05 || t > 20.68) return;
  const out = E.inOut(prog(t, 20.22, 20.62));
  ctx.save();
  ctx.globalAlpha = 1 - out;

  const morph = E.inOut(prog(t, R.morphToggle[0], R.morphToggle[1]));
  const flip = E.outBack(prog(t, R.switchFlip, R.switchFlip + 0.42), 1.5);

  // Expanding emerald shockwave when toggle snaps ON!
  if (t >= R.switchFlip && t < R.switchFlip + 1.1) {
    const sp = prog(t, R.switchFlip, R.switchFlip + 1.0);
    ctx.beginPath();
    ctx.arc(960, 485, 90 + E.outExpo(sp) * 680, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(37, 211, 102, ${(1 - sp) * 0.45})`;
    ctx.lineWidth = 5 * (1 - sp) + 1;
    ctx.stroke();
  }

  // 8 Perimeter Group & Sound-Sticker Cards exploding outward (Holo 0:22 Autopilot collage!)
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
      ctx.rotate(((i % 2 ? 1 : -1) * 0.025) * cp);
      ctx.scale(0.6 + 0.4 * cp, 0.6 + 0.4 * cp);

      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      rr(ctx, -c.w / 2, -c.h / 2, c.w, c.h, 26);
      const cg = ctx.createLinearGradient(-c.w / 2, -c.h / 2, c.w / 2, c.h / 2);
      cg.addColorStop(0, c.col1);
      cg.addColorStop(1, c.col2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();

      // Subtle glass inner card sheen
      rr(ctx, -c.w / 2 + 12, -c.h / 2 + 12, c.w - 24, c.h - 24, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();

      // Mini icon + live equalizer bars on right
      rr(ctx, -c.w / 2 + 24, -c.h / 2 + 22, 46, 46, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fill();
      ICON(ctx, c.icon, -c.w / 2 + 35, -c.h / 2 + 33, 24, '#FFFFFF', 2.2);

      for (let b = 0; b < 6; b++) {
        const bh = 12 + 22 * Math.abs(Math.sin(t * 7 + i + b * 0.8));
        rr(ctx, c.w / 2 - 74 + b * 9, -c.h / 2 + 45 - bh / 2, 5, bh, 2.5);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fill();
      }

      fitTxt(ctx, c.title.trim(), -c.w / 2 + 26, c.h / 2 - 54, c.w - 52, 22, '#FFFFFF', 800, 'left', 'SORA');
      rr(ctx, -c.w / 2 + 24, c.h / 2 - 36, 152, 24, 12);
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fill();
      txt(ctx, c.tag, -c.w / 2 + 100, c.h / 2 - 24, 12, '#FFFFFF', 700, 'center', 'JBM');
      ctx.restore();
    });
  }

  // Phase 1 (16.05 – 17.55s): Macro WhatsApp "/ready" command bar before morphing into the toggle!
  if (morph < 0.98) {
    const bp = E.outBack(prog(t, R.barIn, R.barIn + 0.45), 1.3);
    const str = typed('/ready', t, R.type[0], R.type[1]);
    const sendPrs = t >= R.sendClick && t < R.sendClick + 0.24 ? Math.sin(prog(t, R.sendClick, R.sendClick + 0.24) * Math.PI) : 0;

    ctx.save();
    ctx.globalAlpha *= (1 - morph) * clamp(bp * 1.4);
    ctx.translate(960, 510);
    const bsc = (0.88 + 0.12 * bp) * (1 - 0.18 * morph);
    ctx.scale(bsc, bsc);

    txt(ctx, 'DENTRO DE CUALQUIER GRUPO DE WHATSAPP', 0, -96, 16, '#059669', 800, 'center', 'JBM');

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 18;
    rr(ctx, -370, -54, 740, 108, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    rr(ctx, -370, -54, 740, 108, 54);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ICON(ctx, 'whatsapp', -326, -20, 40, '#25D366');
    mono(ctx, 44, 800);
    ctx.fillStyle = '#0F1117';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tw = str ? ctx.measureText(str).width : 0;
    if (str) ctx.fillText(str, -262, 0);
    else txt(ctx, 'Escribe un comando...', -262, 0, 28, '#94A3B8', 500);

    if (t < R.sendClick + 0.05) {
      ctx.fillStyle = '#25D366';
      rr(ctx, -256 + tw, -24, 4, 48, 2);
      ctx.fill();
    }

    // Green send circle button
    ctx.save();
    ctx.translate(312, 0);
    ctx.scale(1 - 0.12 * sendPrs, 1 - 0.12 * sendPrs);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#25D366';
    ctx.fill();
    ICON(ctx, 'send', -14, -13, 28, '#FFFFFF', 2.5);
    ctx.restore();

    if (t >= 16.2 && t <= 17.25) {
      drawCursor(ctx, lerp(180, 316, E.inOut(prog(t, 16.55, 16.95))), lerp(58, 8, E.inOut(prog(t, 16.55, 16.95))), sendPrs, 1.1);
    }
    ctx.restore();
  }

  // Phase 2 (17.12 – 20.60s): Holo's Giant Tactile Toggle ("Auto-Sticker [ ● ]") + Center Lockup!
  if (morph > 0.02) {
    ctx.save();
    ctx.globalAlpha *= clamp(morph * 1.4);
    ctx.translate(960, 465 - out * 24);
    const tsc = lerp(0.82, 1, E.outBack(morph, 1.3));
    ctx.scale(tsc, tsc);

    // Lockup row: "Auto-Sticker" + Giant Switch (like Holo's "Autopilot [●]")
    sora(ctx, 74, 800);
    const labelW = ctx.measureText('Auto-Sticker').width;
    const swW = 166, swH = 92, gap = 30;
    const totalW = labelW + gap + swW;
    const startX = -totalW / 2;

    ctx.fillStyle = '#0F1117';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Auto-Sticker', startX, 0);

    const sx = startX + labelW + gap, sy = -swH / 2;
    const kOn = clamp(flip);
    ctx.save();
    ctx.shadowColor = kOn > 0.3 ? 'rgba(37, 211, 102, 0.45)' : 'rgba(15, 23, 42, 0.15)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 10;
    rr(ctx, sx, sy, swW, swH, swH / 2);
    ctx.fillStyle = mixHex('#CBD5E1', '#25D366', kOn);
    ctx.fill();
    ctx.restore();

    // Tactile white knob sliding left -> right with overshoot
    const knobR = (swH - 14) / 2;
    const knobX = lerp(sx + 7 + knobR, sx + swW - 7 - knobR, clamp(flip, 0, 1.06));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.arc(knobX, 0, knobR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
    if (kOn > 0.5) ICON(ctx, 'check', knobX - 13, -13, 26, '#10B981', 3);

    // Subtitle underneath center toggle
    if (t >= R.headlineIn) {
      const hp = E.outQuint(prog(t, R.headlineIn, R.headlineIn + 0.45));
      ctx.globalAlpha *= hp;
      txt(ctx, 'Un solo /ready como admin.', 0, 92 + (1 - hp) * 16, 32, '#0F1117', 800, 'center', 'SORA');
      txt(ctx, 'Cualquier miembro envía un video o GIF y recibe su Sticker con Sonido.', 0, 136 + (1 - hp) * 16, 20, '#5E6472', 600, 'center', 'MAN');
    }

    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 5 (20.60s – 28.00s): HOLO LEFT DOT-ROULETTE + RIGHT AURORA WHATSAPP CARD
// ============================================================================
function drawAct5Convert(ctx, t) {
  const CV = TL.convert;
  if (t < CV.in - 0.05 || t > 28.05) return;
  const inn = E.outExpo(prog(t, CV.in, CV.in + 0.5));
  const out = E.inOut(prog(t, 27.58, 27.98));
  const al = inn * (1 - out);
  if (al <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = al;

  // Determine continuous active index (0..3)
  let activeFloat = 0;
  for (let i = 1; i < ROULETTE_STEPS.length; i++) {
    activeFloat += E.inOut(prog(t, ROULETTE_STEPS[i].t - 0.12, ROULETTE_STEPS[i].t + 0.24));
  }

  // ---- LEFT SIDE: Holo Kinetic Vertical Selector (x = 96..770) ----
  const LX = 138, baseY = 300, rowGap = 148;
  txt(ctx, 'FLUJO AUTOMÁTICO EN WHATSAPP', LX, 188, 15, '#059669', 800, 'left', 'JBM');

  // Glowing Aurora Indicator Sphere jumping smoothly row-to-row!
  const dotY = baseY + activeFloat * rowGap;
  ctx.save();
  const dg = ctx.createRadialGradient(LX - 34, dotY - 4, 2, LX - 34, dotY, 26);
  dg.addColorStop(0, '#FFFFFF');
  dg.addColorStop(0.35, '#25D366');
  dg.addColorStop(0.75, '#6366F1');
  dg.addColorStop(1, 'rgba(99,102,241,0)');
  ctx.fillStyle = dg;
  ctx.beginPath(); ctx.arc(LX - 34, dotY, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(LX - 34, dotY, 12, 0, Math.PI * 2);
  ctx.fillStyle = auroraGrad(ctx, LX - 46, dotY - 12, LX - 22, dotY + 12, 1);
  ctx.fill();
  ctx.restore();

  ROULETTE_STEPS.forEach((st, idx) => {
    const dist = Math.abs(activeFloat - idx);
    const focus = clamp(1 - dist);
    const ry = baseY + idx * rowGap;
    const sz = lerp(44, 56, focus);
    sora(ctx, sz, focus > 0.5 ? 800 : 700);
    ctx.fillStyle = mixRGBA('#94A3B8', '#0F1117', focus, lerp(0.45, 1, focus));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const lw = ctx.measureText(st.label).width;
    ctx.fillText(st.label, LX + focus * 8, ry);

    if (focus > 0.35 && st.badge) {
      ctx.save();
      ctx.globalAlpha *= (focus - 0.35) / 0.65;
      const bx = LX + focus * 8 + lw + 18;
      rr(ctx, bx, ry - 16, 78, 32, 16);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fill();
      txt(ctx, st.badge, bx + 39, ry, 13, '#059669', 800, 'center', 'JBM');
      ctx.restore();
    }

    if (focus > 0.08) {
      ctx.save();
      ctx.globalAlpha *= focus;
      txt(ctx, st.sub, LX + 8, ry + 44, 18, '#475569', 600, 'left', 'MAN');
      ctx.restore();
    }
  });

  // ---- RIGHT SIDE: Iridescent Aurora Card + Macro WhatsApp Chat (`x = 830..1824`) ----
  const AX = 836, AY = 92, AW = 988, AH = 896;
  ctx.save();
  ctx.translate((1 - inn) * 80, out * 40);

  // Outer Aurora Frame (just like Holo 0:16–0:20!)
  ctx.save();
  ctx.shadowColor = 'rgba(88, 101, 242, 0.22)';
  ctx.shadowBlur = 56;
  ctx.shadowOffsetY = 24;
  rr(ctx, AX, AY, AW, AH, 46);
  ctx.fillStyle = auroraGrad(ctx, AX, AY, AX + AW, AY + AH, 1);
  ctx.fill();
  ctx.restore();

  // Inner WhatsApp Dark Container
  const CX = AX + 22, CY = AY + 22, CW = AW - 44, CH = AH - 44;
  ctx.save();
  rr(ctx, CX, CY, CW, CH, 34);
  ctx.clip();
  ctx.fillStyle = C.waBg;
  ctx.fillRect(CX, CY, CW, CH);

  // Group Header inside card
  ctx.fillStyle = C.waHeader;
  ctx.fillRect(CX, CY, CW, 88);
  drawStickerLogo(ctx, CX + 54, CY + 44, 52, t, { ring: true, pulse: 0.9, emeraldMix: 0.4 });
  txt(ctx, 'Comunidad VIP  •  Stickers HD', CX + 94, CY + 33, 22, '#FFFFFF', 800, 'left', 'SORA');
  txt(ctx, 'StickerAudio activo  •  Conserva el video original', CX + 94, CY + 61, 14.5, '#34EB7A', 600);
  rr(ctx, CX + CW - 178, CY + 24, 148, 40, 20);
  ctx.fillStyle = 'rgba(37,211,102,0.16)';
  ctx.fill();
  txt(ctx, '/ready ON', CX + CW - 104, CY + 44, 14, '#25D366', 800, 'center', 'JBM');

  // 1. Incoming Video Message (`videoArrive = 21.05s`)
  const vp = E.outBack(prog(t, CV.videoArrive, CV.videoArrive + 0.45), 1.25);
  if (vp > 0) {
    const vx = CX + 36, vy = CY + 114 + (1 - vp) * 32, vw = 440, vh = 266;
    ctx.save();
    ctx.globalAlpha *= clamp(vp * 1.4);
    rr(ctx, vx, vy, vw, vh, 22);
    ctx.fillStyle = C.waIn;
    ctx.fill();
    txt(ctx, 'Valeria', vx + 20, vy + 24, 15, '#38BDF8', 800);
    txt(ctx, 'miren este clip jajaja', vx + 92, vy + 24, 14.5, '#94A3B8', 500);

    // Vivid animated video preview inside message (NEVER deleted!)
    ctx.save();
    rr(ctx, vx + 12, vy + 42, vw - 24, vh - 56, 16);
    ctx.clip();
    const mvg = ctx.createLinearGradient(vx, vy + 42, vx + vw, vy + vh);
    mvg.addColorStop(0, '#0F172A');
    mvg.addColorStop(0.45, '#4338CA');
    mvg.addColorStop(1, '#10B981');
    ctx.fillStyle = mvg;
    ctx.fillRect(vx + 12, vy + 42, vw - 24, vh - 56);

    // Animated visualizer waves inside the source video
    for (let k = 0; k < 18; k++) {
      const wh = 18 + 54 * Math.abs(Math.sin(t * 6.2 + k * 0.55));
      rr(ctx, vx + 54 + k * 19, vy + 148 - wh / 2, 11, wh, 5.5);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.fill();
    }
    rr(ctx, vx + 26, vy + vh - 50, 126, 26, 13);
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fill();
    ICON(ctx, 'video', vx + 36, vy + vh - 45, 16, '#FFFFFF', 2);
    txt(ctx, '0:08 · 1080p', vx + 60, vy + vh - 37, 12, '#FFFFFF', 700, 'left', 'JBM');

    rr(ctx, vx + vw - 178, vy + vh - 50, 152, 26, 13);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.85)';
    ctx.fill();
    txt(ctx, 'VIDEO CONSERVADO', vx + vw - 102, vy + vh - 37, 11, '#042F2E', 800, 'center', 'JBM');
    ctx.restore();

    // 2. Instant Reaction Badge on video (`⏳` at 22.52s -> flips to `✅` at 25.58s!)
    if (t >= CV.reactWait) {
      const rp = E.outBack(prog(t, CV.reactWait, CV.reactWait + 0.35), 1.8);
      const doneP = E.outBack(prog(t, CV.reactDone, CV.reactDone + 0.32), 1.8);
      const rx = vx + vw - 58, ry = vy + vh - 10;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.scale(rp, rp);
      rr(ctx, -38, -20, 76, 40, 20);
      ctx.fillStyle = doneP > 0.5 ? '#064E3B' : '#1E293B';
      ctx.fill();
      ctx.strokeStyle = doneP > 0.5 ? '#25D366' : '#F59E0B';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (doneP > 0.5) {
        ICON(ctx, 'check', -22, -11, 22, '#25D366', 3);
        txt(ctx, 'OK', 12, 0, 14, '#6EE7B7', 800, 'center', 'JBM');
      } else {
        ICON(ctx, 'clock', -22, -11, 22, '#FBBF24', 2.4);
        txt(ctx, '...', 14, 0, 15, '#FDE68A', 800, 'center', 'JBM');
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 3. FFmpeg Dual-Stream X-Ray Telemetry Pill (`23.85 – 25.25s`)
  if (t >= CV.xrayIn[0] && t <= CV.xrayIn[1] + 0.25) {
    const xp = E.outBack(prog(t, CV.xrayIn[0], CV.xrayIn[0] + 0.38), 1.3) * (1 - E.in(prog(t, CV.xrayIn[1] - 0.2, CV.xrayIn[1] + 0.15)));
    const fillP = E.inOut(prog(t, CV.xrayIn[0] + 0.12, CV.xrayIn[1] - 0.25));
    if (xp > 0.01) {
      const px = CX + 498, py = CY + 136, pw = 412, ph = 224;
      ctx.save();
      ctx.globalAlpha *= clamp(xp * 1.3);
      ctx.translate(0, (1 - xp) * 24);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = 36;
      rr(ctx, px, py, pw, ph, 22);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.restore();
      rr(ctx, px, py, pw, ph, 22);
      ctx.strokeStyle = 'rgba(99,102,241,0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ICON(ctx, 'cpu', px + 22, py + 20, 24, '#818CF8', 2.2);
      txt(ctx, 'FFmpeg Parallel Encoder', px + 56, py + 32, 17, '#FFFFFF', 800, 'left', 'SORA');
      txt(ctx, `${Math.round(fillP * 100)}%`, px + pw - 24, py + 32, 16, '#34EB7A', 800, 'right', 'JBM');

      const bars = [
        ['WebP 512×512 · 24 fps · Lanczos', '#6366F1', '#38BDF8'],
        ['Ogg/Opus 48 kHz · 64k · PTS=0',   '#10B981', '#34EB7A'],
      ];
      bars.forEach(([lbl, c1, c2], bi) => {
        const by = py + 72 + bi * 66;
        txt(ctx, lbl, px + 24, by, 13.5, '#CBD5E1', 600, 'left', 'JBM');
        rr(ctx, px + 24, by + 18, pw - 48, 16, 8);
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        const fw = Math.max(16, (pw - 48) * fillP);
        rr(ctx, px + 24, by + 18, fw, 16, 8);
        const bg = ctx.createLinearGradient(px + 24, 0, px + 24 + fw, 0);
        bg.addColorStop(0, c1); bg.addColorStop(1, c2);
        ctx.fillStyle = bg;
        ctx.fill();
      });
      txt(ctx, 'Presupuesto WhatsApp: 618 KB < 950 KB máx', px + 24, py + ph - 20, 12, '#94A3B8', 600, 'left', 'JBM');
      ctx.restore();
    }
  }

  // 4. Bot Quoted Reply: Giant Native Sound Sticker + Tap Playback (`25.45 – 28.00s`)
  if (t >= CV.stickerLand) {
    const sp = E.outBack(prog(t, CV.stickerLand, CV.stickerLand + 0.45), 1.35);
    const tapActive = t >= CV.soundBurst[0];
    const tapPrs = t >= CV.tapClick && t < CV.tapClick + 0.24 ? Math.sin(prog(t, CV.tapClick, CV.tapClick + 0.24) * Math.PI) : 0;

    const rx = CX + 350, ry = CY + 412;
    ctx.save();
    ctx.globalAlpha *= clamp(sp * 1.4);
    ctx.translate(0, (1 - sp) * 36);

    // Quoted original video reference bubble
    rr(ctx, rx, ry, 554, 54, 14);
    ctx.fillStyle = 'rgba(0, 92, 75, 0.68)';
    ctx.fill();
    ctx.fillStyle = '#25D366';
    rr(ctx, rx, ry, 6, 54, 3);
    ctx.fill();
    txt(ctx, 'Valeria  •  Video (0:08)', rx + 22, ry + 27, 15, '#D1FAE5', 700);
    txt(ctx, 'StickerAudio · Mrtyking', rx + 534, ry + 27, 13, '#6EE7B7', 700, 'right', 'JBM');

    // Sticker center
    const scx = rx + 277, scy = ry + 222;

    // Sonic shockwaves + live 24-bar spectrum when tapped!
    if (tapActive) {
      const bt = t - CV.soundBurst[0];
      for (let r = 0; r < 4; r++) {
        const ph = ((bt * 1.4 + r * 0.25) % 1);
        ctx.beginPath();
        ctx.arc(scx, scy, 110 + ph * 145, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 ? `rgba(37, 211, 102, ${(1 - ph) * 0.55})` : `rgba(99, 102, 241, ${(1 - ph) * 0.5})`;
        ctx.lineWidth = 3.2 * (1 - ph) + 1;
        ctx.stroke();
      }

      // Symmetrical flanking spectrum analyzer bars
      for (let side of [-1, 1]) {
        for (let k = 0; k < 8; k++) {
          const bh = 22 + 96 * Math.abs(Math.sin(t * 11 + k * 0.7)) * Math.exp(-k * 0.12);
          const bx = scx + side * (146 + k * 16) - 5;
          rr(ctx, bx, scy - bh / 2, 10, bh, 5);
          ctx.fillStyle = k % 2 ? '#25D366' : '#818CF8';
          ctx.fill();
        }
      }
    }

    ctx.save();
    ctx.translate(scx, scy);
    ctx.scale(1 - 0.08 * tapPrs, 1 - 0.08 * tapPrs);
    drawStickerLogo(ctx, 0, 0, 248, t, { ring: true, pulse: tapActive ? 1.65 : 0.45, shine: prog(t, 25.55, 26.2), emeraldMix: tapActive ? 0.65 : 0.15 });
    ctx.restore();

    // Status pill below sticker
    rr(ctx, scx - 178, ry + 362, 356, 44, 22);
    ctx.fillStyle = tapActive ? 'rgba(16, 185, 129, 0.24)' : 'rgba(30, 41, 59, 0.85)';
    ctx.fill();
    ctx.strokeStyle = tapActive ? '#25D366' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ICON(ctx, 'volume', scx - 152, ry + 373, 22, tapActive ? '#25D366' : '#94A3B8', 2.4);
    txt(ctx, tapActive ? 'SONANDO EN HD  •  48 kHz OPUS' : 'Toca el sticker para escuchar', scx + 14, ry + 384, 14.5, '#FFFFFF', 800, 'center', 'JBM');

    // Cursor tapping the sticker!
    if (t >= 25.65 && t <= 26.85) {
      const cm = E.outQuint(prog(t, 25.65, 26.02));
      drawCursor(ctx, lerp(scx + 190, scx + 26, cm), lerp(scy + 140, scy + 22, cm), tapPrs, 1.15);
    }

    ctx.restore();
  }

  ctx.restore(); // clip
  ctx.restore(); // aurora card
  ctx.restore(); // act
}

// ============================================================================
// ACT 6 (28.00s – 31.40s): ALL DAY ☀️ / ALL NIGHT 🌙 24/7 STUDIO DESK (Holo 0:24!)
// ============================================================================
function drawAct6DayNight(ctx, t) {
  const DN = TL.daynight;
  if (t < DN.in - 0.05 || t > 31.45) return;
  const inn = E.outExpo(prog(t, DN.in, DN.in + 0.45));
  const out = E.inOut(prog(t, 31.05, 31.40));
  const night = E.inOut(prog(t, DN.nightSweep[0], DN.nightSweep[1]));

  ctx.save();
  ctx.globalAlpha = inn * (1 - out);

  // Full studio wall + pegboard backdrop (day warm alabaster ↔ night deep indigo-slate)
  const wallG = ctx.createLinearGradient(0, 0, 0, 1080);
  wallG.addColorStop(0, mixHex('#EEF1F6', '#0A0D18', night));
  wallG.addColorStop(1, mixHex('#DDE3EC', '#060810', night));
  ctx.fillStyle = wallG;
  ctx.fillRect(0, 0, 1920, 1080);

  // Ambient monitor/LED wall backlight in night mode!
  if (night > 0.02) {
    const glow = ctx.createRadialGradient(960, 490, 40, 960, 490, 760);
    glow.addColorStop(0, `rgba(37, 211, 102, ${0.26 * night})`);
    glow.addColorStop(0.45, `rgba(88, 101, 242, ${0.18 * night})`);
    glow.addColorStop(1, 'rgba(88, 101, 242, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1920, 1080);
  }

  // Architectural Pegboard behind desk (direct nod to Holo 0:24!)
  const px = 220, py = 74, pw = 1480, ph = 470;
  ctx.save();
  ctx.shadowColor = mixRGBA('#0F172A', '#000000', night, lerp(0.10, 0.55, night));
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  rr(ctx, px, py, pw, ph, 22);
  ctx.fillStyle = mixHex('#E2E8F0', '#111624', night);
  ctx.fill();
  ctx.restore();

  // Pegboard grid dots
  ctx.fillStyle = mixRGBA('#94A3B8', '#334155', night, 0.55);
  for (let gx = px + 44; gx < px + pw - 30; gx += 36) {
    for (let gy = py + 38; gy < py + ph - 30; gy += 36) {
      ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Pegboard shelf accessories (mechanical keyboard + headphones silhouette)
  rr(ctx, px + 88, py + 76, 310, 104, 14);
  ctx.fillStyle = mixHex('#CBD5E1', '#1E2638', night);
  ctx.fill();
  for (let kr = 0; kr < 4; kr++) {
    for (let kc = 0; kc < 11; kc++) {
      rr(ctx, px + 104 + kc * 25.5, py + 90 + kr * 20, 21, 16, 4);
      ctx.fillStyle = (kr === 0 && kc === 0) ? '#25D366' : mixHex('#F8FAFC', '#2D3748', night);
      ctx.fill();
    }
  }

  // Desk surface at bottom
  ctx.fillStyle = mixHex('#F8FAFC', '#0F1420', night);
  ctx.fillRect(0, 828, 1920, 252);
  ctx.fillStyle = mixHex('#CBD5E1', '#25D366', night * 0.7);
  ctx.fillRect(0, 828, 1920, 4);

  // Pair of Studio Reference Speakers (left & right of display, cones subtly pulsing!)
  for (const sx of [404, 1516]) {
    const pulse = 1 + 0.045 * Math.sin(t * 12);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    rr(ctx, sx - 82, 566, 164, 258, 22);
    ctx.fillStyle = mixHex('#FFFFFF', '#181E2E', night);
    ctx.fill();
    ctx.restore();
    // Tweeter
    ctx.beginPath(); ctx.arc(sx, 626, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A'; ctx.fill();
    // Woofer cone
    ctx.beginPath(); ctx.arc(sx, 732, 48 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#1E293B'; ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = night > 0.5 ? '#25D366' : '#6366F1';
    ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, 732, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#090D16'; ctx.fill();
  }

  // Center Studio Display Stand + Riser Shelf
  ctx.fillStyle = mixHex('#94A3B8', '#334155', night);
  ctx.fillRect(916, 706, 88, 92);
  rr(ctx, 560, 796, 800, 32, 10);
  ctx.fillStyle = mixHex('#FFFFFF', '#1B2234', night);
  ctx.fill();

  // Center Apple Studio Display (`680×410`)
  const mx = 620, my = 310, mw = 680, mh = 406;
  ctx.save();
  ctx.shadowColor = night > 0.4 ? 'rgba(37, 211, 102, 0.28)' : 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = 52;
  ctx.shadowOffsetY = 18;
  rr(ctx, mx, my, mw, mh, 24);
  ctx.fillStyle = '#0B0D14';
  ctx.fill();
  ctx.restore();

  // Display Screen Content ("Todo el Día ☀️" ↔ "Toda la Noche 🌙")
  ctx.save();
  rr(ctx, mx + 14, my + 14, mw - 28, mh - 28, 14);
  ctx.clip();
  const scrG = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  scrG.addColorStop(0, mixHex('#FFFFFF', '#0D1322', night));
  scrG.addColorStop(1, mixHex('#F1F5F9', '#09191F', night));
  ctx.fillStyle = scrG;
  ctx.fillRect(mx, my, mw, mh);

  // Day label vs Night label smooth vertical crossfade (exact Holo 0:24–0:25 feel!)
  const cy = my + mh / 2 - 12;
  if (night < 0.98) {
    ctx.save();
    ctx.globalAlpha *= (1 - night);
    ctx.translate(0, -night * 42);
    sora(ctx, 64, 800);
    ctx.fillStyle = '#0F1117';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Todo el Día', 930, cy);
    ICON(ctx, 'sun', 1138, cy - 30, 56, '#F59E0B', 2.5);
    txt(ctx, 'Sesión permanente 24/7  •  Cero desconexiones', 960, cy + 68, 18, '#64748B', 600, 'center', 'MAN');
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
    ICON(ctx, 'moon', 1166, cy - 28, 52, '#FDE047', 2.5);
    txt(ctx, 'Desplegado en Veltramon  •  Auto-reconexión inteligente', 960, cy + 68, 18, '#34EB7A', 600, 'center', 'MAN');
    ctx.restore();
  }

  // Live green heartbeat pill at bottom of monitor
  rr(ctx, 960 - 156, my + mh - 66, 312, 34, 17);
  ctx.fillStyle = night > 0.5 ? 'rgba(37,211,102,0.16)' : 'rgba(16,185,129,0.12)';
  ctx.fill();
  ctx.beginPath(); ctx.arc(960 - 128, my + mh - 49, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#25D366'; ctx.fill();
  txt(ctx, 'UPTIME 99.98%  •  ONLINE', 960 + 12, my + mh - 49, 13, night > 0.5 ? '#6EE7B7' : '#059669', 800, 'center', 'JBM');

  ctx.restore();
  ctx.restore();
}

// ============================================================================
// ACT 7 (31.40s – 34.60s): KINETIC VERTICAL CAPABILITY WHEEL (Holo 0:26–0:27!)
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

  // Continuous wheel index advancing with crisp exponential snaps so active row locks in deep black!
  let pos = 0;
  for (let i = 1; i < W.snaps.length; i++) {
    pos += E.outExpo(prog(t, W.snaps[i] - 0.04, W.snaps[i] + 0.18));
  }

  txt(ctx, 'INGENIERÍA DE PRODUCCIÓN', 960, 126, 16, '#6366F1', 800, 'center', 'JBM');

  const centerX = 380, centerY = 544, spacing = 114;

  // Glowing aurora dot anchored at active line (`centerY`)
  const dg = ctx.createRadialGradient(centerX - 54, centerY, 2, centerX - 54, centerY, 34);
  dg.addColorStop(0, '#FFFFFF');
  dg.addColorStop(0.35, '#25D366');
  dg.addColorStop(0.7, '#5865F2');
  dg.addColorStop(1, 'rgba(88,101,242,0)');
  ctx.fillStyle = dg;
  ctx.beginPath(); ctx.arc(centerX - 54, centerY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(centerX - 54, centerY, 14, 0, Math.PI * 2);
  ctx.fillStyle = auroraGrad(ctx, centerX - 68, centerY - 14, centerX - 40, centerY + 14, 1);
  ctx.fill();

  // Render wheel items with pure smooth optical alpha falloff (zero rectangular seam!)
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
    ctx.fillStyle = mixHex('#64748B', '#0F1117', focus);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 8A (34.60s – 36.85s): BENTO SOUND-STICKER SPLIT (Holo 0:28–0:30!)
// ============================================================================
const BENTO_TILES = [
  { title: 'Drops & Música',     sub: 'Opus 64 kbps · 48 kHz',    dur: '0:12', c1: '#4F46E5', c2: '#7C3AED', icon: 'music' },
  { title: 'Clips de Gaming',    sub: '512×512 · 24 FPS fluidos',  dur: '0:10', c1: '#059669', c2: '#0EA5E9', icon: 'zap' },
  { title: 'Memes con Audio',    sub: 'Reacción automática OK',    dur: '0:06', c1: '#EC4899', c2: '#F43F5E', icon: 'sparkles' },
  { title: 'Anime & Edits',      sub: 'Escalado Lanczos nítido',   dur: '0:14', c1: '#7C3AED', c2: '#2563EB', icon: 'video' },
  { title: 'Frases & Reacciones',sub: 'PTS=0 sincronización',      dur: '0:05', c1: '#0D9488', c2: '#10B981', icon: 'volume' },
  { title: 'GIFs Animados',      sub: 'Conversión al instante',    dur: 'LOOP', c1: '#EA580C', c2: '#F59E0B', icon: 'sparkles' },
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

  maskedHeadline(ctx, 'Cualquier formato. Siempre en HD.', 960, 134, 62, S.bentoIn + 0.05, t, { dark: 0, accentWords: [3, 4], weight: 800 });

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
    ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 30);
    const bg = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    bg.addColorStop(0, tile.c1);
    bg.addColorStop(1, tile.c2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    // Peeled-corner sticker mark centered upper area
    drawStickerLogo(ctx, 0, -34, 148, t + i * 0.7, { ring: false, pulse: 1.2, emeraldMix: i % 2 ? 0.5 : 0 });

    // Top-right duration pill
    rr(ctx, cw / 2 - 104, -ch / 2 + 22, 82, 30, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fill();
    txt(ctx, tile.dur, cw / 2 - 63, -ch / 2 + 37, 13, '#FFFFFF', 800, 'center', 'JBM');

    // Bottom frosted info bar inside bento card
    rr(ctx, -cw / 2 + 20, ch / 2 - 106, cw - 40, 86, 20);
    ctx.fillStyle = 'rgba(10, 12, 22, 0.34)';
    ctx.fill();
    ICON(ctx, tile.icon, -cw / 2 + 42, ch / 2 - 76, 26, '#FFFFFF', 2.2);
    txt(ctx, tile.title, -cw / 2 + 82, ch / 2 - 74, 22, '#FFFFFF', 800, 'left', 'SORA');
    txt(ctx, tile.sub, -cw / 2 + 82, ch / 2 - 46, 15, 'rgba(255,255,255,0.84)', 600, 'left', 'MAN');

    ctx.restore();
  });

  ctx.restore();
}

// ============================================================================
// ACT 9 (39.40s – 42.60s): RISING AURORA BARS + GIANT HARDWARE-SPEC SLAM (Holo 0:40!)
// ============================================================================
const SPEC_SLAMS = [
  { t: 39.50, end: 40.52, big: '512 × 512', sub: 'Resolución HD Lanczos hasta 24 FPS' },
  { t: 40.52, end: 41.52, big: '48 kHz Opus', sub: 'Audio cristalino sincronizado a PTS = 0' },
  { t: 41.52, end: 42.58, big: '100% Nativo', sub: 'Toca el sticker en WhatsApp y suena al instante' },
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

  // 14 Diagonal Rising Iridescent Bars across bottom (exact visual energy of Holo 0:40!)
  const nBars = 14, bw = 1920 / nBars;
  const rise = E.outQuint(prog(t, SP.in, SP.in + 1.2));
  for (let i = 0; i < nBars; i++) {
    const frac = (i + 1) / nBars;
    const bh = (160 + frac * 440 + Math.sin(t * 5 + i * 0.6) * 28) * rise;
    const bx = i * bw + 6, by = 1080 - bh;
    rr(ctx, bx, by, bw - 12, bh + 40, 26);
    const bg = ctx.createLinearGradient(bx, by, bx, 1080);
    bg.addColorStop(0.0, i % 3 === 0 ? '#25D366' : i % 3 === 1 ? '#6366F1' : '#EC4899');
    bg.addColorStop(0.5, '#5865F2');
    bg.addColorStop(1.0, '#0F172A');
    ctx.fillStyle = bg;
    ctx.fill();
  }

  // Slamming Giant Typography above the bars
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

    sora(ctx, 168, 800);
    ctx.fillStyle = '#0F1117';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.big, 0, 0);

    rr(ctx, -330, 114, 660, 52, 26);
    ctx.fillStyle = 'rgba(15, 17, 23, 0.90)';
    ctx.fill();
    txt(ctx, s.sub, 0, 140, 22, '#FFFFFF', 700, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// ACT 10 (42.60s – 48.00s): PRECISION APPLE × NEXOAUTH2 END CARD & CTA
// ============================================================================
function drawAct10CTA(ctx, t) {
  const CT = TL.cta;
  if (t < CT.in - 0.1) return;

  const amb = E.inOut(prog(t, CT.in - 0.1, CT.in + 0.8));
  ctx.save();

  // Dual volumetric horizon glow (Emerald + Blurple)
  const g1 = ctx.createRadialGradient(780, 310, 10, 960, 420, 920);
  g1.addColorStop(0, `rgba(37, 211, 102, ${0.18 * amb})`);
  g1.addColorStop(0.45, `rgba(88, 101, 242, ${0.14 * amb})`);
  g1.addColorStop(1, 'rgba(7, 8, 13, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, 1920, 1080);

  // 1. Peeled-corner StickerAudio 3D mark rising into razor focus + metallic shine sweep
  const lp = E.outQuint(prog(t, CT.logoIn[0], CT.logoIn[1]));
  if (lp > 0) {
    ctx.save();
    ctx.globalAlpha = clamp(lp * 1.4);
    ctx.translate(960, 258);
    const lsc = lerp(0.48, 1.0, lp);
    ctx.scale(lsc, lsc);
    drawStickerLogo(ctx, 0, 0, 244, t, {
      ring: true,
      pulse: 1.15,
      shine: prog(t, CT.shine[0], CT.shine[1]),
      emeraldMix: 0.35,
    });
    ctx.restore();
  }

  // 2. Wordmark "StickerAudio"
  if (t >= CT.wordmark) {
    const wp = E.outExpo(prog(t, CT.wordmark, CT.wordmark + 0.55));
    ctx.save();
    ctx.globalAlpha = wp;
    ctx.translate(0, (1 - wp) * 26);
    drawWordmark(ctx, 960, 466, 94, 1, 'center');
    ctx.restore();
  }

  // 3. Masked tagline
  if (t >= CT.headline) {
    maskedHeadline(ctx, 'Stickers con Sonido. Reimaginados.', 960, 566, 42, CT.headline, t, {
      dark: 1,
      accentWords: [2, 3],
      weight: 700,
    });
  }

  // 4. Dual interactive CTA buttons
  if (t >= CT.buttons) {
    const bp = E.outBack(prog(t, CT.buttons, CT.buttons + 0.52), 1.65);
    const prs = t >= CT.clickPrimary && t < CT.clickPrimary + 0.25
      ? Math.sin(prog(t, CT.clickPrimary, CT.clickPrimary + 0.25) * Math.PI)
      : 0;

    ctx.save();
    ctx.globalAlpha = clamp(bp * 1.3);
    ctx.translate(960, 682);
    ctx.scale(bp, bp);
    ctx.translate(-960, -682);

    // Left Primary Button: Emerald/Aurora glow ("Obtener StickerAudio →")
    const b1x = 960 - 418, b1y = 646, bw = 398, bh = 72;
    ctx.save();
    ctx.translate(b1x + bw / 2, b1y + bh / 2);
    ctx.scale(1 - 0.06 * prs, 1 - 0.06 * prs);
    ctx.translate(-(b1x + bw / 2), -(b1y + bh / 2));
    ctx.save();
    ctx.shadowColor = 'rgba(37, 211, 102, 0.45)';
    ctx.shadowBlur = 32 + 18 * prs;
    ctx.shadowOffsetY = 6;
    rr(ctx, b1x, b1y, bw, bh, 18);
    const pg = ctx.createLinearGradient(b1x, b1y, b1x + bw, b1y + bh);
    pg.addColorStop(0, '#25D366');
    pg.addColorStop(1, '#10B981');
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.restore();
    ICON(ctx, 'github', b1x + 34, b1y + 22, 28, '#052E16');
    txt(ctx, 'Mrtyking / StickerAudio', b1x + 76, b1y + 36, 20, '#052E16', 800, 'left', 'SORA');
    ICON(ctx, 'arrow', b1x + bw - 48, b1y + 24, 24, '#052E16', 2.6);
    ctx.restore();

    // Right Discord Button (`discord.gg/nexoauth2`)
    const b2x = 960 + 20, b2y = 646;
    ctx.save();
    ctx.save();
    ctx.shadowColor = 'rgba(88, 101, 242, 0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 6;
    rr(ctx, b2x, b2y, bw, bh, 18);
    ctx.fillStyle = '#5865F2';
    ctx.fill();
    ctx.restore();
    ICON(ctx, 'discord', b2x + 52, b2y + 22, 28, '#FFFFFF');
    txt(ctx, 'discord.gg/nexoauth2', b2x + 96, b2y + 36, 21, '#FFFFFF', 700, 'left', 'SORA');
    ctx.restore();

    // Cursor clicking Primary Button
    if (t >= 45.25 && t <= 46.65) {
      const mv = E.outQuint(prog(t, 45.25, 45.78));
      drawCursor(ctx, lerp(960, b1x + bw * 0.62, mv), lerp(810, b1y + bh * 0.6, mv), prs, 1.15);
    }

    ctx.restore();
  }

  // 5. Ecosystem signature footer (`nexoauth2.com  •  by NexOAuth2` + official hexagon emblem)
  if (t >= CT.buttons + 0.35) {
    const fp = E.outQuint(prog(t, CT.buttons + 0.35, CT.buttons + 0.85));
    ctx.save();
    ctx.globalAlpha = fp;
    ctx.translate(0, (1 - fp) * 14);

    if (NEXO_LOGO) {
      const nh = 34, nw = nh * (NEXO_LOGO.width / NEXO_LOGO.height);
      ctx.drawImage(NEXO_LOGO, 960 - 134, 796 - nh / 2, nw, nh);
    }
    mono(ctx, 22, 800);
    ctx.fillStyle = '#F8FAFC';
    spaced(ctx, 'nexoauth2.com', 960 + 18, 796, 2.5, 'center');
    txt(ctx, 'Baileys v7  •  Discord Components V2  •  FFmpeg 48 kHz Opus  •  by NexOAuth2', 960, 846, 17.5, '#94A3B8', 600, 'center', 'MAN');
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// MASTER 2D OVERLAY ENTRYPOINT
// ============================================================================
export function drawMasterOverlay(ctx, t) {
  const DK = darkAt(t);
  drawAct1Hook(ctx, t);
  drawAct2OrbitOverlay(ctx, t);
  drawChapterCaption(ctx, t, 10.95, 15.80, 'DISCORD COMPONENTS V2', 'Panel /setuppanel con QR 4K, código de 8 dígitos y estado en vivo.', DK);
  drawAct4Ready(ctx, t);
  drawAct5Convert(ctx, t);
  drawAct6DayNight(ctx, t);
  drawAct7Wheel(ctx, t);
  drawAct8Bento(ctx, t);
  drawChapterCaption(ctx, t, 36.85, 39.25, 'TELEMETRÍA MULTI-GRUPO', 'Comando /servers en vivo con grupos, comunidades y blindaje SHA-256.', DK);
  drawAct9Specs(ctx, t);
  drawAct10CTA(ctx, t);
}
