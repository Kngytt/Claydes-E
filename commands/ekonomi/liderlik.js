const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { normalize } = require('../../utils/core/yardimci');

const TURLER = {
  coin: { alan: 'coin', baslik: 'ekn_lb_coin', yaz: (k) => `${eko.sayi(k.coin)} {coin_emoji}` },
  seviye: { alan: 'seviye', baslik: 'ekn_lb_level', yaz: (k, tr) => tr('ekn_lb_level_row', { n: k.seviye }) },
  populerlik: { alan: 'populerlik', baslik: 'ekn_lb_pop', yaz: (k) => `${eko.sayi(k.populerlik)} {kelebek_emoji}` },
};
const TUR_ESLE = { populer: 'populerlik', popularity: 'populerlik', popular: 'populerlik', level: 'seviye' };

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const girdi = normalize(args[0] || 'coin');
  const tur = TURLER[TUR_ESLE[girdi] || girdi] || TURLER.coin;

  const ilk = await Kullanici.find({ [tur.alan]: { $gt: tur.alan === 'seviye' ? 1 : 0 } }).sort({ [tur.alan]: -1, xp: -1 }).limit(10);
  if (ilk.length === 0) return message.reply(tr('ekn_lb_empty'));

  const madalya = ['{madalya_altin_emoji}', '{madalya_gumus_emoji}', '{madalya_bronz_emoji}'];
  const satirlar = await Promise.all(ilk.map(async (k, i) => {
    const u = await client.users.fetch(k.userId).catch(() => null);
    return `${madalya[i] || `**${i + 1}.**`} ${u ? u.username : `\`${k.userId}\``} — ${tur.yaz(k, tr)}`;
  }));

  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle(tr(tur.baslik))
    .setDescription(satirlar.join('\n'))
    .setFooter({ text: tr('ekn_lb_footer', { p: config.prefix }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
