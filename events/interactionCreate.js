const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ChannelType,
  PermissionsBitField,
} = require('discord.js');

const Sunucu = require('../models/Sunucu');
const Basvuru = require('../models/Basvuru');
const { otorolPanel } = require('../utils/moderasyon/otorolPanel');
const { kod, kisalt } = require('../utils/core/yardimci');
const B = require('../utils/botlist/botlistMesaj');
const { dilAl } = require('../utils/dil');
const ekOyunlar = require('../utils/oyun/ekOyunlar');

const EPHEMERAL = 64;

const yanit = (interaction, content) => interaction.reply({ content, flags: EPHEMERAL }).catch(() => {});
const yoneticiMi = (i) => Boolean(i.member?.permissions?.has(PermissionsBitField.Flags.Administrator));

function botlistYetkiliMi(i, sunucu) {
  if (yoneticiMi(i)) return true;
  const rolId = sunucu?.botlist?.gelistiriciRolId;
  return Boolean(rolId && i.member?.roles?.cache?.has(rolId));
}

// Mesajdaki ilk buton satırının tüm butonlarını devre dışı bırakır
function butonlariKapat(mesaj) {
  const satir = mesaj.components?.[0];
  if (!satir) return [];
  return [new ActionRowBuilder().addComponents(satir.components.map((c) => ButtonBuilder.from(c).setDisabled(true)))];
}

// Botun atayabileceği en yüksek rolün sırası
const botRolSirasi = (guild) => guild.members.me?.roles?.highest?.position ?? 0;

// ==========================================================
// BOTLİST
// ==========================================================
async function botlistButon(client, interaction, config) {
  const id = interaction.customId;
  const tr = await dilAl(interaction.guildId);

  // --- Başvuru formunu aç ---
  if (id === 'botlist_basvuru_baslat') {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu?.botlist?.yetkiliKanalId) return yanit(interaction, tr('bl_not_setup'));
    if (sunucu.botlist.aktifMi === false) {
      return yanit(interaction, tr('bl_closed_long'));
    }

    const modal = new ModalBuilder().setCustomId('botlist_form_gonder').setTitle(tr('bl_form_title'));
    const botIdInput = new TextInputBuilder().setCustomId('bot_id').setLabel(tr('bl_in_botid')).setPlaceholder(tr('bl_in_botid_ph')).setStyle(TextInputStyle.Short).setRequired(true);
    const prefixInput = new TextInputBuilder().setCustomId('bot_prefix').setLabel(tr('bl_in_prefix')).setPlaceholder(tr('bl_in_prefix_ph')).setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(10);
    const turInput = new TextInputBuilder().setCustomId('bot_tur').setLabel(tr('bl_in_type')).setPlaceholder(tr('bl_in_type_ph')).setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(30);

    modal.addComponents(
      new ActionRowBuilder().addComponents(botIdInput),
      new ActionRowBuilder().addComponents(prefixInput),
      new ActionRowBuilder().addComponents(turInput)
    );
    return interaction.showModal(modal);
  }

  // --- Başvuruyu onayla ---
  if (id.startsWith('botlist_onayla_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu) return yanit(interaction, tr('bl_settings_missing'));
    if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));

    const [, , basvuranId, botId] = id.split('_');

    const basvuru = await Basvuru.findOne({ botId, guildId: interaction.guildId });
    if (basvuru && basvuru.durum === 'onaylandi') {
      return interaction.update({ components: butonlariKapat(interaction.message) }).catch(() => {});
    }

    const onayEmbed = B.onayEmbed({
      guild: interaction.guild,
      botId,
      sahipId: basvuranId,
      tur: basvuru?.botTur,
      yetkili: `${interaction.user}`,
      tr,
    });

    await interaction.update({ embeds: [onayEmbed], components: [] });

    if (basvuru && basvuru.durum === 'bekliyor') {
      basvuru.durum = 'onaylandi';
      await basvuru.save();
      try {
        const basvuran = await client.users.fetch(basvuranId);
        await basvuran.send({ embeds: [new EmbedBuilder().setColor('Green').setDescription(tr('bl_approved_dm', { sunucu: interaction.guild.name, yetkili: interaction.user.tag }))] });
      } catch (error) { /* DM kapalı olabilir */ }
    }

    if (sunucu.botlist.botlarRolId) {
      const botMember = await interaction.guild.members.fetch(botId).catch(() => null);
      if (botMember) botMember.roles.add(sunucu.botlist.botlarRolId).catch(() => {});
    }
    return;
  }

  // --- Başvuruyu reddet (sebep formu aç) ---
  if (id.startsWith('botlist_reddet_')) {
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu) return yanit(interaction, tr('bl_settings_missing'));
    if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));

    const modal = new ModalBuilder().setCustomId(`reddet_sebep_${id}`).setTitle(tr('bl_reject_title'));
    const sebepInput = new TextInputBuilder().setCustomId('red_sebebi').setLabel(tr('bl_reject_input')).setPlaceholder(tr('bl_reject_input_ph')).setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(500);
    modal.addComponents(new ActionRowBuilder().addComponents(sebepInput));
    return interaction.showModal(modal);
  }

  // --- Başvuru mesajını yeniden gönder ---
  if (id === 'botlist_mesaj_gonder') {
    if (!yoneticiMi(interaction)) return yanit(interaction, tr('bl_no_perm'));
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
    if (!sunucu?.botlist?.basvuruKanalId) return yanit(interaction, tr('bl_apply_ch_notset'));

    const kanal = interaction.guild.channels.cache.get(sunucu.botlist.basvuruKanalId);
    if (!kanal) return yanit(interaction, tr('bl_apply_ch_missing'));

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(tr('bl_panel_msg_title'))
      .setDescription(tr('bl_panel_msg_desc'))
      .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() || undefined });
    const buton = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('botlist_basvuru_baslat').setLabel(tr('bl_panel_msg_btn')).setEmoji('🐼').setStyle(ButtonStyle.Primary)
    );

    try {
      await kanal.send({ embeds: [embed], components: [buton] });
    } catch (err) {
      return yanit(interaction, tr('bl_cant_send', { kanal: `${kanal}` }));
    }
    return yanit(interaction, tr('bl_msg_resent', { kanal: `${kanal}` }));
  }

  // --- Sistemi aç / kapat ---
  if (id === 'botlist_durum_degistir') {
    if (!yoneticiMi(interaction)) return yanit(interaction, tr('bl_no_perm'));
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId });
    if (!sunucu || !sunucu.botlist) return yanit(interaction, tr('bl_sys_missing'));

    const yeniDurum = sunucu.botlist.aktifMi === false;
    sunucu.botlist.aktifMi = yeniDurum;
    await sunucu.save();

    const yeniButonlar = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel(tr('bl_btn_send_msg')).setEmoji('📩').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel(tr(yeniDurum ? 'bl_btn_close' : 'bl_btn_open')).setEmoji(yeniDurum ? '🔴' : '🟢').setStyle(yeniDurum ? ButtonStyle.Danger : ButtonStyle.Success),
      new ButtonBuilder().setCustomId('botlist_yeniden_kur').setLabel(tr('bl_btn_reinstall')).setEmoji('🔄').setStyle(ButtonStyle.Secondary)
    );

    await interaction.update({ components: [yeniButonlar] });
    return interaction.followUp({ content: tr(yeniDurum ? 'bl_sys_on' : 'bl_sys_off'), flags: EPHEMERAL }).catch(() => {});
  }

  // --- Yeniden kur ---
  if (id === 'botlist_yeniden_kur') {
    if (!yoneticiMi(interaction)) return yanit(interaction, tr('bl_no_perm'));
    const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).select('prefix').lean();
    const prefix = sunucu?.prefix || config.prefix;
    return yanit(interaction, tr('bl_reinstall', { prefix }));
  }
}

