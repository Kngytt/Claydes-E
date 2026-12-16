const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const k = await eko.hesapGetir(message.author.id);
  const liste = eko.RUTBELER.map((r, i) => `**${i + 1}** ${r.emoji} \`${eko.rutbeAdi(r, client.user.username, config.dil)}\`\n\`${r.seviye} LVL\` ⬆️`).join('\n');

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('acc_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(tr('ekn_rl_desc', { p: config.prefix, liste }))
    .setFooter({ text: tr('ekn_rl_footer', { seviye: k.seviye, tag: message.author.tag }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
