const { AttachmentBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { kullaniciBul } = require('../../utils/core/yardimci');
const { hesapKarti } = require('../../utils/oyun/gorsel');

module.exports.run = async (client, message, args, config) => {
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const hesap = await eko.hesapGetir(hedef.id);
  // Sıralama: genel (tüm sunucular) — seviyeye/XP'ye göre ve coine göre
  const [ustSeviye, ustCoin] = await Promise.all([
    Kullanici.countDocuments({ $or: [{ seviye: { $gt: hesap.seviye } }, { seviye: hesap.seviye, xp: { $gt: hesap.xp || 0 } }] }),
    Kullanici.countDocuments({ coin: { $gt: hesap.coin || 0 } }),
  ]);
  // Seri: son ödül 48 saatten eskiyse seri bozulmuştur
  const seriGecerli = hesap.sonGunluk && Date.now() - new Date(hesap.sonGunluk).getTime() < 48 * 60 * 60 * 1000;
  const kart = await hesapKarti({
    sira: ustSeviye + 1,
    coinSira: ustCoin + 1,
    seri: seriGecerli ? hesap.seri || 0 : 0,
    user: hedef,
    hesap,
    botAdi: client.user.username,
    tr: config.t,
    dil: config.dil,
    eko,
  });
  return message.reply({
    files: [new AttachmentBuilder(kart, { name: 'hesap.png' })],
    allowedMentions: { repliedUser: false },
  });
};
