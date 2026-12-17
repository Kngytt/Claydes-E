const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { basariEmbed, uyariEmbed } = require('../../utils/core/yardimci');

const BEKLEME = 24 * 60 * 60 * 1000;

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const k = await eko.hesapGetir(id);
  const simdi = Date.now();

  const bekle = () => uyariEmbed(tr('daily_wait', { sure: eko.sureYaz(BEKLEME - (simdi - new Date(k.sonGunluk).getTime()), config.dil) }));
  if (k.sonGunluk && simdi - new Date(k.sonGunluk).getTime() < BEKLEME) return message.reply({ embeds: [bekle()] });

  const premium = eko.premiumMu(k);
  const miktar = eko.rastgele(3000, 6000) * (premium ? 2 : 1);

  // Aynı anda iki kez almayı engellemek için koşullu ve atomik güncelleme
  // Seri: önceki ödül 48 saat içindeyse devam eder, yoksa 1'den başlar
  const seri = k.sonGunluk && simdi - new Date(k.sonGunluk).getTime() < 2 * BEKLEME ? (k.seri || 0) + 1 : 1;
  const yeni = await Kullanici.findOneAndUpdate(
    { userId: id, $or: [{ sonGunluk: null }, { sonGunluk: { $lt: new Date(simdi - BEKLEME) } }] },
    { $inc: { coin: miktar }, $set: { sonGunluk: new Date(simdi), seri } },
    { returnDocument: 'after' }
  );
  if (!yeni) return message.reply({ embeds: [bekle()] });

  message.reply({
    embeds: [basariEmbed(tr('daily_ok', { miktar: eko.sayi(miktar), bonus: premium ? tr('bonus_premium') : '', coin: eko.sayi(yeni.coin) }))],
    allowedMentions: { repliedUser: false },
  });
};
