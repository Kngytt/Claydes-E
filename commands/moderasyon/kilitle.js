const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports.run = async (client, message, args, config) => {
  // Yetki kontrolü: Kanalları Yönet yetkisi olmalı
  if (!message.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(config.t('mod_lock_perm_user'))] });
  }

  // Botun yetkisi var mı?
  if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(config.t('mod_lock_perm_bot'))] });
  }

  const eylem = args[0]?.toLowerCase();

  // KİLİDİ AÇMA İŞLEMİ
  if (eylem === 'aç' || eylem === 'ac' || eylem === 'unlock' || eylem === 'open') {
    try {
      await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
        SendMessages: null // İzinleri varsayılana döndürür
      });
      
      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle(config.t('mod_unlock_title'))
        .setDescription(config.t('mod_unlock_desc', { user: `${message.author}` }));
      return message.reply({ embeds: [embed] });
    } catch (error) {
      console.error(error);
      return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(config.t('mod_unlock_fail'))] });
    }
  }

  // KİLİTLEME İŞLEMİ (Eğer argüman yoksa veya farklı bir şey yazıldıysa)
  try {
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, {
      SendMessages: false // @everyone rolünün mesaj göndermesini kapat
    });

    const embed = new EmbedBuilder()
      .setColor('Red')
      .setTitle(config.t('mod_lock_title'))
      .setDescription(config.t('mod_lock_desc', { user: `${message.author}`, p: config.prefix }));
    
    message.reply({ embeds: [embed] });
  } catch (error) {
    console.error(error);
    message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(config.t('mod_lock_fail'))] });
  }
};