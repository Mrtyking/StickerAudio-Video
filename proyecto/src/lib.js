// Shared math, easing, typography, vector icons, and precision brand marks for StickerAudio Promo.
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
  spring: (t, w = 11, d = 6.5) => { t = clamp(t); return t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-d * t) * Math.cos(w * t); },
};

export const C = {
  obsidian: '#07080D',
  panel:    '#10121A',
  panel2:   '#161925',
  panel3:   '#1E2232',
  discord:  '#111214',
  discCard: '#1E1F22',
  discSec:  '#2B2D31',
  waBg:     '#0B141A',
  waHeader: '#1F2C34',
  waOut:    '#005C4B',
  waIn:     '#202C33',
  green:    '#25D366',
  green2:   '#34EB7A',
  emerald:  '#10B981',
  blurple:  '#5865F2',
  indigo:   '#6366F1',
  violet:   '#8B5CF6',
  cyan:     '#06B6D4',
  pink:     '#EC4899',
  amber:    '#F59E0B',
  red:      '#ED4245',
  inkDark:  '#0F1117',
  inkSoft:  '#5E6472',
  white:    '#F8FAFC',
  muted:    '#94A3B8',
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
export function outfit(ctx, size, weight = 700) { ctx.font = `${weight} ${size}px OUTFIT, SORA`; }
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

// Aurora multi-stop gradient helper (Holo-inspired iridescent spectrum, tuned to StickerAudio emerald/blurple/violet)
export function auroraGrad(ctx, x0, y0, x1, y1, alpha = 1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0.00, `rgba(37, 211, 102, ${alpha})`);  // WhatsApp Emerald
  g.addColorStop(0.32, `rgba(6, 182, 212, ${alpha})`);   // Sonic Cyan
  g.addColorStop(0.66, `rgba(88, 101, 242, ${alpha})`);  // Discord Blurple
  g.addColorStop(1.00, `rgba(168, 85, 247, ${alpha})`);  // Electric Violet
  return g;
}

// ---------- Vector Icons (24×24 coordinate space) ----------
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rectP = (x, y, w, h, r = 0) => r
  ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
  : `M${x} ${y}h${w}v${h}h${-w}z`;

const STROKE_ICONS = {
  check:   ['M20 6 9 17l-5-5'],
  clock:   [circ(12, 12, 9.5), 'M12 7v5l3.2 2'],
  volume:  ['M11 5 6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07', 'M19.07 4.93a10 10 0 0 1 0 14.14'],
  mute:    ['M11 5 6 9H2v6h4l5 4V5z', 'm22 9-6 6', 'm16 9 6 6'],
  zap:     ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
  shield:  ['M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4'],
  users:   ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', circ(9, 7, 4), 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  qr:      [rectP(3, 3, 7, 7, 1), rectP(14, 3, 7, 7, 1), rectP(3, 14, 7, 7, 1), 'M14 14h3v3h-3z', 'M18 18h3v3h-3z', 'M14 19h2', 'M19 14h2'],
  key:     [circ(7.5, 15.5, 4.5), 'm10.7 12.3 9.3-9.3', 'm17 6 3 3', 'm14 9 2.5 2.5'],
  send:    ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'],
  arrow:   ['M5 12h14', 'm12 5 7 7-7 7'],
  sun:     [circ(12, 12, 4), 'M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41', 'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'],
  moon:    ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  cpu:     [rectP(4, 4, 16, 16, 2), rectP(9, 9, 6, 6, 1), 'M9 2v2', 'M15 2v2', 'M9 20v2', 'M15 20v2', 'M2 9h2', 'M2 15h2', 'M20 9h2', 'M20 15h2'],
  music:   ['M9 18V5l12-2v13', circ(6, 18, 3), circ(18, 16, 3)],
  video:   ['m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5', rectP(2, 6, 14, 12, 2)],
  hash:    ['M4 9h16', 'M4 15h16', 'M10 3 8 21', 'M16 3l-2 18'],
  sparkles:['M9.9 15.5A2 2 0 0 0 8.5 14l-6.1-1.6a.5.5 0 0 1 0-1L8.5 9.9A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1L15.5 14a2 2 0 0 0-1.4 1.5l-1.6 6.1a.5.5 0 0 1-1 0z'],
};

const ICON_PATHS = {};
for (const [k, arr] of Object.entries(STROKE_ICONS)) ICON_PATHS[k] = arr.map(d => new Path2D(d));

