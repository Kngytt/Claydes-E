const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Sunucu = require('../../models/Sunucu');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(tr('err_admin'))] });
  }

  let sunucu = await Sunucu.findOne({ guildId: message.guild.id });
  if (!sunucu || !sunucu.botlist || !sunucu.botlist.basvuruKanalId) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(tr('bl_panel_notset', { p: config.prefix }))] });
  }

  const yok = tr('bl_none');
  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle(tr('bl_panel_title'))
    .setDescription(`${tr('bl_panel_desc')}\n\n` +
                    `⟩ **${tr('bl_lbl_apply_ch')}:**\n${sunucu.botlist.basvuruKanalId ? `<#${sunucu.botlist.basvuruKanalId}>` : yok}\n\n` +
                    `⟩ **${tr('bl_lbl_staff_ch')}:**\n${sunucu.botlist.yetkiliKanalId ? `<#${sunucu.botlist.yetkiliKanalId}>` : yok}\n\n` +
                    `⟩ **${tr('bl_lbl_staff_role')}:**\n${sunucu.botlist.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : yok}\n\n` +
                    `⟩ **${tr('bl_lbl_bot_role')}:**\n${sunucu.botlist.botlarRolId ? `<@&${sunucu.botlist.botlarRolId}>` : yok}\n\n` +
                    `**${tr('bl_panel_state')}:** ${sunucu.botlist.aktifMi !== false ? tr('bl_panel_on') : tr('bl_panel_off')}`);

  // Butonlar
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel(tr('bl_btn_send_msg_alt')).setEmoji('📩').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel(tr(sunucu.botlist.aktifMi !== false ? 'bl_btn_close' : 'bl_btn_open')).setEmoji(sunucu.botlist.aktifMi !== false ? '🔴' : '🟢').setStyle(sunucu.botlist.aktifMi !== false ? ButtonStyle.Danger : ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_yeniden_kur').setLabel(tr('bl_btn_reinstall')).setEmoji('🔄').setStyle(ButtonStyle.Secondary)
  );

  return message.channel.send({ embeds: [embed], components: [butonlar] });
};