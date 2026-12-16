const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const { uyariEmbed } = require('../../utils/core/yardimci');

const BEKLEME = 30 * 1000;
const sonKazma = new Map();

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const kalan = (sonKazma.get(id) || 0) + BEKLEME - Date.now();
  if (kalan > 0) return message.reply({ embeds: [uyariEmbed(tr('cooldown', { sn: Math.ceil(kalan / 1000) }))] });

  const k = await eko.hesapGetir(id);

  // En iyi kazmayı seç (kullanım hakkı kalanlar arasında)
  const sahip = k.kazmalar
    .filter((x) => x.kalan > 0)
    .map((x) => ({ x, tanim: eko.KAZMALAR.find((t) => t.id === x.id), sira: eko.KAZMALAR.findIndex((t) => t.id === x.id) }))
    .filter((o) => o.tanim)
    .sort((a, b) => b.sira - a.sira);
  if (sahip.length === 0) return message.reply({ embeds: [uyariEmbed(tr('mine_none', { p: config.prefix }))] });

  const { tanim } = sahip[0];
  let kazanc = eko.rastgele(tanim.kazanc[0], tanim.kazanc[1]);
  if (eko.premiumMu(k)) kazanc = Math.floor(kazanc * 1.5);
  const xp = eko.rastgele(tanim.xp[0], tanim.xp[1]);

  // Atomik: kullanım hakkı düşür + parayı ekle
  const yeni = await Kullanici.findOneAndUpdate(
    { userId: id, kazmalar: { $elemMatch: { id: tanim.id, kalan: { $gt: 0 } } } },
    { $inc: { coin: kazanc, 'kazmalar.$.kalan': -1 } },
    { returnDocument: 'after' }
  );
  if (!yeni) return message.reply({ embeds: [uyariEmbed(tr('mine_none', { p: config.prefix }))] });
  sonKazma.set(id, Date.now());

  const eleman = yeni.kazmalar.find((x) => x.id === tanim.id);
  const kirildi = !eleman || eleman.kalan <= 0;
  if (kirildi) await Kullanici.updateOne({ userId: id }, { $pull: { kazmalar: { id: tanim.id } } });

  const embed = new EmbedBuilder()
    .setColor('#2ECC71')
    .setAuthor({ name: `${client.user.username} | ${tr('mine_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`✅ • ${tr('mine_ok', { p: config.prefix }).replace('\n', '\n🤖 • ')}`)
    .addFields(
      { name: `🪙 • ${tr('lbl_earned')}`, value: `${eko.sayi(kazanc)} 🪙`, inline: false },
      { name: `🪓 • ${tr('lbl_pick')}`, value: `**${eko.urunAdi(tanim, config.dil)}** ${tanim.emoji}`, inline: false },
      { name: `🔮 • ${tr('lbl_xp')}`, value: tr('xp_gained', { xp }), inline: false },
      { name: `🔧 • ${tr('lbl_uses')}`, value: `${kirildi ? 0 : eleman.kalan}`, inline: false }
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  await message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });

  if (kirildi) {
    const kirik = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`${tanim.emoji} • ${tr('mine_broke', { kazma: eko.urunAdi(tanim, config.dil), p: config.prefix }).replace('\n', '\n🪙 • ')}`);
    await message.channel.send({ content: `${message.author}`, embeds: [kirik] }).catch(() => {});
  }

  const sonuc = await eko.xpEkle(id, xp);
  await eko.seviyeBildir(client, message.channel, message.author, sonuc, tr, config.dil);
};
module.exports._test = { sonKazma };