const FILLED_ICONS = {
  play: new Path2D('M6 4.5 19.5 12 6 19.5V4.5z'),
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

// ---------- Vector Peeled-Corner StickerAudio Mark (matches assets/sticker-logo.jpg in razor-sharp 4K vector!) ----------
// Renders the dark titanium rounded-square sticker with metallic folded top-right corner + 7 glowing equalizer bars + neon ring!
export function drawStickerLogo(ctx, cx, cy, size, t = 0, { ring = true, pulse = 1, shine = 0, emeraldMix = 0 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  const R = size * 0.5;

  // Ambient halo
  const halo = ctx.createRadialGradient(0, 0, R * 0.15, 0, 0, R * 1.25);
  halo.addColorStop(0, emeraldMix > 0.3 ? 'rgba(37,211,102,0.34)' : 'rgba(99,102,241,0.36)');
  halo.addColorStop(0.55, 'rgba(88,101,242,0.12)');
  halo.addColorStop(1, 'rgba(88,101,242,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Outer neon indigo/emerald ring (as in whatsapp-group-logo.jpg)
  if (ring) {
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.88, 0, Math.PI * 2);
    ctx.fillStyle = '#090B12';
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.022);
    const rg = ctx.createLinearGradient(-R, -R, R, R);
    rg.addColorStop(0, emeraldMix > 0 ? mixHex('#6366F1', '#25D366', emeraldMix) : '#6E7BFF');
    rg.addColorStop(0.5, '#5865F2');
    rg.addColorStop(1, emeraldMix > 0 ? '#25D366' : '#818CF8');
    ctx.strokeStyle = rg;
    ctx.save();
    ctx.shadowColor = emeraldMix > 0.3 ? 'rgba(37,211,102,0.75)' : 'rgba(99,102,241,0.8)';
    ctx.shadowBlur = size * 0.09;
    ctx.stroke();
    ctx.restore();
  }

  // Peeled-corner rounded square sticker body
  const S = ring ? size * 0.54 : size * 0.82;
  const h = S / 2, rad = S * 0.21, fold = S * 0.29;

  const stickerPath = () => {
    ctx.beginPath();
    ctx.moveTo(-h + rad, -h);
    ctx.lineTo(h - fold, -h);
    ctx.lineTo(h, -h + fold);
    ctx.lineTo(h, h - rad);
    ctx.arcTo(h, h, h - rad, h, rad);
    ctx.lineTo(-h + rad, h);
    ctx.arcTo(-h, h, -h, h - rad, rad);
    ctx.lineTo(-h, -h + rad);
    ctx.arcTo(-h, -h, -h + rad, -h, rad);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = S * 0.18;
  ctx.shadowOffsetY = S * 0.06;
  stickerPath();
  const bg = ctx.createLinearGradient(-h, -h, h, h);
  bg.addColorStop(0, '#1B1F2E');
  bg.addColorStop(0.5, '#0E111A');
  bg.addColorStop(1, '#090B11');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();

  // Metallic rim highlight
  stickerPath();
  const rim = ctx.createLinearGradient(-h, -h, h, h);
  rim.addColorStop(0, 'rgba(190,205,255,0.48)');
  rim.addColorStop(0.5, 'rgba(99,102,241,0.22)');
  rim.addColorStop(1, 'rgba(255,255,255,0.12)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(1.4, S * 0.016);
  ctx.stroke();

  // 7 glowing equalizer bars inside sticker
  const baseHeights = [0.22, 0.46, 0.34, 0.68, 0.36, 0.48, 0.22];
  const bw = S * 0.068, gap = S * 0.048;
  const totalW = baseHeights.length * bw + (baseHeights.length - 1) * gap;
  const x0 = -totalW / 2;

  baseHeights.forEach((bh, i) => {
    const wave = pulse > 0 ? (0.78 + 0.34 * Math.sin(t * 7.5 + i * 0.95) * pulse) : 1;
    const barH = Math.max(bw, S * bh * wave);
    const bx = x0 + i * (bw + gap), by = -barH / 2;
    const isCenter = i === 3;
    ctx.save();
    ctx.shadowColor = emeraldMix > 0.3 ? 'rgba(37,211,102,0.85)' : 'rgba(129,140,248,0.9)';
    ctx.shadowBlur = S * (isCenter ? 0.14 : 0.08);
    rr(ctx, bx, by, bw, barH, bw / 2);
    const bgBar = ctx.createLinearGradient(0, by, 0, by + barH);
    if (emeraldMix > 0.1) {
      bgBar.addColorStop(0, mixHex('#A5B4FC', '#6EE7B7', emeraldMix));
      bgBar.addColorStop(0.5, isCenter ? '#FFFFFF' : mixHex('#818CF8', '#34D399', emeraldMix));
      bgBar.addColorStop(1, mixHex('#5865F2', '#10B981', emeraldMix));
    } else {
      bgBar.addColorStop(0, '#7C8CFF');
      bgBar.addColorStop(0.5, isCenter ? '#FFFFFF' : '#A5B4FC');
      bgBar.addColorStop(1, '#5865F2');
    }
    ctx.fillStyle = bgBar;
    ctx.fill();
    ctx.restore();
  });

  // Peeled top-right metallic flap (with realistic curl shadow + specular metallic sheen)
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = S * 0.09;
  ctx.shadowOffsetX = -S * 0.025;
  ctx.shadowOffsetY = S * 0.03;
  ctx.beginPath();
  ctx.moveTo(h - fold, -h);
  ctx.lineTo(h, -h + fold);
  ctx.lineTo(h - fold * 0.78, -h + fold * 0.94);
  ctx.quadraticCurveTo(h - fold * 1.02, -h + fold * 0.88, h - fold, -h);
  ctx.closePath();
  const flapG = ctx.createLinearGradient(h - fold, -h, h, -h + fold);
  flapG.addColorStop(0, '#313866');
  flapG.addColorStop(0.45, '#A5B4FC');
  flapG.addColorStop(0.62, '#EEF2FF');
  flapG.addColorStop(1, '#4338CA');
  ctx.fillStyle = flapG;
  ctx.fill();
  ctx.restore();

  // Optional light sweep across the sticker
  if (shine > 0 && shine < 1) {
    ctx.save();
    stickerPath();
    ctx.clip();
    const sx = lerp(-S * 1.1, S * 1.1, shine);
    const sg = ctx.createLinearGradient(sx - S * 0.25, -h, sx + S * 0.25, h);
    const sa = Math.sin(Math.PI * shine) * 0.55;
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, `rgba(255,255,255,${sa})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-h, -h, S, S);
    ctx.restore();
  }

  ctx.restore();
}

// Wordmark: "Sticker" + "Audio"
export function drawWordmark(ctx, cx, cy, size, dark = 1, align = 'center') {
  ctx.save();
  sora(ctx, size, 800);
  ctx.textBaseline = 'middle';
  const w1 = ctx.measureText('Sticker').width;
  const w2 = ctx.measureText('Audio').width;
  const tot = w1 + w2;
  const x0 = align === 'center' ? cx - tot / 2 : align === 'right' ? cx - tot : cx;
  ctx.textAlign = 'left';
  ctx.fillStyle = mixHex('#0F1117', '#FFFFFF', dark);
  ctx.fillText('Sticker', x0, cy);
  const g = ctx.createLinearGradient(x0 + w1, cy - size * 0.45, x0 + tot, cy + size * 0.45);
  g.addColorStop(0, '#25D366');
  g.addColorStop(0.5, '#38BDF8');
  g.addColorStop(1, '#6366F1');
  ctx.fillStyle = g;
  ctx.fillText('Audio', x0 + w1, cy);
  ctx.restore();
  return tot;
}

// Crisp macOS/Windows pointer cursor with click pulse
export function drawCursor(ctx, x, y, press = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  const sc = scale * (1 - 0.14 * press);
  ctx.scale(sc, sc);
  if (press > 0.02) {
    ctx.beginPath();
    ctx.arc(4, 4, 14 + 26 * press, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(37, 211, 102, ${(1 - press) * 0.7})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.lineTo(7.2, 20.2);
  ctx.lineTo(12.2, 30.5);
  ctx.lineTo(16.6, 28.4);
  ctx.lineTo(11.6, 18.2);
  ctx.lineTo(20.2, 18.2);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0F1117';
  ctx.stroke();
  ctx.restore();
}

// Deterministic pseudo-QR matrix drawer (crisp vector 4K-style QR)
export function drawCrispQR(ctx, x, y, size) {
  ctx.save();
  rr(ctx, x, y, size, size, size * 0.06);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  const pad = size * 0.08;
  const N = 25;
  const cell = (size - pad * 2) / N;
  const finder = (gx, gy) => {
    ctx.fillStyle = '#0B0D13';
    rr(ctx, x + pad + gx * cell, y + pad + gy * cell, 7 * cell, 7 * cell, cell * 1.1);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, x + pad + (gx + 1) * cell, y + pad + (gy + 1) * cell, 5 * cell, 5 * cell, cell * 0.7);
    ctx.fill();
    ctx.fillStyle = '#0B0D13';
    rr(ctx, x + pad + (gx + 2) * cell, y + pad + (gy + 2) * cell, 3 * cell, 3 * cell, cell * 0.5);
    ctx.fill();
  };
  finder(0, 0);
  finder(N - 7, 0);
  finder(0, N - 7);
  ctx.fillStyle = '#0B0D13';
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
  // Center WhatsApp emerald badge inside QR
  const cs = cell * 4.4;
  rr(ctx, x + size / 2 - cs / 2, y + size / 2 - cs / 2, cs, cs, cs * 0.28);
  ctx.fillStyle = '#25D366';
  ctx.fill();
  ICON(ctx, 'whatsapp', x + size / 2 - cs * 0.32, y + size / 2 - cs * 0.32, cs * 0.64, '#FFFFFF');
  ctx.restore();
}
