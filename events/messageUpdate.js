const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/core/log');
const { kod } = require('../utils/core/yardimci');
const { dilAl } = require('../utils/dil');

module.exports = {
  name: 'messageUpdate',
  async execute(client, oldMessage, newMessage) {
    try {
      if (newMessage.partial) newMessage = await newMessage.fetch();
    } catch { return; }

    if (!newMessage.guild || !newMessage.content) return;
    if (oldMessage.content === newMessage.content) return;
    if (!newMessage.author || newMessage.author.bot) return;

    const tr = await dilAl(newMessage.guild.id);
    const embed = new EmbedBuilder()
      .setColor('#F1C40F')
      .setAuthor({ name: tr('mod_mu_author'), iconURL: newMessage.guild.iconURL() || client.user.displayAvatarURL() })
      .setThumbnail(newMessage.author.displayAvatarURL())
      .setDescription(tr('mod_mu_desc', {
        yazar: kod(newMessage.author.tag, 100),
        kanal: `**${newMessage.channel}**`,
        eski: kod(oldMessage.content, 900) || tr('mod_mu_nocache'),
        yeni: kod(newMessage.content, 900),
      }))
      .addFields(
        { name: tr('mod_ev_f_user'), value: `${newMessage.author}`, inline: true },
        { name: tr('mod_ev_f_channel'), value: `${newMessage.channel}`, inline: true },
        { name: tr('mod_mu_f_link'), value: `[${tr('mod_mu_jump')}](${newMessage.url})`, inline: true }
      )
      .setFooter({ text: tr('mod_ev_msgid', { id: newMessage.id }), iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    await logGonder(newMessage.guild, embed);
  },
};
