const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const k = await eko.hesapGetir(hedef.id);
  const gerekli = eko.xpGerekli(k.seviye);
  const doluluk = Math.min(10, Math.floor((k.xp / gerekli) * 10));
  const cubuk = '{mavi_kare_emoji}'.repeat(doluluk) + '⬛'.repeat(10 - doluluk);
  const rutbe = eko.rutbeBul(k.seviye);

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setAuthor({ name: tr('ekn_rank_card', { user: hedef.username }), iconURL: hedef.displayAvatarURL() })
    .setThumbnail(hedef.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: `⬆️ ${tr('lbl_level')}`, value: `${k.seviye}`, inline: true },
      { name: `${rutbe.emoji} ${tr('lbl_rank')}`, value: eko.rutbeAdi(rutbe, client.user.username, config.dil), inline: true },
      { name: `🪙 ${tr('lbl_coin')}`, value: eko.sayi(k.coin), inline: true },
      { name: `🔮 XP  (${eko.sayi(k.xp)} / ${eko.sayi(gerekli)})`, value: `${cubuk}  %${Math.floor((k.xp / gerekli) * 100)}` }
    );
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
