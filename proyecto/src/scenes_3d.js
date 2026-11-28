// 3D Canvas-textured panels:
// 1. 3D Titanium iPhone replicating the exact real iOS WhatsApp UI ("Sticker Audio", 0:28 shhh video, quoted Sound Sticker with 🔇/🔊!)
// 2. Six Monochrome Apple Frosted/Obsidian Badges
// 3. Macro /setuppanel bar + Full 3D Discord Window + 3D Pop-out 4K QR & Pairing Code (zero fake logo!)
import { TL } from './timeline.js';
import {
  E, clamp, lerp, prog, rr, mixHex,
  mono, txt, spaced, typed,
  ICON, drawMinimalBadge, drawShhhFrame, drawWhatsAppStickerReply, drawCursor, drawCrispQR,
} from './lib.js';

let IMAGES = { bannerGif: null, nexoLogo: null, shhhSheet: null };
export function setSceneImages(imgs) { IMAGES = { ...IMAGES, ...imgs }; }

function drawGifFrame(ctx, gif, t, x, y, w, h, radius = 12) {
  ctx.save();
  rr(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.filter = 'saturate(0.22) contrast(1.06)';
  if (gif && gif.frames && gif.frames.length) {
    let ms = ((t * 1000) % gif.total + gif.total) % gif.total;
    let idx = 0;
    for (let i = 0; i < gif.delays.length; i++) {
      if (ms < gif.delays[i]) { idx = i; break; }
      ms -= gif.delays[i];
    }
    const fr = gif.frames[idx];
    const scale = Math.max(w / fr.width, h / fr.height);
    const dw = fr.width * scale, dh = fr.height * scale;
    ctx.drawImage(fr, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#141417';
    ctx.fillRect(x, y, w, h);
  }
  ctx.filter = 'none';
  const vg = ctx.createLinearGradient(x, y, x, y + h);
  vg.addColorStop(0, 'rgba(0,0,0,0.10)');
  vg.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// ============================================================================
// 1. HERO 3D TITANIUM IPHONE — EXACT REAL iOS WHATSAPP UI FROM SCREENSHOTS!
// ============================================================================
export const IPHONE_DEF = {
  w: 480,
  h: 980,
  tex: 2.3,
  draw(ctx, t) {
    const W = 480, H = 980;
    ctx.save();

    // Brushed Natural Titanium chassis
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 26;
    rr(ctx, 14, 10, W - 28, H - 20, 76);
    const frameG = ctx.createLinearGradient(0, 0, W, H);
    frameG.addColorStop(0.0, '#A1A1AA');
    frameG.addColorStop(0.25, '#3F3F46');
    frameG.addColorStop(0.55, '#71717A');
    frameG.addColorStop(0.85, '#18181B');
    frameG.addColorStop(1.0, '#52525B');
    ctx.fillStyle = frameG;
    ctx.fill();
    ctx.restore();

    rr(ctx, 21, 17, W - 42, H - 34, 70);
    ctx.fillStyle = '#050507';
    ctx.fill();

    // Screen clip
    ctx.save();
    rr(ctx, 31, 27, W - 62, H - 54, 60);
    ctx.clip();

    // Authentic dark organic-glass iOS WhatsApp wallpaper (matches screenshots!)
    ctx.fillStyle = '#060709';
    ctx.fillRect(31, 27, W - 62, H - 54);
    const blob1 = ctx.createRadialGradient(130, 340, 20, 140, 340, 210);
    blob1.addColorStop(0, 'rgba(60, 64, 76, 0.24)');
    blob1.addColorStop(0.7, 'rgba(30, 32, 40, 0.12)');
    blob1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = blob1;
    ctx.fillRect(31, 120, W - 62, 460);

    const blob2 = ctx.createRadialGradient(230, 710, 20, 230, 710, 220);
    blob2.addColorStop(0, 'rgba(55, 58, 70, 0.22)');
    blob2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = blob2;
    ctx.fillRect(31, 480, W - 62, 420);

    // Top iOS Status Bar (`9:41` + Dynamic Island + signal/battery `100`)
    txt(ctx, '9:41', 68, 54, 15, '#FFFFFF', 700, 'left', 'SORA');
    rr(ctx, W / 2 - 58, 39, 116, 30, 15);
    ctx.fillStyle = '#000000';
    ctx.fill();
    // Signal dots + battery pill on top-right
    for (let s = 0; s < 4; s++) {
      const sh = 4 + s * 2.5;
      rr(ctx, 356 + s * 5, 58 - sh, 3, sh, 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    rr(ctx, 384, 45, 34, 17, 6);
    ctx.fillStyle = '#F5F5F7';
    ctx.fill();
    txt(ctx, '100', 401, 53.5, 10, '#09090B', 800, 'center', 'JBM');

    // Authentic iOS WhatsApp Liquid-Glass Floating Pills Header
    // 1) Back circle `<`
    ctx.beginPath(); ctx.arc(64, 102, 21, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(36, 36, 40, 0.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.stroke();
    ICON(ctx, 'chevL', 53, 91, 22, '#FFFFFF', 2.4);

    // 2) Center group capsule: `Vault Clips` / `Demon, Kairo, Vex, Zeph...`
    rr(ctx, 94, 80, 266, 44, 22);
    ctx.fillStyle = 'rgba(36, 36, 40, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.stroke();
    drawMinimalBadge(ctx, 117, 102, 34, 'volume', true);
    txt(ctx, 'Vault Clips', 142, 95, 14.5, '#FFFFFF', 700, 'left', 'MAN');
    txt(ctx, 'Demon, Kairo, Vex, Zeph...', 142, 112, 11, '#98989F', 500, 'left', 'MAN');

    // 3) Right video call pill `📹 ⌄`
    rr(ctx, 368, 80, 68, 44, 22);
    ctx.fillStyle = 'rgba(36, 36, 40, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.stroke();
    ICON(ctx, 'video', 380, 92, 20, '#FFFFFF', 2);
    ICON(ctx, 'chevD', 405, 95, 15, '#AEAEB2', 2.2);

    // ---- MESSAGE 1: Sent 0:28 Video Bubble ----
    const vx = 204, vy = 140, vw = 230, vh = 322;
    ctx.save();
    rr(ctx, vx, vy, vw, vh, 20);
    ctx.clip();
    drawShhhFrame(ctx, IMAGES.shhhSheet, 0.15, vx, vy, vw, vh, { radius: 0, fit: 'cover' });
    const botGrad = ctx.createLinearGradient(vx, vy + vh - 65, vx, vy + vh);
    botGrad.addColorStop(0, 'rgba(0,0,0,0)');
    botGrad.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(vx, vy + vh - 65, vw, 65);

    // Center translucent play circle `▶`
    ctx.beginPath(); ctx.arc(vx + vw / 2, vy + vh / 2, 29, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 225, 230, 0.86)'; ctx.fill();
    ICON(ctx, 'play', vx + vw / 2 - 12, vy + vh / 2 - 13, 26, '#1C1C1E');

    // Bottom metadata: `📹 0:28` & `9:41 p. m. ✓✓`
    ICON(ctx, 'videoSolid', vx + 12, vy + vh - 24, 13, '#FFFFFF');
    txt(ctx, '0:28', vx + 29, vy + vh - 17, 11.5, '#FFFFFF', 700, 'left', 'JBM');
    txt(ctx, '9:41 p. m.', vx + vw - 28, vy + vh - 17, 10.5, '#E5E5EA', 500, 'right', 'MAN');
    ICON(ctx, 'check2', vx + vw - 25, vy + vh - 24, 13, '#E5E5EA', 2);
    ctx.restore();

    // Forward button on left of video
    ctx.beginPath(); ctx.arc(vx - 22, vy + vh / 2, 15, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60, 60, 67, 0.72)'; ctx.fill();
    ICON(ctx, 'forward', vx - 30, vy + vh / 2 - 8, 16, '#E5E5EA', 2.2);

    // Reaction check pill hanging on bottom-right of video!
    rr(ctx, vx + vw - 42, vy + vh - 6, 32, 22, 11);
    ctx.fillStyle = '#242428'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
    ICON(ctx, 'check', vx + vw - 33, vy + vh - 2, 14, '#FFFFFF', 2.8);

    // ---- MESSAGE 2: Authentic Quoted Sound-Sticker Reply (playing live 10s shhh clip!) ----
    drawWhatsAppStickerReply(ctx, 224, 488, 210, 290, IMAGES.shhhSheet, {
      sender: 'Demon',
      clipTime: (t * 1.15) % 9.5,
      audioActive: true,
      timeLabel: '9:42 p. m.',
    });

    // Bottom iOS WhatsApp Input Bar (`+`, capsule with sticker icon, camera, mic circle)
    const iy = 886;
    ICON(ctx, 'plus', 42, iy + 10, 24, '#E5E5EA', 2.2);
    rr(ctx, 74, iy + 4, 270, 36, 18);
    ctx.fillStyle = '#1C1C1E';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.stroke();
    ICON(ctx, 'sticker', 316, iy + 12, 20, '#AEAEB2', 2);
    ICON(ctx, 'camera', 356, iy + 11, 22, '#E5E5EA', 2);
    ctx.beginPath(); ctx.arc(412, iy + 22, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#E5E5EA'; ctx.fill();
    ICON(ctx, 'mic', 402, iy + 12, 20, '#09090B', 2.2);

    // Subtle glass specular highlight
    const spec = ctx.createLinearGradient(31, 27, W - 31, H * 0.52);
    spec.addColorStop(0, 'rgba(255,255,255,0.08)');
    spec.addColorStop(0.4, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(31, 27, W - 62, H - 54);

    rr(ctx, W / 2 - 68, H - 40, 136, 5, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fill();

    ctx.restore();
    ctx.restore();
  },
};

// ============================================================================
// 2. SIX ORBITING 3D FROSTED MONOCHROME BADGES (updated for 10s rule!)
// ============================================================================
export const ORBIT_BADGES_META = [
  { title: 'Primeros 10s',   sub: 'Recorte automático + audio', icon: 'clock',    dark: true,  pos: [-4.55,  1.15,  1.4], rot: [ 0.03,  0.16, -0.03] },
  { title: 'Opus 48 kHz',    sub: 'Audio 64 kbps nítido',       icon: 'volume',   dark: false, pos: [ 4.65,  1.25,  1.1], rot: [ 0.03, -0.16,  0.03] },
  { title: '512 × 512 HD',   sub: 'Lanczos · 24 FPS',           icon: 'sparkles', dark: false, pos: [-4.85, -1.35,  2.1], rot: [-0.02,  0.19,  0.02] },
  { title: 'Panel Discord',  sub: '/setuppanel · QR 4K',        icon: 'discord',  dark: true,  pos: [ 4.85, -1.25,  1.9], rot: [-0.02, -0.18, -0.02] },
  { title: 'Baileys v7',     sub: 'Multi-Grupo 24/7',           icon: 'users',    dark: false, pos: [-4.35, -3.75, -0.8], rot: [-0.04,  0.13,  0.02] },
  { title: '100% Nativo',    sub: 'Toca el audio y suena',      icon: 'whatsapp', dark: true,  pos: [ 4.45, -3.65, -0.6], rot: [-0.04, -0.13, -0.02] },
];

export function makeBadgeDef(meta) {
  return {
    w: 356,
    h: 112,
    tex: 2,
    draw(ctx) {
      const isDark = meta.dark;
      ctx.save();
      ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(0, 0, 0, 0.12)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      rr(ctx, 8, 8, 340, 96, 26);
      ctx.fillStyle = isDark ? '#141417' : '#FFFFFF';
      ctx.fill();
      ctx.restore();

      rr(ctx, 8.75, 8.75, 338.5, 94.5, 25.2);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      rr(ctx, 26, 26, 60, 60, 18);
      ctx.fillStyle = isDark ? '#27272A' : '#F4F4F5';
      ctx.fill();
      ICON(ctx, meta.icon, 41, 41, 30, isDark ? '#FFFFFF' : '#111113', 2.2);

      txt(ctx, meta.title, 104, 45, 22, isDark ? '#FFFFFF' : '#111113', 800, 'left', 'SORA');
      txt(ctx, meta.sub, 104, 73, 15, isDark ? '#A1A1AA' : '#6E6E73', 600, 'left', 'MAN');
    },
  };
}

// ============================================================================
// 3. MACRO DISCORD SLASH-COMMAND BAR (zero fake logo!)
// ============================================================================
export const CMD_BAR_DEF = {
  w: 980,
  h: 250,
  tex: 2,
  draw(ctx, t) {
    const D = TL.discord;
    const typedStr = typed('/setuppanel', t, D.cmdType[0], D.cmdType[1]);
    const showAuto = t >= D.cmdType[0] + 0.12;
    const autoP = E.outBack(prog(t, D.cmdType[0] + 0.12, D.cmdType[0] + 0.45), 1.3);
    const press = t >= D.cmdEnter && t < D.cmdEnter + 0.24 ? Math.sin(prog(t, D.cmdEnter, D.cmdEnter + 0.24) * Math.PI) : 0;

    if (showAuto && autoP > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(autoP * 1.4);
      const ay = 14 + (1 - autoP) * 18;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 32;
      rr(ctx, 30, ay, 920, 102, 20);
      ctx.fillStyle = '#141417';
      ctx.fill();
      ctx.restore();
      rr(ctx, 30, ay, 920, 102, 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      rr(ctx, 44, ay + 14, 892, 74, 14);
      ctx.fillStyle = press > 0.1 ? '#27272A' : '#1E1E22';
      ctx.fill();
      drawMinimalBadge(ctx, 84, ay + 51, 46, 'volume', true);
      txt(ctx, '/setuppanel', 122, ay + 40, 22, '#FFFFFF', 700, 'left', 'JBM');
      rr(ctx, 290, ay + 27, 94, 24, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fill();
      txt(ctx, 'channel', 337, ay + 39, 13.5, '#D4D4D8', 600, 'center', 'JBM');
      txt(ctx, 'Deploy the WhatsApp Sound Stickers sync panel in this channel', 122, ay + 68, 15.5, '#A1A1AA', 500, 'left', 'MAN');
      txt(ctx, 'StickerAudio Sync', 914, ay + 51, 14, '#D4D4D8', 700, 'right', 'MAN');
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 14;
    rr(ctx, 30, 134, 920, 88, 22);
    ctx.fillStyle = '#18181C';
    ctx.fill();
    ctx.restore();

    rr(ctx, 30.75, 134.75, 918.5, 86.5, 21.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(76, 178, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#27272A';
    ctx.fill();
    ICON(ctx, 'plus', 66, 168, 20, '#E4E4E7', 2.4);

    mono(ctx, 28, 600);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tw = typedStr ? ctx.measureText(typedStr).width : 0;
    if (typedStr) ctx.fillText(typedStr, 114, 178);
    else txt(ctx, 'Enviar mensaje a #sticker-sync', 114, 178, 23, '#71717A', 500, 'left', 'MAN');

    if (t >= D.cmdType[0] - 0.1 && t < D.cmdEnter + 0.1) {
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, 118 + tw, 158, 3.5, 40, 1.5);
      ctx.fill();
    }

    const kx = 838, ky = 154;
    ctx.save();
    ctx.translate(kx + 46, ky + 24);
    ctx.scale(1 - 0.09 * press, 1 - 0.09 * press);
    ctx.translate(-(kx + 46), -(ky + 24));
    rr(ctx, kx, ky, 92, 48, 12);
    ctx.fillStyle = press > 0.05 ? '#D4D4D8' : '#E4E4EA';
    ctx.fill();
    txt(ctx, 'ENTER ↵', kx + 46, ky + 24, 14.5, '#09090B', 800, 'center', 'JBM');
    ctx.restore();
  },
};

// ============================================================================
// 4. FULL 3D DISCORD WINDOW (zero fake logo!)
// ============================================================================
export const DISCORD_WIN_DEF = {
  w: 1520,
  h: 920,
  tex: 2,
  draw(ctx, t) {
    const W = 1520, H = 920;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 64;
    ctx.shadowOffsetY = 28;
    rr(ctx, 0, 0, W, H, 22);
    ctx.fillStyle = '#141417';
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(ctx, 0, 0, W, H, 22);
    ctx.clip();

    ctx.fillStyle = '#0B0B0D';
    ctx.fillRect(0, 0, 74, H);
    [['#52525B', 22], ['#71717A', 40], ['#A1A1AA', 58]].forEach(([c, cx]) => {
      ctx.beginPath(); ctx.arc(cx, 22, 5.2, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    });
    rr(ctx, 0, 66, 4, 40, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    drawMinimalBadge(ctx, 37, 86, 48, 'discord', true);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(37, 144 + i * 60, 23, 0, Math.PI * 2);
      ctx.fillStyle = '#18181C';
      ctx.fill();
    }

    ctx.fillStyle = '#121215';
    ctx.fillRect(74, 0, 246, H);
    txt(ctx, 'NexOAuth2 Studio', 96, 30, 17, '#FFFFFF', 800, 'left', 'SORA');
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(74, 56, 246, 1);

    txt(ctx, 'STICKERAUDIO', 94, 86, 11.5, '#71717A', 800, 'left', 'MAN');
    const channels = [
      ['general', false],
      ['sticker-sync', true],
      ['clips-y-memes', false],
      ['comunidad', false],
    ];
    channels.forEach(([name, active], idx) => {
      const cy = 108 + idx * 40;
      if (active) {
        rr(ctx, 84, cy, 226, 34, 8);
        ctx.fillStyle = '#222227';
        ctx.fill();
      }
      ICON(ctx, 'hash', 94, cy + 8, 18, active ? '#FFFFFF' : '#71717A', 2);
      txt(ctx, name, 120, cy + 17, 15, active ? '#FFFFFF' : '#8E8E93', active ? 700 : 500);
    });

    ctx.fillStyle = '#0E0E11';
    ctx.fillRect(74, H - 68, 246, 68);
    drawMinimalBadge(ctx, 104, H - 34, 36, 'volume', true);
    txt(ctx, 'StickerAudio Sync', 130, H - 42, 13.5, '#FFFFFF', 700);
    txt(ctx, 'nexoauth2.com', 130, H - 23, 11.5, '#8E8E93', 500);

    ctx.fillStyle = '#18181C';
    ctx.fillRect(320, 0, 1200, H);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(320, 56, 1200, 1);
    ICON(ctx, 'hash', 344, 17, 22, '#71717A', 2.2);
    txt(ctx, 'sticker-sync', 374, 28, 17, '#FFFFFF', 700, 'left', 'SORA');
    txt(ctx, 'WhatsApp Synchronization & HD Sound Stickers Panel', 524, 28, 14, '#8E8E93', 500);

    {
      const D = TL.discord;
      const appear = E.outExpo(prog(t, D.panelLand - 0.15, D.panelLand + 0.45));
      ctx.save();
      ctx.globalAlpha = appear;
      ctx.translate(0, (1 - appear) * 28);

      drawMinimalBadge(ctx, 372, 98, 40, 'volume', true);
      txt(ctx, 'StickerAudio Sync', 404, 90, 16.5, '#FFFFFF', 700);
      rr(ctx, 558, 79, 46, 20, 5);
      ctx.fillStyle = '#27272A';
      ctx.fill();
      txt(ctx, 'APP', 581, 89.5, 11, '#E4E4E7', 800, 'center', 'MAN');
      txt(ctx, 'Today at 9:41 AM', 616, 90, 12.5, '#71717A', 500);

      const cx = 404, cy = 114, cw = 820, ch = 766;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 28;
      rr(ctx, cx, cy, cw, ch, 14);
      ctx.fillStyle = '#121215';
      ctx.fill();
      ctx.restore();

      rr(ctx, cx, cy, cw, ch, 14);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const onlineK = E.inOut(prog(t, D.onlineFlip, D.onlineFlip + 0.4));
      ctx.save();
      rr(ctx, cx, cy, cw, ch, 14);
      ctx.clip();
      ctx.fillStyle = mixHex('#71717A', '#FFFFFF', onlineK);
      ctx.fillRect(cx, cy, 4, ch);
      ctx.restore();

      drawGifFrame(ctx, IMAGES.bannerGif, t, cx + 22, cy + 18, cw - 40, 218, 12);
      rr(ctx, cx + cw - 196, cy + 32, 162, 30, 15);
      ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + cw - 178, cy + 47, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = onlineK > 0.5 ? '#FFFFFF' : '#A1A1AA';
      ctx.fill();
      txt(ctx, onlineK > 0.5 ? 'SESSION ONLINE' : 'SYNC PANEL', cx + cw - 164, cy + 47, 11.5, '#FFFFFF', 800, 'left', 'JBM');

      txt(ctx, 'StickerAudio Sync', cx + 24, cy + 266, 24, '#FFFFFF', 800, 'left', 'SORA');
      txt(ctx, 'WhatsApp Synchronization & Sound Stickers', cx + 24, cy + 292, 14, '#8E8E93', 600);

      const pillTag = (label, px, py) => {
        mono(ctx, 12, 700);
        const pw = ctx.measureText(label).width + 16;
        rr(ctx, px, py - 11, pw, 22, 6);
        ctx.fillStyle = '#222227';
        ctx.fill();
        txt(ctx, label, px + pw / 2, py, 12, '#E4E4E7', 700, 'center', 'JBM');
        return pw;
      };
      let w0 = pillTag('SESSION', cx + 24, cy + 328);
      txt(ctx, 'Permanent Connection — Link via 4K QR or 8-digit pairing code, active 24/7.', cx + 34 + w0, cy + 328, 14.5, '#D4D4D8', 600);

      let w1 = pillTag('STICKERS', cx + 24, cy + 360);
      txt(ctx, 'Automatic 10s Trim — Send any video in /ready groups for instant Sound Stickers.', cx + 34 + w1, cy + 360, 14.5, '#D4D4D8', 600);

      const rows = [
        ['01', 'Link Device (4K QR)',   'Generate a high-definition 3840×3840 QR code and scan from your phone.', 'Generate QR Code', true,  D.clickQr],
        ['02', 'Link via Pairing Code', 'Enter your phone number to receive an 8-character linking code.',        'Pairing Code',     false, D.clickPair],
        ['03', 'System Status',         'Check live connection health, uptime and active FFmpeg workers.',         'Check Status',     false, -1],
        ['04', 'Close Session',         'Unlink the device and delete stored credentials from the server.',        'Disconnect',       false, -1],
      ];

      rows.forEach(([num, title, desc, btnLbl, isPrimary, clickT], i) => {
        const ry = cy + 392 + i * 82;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(cx + 22, ry, cw - 40, 1);

        rr(ctx, cx + 24, ry + 18, 34, 24, 6);
        ctx.fillStyle = '#1E1E23';
        ctx.fill();
        txt(ctx, num, cx + 41, ry + 30, 12.5, '#A1A1AA', 700, 'center', 'JBM');
        txt(ctx, title, cx + 68, ry + 30, 16, '#F4F4F5', 700);
        txt(ctx, desc, cx + 24, ry + 56, 13.5, '#8E8E93', 500);

        const prs = clickT > 0 && t >= clickT && t < clickT + 0.25 ? Math.sin(prog(t, clickT, clickT + 0.25) * Math.PI) : 0;
        const bw = 176, bh = 40, bx = cx + cw - bw - 22, by = ry + 21;
        ctx.save();
        ctx.translate(bx + bw / 2, by + bh / 2);
        ctx.scale(1 - 0.06 * prs, 1 - 0.06 * prs);
        ctx.translate(-(bx + bw / 2), -(by + bh / 2));
        rr(ctx, bx, by, bw, bh, 9);
        ctx.fillStyle = isPrimary ? (prs > 0.1 ? '#D4D4DC' : '#E4E4EA') : (prs > 0.1 ? '#3F3F46' : '#27272A');
        ctx.fill();
        txt(ctx, btnLbl, bx + bw / 2, by + bh / 2, 14.5, isPrimary ? '#09090B' : '#F4F4F5', 800, 'center', 'MAN');
        ctx.restore();
      });

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(cx + 22, cy + 722, cw - 40, 1);
      txt(ctx, 'Your session stays active 24/7  •  Never share your QR or pairing code  •  by NexOAuth2', cx + 24, cy + 744, 12.5, '#8E8E93', 500);

      if (t >= 11.9 && t <= 14.6) {
        const pMove = E.inOut(prog(t, 12.85, 13.55));
        const curX = cx + cw - 95 + Math.sin(t * 2) * 3;
        const curY = lerp(cy + 435, cy + 517, pMove);
        const cPress = (t >= D.clickQr && t < D.clickQr + 0.22 ? Math.sin(prog(t, D.clickQr, D.clickQr + 0.22) * Math.PI) : 0)
                     + (t >= D.clickPair && t < D.clickPair + 0.22 ? Math.sin(prog(t, D.clickPair, D.clickPair + 0.22) * Math.PI) : 0);
        drawCursor(ctx, curX, curY, clamp(cPress), 1.05);
      }

      ctx.restore();
    }

    ctx.restore();
  },
};

export const LIFT_QR_DEF = {
  w: 440,
  h: 530,
  tex: 2,
  draw(ctx, t) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    rr(ctx, 12, 12, 416, 506, 20);
    ctx.fillStyle = '#121215';
    ctx.fill();
    ctx.restore();

    rr(ctx, 12.75, 12.75, 414.5, 504.5, 19.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    rr(ctx, 12, 12, 416, 506, 20);
    ctx.clip();
    ctx.fillStyle = '#E4E4E7';
    ctx.fillRect(12, 12, 5, 506);
    ctx.restore();

    txt(ctx, 'WhatsApp 4K QR Code', 38, 46, 20, '#FFFFFF', 800, 'left', 'SORA');
    txt(ctx, 'High-definition 3840×3840 resolution', 38, 72, 13.5, '#A1A1AA', 600, 'left', 'JBM');

    const qx = 65, qy = 96, qs = 310, qr = qs * 0.06;
    drawCrispQR(ctx, qx, qy, qs);

    // 1) Silky Diagonal Specular Light Shimmer across the QR modules (makes dark QR squares gleam silver/white!)
    ctx.save();
    rr(ctx, qx, qy, qs, qs, qr);
    ctx.clip();
    const sweepU = ((Math.max(0, t - 12.60) * 0.55) % 1.50) - 0.25;
    const cx = qx + sweepU * (qs + 120) - 60;
    const cy = qy + sweepU * (qs + 120) - 60;
    const sg = ctx.createLinearGradient(cx - 58, cy - 58, cx + 58, cy + 58);
    sg.addColorStop(0.00, 'rgba(255, 255, 255, 0)');
    sg.addColorStop(0.36, 'rgba(255, 255, 255, 0.22)');
    sg.addColorStop(0.48, 'rgba(255, 255, 255, 0.78)');
    sg.addColorStop(0.50, 'rgba(255, 255, 255, 0.96)');
    sg.addColorStop(0.52, 'rgba(255, 255, 255, 0.78)');
    sg.addColorStop(0.64, 'rgba(255, 255, 255, 0.22)');
    sg.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sg;
    ctx.fillRect(qx - 20, qy - 20, qs + 40, qs + 40);
    ctx.restore();

    // 2) Luminous Fiber-Optic Filament gliding smoothly around the QR perimeter!
    ctx.save();
    rr(ctx, qx - 1.5, qy - 1.5, qs + 3, qs + 3, qr + 1.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.setLineDash([165, 1060]);
    ctx.lineDashOffset = -(t * 240);
    rr(ctx, qx - 1.5, qy - 1.5, qs + 3, qs + 3, qr + 1.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    rr(ctx, 38, 426, 62, 22, 6);
    ctx.fillStyle = '#27272A';
    ctx.fill();
    txt(ctx, 'SCAN', 69, 437, 11.5, '#FFFFFF', 800, 'center', 'JBM');
    txt(ctx, 'Settings > Linked Devices', 110, 437, 14, '#E4E4E7', 600);
    txt(ctx, 'Auto-refresh anti-expiración  •  by NexOAuth2', 38, 478, 12.5, '#8E8E93', 500);
  },
};

export const LIFT_PAIR_DEF = {
  w: 490,
  h: 410,
  tex: 2,
  draw(ctx, t) {
    const D = TL.discord;
    const linked = prog(t, D.onlineFlip, D.onlineFlip + 0.35);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    rr(ctx, 12, 12, 466, 386, 20);
    ctx.fillStyle = '#121215';
    ctx.fill();
    ctx.restore();

    rr(ctx, 12.75, 12.75, 464.5, 384.5, 19.2);
    ctx.strokeStyle = linked > 0.5 ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    rr(ctx, 12, 12, 466, 386, 20);
    ctx.clip();
    ctx.fillStyle = linked > 0.5 ? '#FFFFFF' : '#71717A';
    ctx.fillRect(12, 12, 5, 386);
    ctx.restore();

    txt(ctx, 'WhatsApp Pairing Code', 38, 48, 20, '#FFFFFF', 800, 'left', 'SORA');
    txt(ctx, 'Target number: +1 (555) 019-4820', 38, 74, 13.5, '#A1A1AA', 600, 'left', 'JBM');

    rr(ctx, 38, 102, 414, 112, 16);
    ctx.fillStyle = '#09090B';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    mono(ctx, 46, 800);
    ctx.fillStyle = '#FFFFFF';
    spaced(ctx, 'K7QX-29PM', 245, 158, 5, 'center');

    txt(ctx, '01  Open WhatsApp > Linked Devices', 38, 248, 14.5, '#D4D4D8', 600);
    txt(ctx, '02  Tap Link with phone number instead', 38, 278, 14.5, '#D4D4D8', 600);

    rr(ctx, 38, 316, 414, 52, 12);
    ctx.fillStyle = linked > 0.5 ? '#222227' : '#1E1E24';
    ctx.fill();
    if (linked > 0.5) {
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ICON(ctx, 'check', 58, 331, 22, '#FFFFFF', 3);
      txt(ctx, 'CONNECTED  •  Sesión activa 24/7', 92, 342, 15, '#FFFFFF', 800, 'left', 'JBM');
    } else {
      ICON(ctx, 'clock', 58, 331, 22, '#A1A1AA', 2.2);
      txt(ctx, 'Waiting for device confirmation...', 92, 342, 14.5, '#D4D4D8', 600);
    }
  },
};
