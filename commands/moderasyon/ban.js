const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, kod, kisalt, uyeBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_ban_perm_user'))] });
  }
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.BanMembers)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_ban_perm_bot'))] });
  }

  const uye = await uyeBul(message, args[0]);
  if (!uye) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_ban_usage', { p: config.prefix }))] });
  }
  if (uye.id === message.author.id) return message.reply({ embeds: [hataEmbed(config.t('mod_ban_self'))] });
  if (uye.id === client.user.id) return message.reply({ embeds: [hataEmbed(config.t('mod_ban_me'))] });

  const sunucuSahibi = message.guild.ownerId === message.author.id;
  if (!sunucuSahibi && uye.roles.highest.position >= message.member.roles.highest.position) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_ban_hier'))] });
  }
  if (!uye.bannable) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_ban_cant'))] });
  }

  const sebep = kisalt(args.slice(1).join(' ') || config.t('mod_no_reason'), 400);

  // DM'i banlamadan ÖNCE gönder (banlandıktan sonra çoğu zaman ulaşmaz)
  try {
    await uye.send({ embeds: [new EmbedBuilder().setColor('Red').setTitle(config.t('mod_ban_dm_title', { guild: message.guild.name })).setDescription(config.t('mod_dm_reason', { sebep }))] });
  } catch (e) { /* DM kapalı olabilir */ }

  try {
    await uye.ban({ reason: kisalt(config.t('mod_audit_reason', { sebep, tag: message.author.tag }), 500) });
  } catch (err) {
    console.error('[BAN]', err.message);
    return message.reply({ embeds: [hataEmbed(config.t('mod_ban_fail'))] });
  }

  const banEmbed = new EmbedBuilder()
    .setColor('#ED4245')
    .setAuthor({ name: config.t('mod_ban_author'), iconURL: client.user.displayAvatarURL() })
    .setThumbnail(uye.user.displayAvatarURL())
    .addFields(
      { name: config.t('mod_ban_f_user'), value: `${kod(uye.user.tag, 100)} (\`${uye.id}\`)`, inline: true },
      { name: config.t('mod_f_mod'), value: `${message.author}`, inline: true },
      { name: config.t('mod_f_reason'), value: `\`\`\`${kod(sebep, 400)}\`\`\`` }
    )
    .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL() || undefined })
    .setTimestamp();

  message.reply({ embeds: [banEmbed] });
};
