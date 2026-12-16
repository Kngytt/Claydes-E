const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const link = (perm) => `https://micup.gg/oauth2/authorize?client_id=${client.user.id}&permissions=${perm}&scope=bot%20applications.commands`;

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('inv_title')}`, iconURL: client.user.displayAvatarURL() })
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .setDescription(tr('inv_desc'))
    .addFields(
      { name: tr('inv_8'), value: tr('inv_8_link', { url: link(8) }), inline: false },
      { name: tr('inv_0'), value: tr('inv_0_link', { url: link(0) }), inline: false }
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });

  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel('8 Perm').setStyle(ButtonStyle.Link).setURL(link(8)),
    new ButtonBuilder().setLabel('0 Perm').setStyle(ButtonStyle.Link).setURL(link(0))
  );
  message.reply({ embeds: [embed], components: [butonlar], allowedMentions: { repliedUser: false } });
};
