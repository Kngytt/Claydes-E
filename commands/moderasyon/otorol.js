const { PermissionsBitField } = require('discord.js');
const Sunucu = require('../../models/Sunucu');
const { hataEmbed } = require('../../utils/core/yardimci');
const { otorolPanel } = require('../../utils/moderasyon/otorolPanel');

module.exports.run = async (client, message, args, config) => {
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [hataEmbed(config.t('err_admin'))] });
  }

  const sunucu = (await Sunucu.findOne({ guildId: message.guild.id }).lean()) || { otoRoller: [], otoRolLogKanalId: null };
  message.reply(otorolPanel(sunucu, config.t));
};
