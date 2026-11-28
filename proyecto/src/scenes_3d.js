// 3D Canvas-textured panels floating in the WebGL studio:
// 1. 3D Titanium iPhone + 6 depth-sorted orbiting glass badges (Act 2: 4.60–9.20s)
// 2. Macro /setuppanel frosted slash-command bar (Act 3 intro: 9.20–10.50s)
// 3. Full 3D Discord App Window rendering real Components V2 (/setuppanel in Act 3 & /servers + /status in Act 8)
// 4. Two 3D pop-out Components V2 cards lifting out in Z-space: 4K QR Code & 8-Digit Pairing Code (Act 3: 12.75–15.85s)
import { TL } from './timeline.js';
import {
  C, E, clamp, lerp, prog, hash, rr, rgba, mixHex,
  font, sora, mono, txt, fitTxt, spaced, typed,
  ICON, drawStickerLogo, drawCursor, drawCrispQR, auroraGrad,
} from './lib.js';

let IMAGES = { bannerGif: null, nexoLogo: null };
export function setSceneImages(imgs) { IMAGES = { ...IMAGES, ...imgs }; }

function drawGifFrame(ctx, gif, t, x, y, w, h, radius = 12) {
  ctx.save();
  rr(ctx, x, y, w, h, radius);
  ctx.clip();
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
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#16192B');
    g.addColorStop(0.5, '#262B4E');
    g.addColorStop(1, '#102A25');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  // Subtle inner vignette for contrast
  const vg = ctx.createLinearGradient(x, y, x, y + h);
  vg.addColorStop(0, 'rgba(0,0,0,0.08)');
  vg.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// ============================================================================
// 1. HERO 3D TITANIUM IPHONE (Act 2: 4.60s – 9.20s)
// ============================================================================
export const IPHONE_DEF = {
  w: 480,
  h: 980,
  tex: 2.2,
  draw(ctx, t) {
    const W = 480, H = 980;
    ctx.save();

    // Outer drop shadow + titanium frame
    ctx.save();
    ctx.shadowColor = 'rgba(15, 18, 30, 0.42)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 26;
    rr(ctx, 14, 10, W - 28, H - 20, 76);
    const frameG = ctx.createLinearGradient(0, 0, W, H);
    frameG.addColorStop(0.0, '#6B7280');
    frameG.addColorStop(0.25, '#272A35');
    frameG.addColorStop(0.55, '#4B5563');
    frameG.addColorStop(0.85, '#181A22');
    frameG.addColorStop(1.0, '#525866');
    ctx.fillStyle = frameG;
    ctx.fill();
    ctx.restore();

    // Inner black glass bezel
    rr(ctx, 21, 17, W - 42, H - 34, 70);
    ctx.fillStyle = '#050608';
    ctx.fill();

    // Screen clip
    ctx.save();
    rr(ctx, 31, 27, W - 62, H - 54, 60);
    ctx.clip();

    // WhatsApp dark background
    ctx.fillStyle = C.waBg;
    ctx.fillRect(31, 27, W - 62, H - 54);

    // Subtle chat wallpaper dots
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    for (let y = 120; y < 900; y += 36) {
      for (let x = 50; x < 440; x += 36) {
        ctx.beginPath();
        ctx.arc(x + (y % 72 ? 14 : 0), y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Status bar + Dynamic Island
    txt(ctx, '9:41', 68, 56, 15, '#FFFFFF', 700, 'left', 'SORA');
    rr(ctx, W / 2 - 64, 40, 128, 32, 16);
    ctx.fillStyle = '#000000';
    ctx.fill();
    // Mini live equalizer inside Dynamic Island!
    for (let i = 0; i < 5; i++) {
      const bh = 6 + 9 * Math.abs(Math.sin(t * 9 + i * 1.1));
      rr(ctx, W / 2 + 26 + i * 5.5, 56 - bh / 2, 3.2, bh, 1.5);
      ctx.fillStyle = '#25D366';
      ctx.fill();
    }
    ICON(ctx, 'volume', W / 2 - 52, 46, 19, '#25D366', 2.2);

    // WhatsApp Group Header
    ctx.fillStyle = C.waHeader;
    ctx.fillRect(31, 84, W - 62, 68);
    drawStickerLogo(ctx, 76, 118, 42, t, { ring: true, pulse: 0.8, emeraldMix: 0.35 });
    txt(ctx, 'Squad VIP · Stickers', 106, 109, 17, '#FFFFFF', 700, 'left', 'MAN');
    txt(ctx, 'StickerAudio activo • /ready', 106, 131, 12.5, '#25D366', 600, 'left', 'MAN');

    // Incoming video bubble from member
    const vy = 176;
    rr(ctx, 48, vy, 286, 186, 18);
    ctx.fillStyle = C.waIn;
    ctx.fill();
    txt(ctx, 'Mateo', 64, vy + 22, 13, '#38BDF8', 700);
    // Video thumbnail inside bubble
    ctx.save();
    rr(ctx, 56, vy + 36, 270, 138, 12);
    ctx.clip();
    const vg = ctx.createLinearGradient(56, vy + 36, 326, vy + 174);
    vg.addColorStop(0, '#1E1B4B');
    vg.addColorStop(0.5, '#4338CA');
    vg.addColorStop(1, '#059669');
    ctx.fillStyle = vg;
    ctx.fillRect(56, vy + 36, 270, 138);
    // Animated synthwave sun/rings inside video preview
    ctx.beginPath();
    ctx.arc(191, vy + 105, 34 + 4 * Math.sin(t * 5), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
    ICON(ctx, 'play', 177, vy + 91, 28, '#FFFFFF');
    rr(ctx, 66, vy + 142, 68, 22, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fill();
    ICON(ctx, 'video', 74, vy + 146, 14, '#FFFFFF', 2);
    txt(ctx, '0:08', 94, vy + 153, 11.5, '#FFFFFF', 700, 'left', 'JBM');
    ctx.restore();

    // Reaction ✅ badge on video
    rr(ctx, 296, vy + 170, 38, 24, 12);
    ctx.fillStyle = '#1E2A30';
    ctx.fill();
    ctx.strokeStyle = 'rgba(37,211,102,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ICON(ctx, 'check', 307, vy + 174, 16, '#25D366', 2.8);

    // Bot reply: Native Animated Sound Sticker!
    const sy = 398;
    // Quoted mini bar
    rr(ctx, 132, sy, 300, 48, 12);
    ctx.fillStyle = 'rgba(0, 92, 75, 0.55)';
    ctx.fill();
    ctx.fillStyle = '#25D366';
    rr(ctx, 132, sy, 5, 48, 2.5);
    ctx.fill();
    txt(ctx, 'Mateo · Video (0:08)', 148, sy + 24, 13, '#D1FAE5', 600);

    // Giant Sound Sticker with pulsing sonic rings
    const scx = 282, scy = 595;
    for (let r = 0; r < 3; r++) {
      const ph = ((t * 1.35 + r * 0.33) % 1);
      ctx.beginPath();
      ctx.arc(scx, scy, 92 + ph * 68, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(37, 211, 102, ${(1 - ph) * 0.42})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    drawStickerLogo(ctx, scx, scy, 215, t, { ring: true, pulse: 1.25, emeraldMix: 0.45 });

    // Audio pill under sticker ("🔊 Sticker con Sonido · 48 kHz")
    rr(ctx, 152, 728, 260, 38, 19);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(37, 211, 102, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ICON(ctx, 'volume', 168, 737, 20, '#25D366', 2.2);
    txt(ctx, 'SONANDO · 512×512 HD', 196, 747, 13, '#ECFDF5', 700, 'left', 'JBM');

    // Bottom WhatsApp input bar
    rr(ctx, 44, 886, 336, 46, 23);
    ctx.fillStyle = C.waHeader;
    ctx.fill();
    txt(ctx, 'Envía cualquier video o GIF...', 68, 909, 14, '#8696A0', 500);
    ctx.beginPath();
    ctx.arc(408, 909, 23, 0, Math.PI * 2);
    ctx.fillStyle = '#25D366';
    ctx.fill();
    ICON(ctx, 'send', 397, 898, 21, '#081C15', 2.3);

    // Subtle diagonal glass specular reflection
    const spec = ctx.createLinearGradient(31, 27, W - 31, H * 0.55);
    spec.addColorStop(0, 'rgba(255,255,255,0.09)');
    spec.addColorStop(0.35, 'rgba(255,255,255,0.02)');
    spec.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(31, 27, W - 62, H - 54);

    // Home indicator
    rr(ctx, W / 2 - 68, H - 42, 136, 5, 2.5);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fill();

    ctx.restore();
    ctx.restore();
  },
};

// ============================================================================
// 2. SIX ORBITING 3D GLASSMORPHIC BADGES (Act 2: 4.60s – 9.20s)
// ============================================================================
export const ORBIT_BADGES_META = [
  { title: '512 × 512 HD',   sub: 'Lanczos · 24 FPS',      icon: 'sparkles', color: '#10B981', pos: [-4.55,  1.15,  1.4], rot: [ 0.03,  0.16, -0.03] },
  { title: 'Opus 48 kHz',    sub: 'Audio 64 kbps nítido',  icon: 'volume',   color: '#6366F1', pos: [ 4.65,  1.25,  1.1], rot: [ 0.03, -0.16,  0.03] },
  { title: 'PTS = 0 Sync',   sub: 'Cero desfase A/V',      icon: 'zap',      color: '#06B6D4', pos: [-4.85, -1.35,  2.1], rot: [-0.02,  0.19,  0.02] },
  { title: 'Discord V2',     sub: '/setuppanel & /servers',icon: 'discord',  color: '#5865F2', pos: [ 4.85, -1.25,  1.9], rot: [-0.02, -0.18, -0.02] },
  { title: 'Baileys v7',     sub: 'Multi-Grupo 24/7',      icon: 'users',    color: '#8B5CF6', pos: [-4.35, -3.75, -0.8], rot: [-0.04,  0.13,  0.02] },
  { title: '< 1 MB Nativo',  sub: 'Toca el sticker y suena',icon:'whatsapp', color: '#25D366', pos: [ 4.45, -3.65, -0.6], rot: [-0.04, -0.13, -0.02] },
];

export function makeBadgeDef(meta) {
  return {
    w: 356,
    h: 112,
    tex: 2,
    draw(ctx) {
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      rr(ctx, 8, 8, 340, 96, 26);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fill();
      ctx.restore();

      rr(ctx, 8.75, 8.75, 338.5, 94.5, 25.2);
      ctx.strokeStyle = rgba(meta.color, 0.32);
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Icon pill
      rr(ctx, 26, 26, 60, 60, 18);
      ctx.fillStyle = rgba(meta.color, 0.13);
      ctx.fill();
      ICON(ctx, meta.icon, 41, 41, 30, meta.color, 2.3);

      txt(ctx, meta.title, 104, 45, 22, '#0F1117', 800, 'left', 'SORA');
      txt(ctx, meta.sub, 104, 73, 15, '#5E6472', 600, 'left', 'MAN');
    },
  };
}

// ============================================================================
// 3. MACRO DISCORD SLASH-COMMAND BAR (Act 3 Intro: 9.20s – 10.50s)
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

    // Autocomplete popup above input bar
    if (showAuto && autoP > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(autoP * 1.4);
      const ay = 14 + (1 - autoP) * 18;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 32;
      rr(ctx, 30, ay, 920, 102, 20);
      ctx.fillStyle = '#1E1F22';
      ctx.fill();
      ctx.strokeStyle = 'rgba(88,101,242,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Selected command row
      rr(ctx, 44, ay + 14, 892, 74, 14);
      ctx.fillStyle = press > 0.1 ? 'rgba(88,101,242,0.34)' : 'rgba(88,101,242,0.18)';
      ctx.fill();
      drawStickerLogo(ctx, 84, ay + 51, 50, t, { ring: true, pulse: 0.8 });
      txt(ctx, '/setuppanel', 122, ay + 40, 22, '#FFFFFF', 700, 'left', 'JBM');
      rr(ctx, 290, ay + 27, 94, 24, 8);
      ctx.fillStyle = 'rgba(88,101,242,0.3)';
      ctx.fill();
      txt(ctx, 'channel', 337, ay + 39, 13.5, '#C7D2FE', 600, 'center', 'JBM');
      txt(ctx, 'Deploy the WhatsApp Sound Stickers sync panel in this channel', 122, ay + 68, 15.5, '#94A3B8', 500, 'left', 'MAN');
      txt(ctx, 'StickerAudio Sync', 914, ay + 51, 14, '#818CF8', 700, 'right', 'MAN');
      ctx.restore();
    }

    // Main Discord input bar
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 14;
    rr(ctx, 30, 134, 920, 88, 22);
    ctx.fillStyle = '#2B2D31';
    ctx.fill();
    ctx.restore();

    rr(ctx, 30.75, 134.75, 918.5, 86.5, 21.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Plus circle
    ctx.beginPath();
    ctx.arc(76, 178, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#4E5058';
    ctx.fill();
    ctx.strokeStyle = '#1E1F22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(68, 178); ctx.lineTo(84, 178);
    ctx.moveTo(76, 170); ctx.lineTo(76, 186);
    ctx.stroke();

    // Typed command
    mono(ctx, 28, 600);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tw = typedStr ? ctx.measureText(typedStr).width : 0;
    if (typedStr) ctx.fillText(typedStr, 114, 178);
    else txt(ctx, 'Enviar mensaje a #sticker-sync', 114, 178, 23, '#6D6F78', 500, 'left', 'MAN');

    // Caret
    if (t >= D.cmdType[0] - 0.1 && t < D.cmdEnter + 0.1) {
      ctx.fillStyle = '#5865F2';
      rr(ctx, 118 + tw, 158, 3.5, 40, 1.5);
      ctx.fill();
    }

    // Enter keycap badge on right
    const kx = 838, ky = 154;
    ctx.save();
    ctx.translate(kx + 46, ky + 24);
    ctx.scale(1 - 0.09 * press, 1 - 0.09 * press);
    ctx.translate(-(kx + 46), -(ky + 24));
    rr(ctx, kx, ky, 92, 48, 12);
    ctx.fillStyle = press > 0.05 ? '#4752C4' : '#5865F2';
    ctx.fill();
    txt(ctx, 'ENTER ↵', kx + 46, ky + 24, 14.5, '#FFFFFF', 800, 'center', 'JBM');
    ctx.restore();
  },
};

// ============================================================================
// 4. FULL 3D DISCORD WINDOW (Act 3: /setuppanel & Act 8: /servers + /status)
// ============================================================================
export const DISCORD_WIN_DEF = {
  w: 1520,
  h: 920,
  tex: 2,
  draw(ctx, t) {
    const W = 1520, H = 920;
    const isServersScene = t >= 36.4;

    // Outer window shadow + frame
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = 64;
    ctx.shadowOffsetY = 28;
    rr(ctx, 0, 0, W, H, 22);
    ctx.fillStyle = '#1E1F22';
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(ctx, 0, 0, W, H, 22);
    ctx.clip();

    // Server rail (far left, 74px)
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, 74, H);
    // macOS window traffic lights
    [['#FF5F57', 22], ['#FEBC2E', 40], ['#28C840', 58]].forEach(([c, cx]) => {
      ctx.beginPath(); ctx.arc(cx, 22, 5.5, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    });
    // Active server icon (NexOAuth2 / StickerAudio server)
    rr(ctx, 0, 66, 4, 40, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    rr(ctx, 13, 62, 48, 48, 16);
    ctx.fillStyle = '#5865F2';
    ctx.fill();
    drawStickerLogo(ctx, 37, 86, 42, t, { ring: false, pulse: 0.6 });
    // Inactive server circles
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(37, 144 + i * 60, 23, 0, Math.PI * 2);
      ctx.fillStyle = '#2B2D31';
      ctx.fill();
    }

    // Channel sidebar (246px)
    ctx.fillStyle = '#2B2D31';
    ctx.fillRect(74, 0, 246, H);
    txt(ctx, 'NexOAuth2 Studio', 96, 30, 17, '#FFFFFF', 800, 'left', 'SORA');
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(74, 56, 246, 1);

    txt(ctx, 'WHATSAPP BOT', 94, 86, 11.5, '#949BA4', 800, 'left', 'MAN');
    const channels = [
      ['sticker-sync', !isServersScene],
      ['bot-telemetry', isServersScene],
      ['grupos-activos', false],
      ['logs-seguridad', false],
    ];
    channels.forEach(([name, active], idx) => {
      const cy = 108 + idx * 40;
      if (active) {
        rr(ctx, 84, cy, 226, 34, 8);
        ctx.fillStyle = '#404249';
        ctx.fill();
      }
      ICON(ctx, 'hash', 94, cy + 8, 18, active ? '#FFFFFF' : '#80848E', 2);
      txt(ctx, name, 120, cy + 17, 15, active ? '#FFFFFF' : '#949BA4', active ? 700 : 500);
    });

    // Bottom bot presence card inside sidebar (`https://nexoauth2.com/` custom status from discordBot.ts!)
    ctx.fillStyle = '#232428';
    ctx.fillRect(74, H - 68, 246, 68);
    drawStickerLogo(ctx, 104, H - 34, 38, t, { ring: true, pulse: 0.7 });
    ctx.beginPath(); ctx.arc(117, H - 21, 6, 0, Math.PI * 2); ctx.fillStyle = '#23A55A'; ctx.fill();
    txt(ctx, 'StickerAudio Sync', 130, H - 42, 13.5, '#FFFFFF', 700);
    txt(ctx, 'nexoauth2.com', 130, H - 23, 11.5, '#949BA4', 500);

    // Main chat area (`x = 320..1520`, width `1200`)
    ctx.fillStyle = '#313338';
    ctx.fillRect(320, 0, 1200, H);
    // Top channel header
    ctx.fillStyle = '#313338';
    ctx.fillRect(320, 0, 1200, 56);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(320, 56, 1200, 1.5);
    ICON(ctx, 'hash', 344, 17, 22, '#80848E', 2.2);
    txt(ctx, isServersScene ? 'bot-telemetry' : 'sticker-sync', 374, 28, 17, '#FFFFFF', 700, 'left', 'SORA');
    txt(ctx, isServersScene ? 'Live Authorized WhatsApp Groups & FFmpeg Queue' : 'WhatsApp Synchronization & HD Sound Stickers Panel', 524, 28, 14, '#949BA4', 500);

    if (!isServersScene) {
      // ==================== ACT 3: /setuppanel COMPONENTS V2 CONTAINER ====================
      const D = TL.discord;
      const appear = E.outExpo(prog(t, D.panelLand - 0.15, D.panelLand + 0.45));
      ctx.save();
      ctx.globalAlpha = appear;
      ctx.translate(0, (1 - appear) * 28);

      // Bot message author header
      drawStickerLogo(ctx, 372, 98, 44, t, { ring: true, pulse: 0.9 });
      txt(ctx, 'StickerAudio Sync', 404, 90, 16.5, '#FFFFFF', 700);
      rr(ctx, 558, 79, 46, 20, 5);
      ctx.fillStyle = '#5865F2';
      ctx.fill();
      ICON(ctx, 'check', 563, 83, 12, '#FFFFFF', 2.8);
      txt(ctx, 'APP', 586, 89.5, 11, '#FFFFFF', 800, 'center', 'MAN');
      txt(ctx, 'Today at 9:41 AM', 616, 90, 12.5, '#949BA4', 500);

      // Components V2 Container (exact structure of buildMainPanelContainer in panelBuilder.ts!)
      const cx = 404, cy = 114, cw = 820, ch = 766;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 28;
      rr(ctx, cx, cy, cw, ch, 14);
      ctx.fillStyle = '#2B2D31';
      ctx.fill();
      ctx.restore();

      // Left V2 Accent Bar (#5865F2, turns #57F287 when connected!)
      const onlineK = E.inOut(prog(t, D.onlineFlip, D.onlineFlip + 0.4));
      ctx.save();
      rr(ctx, cx, cy, cw, ch, 14);
      ctx.clip();
      ctx.fillStyle = mixHex('#5865F2', '#25D366', onlineK);
      ctx.fillRect(cx, cy, 5, ch);
      ctx.restore();

      // MediaGallery Banner (`nobody.gif`!)
      drawGifFrame(ctx, IMAGES.bannerGif, t, cx + 22, cy + 18, cw - 40, 218, 12);
      // Crisp overlay badge in corner of banner
      rr(ctx, cx + cw - 196, cy + 32, 162, 30, 15);
      ctx.fillStyle = 'rgba(10, 12, 20, 0.76)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + cw - 178, cy + 47, 5, 0, Math.PI * 2);
      ctx.fillStyle = onlineK > 0.5 ? '#25D366' : '#818CF8';
      ctx.fill();
      txt(ctx, onlineK > 0.5 ? 'SESSION ONLINE' : 'COMPONENTS V2', cx + cw - 164, cy + 47, 11.5, '#FFFFFF', 800, 'left', 'JBM');

      // Title & Subheader
      txt(ctx, 'StickerAudio Sync', cx + 24, cy + 266, 24, '#FFFFFF', 800, 'left', 'SORA');
      txt(ctx, 'WhatsApp Synchronization & Sound Stickers', cx + 24, cy + 292, 14, '#949BA4', 600);

      // SESSION & STICKERS badges
      const pillTag = (label, px, py, col = '#5865F2') => {
        mono(ctx, 12, 700);
        const pw = ctx.measureText(label).width + 16;
        rr(ctx, px, py - 11, pw, 22, 6);
        ctx.fillStyle = rgba(col, 0.18);
        ctx.fill();
        txt(ctx, label, px + pw / 2, py, 12, col === '#25D366' ? '#6EE7B7' : '#A5B4FC', 700, 'center', 'JBM');
        return pw;
      };
      let w0 = pillTag('SESSION', cx + 24, cy + 328, '#5865F2');
      txt(ctx, 'Permanent Connection — Link via 4K QR or 8-digit pairing code, active 24/7.', cx + 34 + w0, cy + 328, 14.5, '#DBDEE1', 600);

      let w1 = pillTag('STICKERS', cx + 24, cy + 360, '#25D366');
      txt(ctx, 'Automatic Conversion — Run /ready in any group for instant HD Sound Stickers.', cx + 34 + w1, cy + 360, 14.5, '#DBDEE1', 600);

      // 4 Section rows with accessory buttons (exact match to panelBuilder.ts!)
      const rows = [
        ['01', 'Link Device (4K QR)',      'Generate a high-definition 3840×3840 QR code and scan from your phone.', 'Generate QR Code', '#5865F2', D.clickQr],
        ['02', 'Link via Pairing Code',    'Enter your phone number to receive an 8-character linking code.',        'Pairing Code',     '#4E5058', D.clickPair],
        ['03', 'System Status',            'Check live connection health, uptime and active FFmpeg workers.',         'Check Status',     '#4E5058', -1],
        ['04', 'Close Session',            'Unlink the device and delete stored credentials from the server.',        'Disconnect',       '#DA373C', -1],
      ];

      rows.forEach(([num, title, desc, btnLbl, btnCol, clickT], i) => {
        const ry = cy + 392 + i * 82;
        ctx.fillStyle = 'rgba(255,255,255,0.065)';
        ctx.fillRect(cx + 22, ry, cw - 40, 1);

        rr(ctx, cx + 24, ry + 18, 34, 24, 6);
        ctx.fillStyle = '#1E1F22';
        ctx.fill();
        txt(ctx, num, cx + 41, ry + 30, 12.5, '#949BA4', 700, 'center', 'JBM');
        txt(ctx, title, cx + 68, ry + 30, 16, '#F2F3F5', 700);
        txt(ctx, desc, cx + 24, ry + 56, 13.5, '#949BA4', 500);

        const prs = clickT > 0 && t >= clickT && t < clickT + 0.25 ? Math.sin(prog(t, clickT, clickT + 0.25) * Math.PI) : 0;
        const bw = 176, bh = 40, bx = cx + cw - bw - 22, by = ry + 21;
        ctx.save();
        ctx.translate(bx + bw / 2, by + bh / 2);
        ctx.scale(1 - 0.06 * prs, 1 - 0.06 * prs);
        ctx.translate(-(bx + bw / 2), -(by + bh / 2));
        rr(ctx, bx, by, bw, bh, 9);
        ctx.fillStyle = prs > 0.1 ? '#6D78F9' : btnCol;
        ctx.fill();
        txt(ctx, btnLbl, bx + bw / 2, by + bh / 2, 14, '#FFFFFF', 700, 'center', 'MAN');
        ctx.restore();
      });

      // Footer
      ctx.fillStyle = 'rgba(255,255,255,0.065)';
      ctx.fillRect(cx + 22, cy + 722, cw - 40, 1);
      txt(ctx, 'Your session stays active 24/7  •  Never share your QR or pairing code  •  by ', cx + 24, cy + 744, 12.5, '#949BA4', 500);
      txt(ctx, 'NexOAuth2', cx + 506, cy + 744, 12.5, '#58A6FF', 700);

      // Animated pointer cursor moving to Generate QR Code → Pairing Code
      if (t >= 11.9 && t <= 14.6) {
        const pMove = E.inOut(prog(t, 12.85, 13.55));
        const curX = lerp(cx + cw - 95, cx + cw - 95, pMove) + Math.sin(t * 2) * 3;
        const curY = lerp(cy + 435, cy + 517, pMove);
        const cPress = (t >= D.clickQr && t < D.clickQr + 0.22 ? Math.sin(prog(t, D.clickQr, D.clickQr + 0.22) * Math.PI) : 0)
                     + (t >= D.clickPair && t < D.clickPair + 0.22 ? Math.sin(prog(t, D.clickPair, D.clickPair + 0.22) * Math.PI) : 0);
        drawCursor(ctx, curX, curY, clamp(cPress), 1.05);
      }

      ctx.restore();
    } else {
      // ==================== ACT 8: /servers & /status TELEMETRY ====================
      const S = TL.servers;
      const pIn = E.outExpo(prog(t, S.panelSwitch, S.panelSwitch + 0.45));
      ctx.save();
      ctx.globalAlpha = pIn;
      ctx.translate(0, (1 - pIn) * 24);

      // Command invocation pill `/servers`
      txt(ctx, 'Mrtyking used ', 360, 88, 13.5, '#949BA4', 500);
      rr(ctx, 456, 76, 82, 24, 6);
      ctx.fillStyle = 'rgba(88,101,242,0.22)';
      ctx.fill();
      txt(ctx, '/servers', 497, 88, 13, '#A5B4FC', 700, 'center', 'JBM');

      // Left Container: Active WhatsApp Servers (`buildActiveServersContainer`)
      const lx = 356, ly = 116, lw = 684, lh = 752;
      rr(ctx, lx, ly, lw, lh, 14);
      ctx.fillStyle = '#2B2D31';
      ctx.fill();
      ctx.save(); rr(ctx, lx, ly, lw, lh, 14); ctx.clip();
      ctx.fillStyle = '#57F287'; ctx.fillRect(lx, ly, 5, lh);
      ctx.restore();

      txt(ctx, 'StickerAudio Sync — Active WhatsApp Servers', lx + 26, ly + 36, 20, '#FFFFFF', 800, 'left', 'SORA');
      txt(ctx, 'Authorized WhatsApp groups & communities currently running Sound Stickers', lx + 26, ly + 62, 13.5, '#949BA4', 500);

      // Session + Active count badges
      rr(ctx, lx + 26, ly + 88, 72, 24, 6); ctx.fillStyle = 'rgba(87,242,135,0.16)'; ctx.fill();
      txt(ctx, 'ONLINE', lx + 62, ly + 100, 12, '#57F287', 800, 'center', 'JBM');
      txt(ctx, '52155849201@s.whatsapp.net  •  Authorized Servers: 12', lx + 112, ly + 100, 14, '#DBDEE1', 600, 'left', 'JBM');

      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(lx + 24, ly + 128, lw - 44, 1);

      const groups = [
        ['01', 'NexOAuth2 Oficial HQ',      'COMMUNITY', '1,420', '12036329481029@g.us'],
        ['02', 'Squad Gaming & Clips HD',   'GROUP',     '512',   '12036319847120@g.us'],
        ['03', 'Memes & Sound Stickers 24/7','GROUP',    '894',   '12036330192844@g.us'],
        ['04', 'Anime & Edits Comunidad',   'SUBGROUP',  '368',   '12036341029384@g.us'],
        ['05', 'VIP Creators Lounge',       'GROUP',     '245',   '12036355192011@g.us'],
        ['06', 'Beats, Música & Productores','COMMUNITY','780',   '12036367182930@g.us'],
      ];

      groups.forEach(([num, name, kind, members, jid], i) => {
        const rp = E.outExpo(prog(t, S.rowsIn + i * 0.11, S.rowsIn + 0.45 + i * 0.11));
        if (rp <= 0) return;
        const gy = ly + 148 + i * 92 + (1 - rp) * 18;
        ctx.save();
        ctx.globalAlpha *= rp;
        rr(ctx, lx + 24, gy, lw - 44, 78, 12);
        ctx.fillStyle = '#1E1F22';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        ctx.stroke();

        rr(ctx, lx + 40, gy + 16, 36, 24, 6);
        ctx.fillStyle = 'rgba(88,101,242,0.2)';
        ctx.fill();
        txt(ctx, num, lx + 58, gy + 28, 12.5, '#A5B4FC', 800, 'center', 'JBM');

        txt(ctx, name, lx + 88, gy + 28, 16, '#FFFFFF', 700);

        const badgeCol = kind === 'COMMUNITY' ? '#25D366' : kind === 'SUBGROUP' ? '#38BDF8' : '#818CF8';
        rr(ctx, lx + lw - 156, gy + 15, 116, 24, 7);
        ctx.fillStyle = rgba(badgeCol, 0.16);
        ctx.fill();
        txt(ctx, kind, lx + lw - 98, gy + 27, 11.5, badgeCol, 800, 'center', 'JBM');

        txt(ctx, `Members: ${members}   •   ID: ${jid}`, lx + 88, gy + 55, 12.5, '#949BA4', 500, 'left', 'JBM');
        ctx.restore();
      });

      txt(ctx, 'Manage authorization in WhatsApp with /ready and /unready  •  by NexOAuth2', lx + 26, ly + lh - 24, 12, '#949BA4', 500);

      // Right Container: Live System Status (`buildStatusContainer`) + Security Guard
      const rx = 1064, ry = 116, rw = 420, rh = 420;
      rr(ctx, rx, ry, rw, rh, 14);
      ctx.fillStyle = '#2B2D31';
      ctx.fill();
      ctx.save(); rr(ctx, rx, ry, rw, rh, 14); ctx.clip();
      ctx.fillStyle = '#57F287'; ctx.fillRect(rx, ry, 5, rh);
      ctx.restore();

      txt(ctx, 'System Status', rx + 26, ry + 36, 20, '#FFFFFF', 800, 'left', 'SORA');
      txt(ctx, 'Live diagnostic overview', rx + 26, ry + 60, 13.5, '#949BA4', 500);

      const countVal = Math.round(lerp(24100, 24680, E.out(prog(t, S.rowsIn, S.rowsIn + 1.8))));
      const stats = [
        ['STATE',   'ONLINE · Baileys v7',          '#57F287'],
        ['UPTIME',  'Connected 24/7 (99.98%)',      '#E2E8F0'],
        ['STATS',   `${countVal.toLocaleString('en-US')} Stickers`, '#25D366'],
        ['QUEUE',   '4 FFmpeg workers · 0 queued',  '#38BDF8'],
        ['GUARD',   'Guild & Role Whitelist ON',    '#A5B4FC'],
      ];
      stats.forEach(([k, val, col], idx) => {
        const sy = ry + 96 + idx * 58;
        rr(ctx, rx + 24, sy, rw - 44, 46, 10);
        ctx.fillStyle = '#1E1F22';
        ctx.fill();
        txt(ctx, k, rx + 40, sy + 23, 12, '#949BA4', 800, 'left', 'JBM');
        txt(ctx, val, rx + rw - 38, sy + 23, 14, col, 700, 'right', 'JBM');
      });

      // Lower-right Card: Anti-Spam & Deduplication Shield
      const sx = 1064, sy2 = 558, sw = 420, sh = 310;
      rr(ctx, sx, sy2, sw, sh, 14);
      ctx.fillStyle = '#2B2D31';
      ctx.fill();
      ctx.save(); rr(ctx, sx, sy2, sw, sh, 14); ctx.clip();
      ctx.fillStyle = '#5865F2'; ctx.fillRect(sx, sy2, 5, sh);
      ctx.restore();
      ICON(ctx, 'shield', sx + 26, sy2 + 24, 28, '#818CF8', 2.2);
      txt(ctx, 'Blindaje Anti-Duplicados', sx + 64, sy2 + 38, 18, '#FFFFFF', 800, 'left', 'SORA');
      const guards = [
        'Deduplicación síncrona de IDs',
        'Filtro SHA-256 en media HD/HEVC',
        'Auto-leave en servidores no autorizados',
        'Control por rol en botones del panel',
      ];
      guards.forEach((g, idx) => {
        const gy = sy2 + 84 + idx * 50;
        ICON(ctx, 'check', sx + 28, gy, 18, '#25D366', 2.8);
        txt(ctx, g, sx + 56, gy + 9, 14.5, '#DBDEE1', 600);
      });

      ctx.restore();
    }

    ctx.restore();
  },
};

// ============================================================================
// 5. 3D POP-OUT CARDS IN ACT 3: 4K QR CONTAINER & PAIRING CODE CONTAINER
// ============================================================================
export const LIFT_QR_DEF = {
  w: 440,
  h: 530,
  tex: 2,
  draw(ctx, t) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    rr(ctx, 12, 12, 416, 506, 20);
    ctx.fillStyle = '#1E1F22';
    ctx.fill();
    ctx.restore();

    rr(ctx, 12.75, 12.75, 414.5, 504.5, 19.2);
    ctx.strokeStyle = 'rgba(88,101,242,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Left V2 bar
    ctx.save();
    rr(ctx, 12, 12, 416, 506, 20);
    ctx.clip();
    ctx.fillStyle = '#5865F2';
    ctx.fillRect(12, 12, 6, 506);
    ctx.restore();

    txt(ctx, 'WhatsApp 4K QR Code', 38, 46, 20, '#FFFFFF', 800, 'left', 'SORA');
    txt(ctx, 'High-definition 3840×3840 resolution', 38, 72, 13.5, '#949BA4', 600, 'left', 'JBM');

    drawCrispQR(ctx, 65, 96, 310);

    // Animated emerald scan laser sweeping across QR
    const scanY = 108 + ((Math.sin(t * 3.4) * 0.5 + 0.5) * 286);
    const lg = ctx.createLinearGradient(65, scanY - 18, 65, scanY + 18);
    lg.addColorStop(0, 'rgba(37,211,102,0)');
    lg.addColorStop(0.5, 'rgba(37,211,102,0.85)');
    lg.addColorStop(1, 'rgba(37,211,102,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(68, scanY - 16, 304, 32);

    rr(ctx, 38, 426, 62, 22, 6);
    ctx.fillStyle = 'rgba(37,211,102,0.18)';
    ctx.fill();
    txt(ctx, 'SCAN', 69, 437, 11.5, '#25D366', 800, 'center', 'JBM');
    txt(ctx, 'Settings > Linked Devices', 110, 437, 14, '#E2E8F0', 600);
    txt(ctx, 'Auto-refresh anti-expiración  •  by NexOAuth2', 38, 478, 12.5, '#949BA4', 500);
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
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 18;
    rr(ctx, 12, 12, 466, 386, 20);
    ctx.fillStyle = '#1E1F22';
    ctx.fill();
    ctx.restore();

    rr(ctx, 12.75, 12.75, 464.5, 384.5, 19.2);
    ctx.strokeStyle = linked > 0.5 ? 'rgba(37,211,102,0.7)' : 'rgba(88,101,242,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    rr(ctx, 12, 12, 466, 386, 20);
    ctx.clip();
    ctx.fillStyle = mixHex('#5865F2', '#25D366', linked);
    ctx.fillRect(12, 12, 6, 386);
    ctx.restore();

    txt(ctx, 'WhatsApp Pairing Code', 38, 48, 20, '#FFFFFF', 800, 'left', 'SORA');
    txt(ctx, 'Target number: +52 1 55 8492 0194', 38, 74, 13.5, '#949BA4', 600, 'left', 'JBM');

    // Big 8-character code box (`K7QX-29PM` formatted by formatPairingCode!)
    rr(ctx, 38, 102, 414, 112, 16);
    ctx.fillStyle = '#111214';
    ctx.fill();
    ctx.strokeStyle = linked > 0.5 ? 'rgba(37,211,102,0.55)' : 'rgba(99,102,241,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    mono(ctx, 46, 800);
    ctx.fillStyle = linked > 0.5 ? '#34EB7A' : '#FFFFFF';
    spaced(ctx, 'K7QX-29PM', 245, 158, 5, 'center');

    // Step hints
    txt(ctx, '01  Open WhatsApp > Linked Devices', 38, 248, 14.5, '#DBDEE1', 600);
    txt(ctx, '02  Tap Link with phone number instead', 38, 278, 14.5, '#DBDEE1', 600);

    // Live connection status bar at bottom
    rr(ctx, 38, 316, 414, 52, 12);
    ctx.fillStyle = linked > 0.5 ? 'rgba(37,211,102,0.16)' : 'rgba(88,101,242,0.15)';
    ctx.fill();
    if (linked > 0.5) {
      ICON(ctx, 'check', 58, 331, 22, '#25D366', 3);
      txt(ctx, 'CONNECTED  •  Sesión activa 24/7', 92, 342, 15, '#6EE7B7', 800, 'left', 'JBM');
    } else {
      ICON(ctx, 'clock', 58, 331, 22, '#A5B4FC', 2.2);
      txt(ctx, 'Waiting for device confirmation...', 92, 342, 14.5, '#C7D2FE', 600);
    }
  },
};
