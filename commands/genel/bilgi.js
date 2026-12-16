const { EmbedBuilder, version } = require('discord.js');

function sureYaz(ms, tr) {
  const toplamDakika = Math.floor((ms || 0) / 1000 / 60);
  const gun = Math.floor(toplamDakika / 1440);
  const saat = Math.floor((toplamDakika % 1440) / 60);
  const dakika = toplamDakika % 60;
  return [gun && tr('gen_dur_d', { n: gun }), saat && tr('gen_dur_h', { n: saat }), tr('gen_dur_m', { n: dakika })].filter(Boolean).join(' ');
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const yerel = config.dil === 'en' ? 'en-US' : 'tr-TR';
  const kullanici = client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0);

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor({ name: tr('gen_info_title', { bot: client.user.username }), iconURL: client.user.displayAvatarURL() })
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: tr('gen_info_guilds'), value: `\`${client.guilds.cache.size}\``, inline: true },
      { name: tr('gen_info_users'), value: `\`${kullanici.toLocaleString(yerel)}\``, inline: true },
      { name: tr('gen_info_djs'), value: `\`v${version}\``, inline: true },
      { name: tr('gen_info_uptime'), value: `\`${sureYaz(client.uptime, tr)}\``, inline: true }
    )
    .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
    .setTimestamp();

  message.reply({ embeds: [embed] });
};
