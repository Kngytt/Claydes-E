const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const { t } = require('../dil');

// ---------- RÜTBELER VE KAZMALAR ----------
const RUTBELER = [
  { seviye: 1, ek: 'Kullanıcısı', ekEn: 'User', emoji: '🔰' },
  { seviye: 5, ek: 'Girişkeni', ekEn: 'Go-Getter', emoji: '🥉' },
  { seviye: 10, ek: 'Çaylağı', ekEn: 'Rookie', emoji: '🥈' },
  { seviye: 15, ek: 'Ustası', ekEn: 'Master', emoji: '🥇' },
  { seviye: 20, ek: 'Profesörü', ekEn: 'Professor', emoji: '💎' },
  { seviye: 25, ek: 'Fatihi', ekEn: 'Conqueror', emoji: '👑' },
];

// Kazma numaraları (markette 1-5) bu listedeki sıraya göre verilir.
const KAZMALAR = [
  { id: 'tahta', ad: 'Tahta Kazma', adEn: 'Wooden Pickaxe', emoji: '🪵', fiyat: 500, hak: 15, kazanc: [100, 400], xp: [2, 4] },
  { id: 'tas', ad: 'Taş Kazma', adEn: 'Stone Pickaxe', emoji: '🪨', fiyat: 25000, hak: 25, kazanc: [1000, 3000], xp: [4, 6] },
  { id: 'demir', ad: 'Demir Kazma', adEn: 'Iron Pickaxe', emoji: '⛓️', fiyat: 100000, hak: 30, kazanc: [4000, 12000], xp: [6, 9] },
  { id: 'elmas', ad: 'Elmas Kazma', adEn: 'Diamond Pickaxe', emoji: '💎', fiyat: 500000, hak: 40, kazanc: [20000, 60000], xp: [8, 12] },
  { id: 'kromatik', ad: 'Kromatik Kazma', adEn: 'Chromatic Pickaxe', emoji: '🌈', fiyat: 2000000, hak: 50, kazanc: [100000, 300000], xp: [8, 14] },
];

// Ürün adını sunucu diline göre verir
const urunAdi = (urun, dil) => (dil === 'en' && urun.adEn ? urun.adEn : urun.ad);

const rutbeAdi = (r, botAdi, dil) => `${botAdi} ${dil === 'en' && r.ekEn ? r.ekEn : r.ek}`;
const rutbeBul = (seviye) => [...RUTBELER].reverse().find((r) => seviye >= r.seviye) || RUTBELER[0];
const xpGerekli = (seviye) => 100 * seviye;          // seviye -> seviye+1 için gereken XP
const seviyeOdulu = (seviye) => seviye * 2000;        // örn. 5. seviye = 10.000 coin
const rutbeOdulu = (r) => r.seviye * 5000;            // örn. 5. seviye rütbesi = 25.000 coin

const rastgele = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sayi = (n) => Number(n || 0).toLocaleString('tr-TR');
const premiumMu = (k) => Boolean(k && k.premiumBitis && new Date(k.premiumBitis) > new Date());

// Günlük ödül serisi: son ödül 48 saatten eskiyse seri bozulmuştur (0 döner)
function seriGetir(hesap, simdi = Date.now()) {
  if (!hesap || !hesap.sonGunluk) return 0;
  return simdi - new Date(hesap.sonGunluk).getTime() < 2 * 24 * 60 * 60 * 1000 ? Number(hesap.seri) || 0 : 0;
}

function sureYaz(ms, dil = 'tr') {
  const sn = Math.max(0, Math.ceil(ms / 1000));
  const sa = Math.floor(sn / 3600), dk = Math.floor((sn % 3600) / 60), s = sn % 60;
  return [sa && t(dil, 'ekn_t_h', { n: sa }), dk && t(dil, 'ekn_t_m', { n: dk }), (!sa && s) && t(dil, 'ekn_t_s', { n: s })].filter(Boolean).join(' ') || t(dil, 'ekn_t_1s');
}

