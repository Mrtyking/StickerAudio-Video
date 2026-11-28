// Shared math, easing, typography, vector icons, and real video sprite-sheet helpers (NO fake logo!).
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
export const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const E = {
  out: t => 1 - Math.pow(1 - clamp(t), 3),
  in: t => Math.pow(clamp(t), 3),
  inOut: t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  outQuint: t => 1 - Math.pow(1 - clamp(t), 5),
  outExpo: t => { t = clamp(t); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
  inExpo: t => { t = clamp(t); return t <= 0 ? 0 : Math.pow(2, 10 * t - 10); },
  outBack: (t, s = 1.7) => { t = clamp(t); return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); },
};

export const C = {
  obsidian: '#070709',
  panel:    '#111114',
  panel2:   '#18181C',
  panel3:   '#222227',
  waBg:     '#07080A',
  waHeader: '#1C1C1E',
  waQuote:  '#2C2C2E',
  silver:   '#E4E4E7',
  platinum: '#D4D4D8',
  titanium: '#A1A1AA',
  graphite: '#52525B',
  charcoal: '#27272A',
  inkDark:  '#111113',
  inkSoft:  '#6E6E73',
  white:    '#F5F5F7',
  muted:    '#86868B',
};

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}

export function mixHex(a, b, k) {
  k = clamp(k);
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = s => Math.round(lerp(A >> s & 255, B >> s & 255, k));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export function mixRGBA(a, b, k, al) {
  return mixHex(a, b, k).replace('rgb(', 'rgba(').replace(')', `,${al})`);
}

export function rr(ctx, x, y, w, h, r) {
  if (w <= 0 || h <= 0) { ctx.beginPath(); return; }
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function font(ctx, size, weight = 600, fam = 'MAN') { ctx.font = `${weight} ${size}px ${fam}`; }
export function sora(ctx, size, weight = 700) { ctx.font = `${weight} ${size}px SORA`; }
export function mono(ctx, size, weight = 500) { ctx.font = `${weight} ${size}px JBM`; }

export function txt(ctx, s, x, y, size, color, weight = 600, align = 'left', fam = 'MAN', base = 'middle') {
  ctx.font = `${weight} ${size}px ${fam}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
}

export function fitTxt(ctx, s, x, y, maxW, size, color, weight = 600, align = 'left', fam = 'MAN', base = 'middle') {
  let sz = size;
  ctx.font = `${weight} ${sz}px ${fam}`;
  while (ctx.measureText(s).width > maxW && sz > 9) {
    sz -= 0.5;
    ctx.font = `${weight} ${sz}px ${fam}`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  ctx.fillText(s, x, y);
  return ctx.measureText(s).width;
}

export function spaced(ctx, str, x, y, sp, align = 'left') {
  let w = 0;
  const ws = [...str].map(ch => { const m = ctx.measureText(ch).width; w += m + sp; return m; });
  w -= sp;
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  [...str].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + sp; });
  ctx.textAlign = prev;
  return w;
}

export function typed(s, t, a, b) {
  if (t <= a) return '';
  if (t >= b) return s;
  return s.slice(0, Math.max(0, Math.round(s.length * (t - a) / (b - a))));
}

// ---------- Vector Icons (24×24 coordinate space) ----------
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rectP = (x, y, w, h, r = 0) => r
  ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
  : `M${x} ${y}h${w}v${h}h${-w}z`;

const STROKE_ICONS = {
  check:    ['M20 6 9 17l-5-5'],
  check2:   ['M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16'],
  clock:    [circ(12, 12, 9.5), 'M12 7v5l3.2 2'],
  volume:   ['M11 5 6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  mute:     ['M11 5 6 9H2v6h4l5 4V5z', 'm22 9-6 6', 'm16 9 6 6'],
  speakerSlash: ['M11 5 6 9H2v6h4l5 4V5z', 'M3 3l18 18'],
  zap:      ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
  shield:   ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  users:    ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', circ(9, 7, 4), 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  send:     ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
  arrow:    ['M5 12h14', 'm12 5 7 7-7 7'],
  chevL:    ['m15 18-6-6 6-6'],
  chevD:    ['m6 9 6 6 6-6'],
  plus:     ['M12 5v14', 'M5 12h14'],
  camera:   ['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z', circ(12, 13, 3)],
  mic:      [rectP(9, 2, 6, 12, 3), 'M5 10v1a7 7 0 0 0 14 0v-1', 'M12 18v4'],
  sticker:  ['M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z', 'M14 3v4a2 2 0 0 0 2 2h4'],
  forward:  ['m15 14 5-5-5-5', 'M4 20v-7a4 4 0 0 1 4-4h12'],
  sun:      [circ(12, 12, 4), 'M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41', 'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'],
  moon:     ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  cpu:      [rectP(4, 4, 16, 16, 2), rectP(9, 9, 6, 6, 1), 'M9 2v2', 'M15 2v2', 'M9 20v2', 'M15 20v2', 'M2 9h2', 'M2 15h2', 'M20 9h2', 'M20 15h2'],
  music:    ['M9 18V5l12-2v13', circ(6, 18, 3), circ(18, 16, 3)],
  video:    ['m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5', rectP(2, 6, 14, 12, 2)],
  hash:     ['M4 9h16', 'M4 15h16', 'M10 3 8 21', 'M16 3l-2 18'],
  sparkles: ['M9.9 15.5A2 2 0 0 0 8.5 14l-6.1-1.6a.5.5 0 0 1 0-1L8.5 9.9A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1L15.5 14a2 2 0 0 0-1.4 1.5l-1.6 6.1a.5.5 0 0 1-1 0z'],
};

const ICON_PATHS = {};
for (const [k, arr] of Object.entries(STROKE_ICONS)) ICON_PATHS[k] = arr.map(d => new Path2D(d));

const FILLED_ICONS = {
  play: new Path2D('M8 5.2 19.2 12 8 18.8V5.2z'),
  videoSolid: new Path2D('M3 6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3.2l4.2-2.6a.8.8 0 0 1 1.2.7v9.4a.8.8 0 0 1-1.2.7L16 14.8V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z'),
  discord: new Path2D('M20.317 4.37a19.79 19.79 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.865-.608 1.25-1.845-.277-3.68-.277-5.487 0-.164-.394-.406-.875-.618-1.25a.077.077 0 00-.078-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.028C.533 9.046-.32 13.58.099 18.058a.082.082 0 00.031.056c2.053 1.508 4.041 2.423 5.993 3.03a.078.078 0 00.084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 00-.042-.106c-.652-.248-1.274-.55-1.872-.892a.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 01.079.01c.12.098.246.198.373.292a.077.077 0 01-.007.127 12.3 12.3 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 00.084.029c1.961-.607 3.95-1.522 6.002-3.03a.077.077 0 00.032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.029zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z'),
  whatsapp: new Path2D('M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0012.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 005.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 00-3.49-8.42Z'),
  github: new Path2D('M12 .3a12 12 0 00-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 016 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0012 .3'),
};

export function ICON(ctx, name, x, y, size, color, lw = 2.1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  if (FILLED_ICONS[name]) {
    ctx.fillStyle = color;
    ctx.fill(FILLED_ICONS[name]);
  } else if (ICON_PATHS[name]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const p of ICON_PATHS[name]) ctx.stroke(p);
  }
  ctx.restore();
}

// Clean Minimalist Apple Squircle Icon Badge (replaces the removed fake logo!)
export function drawMinimalBadge(ctx, cx, cy, size, iconName = 'volume', darkSurface = true) {
  ctx.save();
  const h = size / 2;
  rr(ctx, cx - h, cy - h, size, size, size * 0.28);
  ctx.fillStyle = darkSurface ? '#222227' : '#EFEFF3';
  ctx.fill();
  ctx.strokeStyle = darkSurface ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = Math.max(1, size * 0.025);
  ctx.stroke();
  const isz = size * 0.50;
  ICON(ctx, iconName, cx - isz / 2, cy - isz / 2, isz, darkSurface ? '#F5F5F7' : '#111113', 2.1);
  ctx.restore();
}

// Draw exact photographic frame from shhh_sheet.jpg (15 cols x 10 rows = 150 frames @ 15 fps = first 10.0s of ssstik.io video!)
export function drawShhhFrame(ctx, sheet, clipTimeSec, x, y, w, h, { radius = 14, fit = 'cover' } = {}) {
  ctx.save();
  if (radius > 0 && fit !== 'contain') { rr(ctx, x, y, w, h, radius); ctx.clip(); }
  if (fit !== 'contain') {
    ctx.fillStyle = '#050507';
    ctx.fillRect(x, y, w, h);
  }

  if (sheet && sheet.width > 0) {
    const COLS = 15, ROWS = 10, TOTAL = 150, FPS_SHEET = 15;
    const fw = sheet.width / COLS, fh = sheet.height / ROWS;
    const sec = ((clipTimeSec % 10) + 10) % 10;
    const idx = Math.min(TOTAL - 1, Math.floor(sec * FPS_SHEET));
    const col = idx % COLS, row = Math.floor(idx / COLS);
    const sx = col * fw, sy = row * fh;

    if (fit === 'contain') {
      const scale = Math.min(w / fw, h / fh);
      const dw = fw * scale, dh = fh * scale;
      const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
      ctx.save();
      rr(ctx, dx, dy, dw, dh, Math.min(4, radius));
      ctx.clip();
      ctx.drawImage(sheet, sx, sy, fw, fh, dx, dy, dw, dh);
      ctx.restore();
    } else {
      const scale = Math.max(w / fw, h / fh);
      const dw = fw * scale, dh = fh * scale;
      ctx.drawImage(sheet, sx, sy, fw, fh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }
  }
  ctx.restore();
}

// Authentic WhatsApp Sound-Sticker Top-Left Speaker Button (exact match to screenshots: dark circle with 🔇 -> 🔊!)
export function drawStickerAudioBadge(ctx, cx, cy, r, active = false) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = active ? '#F5F5F7' : 'rgba(24, 24, 27, 0.82)';
  ctx.fill();
  ctx.strokeStyle = active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const isz = r * 1.08;
  if (active) {
    ICON(ctx, 'volume', cx - isz / 2, cy - isz / 2, isz, '#09090B', 2.3);
  } else {
    ICON(ctx, 'speakerSlash', cx - isz / 2, cy - isz / 2, isz, '#F5F5F7', 2.2);
  }
  ctx.restore();
}

// Authentic WhatsApp Quoted Sound-Sticker Bubble (exact match to screenshots 1, 2, 3!)
export function drawWhatsAppStickerReply(ctx, x, y, w, h, sheet, {
  sender = 'Tú',
  clipTime = 0,
  audioActive = false,
  timeLabel = '12:10 p. m.',
} = {}) {
  ctx.save();
  // Outer dark-grey WhatsApp sticker-reply container (#2C2C2E)
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#2C2C2E';
  ctx.fill();
  ctx.restore();

  // 1. Top Quoted Video Header inside the bubble
  const qx = x + 8, qy = y + 8, qw = w - 16, qh = 66;
  ctx.save();
  rr(ctx, qx, qy, qw, qh, 15);
  ctx.clip();
  ctx.fillStyle = '#3A3A3D';
  ctx.fillRect(qx, qy, qw, qh);
  // Left white quote stripe
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qx, qy, 4.5, qh);
  // Sender + "📹 Video"
  txt(ctx, sender, qx + 16, qy + 22, 15, '#FFFFFF', 700, 'left', 'MAN');
  ICON(ctx, 'videoSolid', qx + 16, qy + 36, 15, '#AEAEB2');
  txt(ctx, 'Video', qx + 36, qy + 44, 13.5, '#AEAEB2', 500, 'left', 'MAN');
  // Right square thumbnail of frame 0 of the source video!
  drawShhhFrame(ctx, sheet, 0.15, qx + qw - qh, qy, qh, qh, { radius: 0, fit: 'cover' });
  ctx.restore();

  // 2. Animated Sound Sticker square below quote header (512x512 contain inside bubble, just like Screenshot #3!)
  const padTop = qy + qh + 8;
  const stSize = Math.min(w - 28, h - (padTop - y) - 30);
  const stX = x + (w - stSize) / 2;
  const stY = padTop;

  drawShhhFrame(ctx, sheet, clipTime, stX, stY, stSize, stSize, { radius: 10, fit: 'contain' });

  // Top-left speaker toggle circle overlapping top-left corner of sticker (exact WhatsApp placement!)
  const badgeR = Math.max(17, stSize * 0.095);
  const bx = x + 28, by = padTop + badgeR + 2;
  drawStickerAudioBadge(ctx, bx, by, badgeR, audioActive);

  // Subtle live monochrome sound bars next to badge when audio is active
  if (audioActive) {
    for (let i = 0; i < 4; i++) {
      const bh = 6 + 12 * Math.abs(Math.sin(clipTime * 16 + i * 1.1));
      rr(ctx, bx + badgeR + 8 + i * 6, by - bh / 2, 3.5, bh, 1.75);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
  }

  // Bottom-right timestamp + double checkmarks (`12:10 p. m. ✓✓`)
  txt(ctx, timeLabel, x + w - 34, y + h - 15, 12, '#AEAEB2', 500, 'right', 'MAN');
  ICON(ctx, 'check2', x + w - 30, y + h - 23, 15, '#AEAEB2', 2);

  // Forward icon circle to the left of the bubble (as in screenshots!)
  ctx.beginPath();
  ctx.arc(x - 24, y + h * 0.56, 16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(60, 60, 67, 0.72)';
  ctx.fill();
  ICON(ctx, 'forward', x - 33, y + h * 0.56 - 9, 18, '#E5E5EA', 2.2);

  ctx.restore();
  return { badgeX: bx, badgeY: by, badgeR };
}

// Wordmark: "Sticker" + "Audio" (pure typography, NO logo)
export function drawWordmark(ctx, cx, cy, size, dark = 1, align = 'center') {
  ctx.save();
  sora(ctx, size, 800);
  ctx.textBaseline = 'middle';
  const w1 = ctx.measureText('Sticker').width;
  const w2 = ctx.measureText('Audio').width;
  const tot = w1 + w2;
  const x0 = align === 'center' ? cx - tot / 2 : align === 'right' ? cx - tot : cx;
  ctx.textAlign = 'left';
  ctx.fillStyle = mixHex('#111113', '#FFFFFF', dark);
  ctx.fillText('Sticker', x0, cy);
  ctx.fillStyle = mixHex('#6E6E73', '#98989F', dark);
  ctx.fillText('Audio', x0 + w1, cy);
  ctx.restore();
  return tot;
}

// Sleek modern Apple Pro / Linear Studio rounded tail-less pointer (obsidian satin + crisp white halo)
const PREMIUM_CURSOR_PATH = new Path2D(
  'M 1.5 1.0 Q 0.0 -0.2 0.0 1.8 L 0.0 24.8 Q 0.0 26.9 1.7 25.5 ' +
  'L 8.9 19.2 Q 9.9 18.4 11.2 18.4 L 20.4 18.4 Q 22.5 18.4 21.0 16.9 Z'
);

export function drawCursor(ctx, x, y, press = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  const sc = scale * (1 - 0.13 * press);
  ctx.rotate(-0.045 * press);
  ctx.scale(sc, sc);

  // Soft studio ambient + contact shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 7;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke(PREMIUM_CURSOR_PATH);
  ctx.restore();

  // Crisp pure-white outer rim (visible on dark WhatsApp/Discord UIs)
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3.0;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke(PREMIUM_CURSOR_PATH);

  // Precision obsidian-to-graphite satin body (visible on white studio & buttons)
  const cg = ctx.createLinearGradient(0, 0, 18, 24);
  cg.addColorStop(0, '#27272C');
  cg.addColorStop(0.55, '#121215');
  cg.addColorStop(1, '#070709');
  ctx.fillStyle = cg;
  ctx.fill(PREMIUM_CURSOR_PATH);

  // Subtle top-left specular glass edge inside the pointer
  ctx.save();
  ctx.clip(PREMIUM_CURSOR_PATH);
  const sheen = ctx.createLinearGradient(0, 0, 12, 14);
  sheen.addColorStop(0, `rgba(255, 255, 255, ${0.22 + 0.18 * press})`);
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 24, 16);
  ctx.restore();

  ctx.restore();
}

export function drawCrispQR(ctx, x, y, size) {
  ctx.save();
  rr(ctx, x, y, size, size, size * 0.06);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  const pad = size * 0.08;
  const N = 25;
  const cell = (size - pad * 2) / N;
  const finder = (gx, gy) => {
    ctx.fillStyle = '#09090B';
    rr(ctx, x + pad + gx * cell, y + pad + gy * cell, 7 * cell, 7 * cell, cell * 1.1);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, x + pad + (gx + 1) * cell, y + pad + (gy + 1) * cell, 5 * cell, 5 * cell, cell * 0.7);
    ctx.fill();
    ctx.fillStyle = '#09090B';
    rr(ctx, x + pad + (gx + 2) * cell, y + pad + (gy + 2) * cell, 3 * cell, 3 * cell, cell * 0.5);
    ctx.fill();
  };
  finder(0, 0);
  finder(N - 7, 0);
  finder(0, N - 7);
  ctx.fillStyle = '#09090B';
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const inF = (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
      const inCenter = r >= 10 && r <= 14 && c >= 10 && c <= 14;
      if (inF || inCenter) continue;
      if (hash(r * 31 + c * 17 + 5) > 0.47) {
        rr(ctx, x + pad + c * cell + cell * 0.08, y + pad + r * cell + cell * 0.08, cell * 0.84, cell * 0.84, cell * 0.25);
        ctx.fill();
      }
    }
  }
  const cs = cell * 4.4;
  rr(ctx, x + size / 2 - cs / 2, y + size / 2 - cs / 2, cs, cs, cs * 0.28);
  ctx.fillStyle = '#111113';
  ctx.fill();
  ICON(ctx, 'whatsapp', x + size / 2 - cs * 0.32, y + size / 2 - cs * 0.32, cs * 0.64, '#FFFFFF');
  ctx.restore();
}
