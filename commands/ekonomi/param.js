const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const hesap = await eko.hesapGetir(hedef.id);
  const tr = config.t;
  const gerekenXp = eko.xpGerekli(hesap.seviye);
  const mevcutXp = Math.max(0, Number(hesap.xp) || 0);
  const oran = Math.min(100, Math.floor((mevcutXp / gerekenXp) * 100));
  const cubukUzunlugu = 12;
  const dolu = Math.round((oran / 100) * cubukUzunlugu);
  const cubuk = '▰'.repeat(dolu) + '▱'.repeat(cubukUzunlugu - dolu);
  const premium = eko.premiumMu(hesap);
  const seri = eko.seriGetir(hesap);

  const embed = new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor({ name: client.user.username + ' | ' + (config.dil === 'en' ? 'Wallet' : 'Cüzdan'), iconURL: hedef.displayAvatarURL() })
    .setDescription([
      '## 🪙 ' + (config.dil === 'en' ? 'Wallet' : 'Cüzdan'),
      config.dil === 'en' ? 'Your Claydes economy overview.' : 'Claydes ekonomi hesabının genel görünümü.',
      '',
      '### ' + (config.dil === 'en' ? 'Balance' : 'Bakiye'),
      '**' + eko.sayi(hesap.coin) + ' {coin_emoji}**',
    ].join('\n'))
    .addFields(
      { name: config.dil === 'en' ? 'Level' : 'Seviye', value: '**' + hesap.seviye + '**', inline: true },
      { name: config.dil === 'en' ? 'Popularity' : 'Popülerlik', value: '**' + eko.sayi(hesap.populerlik) + '** 🦋', inline: true },
      { name: '{seri_atesi_emoji} ' + tr('lbl_streak'), value: seri > 0 ? '**' + tr('streak_days', { n: seri }) + '**' : tr('streak_none', { p: config.prefix }), inline: true },
      { name: config.dil === 'en' ? 'Rank' : 'Rütbe', value: eko.rutbeAdi(eko.rutbeBul(hesap.seviye), client.user.username, config.dil), inline: true },
      { name: config.dil === 'en' ? 'Status' : 'Durum', value: premium ? '✨ Premium' : (config.dil === 'en' ? 'Standard' : 'Standart'), inline: true },
      { name: config.dil === 'en' ? 'Experience' : 'Deneyim', value: cubuk + ' **' + oran + '%**\n' + eko.sayi(mevcutXp) + ' / ' + eko.sayi(gerekenXp) + ' XP', inline: false }
    )
    .setThumbnail(hedef.displayAvatarURL())
    .setFooter({ text: config.dil === 'en' ? 'Use ' + config.prefix + 'hesap-bilgi to view your full profile card.' : 'Tam profil kartın için ' + config.prefix + 'hesap-bilgi komutunu kullan.' });

  return message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
