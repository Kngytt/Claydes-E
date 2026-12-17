const { createCanvas, loadImage } = require('@napi-rs/canvas');

// Micup'ta avatarlar farklı CDN'de olabildiği için birkaç adres denenir (ship.js ile aynı mantık)
async function avatarYukle(url) {
  if (!url) return null;
  const adaylar = [
    url.replace('cdn.discordapp.com', 'media.micup.gg'),
    url.replace('cdn.discordapp.com', 'cdn.micup.gg'),
    url,
  ];
  for (const aday of adaylar) {
    try { return await loadImage(aday); } catch (e) { /* sıradaki adres */ }
  }
  return null;
}

// ---------- CRASH GRAFİĞİ ----------
// noktalar: [{ t: saniye, m: çarpan }], carpan: son çarpan, cokti: true => "CRASHED!"
function crashGrafigi({ noktalar, carpan, cokti }) {
  const W = 800, H = 500;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b0b0e';
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 28); ctx.fill();

  const sol = 70, sag = W - 40, ust = 40, alt = H - 60;
  const yMax = Math.max(2, Math.ceil(carpan * 1.25));
  const tMax = Math.max(5, noktalar[noktalar.length - 1]?.t || 5);
  const x = (t) => sol + (t / tMax) * (sag - sol);
  const y = (m) => alt - ((m - 1) / (yMax - 1)) * (alt - ust);

  // Izgara ve eksen yazıları
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'right';
  ctx.strokeStyle = '#2a2a33';
  ctx.setLineDash([4, 6]);
  for (let i = 0; i <= 5; i++) {
    const m = 1 + ((yMax - 1) * i) / 5;
    ctx.beginPath(); ctx.moveTo(sol, y(m)); ctx.lineTo(sag, y(m)); ctx.stroke();
    ctx.fillStyle = '#7a7a86';
    ctx.fillText(`${m.toFixed(1)}x`, sol - 10, y(m) + 5);
  }
  ctx.setLineDash([]);

  const renk = cokti ? '#ef6b6b' : '#4ade80';

  // Eğri ve altındaki dolgu
  if (noktalar.length > 1) {
    ctx.beginPath();
    noktalar.forEach((n, i) => (i === 0 ? ctx.moveTo(x(n.t), y(n.m)) : ctx.lineTo(x(n.t), y(n.m))));
    ctx.strokeStyle = renk; ctx.lineWidth = 4; ctx.stroke();

    const son = noktalar[noktalar.length - 1];
    ctx.lineTo(x(son.t), alt); ctx.lineTo(x(0), alt); ctx.closePath();
    ctx.fillStyle = cokti ? 'rgba(239,107,107,0.12)' : 'rgba(74,222,128,0.12)';
    ctx.fill();

    ctx.beginPath(); ctx.arc(x(son.t), y(son.m), 7, 0, Math.PI * 2);
    ctx.fillStyle = '#0b0b0e'; ctx.fill(); ctx.strokeStyle = renk; ctx.lineWidth = 3; ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = renk;
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(`${carpan.toFixed(2)}x`, W / 2, H / 2 - 10);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#9a9aa6';
  ctx.fillText(cokti ? 'CRASHED!' : 'CASHED OUT', W / 2, H / 2 + 30);

  return canvas.toBuffer('image/png');
}

