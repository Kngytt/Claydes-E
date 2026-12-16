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
    return message.reply({ embeds: [uyariEmbed(config.t('mod_dis_usage', { p: config.prefix }))] });
  }

  // Takma adı gerçek komut adına çevir (yardım -> yardim); komut gerçekten var mı kontrol et
  const hedefKomut = girilen === 'all' ? 'all' : (ALIAS[girilen] || girilen);
  if (hedefKomut !== 'all' && !client.commands.has(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_dis_notfound', { girilen: kod(girilen, 50) }))] });
  }
  if (['disable', 'enable'].includes(hedefKomut)) {
    return message.reply({ embeds: [hataEmbed(config.t('mod_dis_protected'))] });
  }

  const db = oku();
  if (!db[message.guild.id]) db[message.guild.id] = {};
  if (!db[message.guild.id][message.channel.id]) db[message.guild.id][message.channel.id] = [];

  if (db[message.guild.id][message.channel.id].includes(hedefKomut)) {
    return message.reply({ embeds: [uyariEmbed(config.t('mod_dis_already', { komut: hedefKomut }))] });
  }

  db[message.guild.id][message.channel.id].push(hedefKomut);
  yaz(db);

  const mesaj = hedefKomut === 'all'
    ? config.t('mod_dis_all')
    : config.t('mod_dis_one', { komut: hedefKomut });

  message.reply({ embeds: [basariEmbed(config.t('mod_dis_ok', { mesaj, p: config.prefix, komut: hedefKomut }))] });
};
