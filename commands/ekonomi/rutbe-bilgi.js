const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { uyariEmbed } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const n = parseInt(args[0], 10);
  const r = eko.RUTBELER[n - 1];
  if (!r) return message.reply({ embeds: [uyariEmbed(tr('ekn_rb_usage', { p: config.prefix, n: eko.RUTBELER.length }))] });

  const k = await eko.hesapGetir(message.author.id);
  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('ekn_rb_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`${r.emoji} **${eko.rutbeAdi(r, client.user.username, config.dil)}**`)
    .addFields(
      { name: `⬆️ ${tr('ekn_rb_need')}`, value: `${r.seviye}`, inline: true },
      { name: `🎁 ${tr('ekn_rb_reward')}`, value: r.seviye > 1 ? `${eko.sayi(eko.rutbeOdulu(r))} 🪙` : '—', inline: true },
      { name: `📌 ${tr('ekn_rb_status')}`, value: k.seviye >= r.seviye ? tr('ekn_rb_reached') : tr('ekn_rb_left', { n: r.seviye - k.seviye }), inline: true }
    );
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