async function botlistFormu(client, interaction) {
  await interaction.deferReply({ flags: EPHEMERAL });
  const tr = await dilAl(interaction.guildId);

  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  if (!sunucu?.botlist?.yetkiliKanalId) return interaction.editReply({ content: tr('bl_not_setup') });
  if (sunucu.botlist.aktifMi === false) return interaction.editReply({ content: tr('bl_closed') });

  const botId = interaction.fields.getTextInputValue('bot_id').trim();
  const prefix = kod(interaction.fields.getTextInputValue('bot_prefix').trim(), 10);
  const tur = kod(interaction.fields.getTextInputValue('bot_tur').trim(), 30) || tr('bl_type_default');

  if (!/^\d{15,25}$/.test(botId)) {
    return interaction.editReply({ content: tr('bl_bad_botid') });
  }

  const mevcut = await Basvuru.findOne({ botId, guildId: interaction.guildId });
  if (mevcut && mevcut.durum === 'bekliyor') return interaction.editReply({ content: tr('bl_already_pending') });
  if (mevcut && mevcut.durum === 'onaylandi') return interaction.editReply({ content: tr('bl_already_approved') });

  const yetkiliKanal = interaction.guild.channels.cache.get(sunucu.botlist.yetkiliKanalId);
  if (!yetkiliKanal) return interaction.editReply({ content: tr('bl_staff_ch_missing') });

  const embed = B.basvuruEmbed({ guild: interaction.guild, botId, sahipId: interaction.user.id, prefix, tur, tr });

  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel(tr('bl_btn_invite')).setURL(`https://micup.gg/oauth2/authorize?client_id=${botId}&permissions=0&scope=bot%20applications.commands`).setStyle(ButtonStyle.Link),
    new ButtonBuilder().setCustomId(`botlist_onayla_${interaction.user.id}_${botId}`).setLabel(tr('bl_btn_approve')).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`botlist_reddet_${interaction.user.id}_${botId}`).setLabel(tr('bl_btn_reject')).setStyle(ButtonStyle.Danger)
  );

  let gonderilen;
  try {
    gonderilen = await yetkiliKanal.send({
      content: [`<@${interaction.user.id}>`, sunucu.botlist.gelistiriciRolId ? `<@&${sunucu.botlist.gelistiriciRolId}>` : null].filter(Boolean).join(' | '),
      embeds: [embed],
      components: [butonlar],
    });
  } catch (err) {
    console.error('[BOTLİST] Yetkili kanalına gönderilemedi:', err.message);
    return interaction.editReply({ content: tr('bl_not_forwarded') });
  }

  await Basvuru.findOneAndUpdate(
    { botId, guildId: interaction.guildId },
    { sahipId: interaction.user.id, durum: 'bekliyor', mesajId: gonderilen.id, prefix, botTur: tur },
    { upsert: true }
  );
  return interaction.editReply({ content: tr('bl_apply_received') });
}

