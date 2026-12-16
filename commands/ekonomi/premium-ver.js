const Kullanici = require('../../models/Kullanici');
const { hataEmbed, uyariEmbed, basariEmbed, kullaniciBul } = require('../../utils/core/yardimci');

// Sadece bot sahibi (config.json -> "ownerIds": ["ID"]) kullanabilir
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const sahipler = config.ownerIds || [];
  if (!sahipler.includes(message.author.id)) {
    return message.reply({ embeds: [hataEmbed(tr(sahipler.length ? 'ekn_owner_only' : 'ekn_owner_missing'))] });
  }

  const hedef = await kullaniciBul(client, args[0]);
  const gun = parseInt(args[1], 10);
  if (!hedef || isNaN(gun)) return message.reply({ embeds: [uyariEmbed(tr('ekn_pv_usage', { p: config.prefix }))] });

  if (gun === 0) {
    await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $set: { premiumBitis: null } }, { upsert: true, setDefaultsOnInsert: true });
    return message.reply({ embeds: [basariEmbed(tr('ekn_pv_removed', { user: `${hedef}` }))] });
  }

  const k = await Kullanici.findOne({ userId: hedef.id });
  const baslangic = k?.premiumBitis && new Date(k.premiumBitis) > new Date() ? new Date(k.premiumBitis) : new Date();
  const bitis = new Date(baslangic.getTime() + gun * 24 * 60 * 60 * 1000);
  await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $set: { premiumBitis: bitis } }, { upsert: true, setDefaultsOnInsert: true });
  message.reply({ embeds: [basariEmbed(tr('ekn_pv_given', { user: `${hedef}`, gun, bitis: `<t:${Math.floor(bitis.getTime() / 1000)}:D>` }))] });
};
