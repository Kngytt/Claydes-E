const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');

// Envanter: sahip olduğun kazmaları gösterir (satın almak için C!market)
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const k = await eko.hesapGetir(message.author.id);

  const satirlar = k.kazmalar.filter((x) => x.kalan > 0).map((x) => {
    const t = eko.KAZMALAR.find((y) => y.id === x.id);
    return t ? `${t.emoji} **${eko.urunAdi(t, config.dil)}** — ${x.kalan} ${tr('env_uses')}` : null;
  }).filter(Boolean);

  const embed = new EmbedBuilder()
    .setColor('#E67E22')
    .setAuthor({ name: `${client.user.username} | ${tr('env_pick')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`${satirlar.join('\n') || `\`${tr('env_none')}\``}\n\n{market_emoji} \`${config.prefix}market\`  •  {kazma_emoji} \`${config.prefix}maden-kaz\``)
    .setFooter({ text: tr('mk_balance', { coin: eko.sayi(k.coin) }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
