const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { urunBul } = require('../../utils/ekonomi/market');
const { gonder } = require('../../utils/ekonomi/populerlik');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/core/yardimci');

// Kullanım: C!satın-al <ürün numarası>   (numaralar C!market içinde)
// Popülerlik ürünleri için: C!satın-al <numara> @kişi [not]
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const p = config.prefix;
  const no = /^\d+$/.test(args[0] || '') ? parseInt(args[0], 10) : NaN;
  if (Number.isNaN(no)) return message.reply({ embeds: [uyariEmbed(tr('buy_usage', { p }))], allowedMentions: { repliedUser: false } });

  const urun = urunBul(no);
  if (!urun) return message.reply({ embeds: [hataEmbed(tr('buy_invalid', { p }))], allowedMentions: { repliedUser: false } });

  // --- Popülerlik ürünleri (gül, tüy): birine gönderilir ---
  if (urun.tur === 'pop') {
    if (!args[1]) return message.reply({ embeds: [uyariEmbed(tr('buy_need_target', { p, no }))], allowedMentions: { repliedUser: false } });
    return gonder(client, message, args.slice(1), config, urun.id);
  }

  // --- Kazmalar ---
  const kazma = urun.kazma;
  const dusen = await eko.coinDus(message.author.id, kazma.fiyat);
  if (!dusen) {
    const k = await eko.hesapGetir(message.author.id);
    return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }))], allowedMentions: { repliedUser: false } });
  }

  // Aynı kazmadan varsa kullanım hakkı eklenir, yoksa yeni eklenir
  const guncel = await Kullanici.updateOne({ userId: message.author.id, 'kazmalar.id': kazma.id }, { $inc: { 'kazmalar.$.kalan': kazma.hak } });
  if (guncel.matchedCount === 0) await Kullanici.updateOne({ userId: message.author.id }, { $push: { kazmalar: { id: kazma.id, kalan: kazma.hak } } });

  message.reply({
    embeds: [basariEmbed(tr('buy_pick_ok', { ad: `${kazma.emoji} ${eko.urunAdi(kazma, config.dil)}`, hak: kazma.hak, coin: eko.sayi(dusen.coin), p }))],
    allowedMentions: { repliedUser: false },
  });
};