// ---------- XOX SONUÇ GÖRSELİ ----------
// tahta: 9 elemanlı dizi ('X' | 'O' | null)
async function xoxGorseli({ tahta, oyuncuX, oyuncuO, siradaki, kazanan }) {
  const W = 900, H = 520;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const arka = ctx.createLinearGradient(0, 0, W, H);
  arka.addColorStop(0, '#2b1d5e'); arka.addColorStop(1, '#4a2f8f');
  ctx.fillStyle = arka; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 32); ctx.fill();

  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 44px serif';
  ctx.fillText('TIC TAC TOE', W / 2, 62);

  // Tahta
  const bx = 300, by = 110, hucre = 100;
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(bx - 10, by - 10, hucre * 3 + 20, hucre * 3 + 20, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx + i * hucre, by); ctx.lineTo(bx + i * hucre, by + 3 * hucre); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + i * hucre); ctx.lineTo(bx + 3 * hucre, by + i * hucre); ctx.stroke();
  }
  ctx.setLineDash([]);
  tahta.forEach((h, i) => {
    if (!h) return;
    const cx = bx + (i % 3) * hucre + hucre / 2, cy = by + Math.floor(i / 3) * hucre + hucre / 2;
    if (h === 'X') {
      ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 24, cy - 24); ctx.lineTo(cx + 24, cy + 24); ctx.moveTo(cx + 24, cy - 24); ctx.lineTo(cx - 24, cy + 24); ctx.stroke();
    } else {
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke();
    }
  });

  // Oyuncular
  async function oyuncuCiz(o, cx, isaret, aktif) {
    const cy = 215, r = 46;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    const img = await avatarYukle(o.avatar);
    if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    else { ctx.fillStyle = '#6d5bd0'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = aktif ? '#facc15' : 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px serif'; ctx.textAlign = 'center';
    ctx.fillText((o.ad || '?').slice(0, 14), cx, cy + r + 34);
    ctx.fillStyle = isaret === 'X' ? '#ff5fa2' : '#38bdf8'; ctx.font = 'bold 34px sans-serif';
    ctx.fillText(isaret, cx, cy + r + 76);
  }
  await oyuncuCiz(oyuncuX, 140, 'X', siradaki === 'X' && !kazanan);
  await oyuncuCiz(oyuncuO, W - 140, 'O', siradaki === 'O' && !kazanan);

  if (kazanan) {
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 36px serif'; ctx.textAlign = 'center';
    ctx.fillText(`🏆 ${kazanan}`.replace('🏆 ', 'WINNER: '), W / 2, H - 50);
  }
  return canvas.toBuffer('image/png');
}


// ---------- HESAP PROFİL KARTI ----------
// Tek renk (mor) tema. Emoji kullanılmaz: tüm ikonlar çizimdir, sunucuda emoji fontu olmasa da bozulmaz.
const FONT = 'sans-serif';
const sayi = (n) => Number(n || 0).toLocaleString('tr-TR');
const TEMA = { zemin: '#0b1020', bg: ['#0b1020', '#141a3a', '#2a1b4d'], g1: 'rgba(99,102,241,.38)', g2: 'rgba(236,72,153,.22)', a: '#6366f1', b: '#ec4899', soft: '#a5b4fc', ring: ['#a5b4fc', '#f0abfc', '#67e8f9'] };
const kisa = (n) => { n = Number(n); const f = (v, e) => (Math.round(v * 10) / 10).toLocaleString('tr-TR') + ' ' + e;
  if (n >= 1e9) return f(n / 1e9, 'Mr'); if (n >= 1e6) return f(n / 1e6, 'Mn'); if (n >= 1e4) return f(n / 1e3, 'Bin'); return sayi(n); };
