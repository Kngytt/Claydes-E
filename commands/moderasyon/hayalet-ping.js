const { PermissionsBitField, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  // Sistemi kapat
  if (['kapat', 'sil', 'sıfırla', 'sifirla', 'off', 'reset'].includes(args[0]?.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { hayaletPingKanalId: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed(config.t('mod_gp_off'))] });
  }

  const kanal = message.mentions.channels.first();
  if (!kanal) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_gp_usage', { p: config.prefix }))] });
  }
  if (kanal.type !== ChannelType.GuildText) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_text_channel'))] });
  }
  if (!kanal.permissionsFor(message.guild.members.me)?.has(PermissionsBitField.Flags.SendMessages)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_no_send', { kanal }))] });
  }

  await Sunucu.findOneAndUpdate(
    { guildId: message.guild.id },
    { $set: { hayaletPingKanalId: kanal.id } },
    { upsert: true }
  );

  message.reply({ embeds: [basariEmbed(config.t('mod_gp_set', { kanal }))] });
};
