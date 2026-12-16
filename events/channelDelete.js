const { EmbedBuilder, ChannelType } = require('discord.js');
const { logGonder } = require('../utils/core/log');
const { kod } = require('../utils/core/yardimci');
const { dilAl } = require('../utils/dil');

module.exports = {
  name: 'channelDelete',
  async execute(client, channel) {
    if (!channel.guild) return;
    const tr = await dilAl(channel.guild.id);
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setAuthor({ name: tr('mod_cd_author'), iconURL: channel.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(tr('mod_cd_desc', { ad: kod(channel.name, 100), tur: ChannelType[channel.type] ?? channel.type, id: channel.id }))
      .setFooter({ text: tr('mod_ev_footer_channel', { ad: kod(channel.name, 100) }), iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(channel.guild, embed);
  },
};
