// Texa EOY offers (30 s, 9:16): pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// The voice-over is the clock: every scene and price lands on its spoken word
// (ElevenLabs word timings / 1.06 tempo + 0.25 s lead-in).
import * as M from './lib/motion.js';

const { W, H, E, lerp, clamp, spring, SPRING, wobble, font, text, fill, cover, rrect, shake } = M;

const C = { red: '#A30D25', deep: '#7E0A1C', cream: '#FFE6B0', paper: '#FFF7EA', white: '#ffffff', ink: '#2a0a10', green: '#25D366' };
const DISPLAY = 'Display', UI = 'UI';
const PERIOD = 0.491797;                  // beats.json: 122 bpm
const B = (t) => t / PERIOD;              // seconds -> beats (HITS, shake)

// Spoken-word onsets in film time.
const T = {
  hook: [0.40, 0.55, 0.93, 1.31], hook2: [1.99, 2.22, 2.44], hook3: 2.64,
  claim: 3.45, eoy: 3.57, texa: 4.74, best: 5.65, price: 6.14, ksa: 6.63,
  p1: { in: 7.2, name: 7.31, price: 8.55, bas: 9.38, was: 9.95 },
  p2: { in: 10.95, name: 11.0, price: 12.29, was: 13.5 },
  p3: { in: 14.6, name: 14.66, price: 16.06, was: 17.08 },
  marble: { in: 18.3, title: 18.36, rows: [19.34, 20.74, 21.81], prices: [19.68, 21.10, 22.34] },
  end: { in: 23.75, w: [23.81, 24.23, 24.44], stock: 25.21, order: 26.42, now: 26.72, site: 27.00, wa: 27.25, brand: 27.25 },
};

const HITS = [
  [B(0.3), 'cover lifts', 'whoosh', { len: 0.4, from: 500, to: 2000 }],
  [B(0.40), 'hook 1', 'pop', { pitch: 'A4' }],
  [B(0.93), 'hook 2', 'pop', { pitch: 'D5' }],
  [B(1.99), 'hook 3', 'pop', { pitch: 'F5' }],
  [B(2.64), 'these prices', 'thud'],
  [B(3.45), 'to claim', 'whoosh', { len: 0.4, from: 2200, to: 700 }],
  [B(4.74), 'brand', 'blip', { pitch: 'D5' }],
  [B(5.65), 'band slams', 'impact'],
  [B(6.63), 'in the kingdom', 'bell', { pitch: 'D6' }],
  [B(7.2), 'product 1', 'whoosh', { len: 0.4, from: 600, to: 2400 }],
  [B(8.55), 'price 9', 'thud'],
  [B(8.6), 'price 9 ding', 'bell', { pitch: 'A5' }],
  [B(9.95), 'was 13', 'tick'],
  [B(10.95), 'product 2', 'whoosh', { len: 0.4, from: 2400, to: 600 }],
  [B(12.29), 'price 19', 'thud'],
  [B(12.34), 'price 19 ding', 'bell', { pitch: 'B5' }],
  [B(13.5), 'was 35', 'tick'],
  [B(14.6), 'product 3', 'whoosh', { len: 0.4, from: 600, to: 2400 }],
  [B(16.06), 'price 45', 'thud'],
  [B(16.11), 'price 45 ding', 'bell', { pitch: 'D6' }],
  [B(17.08), 'was 75', 'tick'],
  [B(18.3), 'marble', 'whoosh', { len: 0.45, from: 2400, to: 500 }],
  [B(19.34), 'row brown', 'click'],
  [B(19.68), 'price 85', 'pop', { pitch: 'A5' }],
  [B(20.74), 'row white', 'click'],
  [B(21.10), 'price 90', 'pop', { pitch: 'B5' }],
  [B(21.81), 'row glossy', 'click'],
  [B(22.34), 'price 99', 'pop', { pitch: 'D6' }],
  [B(23.75), 'end card', 'impact'],
  [B(25.21), 'limited stamp', 'thud'],
  [B(26.42), 'order now', 'pop', { pitch: 'D5' }],
  [B(27.00), 'site', 'click'],
  [B(27.25), 'whatsapp', 'bell', { pitch: 'D6' }],
];