function ikonAlev(c, x, y, r, renk, ic) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r);
  c.bezierCurveTo(x + r * 0.2, y - r * 0.5, x + r * 0.95, y - r * 0.2, x + r * 0.85, y + r * 0.35);
  c.bezierCurveTo(x + r * 0.75, y + r * 0.95, x - r * 0.75, y + r * 0.95, x - r * 0.85, y + r * 0.3);
  c.bezierCurveTo(x - r * 0.9, y - r * 0.1, x - r * 0.45, y - r * 0.35, x - r * 0.3, y - r * 0.7);
  c.bezierCurveTo(x - r * 0.1, y - r * 0.6, x - r * 0.05, y - r * 0.85, x, y - r); c.fill();
  c.fillStyle = ic; c.beginPath(); c.moveTo(x, y + r * 0.1);
  c.bezierCurveTo(x + r * 0.45, y + r * 0.3, x + r * 0.4, y + r * 0.75, x, y + r * 0.78);
  c.bezierCurveTo(x - r * 0.4, y + r * 0.75, x - r * 0.45, y + r * 0.3, x, y + r * 0.1); c.fill();
}
function ikonKupa(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x - r * 0.65, y - r * 0.8); c.lineTo(x + r * 0.65, y - r * 0.8);
  c.lineTo(x + r * 0.5, y + r * 0.05); c.quadraticCurveTo(x + r * 0.3, y + r * 0.5, x, y + r * 0.5);
  c.quadraticCurveTo(x - r * 0.3, y + r * 0.5, x - r * 0.5, y + r * 0.05); c.closePath(); c.fill();
  c.strokeStyle = renk; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x - r * 0.68, y - r * 0.4, r * 0.3, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
  c.beginPath(); c.arc(x + r * 0.68, y - r * 0.4, r * 0.3, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
  c.fillRect(x - r * 0.1, y + r * 0.4, r * 0.2, r * 0.3); c.fillRect(x - r * 0.45, y + r * 0.7, r * 0.9, r * 0.2);
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

function ikonCoin(c, x, y, r) {
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#f59e0b');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,53,15,.55)'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.72, 0, 7); c.stroke();
  c.fillStyle = 'rgba(120,53,15,.8)'; c.font = `bold ${r * 1.05}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('C', x, y + r * 0.04);
}
function ikonYildiz(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rad = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  c.closePath(); c.fill();
}
function ikonKalp(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.35);
  c.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); c.fill();
}
function ikonKalkan(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.85, y - r * 0.6); c.lineTo(x + r * 0.7, y + r * 0.35);
  c.quadraticCurveTo(x + r * 0.4, y + r * 0.8, x, y + r); c.quadraticCurveTo(x - r * 0.4, y + r * 0.8, x - r * 0.7, y + r * 0.35);
  c.lineTo(x - r * 0.85, y - r * 0.6); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * 0.14; c.beginPath(); c.moveTo(x - r * 0.32, y); c.lineTo(x - r * 0.05, y + r * 0.3); c.lineTo(x + r * 0.38, y - r * 0.28); c.stroke();
}
function ikonTac(c, x, y, r, renk) {
  c.fillStyle = renk; c.beginPath(); c.moveTo(x - r, y + r * 0.6); c.lineTo(x - r, y - r * 0.5); c.lineTo(x - r * 0.45, y); c.lineTo(x, y - r * 0.8);
  c.lineTo(x + r * 0.45, y); c.lineTo(x + r, y - r * 0.5); c.lineTo(x + r, y + r * 0.6); c.closePath(); c.fill();
}

async function hesapKarti({ user, hesap, botAdi, tr, dil, eko, sira, coinSira, seri }) {
  const T = TEMA;
  const en = dil === 'en';
  const buyuk = (s) => String(s).toLocaleUpperCase(en ? 'en' : 'tr');
  const premium = eko.premiumMu(hesap);
  const rutbe = eko.rutbeAdi(eko.rutbeBul(hesap.seviye), botAdi, dil);
  const tarih = new Date().toLocaleDateString(en ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
  const kisaSayi = true;
  const avatar = await avatarYukle(user.displayAvatarURL({ extension: 'png', size: 256 }));
  const W = 1000, H = 660; const cv = createCanvas(W, H); const c = cv.getContext('2d');
  // Zemin
  const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, T.bg[0]); bg.addColorStop(0.55, T.bg[1]); bg.addColorStop(1, T.bg[2]);
  c.fillStyle = bg; rr(c, 0, 0, W, H, 34); c.fill();
  c.save(); rr(c, 0, 0, W, H, 34); c.clip();
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  glow(880, 60, 360, T.g1); glow(60, 640, 340, T.g2); glow(520, 330, 260, 'rgba(56,189,248,.07)');
  c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y <= H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.restore();
  const kenar = c.createLinearGradient(0, 0, W, H); kenar.addColorStop(0, T.soft + 'a6'); kenar.addColorStop(1, T.b + '59');
  c.strokeStyle = kenar; c.lineWidth = 2; rr(c, 1, 1, W - 2, H - 2, 33); c.stroke();

  // Avatar
  const ax = 140, ay = 142, ar = 76;
  glow(ax, ay, 150, T.g1);
  const halka = c.createLinearGradient(ax - ar, ay - ar, ax + ar, ay + ar); halka.addColorStop(0, T.ring[0]); halka.addColorStop(0.5, T.ring[1]); halka.addColorStop(1, T.ring[2]);
  c.fillStyle = halka; c.beginPath(); c.arc(ax, ay, ar + 7, 0, 7); c.fill();
  c.fillStyle = T.zemin; c.beginPath(); c.arc(ax, ay, ar + 2, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(ax, ay, ar - 2, 0, 7); c.clip();
  if (avatar) c.drawImage(avatar, ax - ar, ay - ar, ar * 2, ar * 2); else { c.fillStyle = '#6366f1'; c.fillRect(ax - ar, ay - ar, ar * 2, ar * 2); }
  c.restore();
  // Seviye rozeti
  const bx = ax + 56, by = ay + 60;
  const rg = c.createLinearGradient(bx - 30, by - 30, bx + 30, by + 30); rg.addColorStop(0, T.a); rg.addColorStop(1, T.b);
  c.fillStyle = T.zemin; c.beginPath(); c.arc(bx, by, 33, 0, 7); c.fill();
  c.fillStyle = rg; c.beginPath(); c.arc(bx, by, 28, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `bold 11px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(buyuk(tr('card_lv_short')).replace('.', ''), bx, by - 7);
  c.fillStyle = '#fff'; c.font = `bold 23px ${FONT}`; c.fillText(String(hesap.seviye), bx, by + 15);

  // Ad + rozetler
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#fff'; c.font = `bold 46px ${FONT}`; c.fillText(user.username.slice(0, 20), 258, 112);
  c.fillStyle = T.soft; c.font = `20px ${FONT}`; c.fillText(`@${user.username}  ·  ${botAdi} ${tr('acc_title')}`, 260, 146);
  const pill = (x, y, metin, a, b, yazi, ikon) => {
    c.font = `bold 16px ${FONT}`; const w = c.measureText(metin).width + 52;
    const g = c.createLinearGradient(x, y, x + w, y); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; rr(c, x, y, w, 34, 17); c.fill();
    ikon(x + 22, y + 17); c.fillStyle = yazi; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(metin, x + 38, y + 18.5); c.textBaseline = 'alphabetic';
    return w;
  };
  let px = 260;
  if (premium) px += pill(px, 168, buyuk(tr('lbl_premium')), '#fcd34d', '#f59e0b', '#451a03', (x, y) => ikonTac(c, x, y, 8, '#451a03')) + 12;
  px += pill(px, 168, rutbe, T.a + '8c', T.b + '73', '#fff', (x, y) => ikonKalkan(c, x, y, 9, '#e0e7ff')) + 12;
  if (seri) pill(px, 168, tr('card_streak', { n: seri }), '#fb923c', '#ef4444', '#fff', (x, y) => ikonAlev(c, x, y, 9, '#fff7ed', '#fdba74'));

  // Coin hero kartı (sağ üst)
  const hx = 640, hy = 36, hw = 310, hh = 112;
  const hg = c.createLinearGradient(hx, hy, hx + hw, hy + hh); hg.addColorStop(0, 'rgba(251,191,36,.20)'); hg.addColorStop(1, 'rgba(251,191,36,.05)');
  c.fillStyle = hg; rr(c, hx, hy, hw, hh, 22); c.fill(); c.strokeStyle = 'rgba(251,191,36,.45)'; c.lineWidth = 1.5; rr(c, hx, hy, hw, hh, 22); c.stroke();
  ikonCoin(c, hx + 48, hy + hh / 2, 28);
  c.fillStyle = '#fde68a'; c.font = `15px ${FONT}`; c.textAlign = 'left'; c.fillText(buyuk(tr('card_balance')), hx + 92, hy + 34);
  c.fillStyle = '#fff'; let fs = 38; c.font = `bold ${fs}px ${FONT}`; const cm = kisaSayi ? kisa(hesap.coin) : sayi(hesap.coin);
  while (c.measureText(cm).width > hw - 108 && fs > 20) { fs -= 2; c.font = `bold ${fs}px ${FONT}`; }
  c.fillText(cm, hx + 92, hy + 75);
  if (kisaSayi && cm !== sayi(hesap.coin)) { c.fillStyle = 'rgba(253,230,138,.7)'; c.font = `14px ${FONT}`; c.fillText(sayi(hesap.coin), hx + 92, hy + 98); }

  // 3 istatistik kartı
  const kartlar = [
    { et: buyuk(tr('card_global_rank')), deger: '#' + sira, alt: tr('card_coin_rank', { n: coinSira }), renk: ['#fbbf24', '#f59e0b'], ikon: (x, y) => ikonKupa(c, x, y, 17, '#fffbeb') },
    { et: buyuk(tr('lbl_pop')), deger: kisaSayi ? kisa(hesap.populerlik) : sayi(hesap.populerlik), renk: ['#f472b6', '#ec4899'], ikon: (x, y) => ikonKalp(c, x, y, 14, '#fbcfe8') },
    { et: buyuk(tr('lbl_rank')), deger: rutbe, renk: ['#22d3ee', '#0ea5e9'], ikon: (x, y) => ikonKalkan(c, x, y, 17, '#cffafe') },
  ];
  const kw = 285, kg = 22, ky = 230;
  kartlar.forEach((k, i) => {
    const x = 50 + i * (kw + kg);
    c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, x, ky, kw, 104, 20); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 1; rr(c, x, ky, kw, 104, 20); c.stroke();
    const g = c.createLinearGradient(x, ky, x, ky + 104); g.addColorStop(0, k.renk[0]); g.addColorStop(1, k.renk[1]);
    c.fillStyle = g; rr(c, x + 18, ky + 22, 52, 52, 16); c.fill(); k.ikon(x + 44, ky + 48);
    c.fillStyle = '#a5b4fc'; c.font = `14px ${FONT}`; c.textAlign = 'left'; c.fillText(k.et, x + 86, ky + 42);
    c.fillStyle = '#fff'; let f2 = 28; c.font = `bold ${f2}px ${FONT}`;
    while (c.measureText(k.deger).width > kw - 106 && f2 > 16) { f2 -= 1; c.font = `bold ${f2}px ${FONT}`; }
    c.fillText(k.deger, x + 86, ky + 80);
    if (k.alt) { const w = c.measureText(k.deger).width; c.fillStyle = '#94a3b8'; c.font = `16px ${FONT}`; c.fillText(k.alt, x + 86 + w + 12, ky + 80); }
  });

  // XP bölümü
  const gerek = eko.xpGerekli(hesap.seviye), xp = Math.max(0, Number(hesap.xp) || 0), oran = Math.max(0, Math.min(1, xp / gerek));
  const bxp = 50, byp = 400, bw = 900;
  c.fillStyle = '#fff'; c.font = `bold 20px ${FONT}`; c.textAlign = 'left'; c.fillText(`${tr('lbl_level')} ${hesap.seviye}`, bxp, byp);
  c.textAlign = 'right'; c.fillStyle = T.soft; c.fillText(`${tr('lbl_level')} ${hesap.seviye + 1}`, bxp + bw, byp);
  c.textAlign = 'center'; c.fillStyle = '#e0e7ff'; c.font = `17px ${FONT}`; c.fillText(`${sayi(xp)} / ${sayi(gerek)} XP  ·  ${en ? Math.round(oran * 100) + '%' : '%' + Math.round(oran * 100)}`, bxp + bw / 2, byp);
  c.fillStyle = 'rgba(255,255,255,.10)'; rr(c, bxp, byp + 16, bw, 26, 13); c.fill();
  const dolu = Math.max(26, bw * oran);
  const xg = c.createLinearGradient(bxp, 0, bxp + bw, 0); xg.addColorStop(0, T.a); xg.addColorStop(1, T.b);
  c.save(); c.shadowColor = T.b; c.shadowBlur = 18; c.fillStyle = xg; rr(c, bxp, byp + 16, dolu, 26, 13); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)'; rr(c, bxp + 8, byp + 20, Math.max(0, dolu - 16), 7, 3.5); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(bxp + dolu - 13, byp + 29, 6, 0, 7); c.fill();
  c.textAlign = 'left'; c.fillStyle = '#94a3b8'; c.font = `15px ${FONT}`; c.fillText(tr('card_xp_left', { n: sayi(Math.max(0, gerek - xp)) }), bxp, byp + 66);

  // Rütbe yolu
  const AD = en ? ['User', 'Go-Getter', 'Rookie', 'Master', 'Professor', 'Conqueror'] : ['Kullanıcı', 'Girişken', 'Çaylak', 'Usta', 'Profesör', 'Fatih'];
  const yol = eko.RUTBELER.map((r, i) => ({ s: r.seviye, ad: AD[i] || '' }));
  const ry = 545, x0 = 100, x1 = 900, adim = (x1 - x0) / (yol.length - 1);
  c.fillStyle = '#cbd5e1'; c.font = `bold 15px ${FONT}`; c.textAlign = 'left'; c.fillText(buyuk(tr('card_path')), 50, 500);
  let mevcut = 0; yol.forEach((r, i) => { if (hesap.seviye >= r.s) mevcut = i; });
  const ilerleme = mevcut + (mevcut < yol.length - 1 ? (hesap.seviye - yol[mevcut].s) / (yol[mevcut + 1].s - yol[mevcut].s) : 0);
  c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, ry); c.lineTo(x1, ry); c.stroke();
  const yg = c.createLinearGradient(x0, 0, x1, 0); yg.addColorStop(0, T.a); yg.addColorStop(1, T.b);
  c.strokeStyle = yg; c.beginPath(); c.moveTo(x0, ry); c.lineTo(x0 + adim * ilerleme, ry); c.stroke();
  yol.forEach((r, i) => {
    const x = x0 + i * adim, gecti = i <= mevcut, simdi = i === mevcut;
    if (simdi) { glow(x, ry, 42, T.b + '80'); }
    c.fillStyle = gecti ? '#fff' : T.bg[1]; c.beginPath(); c.arc(x, ry, simdi ? 13 : 10, 0, 7); c.fill();
    c.strokeStyle = gecti ? T.b : 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.arc(x, ry, simdi ? 13 : 10, 0, 7); c.stroke();
    c.textAlign = 'center'; c.fillStyle = gecti ? '#fff' : '#94a3b8'; c.font = `${simdi ? 'bold ' : ''}15px ${FONT}`; c.fillText(r.ad, x, ry + 38);
    c.fillStyle = '#64748b'; c.font = `13px ${FONT}`; c.fillText(`${tr('card_lv_short')} ${r.s}`, x, ry - 22);
  });
  // alt bilgi
  c.textAlign = 'right'; c.fillStyle = 'rgba(148,163,184,.8)'; c.font = `14px ${FONT}`; c.fillText(`${botAdi}  ·  ${tarih}`, 950, 640);
  return cv.toBuffer('image/png');
}

module.exports = { avatarYukle, crashGrafigi, xoxGorseli, hesapKarti };
