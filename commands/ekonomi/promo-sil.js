const PromoKod = require('../../models/PromoKod');
const { hataEmbed, uyariEmbed, basariEmbed, sahipMi } = require('../../utils/core/yardimci');

// Sadece bot sahibi: C!promo-sil <kod>
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!sahipMi(config, message.author.id)) return message.reply({ embeds: [hataEmbed(tr('ekn_owner_only'))] });
  const kod = String(args[0] || '').trim().toUpperCase();
  if (!kod) return message.reply({ embeds: [uyariEmbed(tr('ekn_promo_del_usage', { p: config.prefix }))] });

  const silinen = await PromoKod.findOneAndDelete({ kod });
  message.reply({ embeds: [silinen ? basariEmbed(tr('ekn_promo_del_ok', { kod })) : hataEmbed(tr('ekn_promo_del_none'))] });
};
