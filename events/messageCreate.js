const { EmbedBuilder } = require('discord.js');
const Sunucu = require('../models/Sunucu');
const Oyun = require('../models/Oyun');
const { ALIAS, ALIAS_ARGS } = require('../utils/core/alias');
const { oku: kapaliOku } = require('../utils/core/kapaliKomutlar');
const { normalize } = require('../utils/core/yardimci');
const { tdkdeVarMi } = require('../utils/oyun/tdk');
const { t, dilSec } = require('../utils/dil');
const eko = require('../utils/ekonomi/ekonomi');
const ekOyunlar = require('../utils/oyun/ekOyunlar');

// Komutlar arası kısa bekleme (aynı kişinin saniyede birden fazla komut göndermesini engeller)
const komutSogutma = new Map();

// --- OYUN KANALLARI İÇİN SIRALAMA KİLİDİ ---
// Aynı anda gelen iki mesaj veritabanında çakışmasın diye kanal başına sırayla işlenir.
const kilitler = new Map();
function siradaCalistir(anahtar, fn) {
  const onceki = kilitler.get(anahtar) || Promise.resolve();
  const sonraki = onceki.catch(() => {}).then(fn);
  kilitler.set(anahtar, sonraki);
  sonraki.catch(() => {}).finally(() => {
    if (kilitler.get(anahtar) === sonraki) kilitler.delete(anahtar);
  });
  return sonraki;
}

// --- ORTAK YARDIMCILAR ---
const SILME_UYARI_ARASI = 10 * 60 * 1000;
const silmeUyarilari = new Map(); // kanalId -> son uyarı zamanı

async function mesajiSil(message, tr) {
  try {
    await message.delete();
    return true;
  } catch (err) {
    console.error(`[OYUN] Mesaj silinemedi (kanal ${message.channel.id}):`, err.message);
    const simdi = Date.now();
    if ((silmeUyarilari.get(message.channel.id) || 0) < simdi - SILME_UYARI_ARASI) {
      silmeUyarilari.set(message.channel.id, simdi);
      message.channel.send({ embeds: [new EmbedBuilder().setColor('Orange').setDescription(tr('ekn_mc_cant_delete'))] }).catch(() => {});
    }
    return false;
  }
}

// Hatalı mesajı siler, kısa süre görünen bir uyarı gönderir
async function uyarVeSil(message, metin, tr) {
  await mesajiSil(message, tr);
  const uyari = await message.channel
    .send({ embeds: [new EmbedBuilder().setColor('Red').setDescription(`{carpi_emoji} ${message.author} ${metin}`)] })
    .catch(() => null);
  if (uyari) setTimeout(() => uyari.delete().catch(() => {}), 5000);
}

const yoneticiMi = (message) => Boolean(message.member?.permissions?.has('ManageMessages'));

// --- SAYI SAYMACA ---
async function sayiOyunu(message, oyun, tr) {
  const metin = message.content.trim();

  // Sayı olmayan mesajlar: yetkililer sohbet edebilir, diğerlerinin mesajı silinir
  if (!/^\d{1,15}$/.test(metin)) {
    if (yoneticiMi(message)) return;
    return uyarVeSil(message, tr('ekn_mc_num_only'), tr);
  }
  const girilen = parseInt(metin, 10);

  if (oyun.sayi.sonKullaniciId === message.author.id) {
    return uyarVeSil(message, tr('ekn_mc_num_turn'), tr);
  }

  if (girilen !== oyun.sayi.mevcutSayi) {
    return uyarVeSil(message, tr('ekn_mc_num_wrong', { n: oyun.sayi.mevcutSayi }), tr);
  }

  oyun.sayi.mevcutSayi += 1;
  oyun.sayi.sonKullaniciId = message.author.id;
  await oyun.save();

  if (girilen % 50 === 0) {
    const tebrik = new EmbedBuilder().setColor('Green').setDescription(tr('ekn_mc_num_milestone', { user: `${message.author}`, n: girilen }));
    message.channel.send({ embeds: [tebrik] }).catch(() => {});
  }
  message.react('✅').catch((err) => console.error('[OYUN] Tepki eklenemedi:', err.message));
}

