const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { EmbedBuilder } = require('discord.js');
const { uyariEmbed } = require('../../utils/core/yardimci');

const BEKLEME = 24 * 60 * 60 * 1000;
const SERI_BONUS = 100; // seri başına eklenen bonus coin
const SERI_MAKS = 30; // bonus en fazla bu kadar günlük seriye kadar artar

// 7 günlük seri çubuğu: ▰▰▰▱▱▱▱
const haftaCubugu = (seri) => {
  const dolu = seri % 7 === 0 ? 7 : seri % 7;
  return '▰'.repeat(dolu) + '▱'.repeat(7 - dolu);
};

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const k = await eko.hesapGetir(id);
  const simdi = Date.now();

  const bekle = () => uyariEmbed(tr('daily_wait', { sure: eko.sureYaz(BEKLEME - (simdi - new Date(k.sonGunluk).getTime()), config.dil) }));
  if (k.sonGunluk && simdi - new Date(k.sonGunluk).getTime() < BEKLEME) return message.reply({ embeds: [bekle()] });

  const premium = eko.premiumMu(k);
  // Seri: önceki ödül 48 saat içindeyse devam eder, yoksa 1'den başlar
  const seri = eko.seriGetir(k, simdi) + 1;
  const seriBonus = Math.min(seri, SERI_MAKS) * SERI_BONUS;
  const miktar = eko.rastgele(3000, 6000) * (premium ? 2 : 1) + seriBonus;

  // Aynı anda iki kez almayı engellemek için koşullu ve atomik güncelleme
  const yeni = await Kullanici.findOneAndUpdate(
    { userId: id, $or: [{ sonGunluk: null }, { sonGunluk: { $lt: new Date(simdi - BEKLEME) } }] },
    { $inc: { coin: miktar }, $set: { sonGunluk: new Date(simdi), seri } },
    { returnDocument: 'after' }
  );
  if (!yeni) return message.reply({ embeds: [bekle()] });

  const haftaTamam = seri % 7 === 0;
  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setAuthor({ name: `${client.user.username} | ${tr('daily_title')}`, iconURL: client.user.displayAvatarURL() })
    .setThumbnail(message.author.displayAvatarURL())
    .setDescription(`{odul_emoji} ${tr('daily_got')}\n# +${eko.sayi(miktar)} {coin_emoji}\n${[
      premium ? tr('bonus_premium').trim() : null,
      tr('daily_streak_bonus', { bonus: eko.sayi(seriBonus) }),
    ].filter(Boolean).join(' • ')}`)
    .addFields(
      { name: `{coin_emoji} ${tr('lbl_new_balance')}`, value: `**${eko.sayi(yeni.coin)}**`, inline: true },
      { name: `{seri_atesi_emoji} ${tr('lbl_streak')}`, value: `**${tr('streak_days', { n: seri })}**`, inline: true },
      { name: `{konfeti_emoji} ${tr('daily_week')}`, value: `${haftaCubugu(seri)} **${haftaTamam ? 7 : seri % 7}/7**${haftaTamam ? `\n${tr('daily_week_done')}` : ''}`, inline: false }
    )
    .setFooter({ text: tr('daily_footer') });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