// ---------------------------------------------------------------- helpers
const sp = (t, t0, cfg = SPRING.snappy) => spring(t - t0, cfg);
const P = (t, a, b) => clamp((t - a) / (b - a));
const rtl = (ctx) => { ctx.direction = 'rtl'; };
const logz = (a, b, p) => a * (b / a) ** p;

// Arabic line revealed word by word (whole words keep their shaping), right-to-left around cx.
function wordLine(ctx, t, words, times, cx, y, f, colors, rise = 80) {
  ctx.save(); rtl(ctx); ctx.font = f;
  const space = ctx.measureText(' ').width;
  const ws = words.map((w) => ctx.measureText(w).width);
  const total = ws.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  let x = cx + total / 2;
  words.forEach((w, i) => {
    const k = sp(t, times[i], SPRING.bouncy);
    if (k > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, y - 300, W, 350); ctx.clip();
      ctx.globalAlpha = clamp(k * 3);
      text(ctx, w, x, y + (1 - k) * rise, f, Array.isArray(colors) ? colors[i] : colors, 'right');
      ctx.restore();
    }
    x -= ws[i] + space;
  });
  ctx.restore();
}

function card(ctx, img, x, y, w, h, r, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,0,8,0.4)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
  if (img) cover(ctx, img, x, y, w, h, { radius: r, ...opts });
}

// brand chip: logo tile + "عروض نهاية العام" pill, top right
function chip(ctx, t, t0, IMG, onLight = false) {
  const k = sp(t, t0, SPRING.bouncy);
  if (k <= 0) return;
  const size = 128, x = W - 70 - size, y = 150;
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2); ctx.scale(k, k); ctx.translate(-size / 2, -size / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rrect(ctx, 0, 0, size, size, 30); ctx.fillStyle = C.white; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (IMG.logo) ctx.drawImage(IMG.logo, 12, 12, size - 24, size - 24);
  ctx.restore();
  const k2 = sp(t, t0 + 0.12, SPRING.snappy);
  if (k2 > 0) {
    const f = font(44, 900, DISPLAY);
    ctx.save(); rtl(ctx); ctx.font = f;
    const tw = ctx.measureText('عروض نهاية العام').width, pw = tw + 64, px = x - 24 - pw;
    ctx.globalAlpha = clamp(k2 * 3);
    ctx.translate((1 - k2) * 90, 0);
    rrect(ctx, px, y + 22, pw, 84, 42); ctx.fillStyle = onLight ? C.red : C.white; ctx.fill();
    text(ctx, 'عروض نهاية العام', px + pw - 32, y + 80, f, onLight ? C.white : C.red, 'right');
    ctx.restore();
  }
}

// slow diagonal band so no background is ever a flat fill
function band(ctx, t, color, y, h, rot = -0.14, drift = 14) {
  ctx.save();
  ctx.translate(W / 2, y + Math.sin(t * 0.5) * drift); ctx.rotate(rot);
  ctx.fillStyle = color; ctx.fillRect(-W, -h / 2, W * 2, h);
  ctx.restore();
}

// "N ريال": the number slams in (overshoot + squash) on its spoken word. Right edge at xr, baseline y.
function priceSlam(ctx, t, t0, n, xr, y, size, numColor, unitColor, extra) {
  const k = sp(t, t0, SPRING.bouncy);
  if (k <= 0) return 0;
  const f = font(size, 900, DISPLAY);
  ctx.save(); ctx.font = f; ctx.direction = 'ltr';
  const nw = ctx.measureText(String(n)).width;
  const q = 0.1 * wobble(t - t0, 2.6, 6);
  const s = lerp(2.1, 1, clamp(k)) * (1 + (k - 1) * 0.6);
  ctx.translate(xr - nw / 2, y - size * 0.34); ctx.scale(s * (1 + q), s * (1 - q)); ctx.translate(-(xr - nw / 2), -(y - size * 0.34));
  ctx.globalAlpha = clamp(k * 4);
  text(ctx, String(n), xr, y, f, numColor, 'right');
  ctx.restore();
  const k2 = sp(t, t0 + 0.14, SPRING.snappy);
  if (k2 > 0) {
    ctx.save(); rtl(ctx); ctx.globalAlpha = clamp(k2 * 3);
    const uf = font(size * 0.3, 900, DISPLAY);
    text(ctx, 'ريال', xr - nw - 28 + (1 - k2) * 60, y - size * 0.02, uf, unitColor, 'right');
    if (extra && t >= extra.t) {
      const k3 = sp(t, extra.t, SPRING.bouncy);
      ctx.font = uf; const uw = ctx.measureText('ريال ').width;
      ctx.globalAlpha = clamp(k3 * 3);
      text(ctx, extra.str, xr - nw - 28 - uw - 8, y - size * 0.02 + (1 - k3) * 50, uf, extra.color, 'right');
    }
    ctx.restore();
  }
  return nw;
}

