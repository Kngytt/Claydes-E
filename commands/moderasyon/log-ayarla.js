const { EmbedBuilder, PermissionsBitField, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed } = require('../../utils/core/yardimci');

// Log sistemi: silinen/düzenlenen mesajlar, kanal ve rol oluşturma/silme olayları bu kanala yazılır.
module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const sunucu = await Sunucu.findOne({ guildId: message.guild.id }).lean();

  // Log sistemini kapat
  if (['kapat', 'sil', 'sıfırla', 'sifirla', 'off', 'reset'].includes(args[0]?.toLowerCase())) {
    await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { logKanalId: null } }, { upsert: true });
    return message.reply({ embeds: [basariEmbed(config.t('mod_log_off'))] });
  }

  const kanal = message.mentions.channels.first();
  if (!kanal) {
    const mevcut = sunucu?.logKanalId ? `<#${sunucu.logKanalId}>` : config.t('mod_not_set');
    return message.reply({ embeds: [uyariEmbed(config.t('mod_log_usage', { p: config.prefix, mevcut }))] });
  }
  if (kanal.type !== ChannelType.GuildText) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_text_channel'))] });
  }

  const izinler = kanal.permissionsFor(message.guild.members.me);
  if (!izinler?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.EmbedLinks])) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_log_perms', { kanal }))] });
  }

  await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { logKanalId: kanal.id } }, { upsert: true });

  await kanal.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription(config.t('mod_log_ready'))] }).catch(() => {});
  message.reply({ embeds: [basariEmbed(config.t('mod_log_set', { kanal }))] });
};
