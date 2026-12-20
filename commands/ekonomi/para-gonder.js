const { EmbedBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { hataEmbed, kullaniciBul, kod } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: tr('ekn_usage_pay', { p: config.prefix }) }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('tr_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const gonderenHesap = await eko.hesapGetir(message.author.id);
  const miktar = eko.miktarCoz(args[1], gonderenHesap.coin);
  if (!miktar) return message.reply({ embeds: [hataEmbed(tr('err_amount'))] });

  const dusen = await eko.coinDus(message.author.id, miktar);
  if (!dusen) return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(gonderenHesap.coin) }))] });
  try {
    await eko.coinEkle(hedef.id, miktar);
  } catch (error) {
    await eko.coinEkle(message.author.id, miktar).catch(() => {});
    console.error('[PARA GÖNDER] Transfer geri alındı:', error);
    return message.reply({ embeds: [hataEmbed(tr('ekn_mc_error'))] });
  }

  const not = kod(args.slice(2).join(' '), 200);
  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('tr_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`{tik_emoji} • ${tr('tr_ok')}\n{bot_emoji} • ${tr('tr_hint', { p: config.prefix })}`)
    .addFields(
      { name: `🤖 • ${tr('lbl_sender')}`, value: `${message.author}`, inline: false },
      { name: `🪙 • ${tr('lbl_amount')}`, value: eko.sayi(miktar), inline: false },
      { name: `👑 • ${tr('lbl_receiver')}`, value: `${hedef}`, inline: false },
      { name: `✏️ • ${tr('lbl_note')}`, value: not || tr('no_note'), inline: false }
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
};