// --- KELİME TÜRETMECE ---
async function kelimeOyunu(message, oyun, tr) {
  const kelime = message.content.trim().toLocaleLowerCase('tr-TR');

  // Tek bir kelime (sadece harf) olmalı. Yetkililer sohbet edebilir.
  if (!kelime || !/^[\p{L}]+$/u.test(kelime)) {
    if (yoneticiMi(message)) return;
    return uyarVeSil(message, tr('ekn_mc_word_only'), tr);
  }

  if ([...kelime].length < 2) {
    return uyarVeSil(message, tr('ekn_mc_word_single'), tr);
  }

  if (oyun.kelime.sonKullaniciId === message.author.id) {
    return uyarVeSil(message, tr('ekn_mc_word_turn'), tr);
  }

  const sonHarf = oyun.kelime.sonKelime.slice(-1);
  if (normalize(sonHarf) !== normalize(kelime.slice(0, 1))) {
    return uyarVeSil(message, tr('ekn_mc_word_start', { harf: sonHarf.toLocaleUpperCase('tr-TR'), kelime: oyun.kelime.sonKelime }), tr);
  }

  if (oyun.kelime.kullanilanKelimeler.includes(kelime)) {
    return uyarVeSil(message, tr('ekn_mc_word_used', { kelime }), tr);
  }

  // TDK kontrolü (TDK'ya ulaşılamazsa oyun durmasın diye kelime kabul edilir)
  const tdk = await tdkdeVarMi(kelime);
  if (tdk === false) {
    return uyarVeSil(message, tr('ekn_mc_word_tdk', { kelime }), tr);
  }

  oyun.kelime.sonKelime = kelime;
  oyun.kelime.sonKullaniciId = message.author.id;
  oyun.kelime.kullanilanKelimeler.push(kelime);
  oyun.kelime.sayac = (oyun.kelime.sayac || 0) + 1;
  // Veritabanı şişmesin: sadece son 1000 kelime hatırlanır
  if (oyun.kelime.kullanilanKelimeler.length > 1000) oyun.kelime.kullanilanKelimeler = oyun.kelime.kullanilanKelimeler.slice(-1000);
  await oyun.save();
  message.react('✅').catch((err) => console.error('[OYUN] Tepki eklenemedi:', err.message));

  if (oyun.kelime.sayac % 10 === 0) {
    const bilgi = new EmbedBuilder()
      .setColor('#E67E22')
      .setDescription(tr('ekn_mc_word_milestone', { n: oyun.kelime.sayac, harf: kelime.slice(-1).toLocaleUpperCase('tr-TR') }));
    message.channel.send({ embeds: [bilgi] }).catch(() => {});
  }
}

async function oyunIsle(message, tr) {
  const var_mi = await Oyun.exists({ guildId: message.guild.id, channelId: message.channel.id });
  if (!var_mi) return false;

  await siradaCalistir(message.channel.id, async () => {
    const oyun = await Oyun.findOne({ guildId: message.guild.id, channelId: message.channel.id });
    if (!oyun) return;
    if (oyun.type === 'sayi') await sayiOyunu(message, oyun, tr);
    else if (oyun.type === 'kelime') await kelimeOyunu(message, oyun, tr);
    else if (['bom','tuttu','sayiTahmini','hizliYaz','adamAsmaca'].includes(oyun.type)) await ekOyunlar.mesajIsle(message, oyun, tr);
  });
  return true;
}

