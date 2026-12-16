const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const Istatistik = require('../../models/Istatistik');
const eko = require('./ekonomi');
const { hataEmbed, kullaniciBul, kod } = require('../core/yardimci');

const ITEMLER = {
  gul: { ad: 'Gül', adEn: 'Rose', emoji: '🌹', komut: 'gül-gönder', fiyat: 10000, puan: 100, mesaj: 'ekn_pop_msg_gul', alan: 'gulGonderilen', toplamAd: 'ekn_pop_total_gul', genelAd: 'ekn_pop_all_gul' },
  tuy: { ad: 'Tüy', adEn: 'Feather', emoji: '🪶', komut: 'tüy-gönder', fiyat: 50000, puan: 600, mesaj: 'ekn_pop_msg_tuy', alan: 'tuyGonderilen', toplamAd: 'ekn_pop_total_tuy', genelAd: 'ekn_pop_all_tuy' },
  kalp: { ad: 'Kalp', adEn: 'Heart', emoji: '💖', fiyat: 150000, puan: 2000, mesaj: 'ekn_pop_msg_kalp', alan: 'kalpGonderilen', toplamAd: 'ekn_pop_total_kalp', genelAd: 'ekn_pop_all_kalp' },
  yildiz: { ad: 'Yıldız', adEn: 'Star', emoji: '⭐', fiyat: 500000, puan: 7500, mesaj: 'ekn_pop_msg_yildiz', alan: 'yildizGonderilen', toplamAd: 'ekn_pop_total_yildiz', genelAd: 'ekn_pop_all_yildiz' },
  tac: { ad: 'Taç', adEn: 'Crown', emoji: '👑', fiyat: 1500000, puan: 25000, mesaj: 'ekn_pop_msg_tac', alan: 'tacGonderilen', toplamAd: 'ekn_pop_total_tac', genelAd: 'ekn_pop_all_tac' },
  elmas: { ad: 'Elmas', adEn: 'Diamond', emoji: '💎', fiyat: 5000000, puan: 100000, mesaj: 'ekn_pop_msg_elmas', alan: 'elmasGonderilen', toplamAd: 'ekn_pop_total_elmas', genelAd: 'ekn_pop_all_elmas' },
};

async function gonder(client, message, args, config, tur) {
  const tr = config.t;
  const item = ITEMLER[tur];

  const hedef = await kullaniciBul(client, args[0]);
  if (!hedef) return message.reply({ embeds: [hataEmbed(tr('err_mention', { usage: tr('ekn_usage_pop', { p: config.prefix, cmd: item.komut }) }))] });
  if (hedef.id === message.author.id) return message.reply({ embeds: [hataEmbed(tr('err_self'))] });
  if (hedef.bot) return message.reply({ embeds: [hataEmbed(tr('err_bot'))] });

  const not = kod(args.slice(1).join(' '), 150);

  const dusen = await eko.coinDus(message.author.id, item.fiyat);
  if (!dusen) {
    const k = await eko.hesapGetir(message.author.id);
    return message.reply({ embeds: [hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) }) + `\n(${item.emoji} ${eko.sayi(item.fiyat)} 🪙)`)] });
  }

  let hedefGuncellendi = false;
  let gonderenGuncellendi = false;
  let genelGuncellendi = false;
  let gonderen;
  let genel;
  try {
    await Kullanici.findOneAndUpdate({ userId: hedef.id }, { $inc: { populerlik: item.puan } }, { upsert: true, setDefaultsOnInsert: true });
    hedefGuncellendi = true;
    gonderen = await Kullanici.findOneAndUpdate({ userId: message.author.id }, { $inc: { [item.alan]: 1 } }, { returnDocument: 'after' });
    gonderenGuncellendi = true;
    genel = await Istatistik.findOneAndUpdate({ anahtar: tur }, { $inc: { deger: 1 } }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true });
    genelGuncellendi = true;
  } catch (error) {
    // İşlem yarıda kalırsa hem coin hem de yapılan istatistik değişikliklerini geri al.
    if (genelGuncellendi) await Istatistik.updateOne({ anahtar: tur }, { $inc: { deger: -1 } }).catch(() => {});
    if (gonderenGuncellendi) await Kullanici.updateOne({ userId: message.author.id }, { $inc: { [item.alan]: -1 } }).catch(() => {});
    if (hedefGuncellendi) await Kullanici.updateOne({ userId: hedef.id }, { $inc: { populerlik: -item.puan } }).catch(() => {});
    await eko.coinEkle(message.author.id, item.fiyat).catch(() => {});
    console.error('[POPÜLERLİK] İşlem geri alındı:', error);
    return message.reply({ embeds: [hataEmbed(tr('ekn_mc_error'))] });
  }

  const embed = new EmbedBuilder()
    .setColor('#3498DB')
    .setAuthor({ name: `${client.user.username} | ${tr('ekn_pop_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(
      `${item.emoji} • ${tr(item.mesaj)}\n${tr('ekn_pop_added', { hedef: `${hedef}`, puan: item.puan })}\n` +
      tr('ekn_pop_hint', { p: config.prefix })
    )
    .addFields(
      { name: `• ${tr('lbl_sender')}`, value: `${message.author}`, inline: false },
      { name: `${item.emoji} • ${tr(item.toplamAd)}`, value: `${gonderen ? gonderen[item.alan] : 1}`, inline: false },
      { name: `• ${tr('lbl_receiver')}`, value: `${hedef}`, inline: false },
      { name: `✏️ • ${tr('lbl_note')}`, value: not || tr('no_note'), inline: false }
    )
    .setFooter({ text: tr('ekn_pop_footer', { bot: client.user.username, n: genel.deger, ad: tr(item.genelAd) }) });
  return message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });
}

module.exports = { ITEMLER, gonder };
