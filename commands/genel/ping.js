const { EmbedBuilder } = require('discord.js');

module.exports.run = async (client, message, args, config) => {
  const ping = client.ws.ping;
  
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle('{pingpong_emoji} Pong!')
    .setDescription(config.t('gen_ping_desc', { ms: ping }))
    .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() });

  message.reply({ embeds: [embed] });
};