module.exports = {
  name: 'messageCreate',
  async execute(client, message, config) {
    if (message.author?.bot) return;
    if (!message.guild) return; // DM'lerde komut çalıştırma

    if (message.partial) {
      try { await message.fetch(); } catch { return; }
    }

    // --- SUNUCU AYARLARI ---
    let sunucuAyarlari = null;
    let prefix = config.prefix;
    try {
      sunucuAyarlari = await Sunucu.findOne({ guildId: message.guild.id }).lean();
      if (sunucuAyarlari && sunucuAyarlari.prefix) prefix = sunucuAyarlari.prefix;
    } catch (error) {
      console.log('DB Hatası:', error);
    }

    const dil = dilSec(sunucuAyarlari && sunucuAyarlari.dil); // sadece tr / en
    const tr = (k, v) => t(dil, k, v);
    tr.dil = dil;
    const icerik = message.content || '';

    // --- KOMUT MU? ---
    // Komut adı sadece yüklü komutlar arasından seçilir (dosya yolu kullanıcı girdisinden oluşturulmaz).
    let komut = null;
    let ham = '';
    let komutAdi = '';
    let args = [];

    if (prefix && icerik.startsWith(prefix)) {
      const parcalar = icerik.slice(prefix.length).trim().split(/ +/);
      ham = (parcalar.shift() || '').toLowerCase().replace(/\u0307/g, '');
      komutAdi = ALIAS[ham] || ham;
      // "rütbeler" yerine "rutbeler" yazılsa da bulunsun (ü/ö/ç/ş/ğ/ı fark etmez)
      if (ham && !client.commands.has(komutAdi) && client.komutIndeksi) {
        const bulunan = client.komutIndeksi.get(normalize(komutAdi));
        if (bulunan) komutAdi = bulunan;
      }
      if (ham && client.commands.has(komutAdi)) {
        komut = client.commands.get(komutAdi);
        args = [...(ALIAS_ARGS[ham] || []), ...parcalar];
      }
    }

    // --- KOMUT DEĞİLSE: BOT ETİKETİ, OTOMESAJ, OYUNLAR, SOHBET XP'Sİ ---
    if (!komut) {
      // 0. Sadece botu etiketlerse prefix bilgisi ver
      const etiket = icerik.trim();
      if (etiket === `<@${client.user.id}>` || etiket === `<@!${client.user.id}>`) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor('#5865F2').setDescription(tr('pref_msg', { p: prefix }))],
          allowedMentions: { repliedUser: false },
        }).catch(() => {});
      }

      // 1. Otomatik mesaj (otomesaj)
      if (sunucuAyarlari && sunucuAyarlari.autoResponses && sunucuAyarlari.autoResponses.length > 0 && icerik) {
        const eslesen = sunucuAyarlari.autoResponses.find((r) => r.trigger.toLowerCase() === icerik.toLowerCase());
        if (eslesen) {
          return message.reply({ content: eslesen.response, allowedMentions: { parse: ['users', 'roles'], repliedUser: false } }).catch(() => {});
        }
      }

      // 2. Oyun sistemleri (Sayı ve Kelime)
      let oyunKanali = false;
      try { oyunKanali = await oyunIsle(message, tr); }
      catch (err) { console.log('Oyun hatası:', err); }

      // 3. Sohbet XP'si (oyun kanallarında verilmez)
      if (!oyunKanali && icerik) {
        eko.mesajXp(client, message, { ...config, prefix, dil, t: tr }).catch((err) => console.error('[XP] Hata:', err.message));
      }
      return;
    }

    // --- KOMUT KAPATMA SİSTEMİ KONTROLÜ ---
    try {
      const db = kapaliOku();
      const kapaliListe = db[message.guild.id]?.[message.channel.id];
      if (kapaliListe && !['disable', 'enable'].includes(komutAdi)) {
        const kapaliMi = kapaliListe.includes('all') || kapaliListe.includes(ham) || kapaliListe.includes(komutAdi);
        if (kapaliMi && !message.member?.permissions.has('Administrator')) return; // Yönetici değilse sessizce çık
      }
    } catch (e) {
      console.error('Kapatma sistemi okuma hatası:', e);
    }

    // --- KOMUT BEKLEMESİ (spam koruması) ---
    const simdi = Date.now();
    if ((komutSogutma.get(message.author.id) || 0) > simdi - 1000) return;
    komutSogutma.set(message.author.id, simdi);
    if (komutSogutma.size > 5000) komutSogutma.clear();

    // --- KOMUTU ÇALIŞTIR ---
    try {
      await komut.run(client, message, args, { ...config, prefix, dil, t: tr });
    } catch (error) {
      console.error(`[HATA] ${komutAdi}:`, error);
      message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(tr('ekn_mc_error'))] }).catch(() => {});
    }
  },
};
