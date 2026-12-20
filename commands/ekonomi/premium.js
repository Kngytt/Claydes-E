const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');

// Fiyatlar ve satın alma bağlantısı config.json içindeki "premium" bölümünden değiştirilebilir.
// Varsayılan planların adı çeviri anahtarıdır (adKey); config'ten gelen planlarda doğrudan "ad" yazılır.
const VARSAYILAN_PLANLAR = [
  { adKey: 'ekn_prem_plan_1w', fiyat: '5 TL' },
  { adKey: 'ekn_prem_plan_1m', fiyat: '15 TL', eski: '20 TL' },
  { adKey: 'ekn_prem_plan_3m', fiyat: '40 TL', eski: '60 TL' },
];

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const k = await eko.hesapGetir(message.author.id);
  const ayar = config.premium || {};
  const planlar = ayar.planlar || VARSAYILAN_PLANLAR;
  const bot = client.user.username;

  const liste = planlar.map((p) => `{elmas_emoji} • **${bot}+ ${p.adKey ? tr(p.adKey) : p.ad}**\n{nokta_emoji} ${tr('ekn_prem_price')}: ${p.fiyat}${p.eski ? ` ~~${p.eski}~~` : ''}`).join('\n\n');
  const durum = eko.premiumMu(k)
    ? tr('ekn_prem_active', { bitis: `<t:${Math.floor(new Date(k.premiumBitis).getTime() / 1000)}:D>`, kalan: eko.sureYaz(new Date(k.premiumBitis) - Date.now(), config.dil) })
    : tr('ekn_prem_inactive');

  const embed = new EmbedBuilder()
    .setColor('#1ABC9C')
    .setAuthor({ name: `${bot} | ${tr('ekn_prem_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(
      `${tr('ekn_prem_intro', { bot })}\n\n${liste}\n\n` +
      `${tr('ekn_prem_perks')}\n\n` +
      `${ayar.link ? tr('ekn_prem_buy_link', { bot, link: ayar.link }) : tr('ekn_prem_buy_owner')}\n\n${tr('ekn_prem_status', { durum })}`
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
