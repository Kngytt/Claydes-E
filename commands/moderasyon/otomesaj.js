const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed, uyariEmbed, basariEmbed, kod, kisalt } = require('../../utils/core/yardimci');

const MAX_OTOMESAJ = 50;

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const p = config.prefix;
  const islem = args[0]?.toLowerCase();

  // --- LİSTE ---
  if (islem === 'liste' || islem === 'list') {
    const sunucu = await Sunucu.findOne({ guildId: message.guild.id }).lean();
    const liste = sunucu?.autoResponses || [];
    if (liste.length === 0) return message.reply({ embeds: [uyariEmbed(config.t('mod_am_none'))] });
    const metin = liste.map((r, i) => `**${i + 1}.** \`${kod(r.trigger, 50)}\` → ${kisalt(r.response, 80)}`).join('\n');
    return message.reply({ embeds: [basariEmbed(kisalt(config.t('mod_am_list', { n: liste.length, metin }), 4000))] });
  }

  // --- SİL ---
  if (islem === 'sil' || islem === 'delete' || islem === 'remove') {
    const hedef = args[1];
    if (!hedef) return message.reply({ embeds: [uyariEmbed(config.t('mod_am_del_usage', { p }))] });
    const sunucu = await Sunucu.findOne({ guildId: message.guild.id });
    const onceki = sunucu?.autoResponses?.length || 0;
    if (!sunucu || onceki === 0) return message.reply({ embeds: [uyariEmbed(config.t('mod_am_del_empty'))] });

    sunucu.autoResponses = sunucu.autoResponses.filter((r) => r.trigger.toLowerCase() !== hedef.toLowerCase());
    if (sunucu.autoResponses.length === onceki) {
      return message.reply({ embeds: [uyariEmbed(config.t('mod_am_del_notfound', { hedef: kod(hedef, 50), p }))] });
    }
    await sunucu.save();
    return message.reply({ embeds: [basariEmbed(config.t('mod_am_deleted', { hedef: kod(hedef, 50) }))] });
  }

  // --- EKLE / GÜNCELLE ---
  const tetikleyici = args[0];
  const cevap = args.slice(1).join(' ');

  if (!tetikleyici || !cevap) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_am_usage', { p }))] });
  }
  if (tetikleyici.length > 50) return message.reply({ embeds: [hataEmbed(config.t('mod_am_trig_long'))] });
  if (cevap.length > 1500) return message.reply({ embeds: [hataEmbed(config.t('mod_am_resp_long'))] });

  let sunucu = await Sunucu.findOne({ guildId: message.guild.id });
  if (!sunucu) sunucu = new Sunucu({ guildId: message.guild.id });

  const mevcutIndex = sunucu.autoResponses.findIndex((r) => r.trigger.toLowerCase() === tetikleyici.toLowerCase());
  if (mevcutIndex > -1) {
    sunucu.autoResponses[mevcutIndex].response = cevap;
  } else {
    if (sunucu.autoResponses.length >= MAX_OTOMESAJ) {
      return message.reply({ embeds: [hataEmbed(config.t('mod_am_max', { max: MAX_OTOMESAJ }))] });
    }
    sunucu.autoResponses.push({ trigger: tetikleyici, response: cevap });
  }
  await sunucu.save();

  message.reply({ embeds: [basariEmbed(config.t('mod_am_added', { tetik: kod(tetikleyici, 50), cevap: kod(kisalt(cevap, 200), 200) }))] });
};
