const { EmbedBuilder, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const RolMenu = require('../../models/RolMenu');
const { hataEmbed } = require('../../utils/core/yardimci');

const OZEL_EMOJI = /^<a?:\w+:\d+>$/;
const UNICODE_EMOJI = /\p{Extended_Pictographic}/u;
const emojiGecerliMi = (e) => OZEL_EMOJI.test(e) || UNICODE_EMOJI.test(e);

// "@Rol 🎮, @Rol2 💻" -> [{ rolId, emoji }]
function rolleriAyikla(metin) {
  const sonuc = [];
  for (const parca of metin.split(',')) {
    const eslesme = parca.match(/<@&(\d+)>/);
    if (!eslesme) continue;
    const emoji = parca.replace(/<@&\d+>/, '').trim();
    sonuc.push({ rolId: eslesme[1], emoji });
  }
  return sonuc;
}

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const filter = (m) => m.author.id === message.author.id;
  const belirlenmedi = config.t('mod_rk_unset');
  const durum = { kanal: null, tur: null, gorunum: null, icerik: null, roller: null };

  const goster = (renk = '#F1C40F', altYazi = null) => {
    const e = new EmbedBuilder()
      .setColor(renk)
      .setTitle(config.t('mod_rk_title'))
      .setDescription(
        config.t('mod_rk_intro') + '\n\n' +
        `⟩ **${config.t('mod_rk_l_channel')}:**\n${durum.kanal ?? belirlenmedi}\n\n` +
        `⟩ **${config.t('mod_rk_l_type')}:**\n${durum.tur ?? belirlenmedi}\n\n` +
        `⟩ **${config.t('mod_rk_l_style')}:**\n${durum.gorunum ?? belirlenmedi}\n\n` +
        `⟩ **${config.t('mod_rk_l_content')}:**\n${durum.icerik ?? belirlenmedi}\n\n` +
        `⟩ **${config.t('mod_rk_l_roles')}:**\n${durum.roller ?? belirlenmedi}`
      );
    if (altYazi) e.setFooter({ text: altYazi, iconURL: message.guild.iconURL() || undefined });
    return e;
  };

  const setupMsg = await message.channel.send({ embeds: [goster()] });
  const iptalEt = (neden) => setupMsg.edit({ embeds: [hataEmbed(neden)] }).catch(() => {});

  // Bir soru sorar ve cevabı döndürür. İptal => 'iptal', süre dolarsa => null
  const soruSor = async (soru, adim) => {
    const soruMsg = await message.channel.send(config.t('mod_rk_step', { n: adim, soru }));
    const toplanan = await message.channel.awaitMessages({ filter, max: 1, time: 60000 }).catch(() => null);
    await soruMsg.delete().catch(() => {});
    if (!toplanan || toplanan.size === 0) return null;
    const cevap = toplanan.first();
    await cevap.delete().catch(() => {});
    if (['iptal', 'cancel'].includes(cevap.content.trim().toLowerCase())) return 'iptal';
    return cevap;
  };
  const bitti = (c) => !c || c === 'iptal';
  const bitisMesaji = (c) => (c === 'iptal' ? config.t('mod_rk_cancelled') : config.t('mod_rk_timeout'));

  // 1. Kanal
  const kanalMsg = await soruSor(config.t('mod_rk_q_channel'), 1);
  if (bitti(kanalMsg)) return iptalEt(bitisMesaji(kanalMsg));
  const hedefKanal = kanalMsg.mentions.channels.first();
  if (!hedefKanal || hedefKanal.type !== ChannelType.GuildText) return iptalEt(config.t('mod_rk_bad_channel'));
  if (!hedefKanal.permissionsFor(message.guild.members.me)?.has([PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages])) {
    return iptalEt(config.t('mod_no_send', { kanal: hedefKanal }));
  }
  durum.kanal = `${hedefKanal}`;
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 2. Tür
  const turMsg = await soruSor(config.t('mod_rk_q_type'), 2);
  if (bitti(turMsg)) return iptalEt(bitisMesaji(turMsg));
  const turHam = turMsg.content.trim().toLowerCase();
  const turMetin = turHam === 'button' ? 'buton' : turHam;
  if (!['buton', 'emoji'].includes(turMetin)) return iptalEt(config.t('mod_rk_bad_type'));
  const menuTuru = turMetin;
  durum.tur = config.t(`mod_rk_type_${menuTuru}`);
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 3. Görünüm
  const stilMsg = await soruSor(config.t('mod_rk_q_style'), 3);
  if (bitti(stilMsg)) return iptalEt(bitisMesaji(stilMsg));
  const stilMetin = stilMsg.content.trim().toLowerCase();
  if (!['embed', 'duz', 'düz', 'plain'].includes(stilMetin)) return iptalEt(config.t('mod_rk_bad_style'));
  const isEmbed = stilMetin === 'embed';
  durum.gorunum = isEmbed ? config.t('mod_rk_style_embed') : config.t('mod_rk_style_plain');
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 4. İçerik
  const icerikMsg = await soruSor(config.t('mod_rk_q_content'), 4);
  if (bitti(icerikMsg)) return iptalEt(bitisMesaji(icerikMsg));
  const icerik = icerikMsg.content.slice(0, 1900);
  if (!icerik.trim()) return iptalEt(config.t('mod_rk_empty_content'));
  durum.icerik = icerik.length > 300 ? icerik.slice(0, 297) + '...' : icerik;
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // 5. Roller ve emojiler
  const rollerMsg = await soruSor(config.t('mod_rk_q_roles'), 5);
  if (bitti(rollerMsg)) return iptalEt(bitisMesaji(rollerMsg));
  durum.roller = rollerMsg.content.slice(0, 900);
  await setupMsg.edit({ embeds: [goster()] }).catch(() => {});

  // --- Rolleri doğrula ---
  const botSirasi = message.guild.members.me.roles.highest.position;
  const kayitliRoller = [];
  const kullanilanRoller = new Set();
  const kullanilanEmojiler = new Set();

  for (const { rolId, emoji } of rolleriAyikla(rollerMsg.content)) {
    const guildRole = message.guild.roles.cache.get(rolId);
    if (!guildRole) continue;
    if (kullanilanRoller.has(rolId)) continue;

    if (guildRole.managed || guildRole.id === message.guild.id || guildRole.position >= botSirasi) {
      return iptalEt(config.t('mod_rk_role_denied', { rol: guildRole }));
    }

    let kullanilacakEmoji = emoji;
    if (!emoji || !emojiGecerliMi(emoji)) {
      if (menuTuru === 'emoji') return iptalEt(config.t('mod_rk_need_emoji', { ad: guildRole.name }));
      kullanilacakEmoji = '{nokta_emoji}';
    }
    if (menuTuru === 'emoji' && kullanilanEmojiler.has(kullanilacakEmoji)) {
      return iptalEt(config.t('mod_rk_dup_emoji', { emoji: kullanilacakEmoji }));
    }

    kullanilanRoller.add(rolId);
    kullanilanEmojiler.add(kullanilacakEmoji);
    kayitliRoller.push({ rolId, emoji: kullanilacakEmoji, label: guildRole.name.slice(0, 80) });
  }

  if (kayitliRoller.length === 0) return iptalEt(config.t('mod_rk_no_roles'));
  if (menuTuru === 'buton' && kayitliRoller.length > 25) return iptalEt(config.t('mod_rk_max_btn'));
  if (menuTuru === 'emoji' && kayitliRoller.length > 20) return iptalEt(config.t('mod_rk_max_emoji'));

  // --- Mesajı hazırla ---
  const gonderilecek = { content: isEmbed ? null : icerik };
  if (isEmbed) gonderilecek.embeds = [new EmbedBuilder().setColor('#2b2d31').setDescription(icerik)];

  if (menuTuru === 'buton') {
    const satirlar = [];
    for (let i = 0; i < kayitliRoller.length; i += 5) {
      const satir = new ActionRowBuilder();
      for (const r of kayitliRoller.slice(i, i + 5)) {
        satir.addComponents(new ButtonBuilder().setCustomId(`rolal_${r.rolId}`).setLabel(r.label).setEmoji(r.emoji).setStyle(ButtonStyle.Secondary));
      }
      satirlar.push(satir);
    }
    gonderilecek.components = satirlar;
  }

  let gonderilenMesaj;
  try {
    gonderilenMesaj = await hedefKanal.send(gonderilecek);
  } catch (err) {
    console.error('[ROL-KUR]', err.message);
    return iptalEt(config.t('mod_rk_send_fail'));
  }

  if (menuTuru === 'emoji') {
    for (const r of kayitliRoller) {
      await gonderilenMesaj.react(r.emoji).catch(() => console.log(`[ROL] ${r.emoji} tepkisi eklenemedi.`));
    }
  }

  await RolMenu.create({
    guildId: message.guild.id,
    channelId: hedefKanal.id,
    messageId: gonderilenMesaj.id,
    type: menuTuru,
    rollers: kayitliRoller,
  });

  await setupMsg.edit({ embeds: [goster('Green', config.t('mod_rk_done'))] }).catch(() => {});
};

module.exports.rolleriAyikla = rolleriAyikla;
module.exports.emojiGecerliMi = emojiGecerliMi;
