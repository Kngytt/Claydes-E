const { EmbedBuilder } = require('discord.js');
const { logGonder } = require('../utils/core/log');
const { kod } = require('../utils/core/yardimci');
const { dilAl } = require('../utils/dil');

module.exports = {
  name: 'guildRoleCreate',
  async execute(client, role) {
    const tr = await dilAl(role.guild.id);
    const embed = new EmbedBuilder()
      .setColor('#2ECC71')
      .setAuthor({ name: tr('mod_rc_author'), iconURL: role.guild.iconURL() || client.user.displayAvatarURL() })
      .setDescription(tr('mod_rc_desc', { rol: `${role}`, renk: role.hexColor, id: role.id }))
      .setFooter({ text: tr('mod_ev_footer_role', { ad: kod(role.name, 100) }), iconURL: client.user.displayAvatarURL() })
      .setTimestamp();
    await logGonder(role.guild, embed);
  },
};
