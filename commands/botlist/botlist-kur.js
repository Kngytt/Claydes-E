const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(tr('err_admin'))] });
  }

  // Zaten kuruluysa uyarı verelim ama üzerine yazmasına izin verelim.
  const mevcut = await Sunucu.findOne({ guildId: message.guild.id }).lean();
  if (mevcut && mevcut.botlist && mevcut.botlist.basvuruKanalId) {
    await message.channel.send({ embeds: [new EmbedBuilder().setColor('Orange').setDescription(tr('bl_kur_exists'))] });
  }

  const adimlar = [
    { anahtar: 'basvuruKanal', baslik: tr('bl_lbl_apply_ch'), soru: tr('bl_q_apply_ch'), tip: 'kanal' },
    { anahtar: 'yetkiliKanal', baslik: tr('bl_lbl_staff_ch'), soru: tr('bl_q_staff_ch'), tip: 'kanal' },
    { anahtar: 'yetkiliRol', baslik: tr('bl_lbl_staff_role'), soru: tr('bl_q_staff_role'), tip: 'rol' },
    { anahtar: 'botRol', baslik: tr('bl_lbl_bot_role'), soru: tr('bl_q_bot_role'), tip: 'rol' },
  ];
  const degerler = {};

  const goster = (renk = '#5865F2', altYazi = null) => {
    const satirlar = adimlar.map((a) => `⟩ **${a.baslik}:**\n${degerler[a.anahtar] ? `${degerler[a.anahtar]}` : tr('bl_none')}`);
    const e = new EmbedBuilder()
      .setColor(renk)
      .setTitle(tr('bl_kur_title'))
      .setDescription(tr('bl_wizard_desc') + satirlar.join('\n\n'));
    if (altYazi) e.setFooter({ text: altYazi, iconURL: message.guild.iconURL() || undefined });
    return e;
  };

  const setupMsg = await message.channel.send({ embeds: [goster()] });
  const filter = (m) => m.author.id === message.author.id;
  const iptalEt = (neden) => setupMsg.edit({ embeds: [hataEmbed(neden)] }).catch(() => {});

  const botSirasi = message.guild.members.me.roles.highest.position;

  for (let i = 0; i < adimlar.length; i++) {
    const adim = adimlar[i];
    const soruMsg = await message.channel.send(tr('bl_step', { n: i + 1, soru: adim.soru }));
    const toplanan = await message.channel.awaitMessages({ filter, max: 1, time: 60000 }).catch(() => null);
    await soruMsg.delete().catch(() => {});

    if (!toplanan || toplanan.size === 0) return iptalEt(tr('bl_timeout'));
    const cevap = toplanan.first();
    await cevap.delete().catch(() => {});
    if (['iptal', 'cancel'].includes(cevap.content.toLowerCase())) return iptalEt(tr('bl_cancelled'));

    if (adim.tip === 'kanal') {
      const kanal = cevap.mentions.channels.first();
      if (!kanal || kanal.type !== ChannelType.GuildText) return iptalEt(tr('bl_bad_channel'));
      if (!kanal.permissionsFor(message.guild.members.me)?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages])) {
        return iptalEt(tr('bl_no_ch_perm', { kanal: `${kanal}` }));
      }
      degerler[adim.anahtar] = kanal;
    } else {
      const rol = cevap.mentions.roles.first();
      if (!rol || rol.id === message.guild.id) return iptalEt(tr('bl_bad_role'));
      // Bota verilecek rolü botun atayabilmesi gerekir
      if (adim.anahtar === 'botRol' && (rol.managed || rol.position >= botSirasi)) {
        return iptalEt(tr('bl_role_too_high', { rol: `${rol}` }));
      }
      degerler[adim.anahtar] = rol;
    }
    await setupMsg.edit({ embeds: [goster()] }).catch(() => {});
  }

  // Önce veritabanına kaydet, başarılıysa "tamamlandı" göster
  try {
    await Sunucu.findOneAndUpdate(
      { guildId: message.guild.id },
      {
        $set: {
          'botlist.basvuruKanalId': degerler.basvuruKanal.id,
          'botlist.yetkiliKanalId': degerler.yetkiliKanal.id,
          'botlist.gelistiriciRolId': degerler.yetkiliRol.id,
          'botlist.botlarRolId': degerler.botRol.id,
          'botlist.aktifMi': true,
        },
      },
      { upsert: true }
    );
  } catch (err) {
    console.error('[BOTLİST-KUR]', err);
    return iptalEt(tr('bl_save_err'));
  }

  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('botlist_mesaj_gonder').setLabel(tr('bl_btn_send_msg')).setEmoji('📩').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('botlist_durum_degistir').setLabel(tr('bl_btn_close')).setEmoji('🔴').setStyle(ButtonStyle.Danger)
  );
  await setupMsg.edit({ embeds: [goster('Green', tr('bl_done'))], components: [butonlar] }).catch(() => {});
};
