const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const orman = require('../../utils/ekonomi/orman');

// Kasalardan çıkan koleksiyon eşyalarını gösterir
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const dil = config.dil;
  const k = await eko.hesapGetir(message.author.id);
  const sahip = k.koleksiyon || {};

  const bolumler = Object.entries(orman.NADIRLIK).map(([id, n]) => {
    const liste = orman.ESYALAR.filter((e) => e.nadirlik === id);
    const satir = liste.map((e) => (sahip[e.id] > 0 ? `${e.emoji} ${orman.adGetir(e, dil)}${sahip[e.id] > 1 ? ` ×${sahip[e.id]}` : ''}` : '❔ ???')).join(' • ');
    return `${n.emoji} **${orman.adGetir(n, dil)}** (${liste.filter((e) => sahip[e.id] > 0).length}/${liste.length})\n${satir}`;
  });
  const toplam = orman.ESYALAR.length;
  const toplananSayi = orman.ESYALAR.filter((e) => sahip[e.id] > 0).length;

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setAuthor({ name: `${client.user.username} | ${tr('col_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`**${tr('col_progress', { sahip: toplananSayi, toplam })}**\n\n${bolumler.join('\n\n')}\n\n${tr('col_hint', { p: config.prefix })}`)
    .setFooter({ text: message.author.tag });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
