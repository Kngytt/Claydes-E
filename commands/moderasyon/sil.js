const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_clr_perm_user'))] });
  }
  if (!message.channel.permissionsFor(message.guild.members.me)?.has(PermissionsBitField.Flags.ManageMessages)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_clr_perm_bot'))] });
  }

  const miktar = parseInt(args[0], 10);
  if (isNaN(miktar) || miktar < 1 || miktar > 100) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_clr_usage', { p: config.prefix }))] });
  }

  try {
    await message.delete().catch(() => {}); // komut mesajını sayıma katma
    const silinen = await message.channel.bulkDelete(miktar, true);

    const msg = await message.channel.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription(config.t('mod_clr_ok', { n: silinen.size }))] });
    setTimeout(() => msg.delete().catch(() => {}), 3000);
  } catch (error) {
    console.error('[SİL]', error.message);
    message.channel.send({ embeds: [hataEmbed(config.t('mod_clr_fail'))] }).catch(() => {});
  }
};
