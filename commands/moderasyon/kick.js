const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, kod, kisalt, uyeBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.KickMembers)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_kick_perm_user'))] });
  }
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.KickMembers)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_kick_perm_bot'))] });
  }

  const uye = await uyeBul(message, args[0]);
  if (!uye) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_kick_usage', { p: config.prefix }))] });
  }
  if (uye.id === message.author.id) return message.reply({ embeds: [hataEmbed(config.t('mod_kick_self'))] });
  if (uye.id === client.user.id) return message.reply({ embeds: [hataEmbed(config.t('mod_kick_me'))] });

  const sunucuSahibi = message.guild.ownerId === message.author.id;
  if (!sunucuSahibi && uye.roles.highest.position >= message.member.roles.highest.position) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_kick_hier'))] });
  }
  if (!uye.kickable) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_kick_cant'))] });
  }

  const sebep = kisalt(args.slice(1).join(' ') || config.t('mod_no_reason'), 400);

  try {
    await uye.send({ embeds: [new EmbedBuilder().setColor('Orange').setTitle(config.t('mod_kick_dm_title', { guild: message.guild.name })).setDescription(config.t('mod_dm_reason', { sebep }))] });
  } catch (e) { /* DM kapalı olabilir */ }

  try {
    await uye.kick(kisalt(config.t('mod_audit_reason', { sebep, tag: message.author.tag }), 500));
  } catch (err) {
    console.error('[KICK]', err.message);
    return message.reply({ embeds: [hataEmbed(config.t('mod_kick_fail'))] });
  }

  const kickEmbed = new EmbedBuilder()
    .setColor('#FEE75C')
    .setAuthor({ name: config.t('mod_kick_author'), iconURL: client.user.displayAvatarURL() })
    .setThumbnail(uye.user.displayAvatarURL())
    .addFields(
      { name: config.t('mod_kick_f_user'), value: `${kod(uye.user.tag, 100)} (\`${uye.id}\`)`, inline: true },
      { name: config.t('mod_f_mod'), value: `${message.author}`, inline: true },
      { name: config.t('mod_f_reason'), value: `\`\`\`${kod(sebep, 400)}\`\`\`` }
    )
    .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() || undefined })
    .setTimestamp();

  message.reply({ embeds: [kickEmbed] });
};
