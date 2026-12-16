const { t } = require('../dil');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

// Oto rol paneli (embed + butonlar). Hem komut hem etkileşimler bunu kullanır.
function otorolPanel(sunucu, tr = (k, v) => t('tr', k, v)) {
  const otoRoller = (sunucu && sunucu.otoRoller) || [];
  const logKanal = sunucu && sunucu.otoRolLogKanalId ? `<#${sunucu.otoRolLogKanalId}>` : tr('mod_not_set');

  const embed = new EmbedBuilder()
    .setColor('#2b2d31')
    .setTitle(tr('mod_or_title', { n: otoRoller.length }))
    .setDescription(otoRoller.length > 0
      ? otoRoller.map((id) => `• <@&${id}>`).join('\n')
      : tr('mod_or_empty'))
    .addFields({ name: tr('mod_or_f_log'), value: logKanal, inline: false });

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('otorol_ekle_btn').setLabel(tr('mod_or_btn_add')).setEmoji('➕').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('otorol_log_btn').setLabel(tr('mod_or_btn_log')).setEmoji('📝').setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('otorol_sil_btn')
      .setLabel(tr('mod_or_btn_del', { n: otoRoller.length }))
      .setEmoji('🗑️')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(otoRoller.length === 0)
  );

  return { embeds: [embed], components: [row1, row2] };
}

module.exports = { otorolPanel };
