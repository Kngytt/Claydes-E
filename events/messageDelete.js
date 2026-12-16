const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/core/log');
const { kod } = require('../utils/core/yardimci');
const { dilAl } = require('../utils/dil');

module.exports = {
  name: 'messageDelete',
  async execute(client, message) {
    if (!message.guild) return;
    if (message.author && message.author.bot) return; // Bot mesajlarını yoksay (Hayalet ping için)

    const tr = await dilAl(message.guild.id);
    const yazar = message.author;
    const embed = new EmbedBuilder()
      .setColor('#ED4245')
      .setAuthor({ name: tr('mod_md_author'), iconURL: message.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(tr('mod_md_desc', {
        yazar: yazar ? kod(yazar.tag, 100) : tr('mod_ev_unknown_user'),
        kanal: `**${message.channel}**`,
        icerik: kod(message.content, 1500) || tr('mod_md_nocache'),
      }))
      .addFields(
        { name: tr('mod_ev_f_user'), value: `${yazar ? yazar : tr('mod_ev_unknown')}\n(\`${yazar ? yazar.id : tr('mod_ev_no_id')}\`)`, inline: true },
        { name: tr('mod_ev_f_channel'), value: `${message.channel}\n(\`${message.channel.id}\`)`, inline: true }
      )
      .setFooter({ text: tr('mod_ev_msgid', { id: message.id }), iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    if (yazar) embed.setThumbnail(yazar.displayAvatarURL());
    await logGonder(message.guild, embed);
  },
};
