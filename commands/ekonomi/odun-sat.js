const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { ODUN_FIYAT } = require('../../utils/ekonomi/orman');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/core/yardimci');

// Kullanım: C!odun-sat [adet|hepsi]   (boş bırakırsan hepsi satılır)
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const k = await eko.hesapGetir(id);
  const eldeki = Number(k.odun) || 0;
  if (eldeki <= 0) return message.reply({ embeds: [hataEmbed(tr('wood_none', { p: config.prefix }))], allowedMentions: { repliedUser: false } });

  const adet = args[0] === undefined ? eldeki : eko.miktarCoz(args[0], eldeki);
  if (!adet) return message.reply({ embeds: [uyariEmbed(tr('wood_usage', { p: config.prefix }))], allowedMentions: { repliedUser: false } });
  if (adet > eldeki) return message.reply({ embeds: [hataEmbed(tr('wood_not_enough', { odun: eko.sayi(eldeki) }))], allowedMentions: { repliedUser: false } });

  const coin = adet * ODUN_FIYAT;
  // Atomik: odun yeterliyse düş ve parayı ekle
  const yeni = await Kullanici.findOneAndUpdate(
    { userId: id, odun: { $gte: adet } },
    { $inc: { odun: -adet, coin } },
    { returnDocument: 'after' }
  );
  if (!yeni) return message.reply({ embeds: [hataEmbed(tr('wood_not_enough', { odun: eko.sayi(eldeki) }))], allowedMentions: { repliedUser: false } });

  message.reply({ embeds: [basariEmbed(tr('wood_sold', { adet: eko.sayi(adet), coin: eko.sayi(coin), fiyat: ODUN_FIYAT }))], allowedMentions: { repliedUser: false } });
};
