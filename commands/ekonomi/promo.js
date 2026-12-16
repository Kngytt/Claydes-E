const { EmbedBuilder } = require('discord.js');
const PromoKod = require('../../models/PromoKod');
const eko = require('../../utils/ekonomi/ekonomi');
const { baslik, yazar } = require('../../utils/core/stil');
const { hataEmbed, uyariEmbed } = require('../../utils/core/yardimci');

// Kullanım: C!promo <kod>   (kodlar tek kullanımlıktır; kullanılınca veritabanından silinir)
const bekleme = new Map(); // kaba kuvvetle kod denemeyi zorlaştırır

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const yanit = (embed) => message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });

  const kod = String(args[0] || '').trim().toUpperCase();
  if (!kod) return yanit(uyariEmbed(tr('promo_usage', { p: config.prefix })));

  const simdi = Date.now();
  if ((bekleme.get(id) || 0) > simdi - 5000) return yanit(uyariEmbed(tr('cooldown', { sn: 5 })));
  bekleme.set(id, simdi);
  if (bekleme.size > 5000) bekleme.clear();

  if (!/^[A-Z0-9-]{6,40}$/.test(kod)) return yanit(hataEmbed(tr('promo_bad')));

  // Atomik: kodu bulup siler; aynı kodu iki kişi aynı anda kullanamaz
  const kayit = await PromoKod.findOneAndDelete({ kod });
  if (!kayit) return yanit(hataEmbed(tr('promo_bad')));

  try {
    await eko.coinEkle(id, kayit.coin);
  } catch (err) {
    console.error('[PROMO] Coin eklenemedi, kod geri yüklendi:', err);
    await PromoKod.create({ kod, coin: kayit.coin }).catch(() => {});
    return yanit(hataEmbed(tr('ekn_promo_err')));
  }

  const embed = new EmbedBuilder()
    .setColor('#2ECC71')
    .setAuthor(yazar(client, tr('t_promo')))
    .setDescription(`${baslik(tr('promo_title'), 2)}\n${tr('promo_ok', { kod, coin: eko.sayi(kayit.coin) })}`);
  yanit(embed);
};
