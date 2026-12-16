const PromoKod = require('../../models/PromoKod');
const { hataEmbed, basariEmbed, sahipMi } = require('../../utils/core/yardimci');

// Sadece bot sahibi: kullanılmamış kodları DM'den gönderir
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!sahipMi(config, message.author.id)) return message.reply({ embeds: [hataEmbed(tr('ekn_owner_only'))] });

  const toplam = await PromoKod.countDocuments();
  const kodlar = await PromoKod.find().sort({ _id: -1 }).limit(40).lean();
  if (!toplam) return message.reply({ embeds: [basariEmbed(tr('ekn_promo_list_none'))] });

  try {
    await message.author.send(tr('ekn_promo_list_dm', { toplam, n: kodlar.length, liste: kodlar.map((k) => `${k.kod}  (${k.coin})`).join('\n') }));
    message.reply({ embeds: [basariEmbed(tr('ekn_promo_list_sent'))] });
  } catch (err) {
    message.reply({ embeds: [hataEmbed(tr('ekn_dm_fail'))] });
  }
};
