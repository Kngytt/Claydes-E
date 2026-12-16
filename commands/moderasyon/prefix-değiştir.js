const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed, kod } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const yeniPrefix = args[0];
  if (!yeniPrefix) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_px_usage', { p: config.prefix }))] });
  }

  // Varsayılan prefix'e (config.json) dön
  if (['sıfırla', 'sifirla', 'reset'].includes(yeniPrefix.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { prefix: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed(config.t('mod_px_reset'))] });
  }

  if (yeniPrefix.length > 5) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_px_long'))] });
  }

  await Sunucu.findOneAndUpdate(
    { guildId: message.guild.id },
    { $set: { prefix: yeniPrefix } },
    { upsert: true }
  );

  message.reply({ embeds: [basariEmbed(config.t('mod_px_ok', { prefix: kod(yeniPrefix, 5) }))] });
};
