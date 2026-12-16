const { PermissionsBitField } = require('discord.js');
const { hataEmbed, uyariEmbed, basariEmbed, kod } = require('../../utils/core/yardimci');
const { ALIAS } = require('../../utils/core/alias');
const { oku, yaz } = require('../../utils/core/kapaliKomutlar');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const girilen = args[0]?.toLowerCase();
  if (!girilen) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_en_usage', { p: config.prefix }))] });
  }

  const hedefKomut = girilen === 'all' ? 'all' : (ALIAS[girilen] || girilen);
  if (hedefKomut !== 'all' && !client.commands.has(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_en_notfound', { girilen: kod(girilen, 50) }))] });
  }

  const db = oku();
  const sid = message.guild.id;
  const kid = message.channel.id;

  if (!db[sid] || !db[sid][kid] || (!db[sid][kid].includes(hedefKomut) && !db[sid][kid].includes(girilen))) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_en_already', { komut: hedefKomut }))] });
  }

  // Hem gerçek adı hem de eski kayıtlarda takma adla yazılmış halini kaldır
  db[sid][kid] = db[sid][kid].filter((k) => k !== hedefKomut && k !== girilen);
  if (db[sid][kid].length === 0) delete db[sid][kid];
  if (Object.keys(db[sid]).length === 0) delete db[sid];
  yaz(db);

  const mesaj = hedefKomut === 'all'
    ? config.t('mod_en_all')
    : config.t('mod_en_one', { komut: hedefKomut });

  message.reply({ embeds: [basariEmbed(config.t('mod_en_ok', { mesaj }))] });
};
