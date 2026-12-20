const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const orman = require('../../utils/ekonomi/orman');
const { hataEmbed, uyariEmbed } = require('../../utils/core/yardimci');

const bekliyor = new Set(); // aynı kişi aynı anda iki kasa açmasın

// Kullanım: C!kasa-ac <bronz|gümüş|altın>  (tek çeşit kasan varsa türü yazmadan da açılır)
// Kasadan coin çıkmaz; sadece koleksiyon eşyası çıkar (satılamaz).
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const dil = config.dil;
  if (bekliyor.has(id)) return;
  bekliyor.add(id);
  try {
    const k = await eko.hesapGetir(id);
    const sahip = orman.KASALAR.filter((x) => (k.kasalar?.[x.id] || 0) > 0);

    let kasa;
    if (args[0]) {
      kasa = orman.kasaCoz(args[0]);
      if (!kasa) return message.reply({ embeds: [uyariEmbed(tr('crate_usage', { p: config.prefix }))], allowedMentions: { repliedUser: false } });
    } else if (sahip.length === 1) {
      kasa = sahip[0];
    } else if (sahip.length === 0) {
      return message.reply({ embeds: [hataEmbed(tr('crate_none', { p: config.prefix }))], allowedMentions: { repliedUser: false } });
    } else {
      return message.reply({ embeds: [uyariEmbed(`${tr('crate_usage', { p: config.prefix })}\n${sahip.map((x) => `${x.emoji} **${orman.adGetir(x, dil)}**: ${k.kasalar[x.id]}`).join('\n')}`)], allowedMentions: { repliedUser: false } });
    }

    // Atomik: kasa varsa 1 düş
    const dusen = await Kullanici.findOneAndUpdate({ userId: id, [`kasalar.${kasa.id}`]: { $gt: 0 } }, { $inc: { [`kasalar.${kasa.id}`]: -1 } }, { returnDocument: 'after' });
    if (!dusen) return message.reply({ embeds: [hataEmbed(tr('crate_missing', { ad: orman.adGetir(kasa, dil), p: config.prefix }))], allowedMentions: { repliedUser: false } });

    const esya = orman.kasaCek(kasa);
    const guncel = await Kullanici.findOneAndUpdate({ userId: id }, { $inc: { [`koleksiyon.${esya.id}`]: 1 } }, { returnDocument: 'after' });
    const adet = guncel.koleksiyon?.[esya.id] || 1;
    const nadirlik = orman.NADIRLIK[esya.nadirlik];

    const embed = new EmbedBuilder()
      .setColor(nadirlik.renk)
      .setAuthor({ name: `${client.user.username} | ${tr('crate_title')}`, iconURL: client.user.displayAvatarURL() })
      .setDescription(`{kasa_emoji} ${tr('crate_got', { ad: orman.adGetir(kasa, dil) })}\n\n# ${esya.emoji} ${orman.adGetir(esya, dil)}\n${adet === 1 ? tr('crate_new') : tr('crate_dup', { adet })}`)
      .addFields(
        { name: tr('lbl_rarity'), value: `${nadirlik.emoji} ${orman.adGetir(nadirlik, dil)}`, inline: true },
        { name: tr('lbl_item'), value: `${esya.emoji} ${orman.adGetir(esya, dil)}`, inline: true }
      )
      .setFooter({ text: tr('crate_left', { ad: orman.adGetir(kasa, dil), adet: dusen.kasalar?.[kasa.id] || 0 }) });
    await message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
  } finally {
    bekliyor.delete(id);
  }
};
