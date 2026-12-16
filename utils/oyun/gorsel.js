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
async function hesapKarti({ user, hesap, botAdi, tr, dil, eko }) {
  const W = 1000, H = 620;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#111827');
  bg.addColorStop(1, '#312e81');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 32); ctx.fill();

  // Arka plan dekoru
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.beginPath(); ctx.arc(900, 80, 220, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(80, 590, 180, 0, Math.PI * 2); ctx.fill();

  const avatar = await avatarYukle(user.displayAvatarURL({ extension: 'png', size: 256 }));
  ctx.save();
  ctx.beginPath(); ctx.arc(145, 145, 78, 0, Math.PI * 2); ctx.clip();
  if (avatar) ctx.drawImage(avatar, 67, 67, 156, 156);
  else { ctx.fillStyle = '#6366f1'; ctx.fillRect(67, 67, 156, 156); }
  ctx.restore();
  ctx.strokeStyle = '#a5b4fc'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(145, 145, 82, 0, Math.PI * 2); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(user.username.slice(0, 24), 260, 125);
  ctx.fillStyle = '#c7d2fe';
  ctx.font = '22px sans-serif';
  ctx.fillText(`${botAdi} • ${tr('acc_title')}`, 262, 165);

  const premium = eko.premiumMu(hesap);
  ctx.fillStyle = premium ? '#fbbf24' : '#94a3b8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(premium ? tr('active') : tr('inactive'), 262, 205);

  const fields = [
    { label: tr('lbl_coin'), value: `${eko.sayi(hesap.coin)} 🪙`, x: 65, y: 300 },
    { label: tr('lbl_level'), value: `${hesap.seviye}`, x: 530, y: 300 },
    { label: tr('lbl_pop'), value: eko.sayi(hesap.populerlik), x: 65, y: 440 },
    { label: tr('lbl_rank'), value: eko.rutbeAdi(eko.rutbeBul(hesap.seviye), botAdi, dil), x: 530, y: 440 },
  ];
  for (const f of fields) {
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath(); ctx.roundRect(f.x, f.y - 58, 405, 105, 18); ctx.fill();
    ctx.fillStyle = '#a5b4fc'; ctx.font = '20px sans-serif'; ctx.fillText(f.label, f.x + 22, f.y - 18);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px sans-serif'; ctx.fillText(String(f.value).slice(0, 24), f.x + 22, f.y + 20);
  }

  const xp = Math.max(0, Number(hesap.xp) || 0);
  const gereken = eko.xpGerekli(hesap.seviye);
  const oran = Math.max(0, Math.min(1, xp / gereken));
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(65, 555, 870, 18, 9); ctx.fill();
  ctx.fillStyle = '#818cf8';
  ctx.beginPath(); ctx.roundRect(65, 555, Math.max(18, 870 * oran), 18, 9); ctx.fill();
  ctx.fillStyle = '#e0e7ff'; ctx.font = '17px sans-serif';
  ctx.fillText(`${tr('lbl_xp')}: ${eko.sayi(xp)} / ${eko.sayi(gereken)} XP`, 65, 535);
  ctx.textAlign = 'right';
  ctx.fillText(tr('used_footer', { tag: user.tag || user.username }), 935, 600);
  return canvas.toBuffer('image/png');
}

module.exports = { avatarYukle, crashGrafigi, xoxGorseli, hesapKarti };
