const { hataEmbed, kullaniciBul } = require('../core/yardimci');

// Eğlence komutları (yumruk-at, öp, sarıl, tokat, okşa): embedsiz düz mesaj + GIF dosyası (ship komutu gibi, canvas yok).
// GIF ücretsiz servislerden indirilir; biri çalışmazsa sıradaki denenir. Hiçbiri çalışmazsa sadece yazı gider.
const SERVISLER = [
  { ad: 'nekos.best', adres: (k) => `https://nekos.best/api/v2/${k}`, oku: (j) => j?.results?.[0]?.url },
  { ad: 'waifu.pics', adres: (k) => `https://api.waifu.pics/sfw/${k === 'punch' ? 'bonk' : k}`, oku: (j) => j?.url },
];
const UA = { 'User-Agent': 'ClaydesBot/3.0 (Micup bot)' };
const MAX_BOYUT = 8 * 1024 * 1024;

async function getir(url, ms, okuyucu) {
  const kontrol = new AbortController();
  const zamanAsimi = setTimeout(() => kontrol.abort(), ms);
  try {
    const cevap = await fetch(url, { signal: kontrol.signal, headers: UA });
    if (!cevap.ok) throw new Error(`HTTP ${cevap.status}`);
    return await okuyucu(cevap);
  } finally {
    clearTimeout(zamanAsimi);
  }
}

// Dönüş: { buffer, uzanti } ya da null
async function gifIndir(kategori) {
  for (const servis of SERVISLER) {
    try {
      const gifUrl = await getir(servis.adres(kategori), 4000, async (c) => servis.oku(await c.json()));
      if (!gifUrl) continue;
      const sonuc = await getir(gifUrl, 8000, async (c) => ({
        buffer: Buffer.from(await c.arrayBuffer()),
        contentType: (c.headers.get('content-type') || '').toLowerCase(),
      }));
      const { buffer, contentType } = sonuc;
      if (!buffer.length || buffer.length > MAX_BOYUT) continue;
      // Kullanıcı GIF istediği için PNG/JPG/HTML yanıtlarını GIF diye eklemiyoruz.
      if (!contentType.includes('image/gif') && !gifUrl.toLowerCase().split('?')[0].endsWith('.gif')) continue;
      return { buffer, uzanti: 'gif' };
    } catch (err) {
      console.error(`[HAREKET] ${servis.ad} (${kategori}) GIF alınamadı:`, err.message);
    }
  }
  return null;
}

// kategori: punch / kiss / hug / slap / pat
async function hareketCalistir(client, message, args, config, kategori, komut) {
  const tr = config.t;
  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: `${config.prefix}${komut} ${tr('gen_arg_user')}` }))], allowedMentions: { repliedUser: false } });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))], allowedMentions: { repliedUser: false } });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))], allowedMentions: { repliedUser: false } });

  const gif = await gifIndir(kategori);
  const yuk = {
    content: tr(`act_${kategori}`, { a: `**${message.author.username}**`, b: `${hedef}` }),
    allowedMentions: { parse: ['users'], repliedUser: false },
  };
  if (gif) yuk.files = [{ attachment: gif.buffer, name: `${kategori}.${gif.uzanti}` }];
  return message.reply(yuk);
}

module.exports = { hareketCalistir, gifIndir };