async function botlistRedSebebi(client, interaction) {
  const tr = await dilAl(interaction.guildId);
  const sunucu = await Sunucu.findOne({ guildId: interaction.guildId }).lean();
  if (!botlistYetkiliMi(interaction, sunucu)) return yanit(interaction, tr('bl_no_authority'));
  if (!interaction.message) return yanit(interaction, tr('bl_no_app_msg'));

  const orijinalId = interaction.customId.replace('reddet_sebep_', '');
  const sebep = kod(interaction.fields.getTextInputValue('red_sebebi'), 500);
  const [, , basvuranId, botId] = orijinalId.split('_');

  const redEmbed = new EmbedBuilder()
    .setColor('Red')
    .setAuthor({ name: tr('bl_rejected_title', { bot: client.user.username }), iconURL: client.user.displayAvatarURL() })
    .setDescription(`• **${tr('bl_f_id')}**\n\`${botId}\`\n• **${tr('bl_f_dev')}**\n<@${basvuranId}>\n• **${tr('bl_f_rejector')}**\n${interaction.user}\n• **${tr('bl_f_reason')}**\n\`\`\`${sebep}\`\`\``)
    .setTimestamp();

  await interaction.message.edit({ embeds: [redEmbed], components: butonlariKapat(interaction.message) });
  await interaction.reply({ content: tr('bl_rejected_ok'), flags: EPHEMERAL });

  try {
    const basvuran = await client.users.fetch(basvuranId);
    await basvuran.send({ embeds: [new EmbedBuilder().setColor('Red').setTitle(tr('bl_rejected_dm_title')).setDescription(tr('bl_rejected_dm_desc', { sunucu: interaction.guild.name, sebep }))] });
  } catch (error) { /* DM kapalı olabilir */ }

  await Basvuru.deleteOne({ botId, guildId: interaction.guildId });
}

// ==========================================================
// ROL MENÜSÜ (BUTONLA ROL ALMA)
// ==========================================================
async function rolAl(interaction) {
  const rolId = interaction.customId.split('_')[1];
  const tr = await dilAl(interaction.guildId);

  // Micup 3 saniye kuralı için anında yanıt ver
  await interaction.reply({ content: tr('ekn_ev_role_checking'), flags: EPHEMERAL }).catch(() => {});

  try {
    const rol = interaction.guild.roles.cache.get(rolId);
    if (!rol) return interaction.editReply({ content: tr('ekn_ev_role_deleted') }).catch(() => {});

    if (rol.position >= botRolSirasi(interaction.guild)) {
      return interaction.editReply({ content: tr('ekn_ev_role_too_high') }).catch(() => {});
    }

    if (interaction.member.roles.cache.has(rolId)) {
      await interaction.member.roles.remove(rol);
      return interaction.editReply({ content: tr('ekn_ev_role_removed', { rol: rol.name }) }).catch(() => {});
    }
    await interaction.member.roles.add(rol);
    return interaction.editReply({ content: tr('ekn_ev_role_added', { rol: rol.name }) }).catch(() => {});
  } catch (error) {
    return interaction.editReply({ content: tr('ekn_ev_role_error') }).catch(() => {});
  }
}

// ==========================================================
// OTOROL PANELİ (sadece Yönetici)
// ==========================================================
async function sunucuGetirYadaOlustur(guildId) {
  return (await Sunucu.findOne({ guildId })) || new Sunucu({ guildId });
}