// "السعر السابق N ريال": plain pill, no strike-through
function wasPill(ctx, t, t0, n, xr, y, onLight) {
  const k = sp(t, t0, SPRING.snappy);
  if (k <= 0) return;
  const f = font(58, 700, UI), str = `السعر السابق ${n} ريال`;
  ctx.save(); rtl(ctx); ctx.font = f;
  const pw = ctx.measureText(str).width + 72;
  ctx.globalAlpha = clamp(k * 3);
  ctx.translate((1 - k) * -80, 0);
  rrect(ctx, xr - pw, y, pw, 108, 54); ctx.fillStyle = onLight ? 'rgba(163,13,37,0.1)' : 'rgba(0,0,0,0.22)'; ctx.fill();
  text(ctx, str, xr - 36, y + 74, f, onLight ? C.red : '#ffd9de', 'right');
  ctx.restore();
}

// ---------------------------------------------------------------- S1 hook   (0 .. 3.45)
function sceneHook(ctx, t, IMG) {
  fill(ctx, C.red);
  band(ctx, t, C.deep, 1560, 900, -0.16);
  // three real product photos already rising on frame 0, fanned, slow drift
  const cards = [
    [IMG.m3, -40, 1180, 470, 560, -0.14, 0.0],
    [IMG.w2, 330, 1250, 470, 560, 0.07, 0.12],
    [IMG.w3, 660, 1150, 460, 540, 0.2, 0.24],
  ];
  cards.forEach(([img, x, y, w, h, rot, d]) => {
    const k = spring(t + 0.35 - d, SPRING.gentle);
    const yy = lerp(H + 80, y, k) - P(t, 0, 3.45) * 30;
    ctx.save(); ctx.translate(x + w / 2, yy + h / 2); ctx.rotate(rot * k); ctx.translate(-w / 2, -h / 2);
    card(ctx, img, 0, 0, w, h, 40, { zoom: logz(1.0, 1.12, P(t, 0, 3.45)) });
    ctx.restore();
  });
  chip(ctx, t, -0.3, IMG);
  const f = font(168, 900, DISPLAY);
  wordLine(ctx, t, ['لا', 'تشتري'], T.hook.slice(0, 2), W / 2, 520, f, C.white);
  wordLine(ctx, t, ['ديكور', 'بيتك'], T.hook.slice(2), W / 2, 700, f, C.white);
  wordLine(ctx, t, ['قبل', 'ما', 'تشوف'], T.hook2, W / 2, 870, font(124, 900, DISPLAY), C.cream);
  // "هالأسعار!" lands as a white slab with a squash
  const kb = sp(t, T.hook3, SPRING.bouncy);
  if (kb > 0) {
    const q = 0.08 * wobble(t - T.hook3, 2.4, 5);
    ctx.save(); shake(ctx, B(t), B(T.hook3), 14, 5);
    ctx.translate(W / 2, 1040); ctx.rotate(-0.04); ctx.scale(kb * (1 + q), kb * (1 - q));
    ctx.shadowColor = 'rgba(40,0,8,0.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, -390, -110, 780, 210, 44); ctx.fillStyle = C.white; ctx.fill();
    ctx.shadowColor = 'transparent';
    rtl(ctx); text(ctx, 'هالأسعار!', 0, 52, font(170, 900, DISPLAY), C.red, 'center');
    ctx.restore();
  }
  // cover board: frame 0 is the cover the client chose; it lifts off like a sheet before the first word
  const ex = E.inBack(P(t, 0.06, 0.42), 1.2);
  if (ex < 1 && IMG.coverImg) {
    ctx.save();
    ctx.translate(0, -ex * (H + 140));
    ctx.translate(W / 2, 0); ctx.rotate(-0.05 * ex); ctx.translate(-W / 2, 0);
    if (ex > 0) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; }
    ctx.drawImage(IMG.coverImg, 0, 0, W, H);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- S2 claim   (3.45 .. 7.2)
function sceneClaim(ctx, t, IMG) {
  fill(ctx, C.paper);
  const z = logz(1.0, 1.06, P(t, T.claim, 7.3));
  ctx.save(); M.zoomAbout(ctx, z, W / 2, 900);
  wordLine(ctx, t, ['عروض', 'نهاية', 'العام'], [T.eoy, T.eoy + 0.19, T.eoy + 0.6], W / 2, 400, font(108, 900, DISPLAY), C.red);
  // brand name with its logo tile
  wordLine(ctx, t, ['من', 'تكسا', 'ديكور'], [T.texa - 0.2, T.texa, T.texa + 0.28], W / 2, 590, font(128, 900, DISPLAY), C.ink);
  // red band sweeps in from the right on "أفضل"
  const kb = sp(t, T.best - 0.1, SPRING.snappy);
  if (kb > 0) {
    ctx.save(); shake(ctx, B(t), B(T.best), 18, 7);
    ctx.translate(W / 2, 900); ctx.rotate(-0.1);
    ctx.fillStyle = C.red; ctx.fillRect(lerp(W * 1.3, -W, clamp(kb)), -210, W * 2, 420);
    ctx.restore();
    ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(-0.1); ctx.translate(-W / 2, -900);
    wordLine(ctx, t, ['أفضل', 'سعر'], [T.best, T.price], W / 2, 965, font(172, 900, DISPLAY), [C.white, C.cream], 120);
    ctx.restore();
  }
  wordLine(ctx, t, ['في', 'المملكة'], [T.ksa, T.ksa + 0.1], W / 2, 1310, font(190, 900, DISPLAY), C.red, 110);
  const ks = sp(t, T.ksa + 0.3, SPRING.gentle);
  if (ks > 0) { ctx.save(); rtl(ctx); ctx.globalAlpha = clamp(ks * 2); text(ctx, 'حتى نفاذ الكمية', W / 2, 1440 + (1 - ks) * 40, font(60, 700, UI), '#6b3a40', 'center'); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- S3-S5 one product, one price
function sceneProduct(ctx, t, IMG, o) {
  const light = o.light;
  fill(ctx, light ? C.paper : C.red);
  band(ctx, t, light ? '#F6E3C8' : C.deep, o.flip ? 520 : 1500, 760, o.flip ? 0.13 : -0.13);
  chip(ctx, t, o.T.in - 5, IMG, light);
  // the real product photo: drops in tilted and settles, slow log push inside the frame
  const k = sp(t, o.T.in + 0.02, SPRING.gentle);
  const x = 90, y = 310, w = 900, h = 660;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2 + (1 - k) * (o.flip ? 260 : -260));
  ctx.rotate((o.flip ? 0.05 : -0.05) * (1 - clamp(k)) - 0.012 * Math.sin(t * 0.9));
  ctx.translate(-w / 2, -h / 2);
  card(ctx, o.img, 0, 0, w, h, 48, { zoom: logz(1.02, 1.16, P(t, o.T.in, o.T.in + 3.9)), fy: o.fy ?? 0.5 });
  ctx.restore();
  // name, word by word as spoken
  wordLine(ctx, t, o.words, o.wt, W / 2, 1110, font(104, 900, DISPLAY), light ? C.ink : C.white);
  // the price is the hero
  ctx.save(); shake(ctx, B(t), B(o.T.price), 20, o.n);
  priceSlam(ctx, t, o.T.price, o.n, W - 110, 1420, 360, light ? C.red : C.white, light ? C.ink : C.cream, o.extra);
  ctx.restore();
  wasPill(ctx, t, o.T.was, o.was, W - 110, 1462, light);
}

// ---------------------------------------------------------------- S6 marble trio   (18.3 .. 24.3)
function sceneMarble(ctx, t, IMG) {
  const m = T.marble;
  fill(ctx, C.red);
  band(ctx, t, C.deep, 420, 620, 0.12);
  chip(ctx, t, m.in - 5, IMG);
  wordLine(ctx, t, ['بديل', 'الرخام'], [m.title + 0.05, m.title + 0.32], W / 2, 500, font(150, 900, DISPLAY), C.white);
  const rows = [
    [IMG.m1, 'البني', 85], [IMG.m2, 'الأبيض', 90], [IMG.m3, 'اللامع', 99],
  ];
  rows.forEach(([img, name, n], i) => {
    const k = sp(t, m.rows[i], SPRING.snappy);
    if (k <= 0) return;
    const y = 570 + i * 340, hgt = 310, dir = i % 2 ? -1 : 1;
    ctx.save(); ctx.translate((1 - clamp(k)) * dir * W, 0); ctx.globalAlpha = clamp(k * 3);
    // image tile on the right
    card(ctx, img, W - 150 - 440, y, 440, hgt, 36, { zoom: logz(1.04, 1.14, P(t, m.rows[i], 24.3)) });
    rtl(ctx); text(ctx, name, W - 150 - 475, y + 100, font(76, 900, DISPLAY), C.cream, 'right');
    ctx.restore();
    priceSlam(ctx, t, m.prices[i], n, W - 150 - 475, y + 285, 220, C.white, C.cream);
  });
}

// ---------------------------------------------------------------- S7 end card   (24.3 .. 30)
function sceneEnd(ctx, t, IMG) {
  const e = T.end;
  fill(ctx, C.paper);
  band(ctx, t, '#F6E3C8', 300, 700, -0.12);
  // brand lockup
  const kl = sp(t, e.in + 0.05, SPRING.bouncy);
  if (kl > 0) {
    const size = 150, x = W - 80 - size, y = 150;
    ctx.save(); ctx.translate(x + size / 2, y + size / 2); ctx.scale(kl, kl); ctx.translate(-size / 2, -size / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    rrect(ctx, 0, 0, size, size, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.shadowColor = 'transparent';
    if (IMG.logo) ctx.drawImage(IMG.logo, 14, 14, size - 28, size - 28);
    ctx.restore();
    ctx.save(); rtl(ctx); ctx.globalAlpha = clamp(kl * 3);
    text(ctx, 'تكسا ديكور', x - 30, y + 104, font(84, 900, DISPLAY), C.ink, 'right');
    ctx.restore();
  }
  wordLine(ctx, t, ['أسعار', 'ما', 'تتكرر'], e.w, W / 2, 560, font(142, 900, DISPLAY), C.red, 110);
  // "الكمية محدودة" stamp
  const ks = sp(t, e.stock, SPRING.bouncy);
  if (ks > 0) {
    const q = 0.07 * wobble(t - e.stock, 2.4, 5);
    ctx.save(); shake(ctx, B(t), B(e.stock), 16, 11);
    ctx.translate(W / 2, 760); ctx.rotate(-0.05); ctx.scale(lerp(1.9, 1, clamp(ks)) * (1 + q), lerp(1.9, 1, clamp(ks)) * (1 - q));
    ctx.globalAlpha = clamp(ks * 4);
    rrect(ctx, -420, -100, 840, 200, 40); ctx.fillStyle = C.red; ctx.fill();
    rtl(ctx); text(ctx, 'الكمية محدودة', 0, 42, font(124, 900, DISPLAY), C.white, 'center');
    ctx.restore();
  }
  wordLine(ctx, t, ['اطلب', 'الحين'], [e.order, e.now], W / 2, 1040, font(150, 900, DISPLAY), C.ink, 100);
  const k1 = sp(t, e.site, SPRING.snappy), k2 = sp(t, e.wa, SPRING.bouncy);
  if (k1 > 0) {
    ctx.save(); ctx.translate(W / 2, 1180); ctx.scale(k1, k1);
    rrect(ctx, -400, -70, 800, 140, 70); ctx.fillStyle = C.red; ctx.fill();
    ctx.direction = 'ltr'; text(ctx, 'texadecore.store', 0, 24, font(72, 900, DISPLAY), C.white, 'center');
    ctx.restore();
  }
  if (k2 > 0) {
    const pulse = 1 + 0.025 * Math.sin((t - e.wa) * 6.4) * P(t, e.wa + 0.4, e.wa + 0.8);
    ctx.save(); ctx.translate(W / 2, 1350); ctx.scale(k2 * pulse, k2 * pulse);
    ctx.shadowColor = 'rgba(20,120,60,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -400, -70, 800, 140, 70); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = 'transparent';
    rtl(ctx); ctx.font = font(64, 900, DISPLAY);
    const lw = ctx.measureText('واتساب ').width;
    ctx.direction = 'ltr'; ctx.font = font(72, 900, DISPLAY);
    const nw = ctx.measureText('0591409002').width, tot = lw + nw;
    text(ctx, '0591409002', -tot / 2, 24, font(72, 900, DISPLAY), C.white, 'left');
    rtl(ctx); text(ctx, 'واتساب', tot / 2, 22, font(64, 900, DISPLAY), C.white, 'right');
    ctx.restore();
  }
  // the six offers drift past underneath
  const kt = sp(t, e.in + 0.3, SPRING.gentle);
  const imgs = [IMG.w1, IMG.w2, IMG.w3, IMG.m1, IMG.m2, IMG.m3], tw = 230, gap = 26, step = tw + gap;
  const off = ((t - e.in) * 42) % step;
  ctx.save(); ctx.globalAlpha = clamp(kt * 2);
  for (let i = -1; i < 6; i++) {
    const img = imgs[((i % 6) + 6) % 6];
    card(ctx, img, i * step - off + 20, 1480 + (1 - kt) * 120, tw, 190, 28);
  }
  ctx.restore();
}

// both shots on screen: A leaves as B follows
function pushY(ctx, t, t0, len, A, Bs) {
  const p = E.inOutCubic(P(t, t0, t0 + len));
  ctx.save(); ctx.translate(0, -p * H); A(); ctx.restore();
  ctx.save(); ctx.translate(0, (1 - p) * H); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); Bs(); ctx.restore();
}
function pushX(ctx, t, t0, len, A, Bs, dir = 1) {
  const p = E.inOutCubic(P(t, t0, t0 + len));
  ctx.save(); ctx.translate(dir * p * W, 0); A(); ctx.restore();
  ctx.save(); ctx.translate(-dir * (1 - p) * W, 0); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); Bs(); ctx.restore();
}

M.film({
  fonts: [font(100, 900, DISPLAY), font(40, 700, UI)],
  samples: 8,
  images: {
    logo: 'assets/logo.png',
    coverImg: 'assets/cover.png',
    w1: 'assets/p/36090.jpg', w2: 'assets/p/35973.jpg', w3: 'assets/p/35959.jpg',
    m1: 'assets/p/36140.jpg', m2: 'assets/p/36148.jpg', m3: 'assets/p/36151.jpg',
  },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    const X = 0.36;
    const hook = () => sceneHook(ctx, t, IMG), claim = () => sceneClaim(ctx, t, IMG);
    const p1 = () => sceneProduct(ctx, t, IMG, { T: T.p1, img: IMG.w1, n: 9, was: 13, words: ['بديل', 'خشب', 'داخلي'], wt: [7.31, 7.55, 7.87], extra: { t: T.p1.bas, str: 'بس!', color: C.white } });
    const p2 = () => sceneProduct(ctx, t, IMG, { T: T.p2, img: IMG.w2, n: 19, was: 35, light: true, flip: true, words: ['بديل', 'خشب', 'مضلّع'], wt: [11.0, 11.27, 11.57] });
    const p3 = () => sceneProduct(ctx, t, IMG, { T: T.p3, img: IMG.w3, n: 45, was: 75, words: ['بديل', 'الخشب', 'السادة'], wt: [14.66, 15.04, 15.42] });
    const mar = () => sceneMarble(ctx, t, IMG), end = () => sceneEnd(ctx, t, IMG);
    const cuts = [
      [T.claim - 0.18, hook, claim, 'y'], [T.p1.in - 0.2, claim, p1, 'x', 1], [T.p2.in - 0.2, p1, p2, 'x', -1],
      [T.p3.in - 0.2, p2, p3, 'x', 1], [T.marble.in - 0.2, p3, mar, 'y'], [T.end.in - 0.2, mar, end, 'y'],
    ];
    const scenes = [hook, claim, p1, p2, p3, mar, end];
    let i = 0;
    while (i < cuts.length && t >= cuts[i][0] + X) i++;
    if (i < cuts.length && t >= cuts[i][0]) {
      const [t0, A, Bs, ax, dir] = cuts[i];
      (ax === 'y' ? pushY : pushX)(ctx, t, t0, X, A, Bs, dir);
    } else scenes[i]();
  },
});
