const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { DILLER, t } = require('../../utils/dil');
const { hataEmbed } = require('../../utils/core/yardimci');

function menu(tr, aktifDil) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('dil_sec')
      .setPlaceholder(tr('lang_placeholder'))
      .addOptions(Object.entries(DILLER).map(([kod, d]) =>
        new StringSelectMenuOptionBuilder().setLabel(d.ad).setEmoji(d.emoji).setValue(kod).setDefault(kod === aktifDil)
      ))
  );
}

function panel(client, user, dil) {
  const tr = (k, v) => t(dil, k, v);
  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setTitle(`{kure_emoji} ${tr('lang_title', { bot: client.user.username })}`)
    .setDescription(`${tr('lang_desc', { user: user.username, bot: client.user.username })}\n\n${tr('lang_current', { dil: `${DILLER[dil].emoji} ${DILLER[dil].ad}` })}`)
    .setFooter({ text: tr('lang_note') });
  return { embeds: [embed], components: [menu(tr, dil)] };
}

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const mevcut = (await Sunucu.findOne({ guildId: message.guild.id }).lean())?.dil || 'tr';
  const msg = await message.reply(panel(client, message.author, DILLER[mevcut] ? mevcut : 'tr'));
  const toplayici = msg.createMessageComponentCollector({ time: 2 * 60 * 1000 });

  toplayici.on('collect', async (i) => {
    try {
      if (i.user.id !== message.author.id) return i.reply({ content: '❌', flags: 64 });
      if (!i.isStringSelectMenu() || i.customId !== 'dil_sec') return;
      const secilen = i.values[0];
      if (!DILLER[secilen]) return;

      await Sunucu.findOneAndUpdate({ guildId: message.guild.id }, { $set: { dil: secilen } }, { upsert: true, setDefaultsOnInsert: true });
      await i.update(panel(client, message.author, secilen)).catch(() => {});
      i.followUp({ content: t(secilen, 'lang_set', { dil: `${DILLER[secilen].emoji} ${DILLER[secilen].ad}` }), flags: 64 }).catch(() => {});
    } catch (err) { console.error('[DİL] Hata:', err); }
  });

  toplayici.on('end', () => msg.edit({ components: [] }).catch(() => {}));
};
