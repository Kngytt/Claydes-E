const crypto = require('crypto');
const PromoKod = require('../../models/PromoKod');
const { hataEmbed, uyariEmbed, basariEmbed, sahipMi } = require('../../utils/core/yardimci');

// Sadece bot sahibi: C!promo-olustur <coin> [adet]  -> kodlar DM'den gönderilir (kanalda görünmez)
const MAX_ADET = 25, MAX_COIN = 1000000000;
const HARFLER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const rastgeleKod = (onek) => {
  let s = '';
  for (let i = 0; i < 8; i++) s += HARFLER[crypto.randomInt(0, HARFLER.length)];
  return `${onek}-U-COIN-${s}`;
};

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!sahipMi(config, message.author.id)) {
    return message.reply({ embeds: [hataEmbed(tr('ekn_owner_only_cfg'))] });
  }
  const coin = parseInt(args[0], 10);
  const adet = args[1] === undefined ? 1 : parseInt(args[1], 10);
  if (!(coin > 0) || coin > MAX_COIN || !(adet > 0) || adet > MAX_ADET) {
    return message.reply({ embeds: [uyariEmbed(tr('ekn_promo_new_usage', { p: config.prefix, max: MAX_ADET }))] });
  }

  // Bot adının baş harflerinden ek: "Claydes Bot" -> "CB", tek kelimeyse ilk iki harf
  const kelimeler = client.user.username.split(/\s+/).filter(Boolean);
  const onek = (kelimeler.length > 1 ? kelimeler.map((k) => k[0]).join('') : (kelimeler[0] || 'BOT').slice(0, 2)).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'BT';

  const kodlar = new Set();
  while (kodlar.size < adet) kodlar.add(rastgeleKod(onek));
  try {
    await PromoKod.insertMany([...kodlar].map((kod) => ({ kod, coin })), { ordered: false });
  } catch (err) {
    console.error('[PROMO] Kodlar kaydedilemedi:', err);
    return message.reply({ embeds: [hataEmbed(tr('ekn_promo_new_save_fail'))] });
  }

  try {
    await message.author.send(tr('ekn_promo_new_dm', { adet, coin, kodlar: [...kodlar].join('\n') }));
    message.reply({ embeds: [basariEmbed(tr('ekn_promo_new_ok', { adet }))] });
  } catch (err) {
    // DM kapalıysa kodlar boşa gitmesin diye silinir
    await PromoKod.deleteMany({ kod: { $in: [...kodlar] } }).catch(() => {});
    message.reply({ embeds: [hataEmbed(tr('ekn_promo_new_dmfail'))] });
  }
};
