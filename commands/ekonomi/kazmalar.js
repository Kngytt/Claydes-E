const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const orman = require('../../utils/ekonomi/orman');

// Envanter: kazmalar, baltalar, odun ve kasalar (almak için C!market)
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const dil = config.dil;
  const k = await eko.hesapGetir(message.author.id);

  const kazmalar = (k.kazmalar || []).filter((x) => x.kalan > 0).map((x) => {
    const t = eko.KAZMALAR.find((y) => y.id === x.id);
    return t ? `${t.emoji} **${eko.urunAdi(t, dil)}** — ${x.kalan} ${tr('env_uses')}` : null;
  }).filter(Boolean);
  const baltalar = (k.baltalar || []).filter((x) => x.kalan > 0).map((x) => {
    const t = orman.BALTALAR.find((y) => y.id === x.id);
    return t ? `${t.emoji} **${orman.adGetir(t, dil)}** — ${x.kalan} ${tr('env_uses')}` : null;
  }).filter(Boolean);
  const kasalar = orman.KASALAR.filter((x) => (k.kasalar?.[x.id] || 0) > 0).map((x) => `${x.emoji} **${orman.adGetir(x, dil)}** ×${k.kasalar[x.id]}`);
  const odun = Number(k.odun) || 0;

  const bolumler = [];
  if (kazmalar.length) bolumler.push(`**{kazma_emoji} ${tr('env_picks')}**\n${kazmalar.join('\n')}`);
  if (baltalar.length) bolumler.push(`**{balta_emoji} ${tr('env_axes')}**\n${baltalar.join('\n')}`);
  if (odun > 0) bolumler.push(`**{odun_emoji} ${tr('env_wood')}**\n${eko.sayi(odun)} {odun_emoji} (≈ ${eko.sayi(odun * orman.ODUN_FIYAT)} {coin_emoji})`);
  if (kasalar.length) bolumler.push(`**{kasa_emoji} ${tr('env_crates')}**\n${kasalar.join('\n')}`);

  const embed = new EmbedBuilder()
    .setColor('#E67E22')
    .setAuthor({ name: `${client.user.username} | ${tr('env_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`${bolumler.join('\n\n') || `\`${tr('env_empty')}\``}\n\n${tr('env_hint', { p: config.prefix })}`)
    .setFooter({ text: tr('mk_balance', { coin: eko.sayi(k.coin) }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