// "10k", "1.5m" değil ama "10000", "10.000", "5k", "2m", "hepsi/all" kabul edilir
function miktarCoz(metin, bakiye) {
  if (metin === undefined || metin === null) return null;
  const m = String(metin).toLowerCase().replace(/[.,_\s]/g, '');
  if (['all', 'hepsi', 'tümü', 'tumu', 'allin'].includes(m)) return bakiye > 0 ? bakiye : null;
  const e = m.match(/^(\d+)(k|m|b)?$/);
  if (!e) return null;
  const n = parseInt(e[1], 10) * ({ k: 1e3, m: 1e6, b: 1e9 }[e[2]] || 1);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// ---------- VERİTABANI ----------
const hesapGetir = (userId) =>
  Kullanici.findOneAndUpdate({ userId }, { $setOnInsert: { seviye: 1 } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

// Yeterli para varsa düşer, yoksa null döner (atomik)
const coinDus = (userId, miktar) =>
  Kullanici.findOneAndUpdate({ userId, coin: { $gte: miktar } }, { $inc: { coin: -miktar } }, { returnDocument: 'after' });

const coinEkle = (userId, miktar) =>
  Kullanici.findOneAndUpdate({ userId }, { $inc: { coin: miktar } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });

// XP ekler, seviye/rütbe atlamalarını hesaplar ve ödülleri verir.
// olustur=false ise hesabı olmayan kullanıcı için kayıt açılmaz (veritabanında yer kazanmak için) ve null döner.
async function xpEkle(userId, xp, olustur = true) {
  let k = await Kullanici.findOneAndUpdate(
    { userId }, { $inc: { xp } },
    olustur ? { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true } : { returnDocument: 'after' }
  );
  if (!k) return null;
  const eskiSeviye = k.seviye;
  let seviye = k.seviye, kalanXp = k.xp, odulToplam = 0;
  const seviyeler = [];

  while (kalanXp >= xpGerekli(seviye)) {
    kalanXp -= xpGerekli(seviye);
    const eski = seviye;
    seviye++;
    const odul = seviyeOdulu(seviye);
    odulToplam += odul;
    seviyeler.push({ eski, yeni: seviye, odul });
  }

  // Atlanan her rütbenin ödülü verilir (birden çok seviye birden atlansa bile)
  let rutbeAtladi = null;
  const gecilen = RUTBELER.filter((r) => r.seviye > eskiSeviye && r.seviye <= seviye && r.seviye > 1);
  if (gecilen.length > 0) {
    const odul = gecilen.reduce((a, r) => a + rutbeOdulu(r), 0);
    odulToplam += odul;
    rutbeAtladi = { rutbe: gecilen[gecilen.length - 1], odul };
  }

  if (seviyeler.length > 0) {
    k = await Kullanici.findOneAndUpdate({ userId }, { $set: { xp: kalanXp, seviye }, $inc: { coin: odulToplam } }, { returnDocument: 'after' });
  }
  return { k, seviyeler, rutbeAtladi };
}

// Seviye / rütbe atlama bildirimini kanala gönderir
async function seviyeBildir(client, channel, user, sonuc, tr, dil = tr.dil || 'tr') {
  if (!sonuc.seviyeler.length) return;
  const botAdi = client.user.username;
  const son = sonuc.seviyeler[sonuc.seviyeler.length - 1];
  const odulSeviye = sonuc.seviyeler.reduce((a, s) => a + s.odul, 0);

  const embedler = [
    new EmbedBuilder()
      .setColor('#3498DB')
      .setAuthor({ name: `${botAdi} | ${tr('lvl_title')}`, iconURL: client.user.displayAvatarURL() })
      .setDescription(`• ${tr('lvl_desc', { user: `${user}` }).replace('\n', '\n• ')}`)
      .addFields(
        { name: `• ${tr('lbl_name')}`, value: user.username, inline: false },
        { name: `• ${tr('lbl_level')}`, value: `${son.yeni}`, inline: false },
        { name: `• ${tr('lbl_reward')}`, value: `${sayi(odulSeviye)} 🪙`, inline: false }
      )
      .setFooter({ text: tr('lvl_footer', { tag: user.tag }) }),
  ];

  if (sonuc.rutbeAtladi) {
    embedler.push(
      new EmbedBuilder()
        .setColor('#3498DB')
        .setAuthor({ name: `${botAdi} | ${tr('rank_title')}`, iconURL: client.user.displayAvatarURL() })
        .setDescription(`• ${tr('rank_desc', { seviye: son.yeni })}`)
        .addFields(
          { name: `${sonuc.rutbeAtladi.rutbe.emoji} ${tr('lbl_new_rank')}`, value: rutbeAdi(sonuc.rutbeAtladi.rutbe, botAdi, dil), inline: false },
          { name: `🎁 ${tr('lbl_rank_reward')}`, value: `${sayi(sonuc.rutbeAtladi.odul)} 🪙`, inline: false }
        )
        .setFooter({ text: tr('lvl_footer', { tag: user.tag }) })
    );
  }
  await channel.send({ embeds: embedler }).catch(() => {});
}

// Sohbet XP'si (kullanıcı başına 60 sn'de bir). Sadece hesabı olan kullanıcılara verilir:
// herkes için otomatik kayıt açılmadığı için veritabanı şişmez. Hesap, ilk ekonomi komutuyla (örn. param) açılır.
const xpZamani = new Map();
async function mesajXp(client, message, config) {
  const id = message.author.id;
  const simdi = Date.now();
  if ((xpZamani.get(id) || 0) > simdi - 60000) return;
  xpZamani.set(id, simdi);
  if (xpZamani.size > 5000) xpZamani.clear();

  const sonuc = await xpEkle(id, rastgele(5, 12), false);
  if (!sonuc) return;
  await seviyeBildir(client, message.channel, message.author, sonuc, config.t || ((k, v) => t('tr', k, v)), config.dil || 'tr');
}

function rozet(k, tr) {
  if (premiumMu(k)) return tr('badge_premium');
  if (k.seviye >= 25) return tr('badge_legend');
  return tr('badge_user');
}

module.exports = {
  RUTBELER, KAZMALAR, urunAdi, rutbeAdi, rutbeBul, xpGerekli, seviyeOdulu, rutbeOdulu,
  rastgele, sayi, premiumMu, seriGetir, sureYaz, miktarCoz, hesapGetir, coinDus, coinEkle, xpEkle, seviyeBildir, mesajXp, rozet,
};