async function otorolEtkilesim(interaction) {
  const tr = await dilAl(interaction.guildId);
  if (!yoneticiMi(interaction)) return yanit(interaction, tr('ekn_ev_otorol_admin'));
  const id = interaction.customId;

  // --- Butonlar ---
  if (interaction.isButton()) {
    if (id === 'otorol_ekle_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      const sinir = botRolSirasi(interaction.guild);

      const roller = interaction.guild.roles.cache
        .filter((r) => !r.managed && r.id !== interaction.guild.id && r.position < sinir && !sunucu.otoRoller.includes(r.id))
        .sort((a, b) => b.position - a.position)
        .first(25);

      if (roller.length === 0) {
        return interaction.editReply({ content: tr('ekn_ev_otorol_none') }).catch(() => {});
      }

      const secenekler = roller.map((r) => new StringSelectMenuOptionBuilder().setLabel(kisalt(r.name, 100)).setValue(r.id));
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('otorol_secim_menu').setPlaceholder(tr('ekn_ev_otorol_pick')).setMinValues(1).setMaxValues(roller.length).addOptions(secenekler)
      );
      return interaction.editReply({ components: [menu] }).catch(() => {});
    }

    if (id === 'otorol_sil_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRoller = [];
      await sunucu.save();

      await interaction.message.edit(otorolPanel(sunucu, tr)).catch(() => {});
      return interaction.editReply({ content: tr('ekn_ev_otorol_cleared') }).catch(() => {});
    }

    if (id === 'otorol_log_btn') {
      await interaction.deferReply({ flags: EPHEMERAL }).catch(() => {});
      const kanallar = interaction.guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).first(25);
      if (kanallar.length === 0) return interaction.editReply({ content: tr('ekn_ev_no_text_ch') }).catch(() => {});

      const secenekler = kanallar.map((c) => new StringSelectMenuOptionBuilder().setLabel(kisalt(c.name, 100)).setValue(c.id));
      const menu = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder().setCustomId('otorol_log_menu').setPlaceholder(tr('ekn_ev_log_pick')).addOptions(secenekler)
      );
      return interaction.editReply({ components: [menu] }).catch(() => {});
    }
    return;
  }

  // --- Seçim menüleri ---
  if (interaction.isStringSelectMenu()) {
    if (id === 'otorol_secim_menu') {
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRoller = [...new Set([...sunucu.otoRoller, ...interaction.values])];
      await sunucu.save();

      await interaction.update({ content: tr('ekn_ev_otorol_added'), components: [] });
      interaction.channel.send(otorolPanel(sunucu, tr)).catch(() => {});
      return;
    }

    if (id === 'otorol_log_menu') {
      const sunucu = await sunucuGetirYadaOlustur(interaction.guildId);
      sunucu.otoRolLogKanalId = interaction.values[0];
      await sunucu.save();
      return interaction.update({ content: tr('ekn_ev_log_set', { kanal: interaction.values[0] }), components: [] });
    }
  }
}

// ==========================================================
module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction, config) {
    const id = interaction.customId;
    if (!id) return; // buton/menü/form değilse çık

    // Sadece bu dosyanın ilgilendiği etkileşimler (yardım ve oyunlar menüleri kendi collector'larında işleniyor)
    const bizim = id.startsWith('botlist_') || id.startsWith('rolal_') || id.startsWith('otorol_') || id.startsWith('reddet_sebep_') || id.startsWith('claydes_hizli_') || id.startsWith('claydes_hangman_');
    if (!bizim) return;

    try {
      if (interaction.isButton() && (id.startsWith('claydes_hizli_') || id.startsWith('claydes_hangman_'))) {
        const oyunDili = await dilAl(interaction.guildId);
        if (id.startsWith('claydes_hizli_')) return await ekOyunlar.hizliButon(interaction, oyunDili);
        return await ekOyunlar.adamAsmacaButon(interaction, oyunDili);
      }
      if (interaction.isButton()) {
        if (id.startsWith('botlist_')) return await botlistButon(client, interaction, config);
        if (id.startsWith('rolal_')) return await rolAl(interaction);
        if (id.startsWith('otorol_')) return await otorolEtkilesim(interaction);
      } else if (interaction.isModalSubmit()) {
        if (id === 'botlist_form_gonder') return await botlistFormu(client, interaction);
        if (id.startsWith('reddet_sebep_')) return await botlistRedSebebi(client, interaction);
      } else if (interaction.isStringSelectMenu()) {
        if (id.startsWith('otorol_')) return await otorolEtkilesim(interaction);
      }
    } catch (err) {
      console.error('[ETKİLEŞİM HATASI]', id, err);
      const tr = await dilAl(interaction.guildId);
      const mesaj = { content: tr('ekn_ev_error'), flags: EPHEMERAL };
      if (interaction.replied || interaction.deferred) interaction.followUp(mesaj).catch(() => {});
      else interaction.reply(mesaj).catch(() => {});
    }
  },
};
