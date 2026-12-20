const { EmbedBuilder } = require('discord.js');
const Kullanici = require('../../models/Kullanici');
const eko = require('../../utils/ekonomi/ekonomi');
const orman = require('../../utils/ekonomi/orman');
const { uyariEmbed } = require('../../utils/core/yardimci');

const BEKLEME = 30 * 1000;
const sonKesim = new Map();

// Baltayla ağaç keser, odun kazanırsın. Odunu `odun-sat` ile coine çevirirsin.
module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const kalan = (sonKesim.get(id) || 0) + BEKLEME - Date.now();
  if (kalan > 0) return message.reply({ embeds: [uyariEmbed(tr('cooldown', { sn: Math.ceil(kalan / 1000) }))] });

  const k = await eko.hesapGetir(id);

  // En iyi baltayı seç (kullanım hakkı kalanlar arasında)
  const sahip = (k.baltalar || [])
    .filter((x) => x.kalan > 0)
    .map((x) => ({ x, tanim: orman.BALTALAR.find((t) => t.id === x.id), sira: orman.BALTALAR.findIndex((t) => t.id === x.id) }))
    .filter((o) => o.tanim)
    .sort((a, b) => b.sira - a.sira);
  if (sahip.length === 0) return message.reply({ embeds: [uyariEmbed(tr('chop_none', { p: config.prefix }))] });

  const { tanim } = sahip[0];
  let odun = eko.rastgele(tanim.odun[0], tanim.odun[1]);
  if (eko.premiumMu(k)) odun = Math.floor(odun * 1.5);
  const xp = eko.rastgele(tanim.xp[0], tanim.xp[1]);

  // Atomik: kullanım hakkı düşür + odunu ekle
  const yeni = await Kullanici.findOneAndUpdate(
    { userId: id, baltalar: { $elemMatch: { id: tanim.id, kalan: { $gt: 0 } } } },
    { $inc: { odun, 'baltalar.$.kalan': -1 } },
    { returnDocument: 'after' }
  );
  if (!yeni) return message.reply({ embeds: [uyariEmbed(tr('chop_none', { p: config.prefix }))] });
  sonKesim.set(id, Date.now());

  const eleman = yeni.baltalar.find((x) => x.id === tanim.id);
  const kirildi = !eleman || eleman.kalan <= 0;
  if (kirildi) await Kullanici.updateOne({ userId: id }, { $pull: { baltalar: { id: tanim.id } } });

  const embed = new EmbedBuilder()
    .setColor('#27AE60')
    .setAuthor({ name: `${client.user.username} | ${tr('chop_title')}`, iconURL: client.user.displayAvatarURL() })
    .setDescription(`{tik_emoji} • ${tr('chop_ok', { p: config.prefix }).replace('\n', '\n{bot_emoji} • ')}`)
    .addFields(
      { name: `{odun_emoji} • ${tr('lbl_wood')}`, value: `${eko.sayi(odun)} {odun_emoji}`, inline: false },
      { name: `{balta_emoji} • ${tr('lbl_axe')}`, value: `**${orman.adGetir(tanim, config.dil)}** ${tanim.emoji}`, inline: false },
      { name: `{kristal_emoji} • ${tr('lbl_xp')}`, value: tr('xp_gained', { xp }), inline: false },
      { name: `{anahtar_emoji} • ${tr('lbl_uses')}`, value: `${kirildi ? 0 : eleman.kalan}`, inline: false }
    )
    .setFooter({ text: tr('used_footer', { tag: message.author.tag }) });
  await message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });

  if (kirildi) {
    const kirik = new EmbedBuilder()
      .setColor('#E74C3C')
      .setDescription(`${tanim.emoji} • ${tr('chop_broke', { balta: orman.adGetir(tanim, config.dil), p: config.prefix })}`);
    await message.channel.send({ content: `${message.author}`, embeds: [kirik] }).catch(() => {});
  }

  const sonuc = await eko.xpEkle(id, xp);
  await eko.seviyeBildir(client, message.channel, message.author, sonuc, tr, config.dil);
};
module.exports._test = { sonKesim };
