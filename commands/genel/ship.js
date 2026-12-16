const { createCanvas, loadImage } = require('@napi-rs/canvas');

const yorum = (y, tr) => tr(
  y === 100 ? 'gen_ship_r_6' :
  y < 20 ? 'gen_ship_c_0' :
  y < 40 ? 'gen_ship_c_1' :
  y < 60 ? 'gen_ship_c_2' :
  y < 80 ? 'gen_ship_c_3' : 'gen_ship_c_4'
);

// Kalp çizim fonksiyonu
function kalp(ctx, x, y, s, renk) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  ctx.fillStyle = renk;
  ctx.fill();
}

// YENİ: Kral Tacı Çizim Fonksiyonu
function tacCiz(ctx, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - size, y + size * 0.5); // Sol alt
  ctx.lineTo(x - size * 1.2, y - size * 0.8); // Sol tepe
  ctx.lineTo(x - size * 0.5, y); // Sol iç çukur
  ctx.lineTo(x, y - size); // Orta tepe
  ctx.lineTo(x + size * 0.5, y); // Sağ iç çukur
  ctx.lineTo(x + size * 1.2, y - size * 0.8); // Sağ tepe
  ctx.lineTo(x + size, y + size * 0.5); // Sağ alt
  ctx.closePath();
  
  // Altın rengi ve kenar çizgisi
  ctx.fillStyle = '#FFD700'; 
  ctx.fill();
  ctx.strokeStyle = '#B8860B'; 
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Taçın üstündeki küçük daireler (mücevherler)
  ctx.fillStyle = '#FF4500';
  ctx.beginPath(); ctx.arc(x - size * 1.2, y - size * 0.8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - size, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + size * 1.2, y - size * 0.8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// YENİ: Parıltı / Yıldız Çizim Fonksiyonu
function yildizCiz(ctx, x, y, size, color) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function kutu(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

async function avatarYukle(url) {
  const adaylar = [
    url.replace('cdn.discordapp.com', 'media.micup.gg'),
    url.replace('cdn.discordapp.com', 'cdn.micup.gg'),
    url,
  ];
  for (const aday of adaylar) {
    try {
      return await loadImage(aday);
    } catch (e) {}
  }
  return null;
}

async function shipKarti(a, b, yuzde, tr) {
  const canvas = createCanvas(960, 540);
  const ctx = canvas.getContext('2d');

  // Arka plan
  const arka = ctx.createRadialGradient(480, 270, 40, 480, 270, 560);
  arka.addColorStop(0, '#9c1630');
  arka.addColorStop(1, '#40040f');
  ctx.fillStyle = arka;
  ctx.fillRect(0, 0, 960, 540);

  // Arka plan süslemeleri (Kalpler ve Yıldızlar)
  for (const [x, y, s] of [[110, 60, 18], [320, 475, 12], [650, 70, 14], [860, 480, 20], [480, 475, 18]]) {
    kalp(ctx, x, y, s, '#ff8fa355');
  }
  // Yıldız parıltıları
  yildizCiz(ctx, 150, 200, 8, '#ffffff80');
  yildizCiz(ctx, 800, 350, 10, '#ffffff80');
  yildizCiz(ctx, 350, 100, 6, '#ffffff60');
  yildizCiz(ctx, 600, 450, 7, '#ffffff60');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Kişilerin Çizimi
  for (const [kisi, x] of [[a, 205], [b, 755]]) {
    
    // İsim etiketi
    kutu(ctx, x - 125, 100, 250, 48, 24);
    ctx.fillStyle = '#00000040';
    ctx.fill();
    ctx.strokeStyle = '#ff5c74';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(kisi.ad.slice(0, 16), x, 125);

    // YENİ: İsim etiketinin üstüne taç ekle
    tacCiz(ctx, x, 80, 12); 

    // Avatar Çizimi
    const img = await avatarYukle(kisi.avatar);
    ctx.save();
    kutu(ctx, x - 125, 170, 250, 250, 30);
    ctx.clip();
    if (img) {
      ctx.drawImage(img, x - 125, 170, 250, 250);
    } else {
      ctx.fillStyle = '#6d0c20';
      ctx.fillRect(x - 125, 170, 250, 250);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 100px sans-serif';
      ctx.fillText(kisi.ad.charAt(0).toUpperCase(), x, 295);
    }
    ctx.restore();

    // Avatar Çerçevesi
    ctx.save();
    ctx.shadowColor = '#ff4d6d';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#ff5c74';
    ctx.lineWidth = 7;
    kutu(ctx, x - 125, 170, 250, 250, 30);
    ctx.stroke();
    ctx.restore();
  }

  // Merkezdeki Yüzde Halkası
  ctx.lineCap = 'round';
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#2d020a99';
  ctx.beginPath();
  ctx.arc(480, 295, 115, 0, Math.PI * 2);
  ctx.stroke();
  
  if (yuzde > 0) {
    ctx.strokeStyle = '#ff5c74';
    ctx.beginPath();
    ctx.arc(480, 295, 115, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * yuzde) / 100);
    ctx.stroke();
  }
  
  kalp(ctx, 480, 175, 34, '#ff7d90');

  // Yüzde Metni
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(tr('gen_ship_pct', { p: yuzde }), 480, 285);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(yorum(yuzde, tr), 480, 340);

  return canvas.toBuffer('image/png');
}

const bekleyenler = new Set(); 

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const kisiler = [...message.content.matchAll(/<@!?(\d+)>/g)]
    .map((m) => message.mentions.users.get(m[1]))
    .filter(Boolean);

  if (!kisiler.length) {
    return message.reply(tr('gen_ship_usage', { p: config.prefix }));
  }

  const [u1, u2] = kisiler.length > 1 ? kisiler : [message.author, kisiler[0]];
  
  if (u1.id === u2.id) {
    const yalnizlikMesajlari = [0, 1, 2, 3].map((n) => tr(`gen_ship_self_${n}`));
    const rastgeleMesaj = yalnizlikMesajlari[Math.floor(Math.random() * yalnizlikMesajlari.length)];
    return message.reply(rastgeleMesaj);
  }

  if (bekleyenler.has(message.author.id)) return;
  bekleyenler.add(message.author.id);
  setTimeout(() => bekleyenler.delete(message.author.id), 5000);

  const bilgi = (u) => ({
    ad: u.username,
    avatar: u.displayAvatarURL({ extension: 'png', size: 256 }),
  });
  
  const yuzde = Math.floor(Math.random() * 101);
  const png = await shipKarti(bilgi(u1), bilgi(u2), yuzde, tr);

  const tepkiNo = yuzde <= 10 ? 0 : yuzde <= 25 ? 1 : yuzde <= 40 ? 2 : yuzde <= 60 ? 3 : yuzde <= 80 ? 4 : yuzde < 100 ? 5 : 6;
  const tepkiMetni = tr(`gen_ship_r_${tepkiNo}`);

  await message.reply({
    content: tr('gen_ship_line', { a: u1.username, b: u2.username, yorum: tepkiMetni }),
    files: [{ attachment: png, name: 'ship.png' }],
  });
};