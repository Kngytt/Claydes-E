const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { baslik } = require('../../utils/core/stil');
const { E, B } = require('../../utils/core/emojiler');

// Gerçek oy doğrulaması sağlayan bir servis/webhook bağlı olmadığı için ödül butonu kapalıdır.
// Kullanıcı sadece config.json içindeki oy.link adresine yönlendirilir; doğrudan coin verilmez.
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const link = config.oy?.link;
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle(`${client.user.username} | ${tr('vote_title')}`)
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .setDescription(`${tr('vote_desc')}\n\n${tr(link ? 'vote_link_ready' : 'vote_link_missing')}`)
    .addFields({
      name: baslik(tr('vote_status'), 3),
      value: tr('vote_verification_disabled'),
      inline: false,
    });

  const components = [];
  if (typeof link === 'string' && /^https?:\/\/\S+$/i.test(link)) {
    components.push(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel(tr('vote_open')).setStyle(ButtonStyle.Link).setURL(link).setEmoji(B.link)
    ));
  }

  return message.reply({
    embeds: [embed],
    components,
    allowedMentions: { repliedUser: false },
  });
};
