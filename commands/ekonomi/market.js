const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { katalog } = require('../../utils/ekonomi/market');
const orman = require('../../utils/ekonomi/orman');
const { baslik, yazar } = require('../../utils/core/stil');
const { E, MARKET_GORSEL } = require('../../utils/core/emojiler');

function anaEmbed(client, tr) {
  const e = new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor(yazar(client, tr('t_market')))
    .setDescription(`${baslik(tr('mk_menu_title'), 2)}\n${tr('mk_menu_desc')}`);
  if (MARKET_GORSEL && /^https?:\/\//.test(MARKET_GORSEL)) e.setImage(MARKET_GORSEL);
  return e;
}

function satirlar(urun, tr, dil, sayi) {
  const ad = eko.urunAdi(urun, dil);
  if (urun.tur === 'kazma') {
    const k = urun.kazma;
    return `**${urun.no}** • ${urun.emoji} **${ad}**\n` +
      `> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin} • 🔧 ${tr('mk_uses')}: **${k.hak}**\n` +
      `> ⛏️ ${tr('mk_earn')}: ${sayi(k.kazanc[0])} – ${sayi(k.kazanc[1])} ${E.coin} • 🔮 XP: ${k.xp[0]}–${k.xp[1]}`;
  }
  if (urun.tur === 'balta') {
    const b = urun.balta;
    return `**${urun.no}** • ${urun.emoji} **${ad}**\n` +
      `> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin} • 🔧 ${tr('mk_uses')}: **${b.hak}**\n` +
      `> {odun_emoji} ${tr('mk_wood')}: ${sayi(b.odun[0])} – ${sayi(b.odun[1])} • 🔮 XP: ${b.xp[0]}–${b.xp[1]}`;
  }
  if (urun.tur === 'kasa') {
    const s = urun.kasa.sans;
    const sans = Object.entries(s).filter(([, v]) => v > 0).map(([n, v]) => `${orman.NADIRLIK[n].emoji} %${v}`).join(' • ');
    return `**${urun.no}** • ${urun.emoji} **${ad}**\n> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin}\n> 🎲 ${tr('mk_chance')}: ${sans}`;
  }
  return `**${urun.no}** • ${urun.emoji} **${ad}**\n> 💰 ${tr('mk_price')}: **${sayi(urun.fiyat)}** ${E.coin} • 🦋 +${urun.puan} ${tr('mk_pop')}`;
}

function kategoriEmbed(client, kategori, tr, config, bakiye) {
  const liste = kategori.urunler.map((u) => satirlar(u, tr, config.dil, eko.sayi)).join('\n\n');
  const ipucu = tr(kategori.id === 'pop' ? 'mk_hint_pop' : kategori.id === 'kasa' ? 'mk_hint_crate' : 'mk_hint', { p: config.prefix }) + (kategori.id === 'kasa' ? `\n${tr('mk_crate_note')}` : '');
  return new EmbedBuilder()
    .setColor('#5865F2')
    .setAuthor(yazar(client, tr('t_market')))
    .setDescription(`${baslik(`${kategori.emoji} • ${tr(kategori.ad)}`, 2)}\n\n${liste}\n\n${ipucu}`)
    .setFooter({ text: tr('mk_balance', { coin: eko.sayi(bakiye) }) });
}

const menu = (kategoriler, tr, secili) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('market_kategori')
      .setPlaceholder(tr('mk_placeholder'))
      .addOptions(kategoriler.map((k) =>
        new StringSelectMenuOptionBuilder().setLabel(tr(k.ad)).setDescription(tr(k.aciklama)).setEmoji(k.emoji).setValue(k.id).setDefault(k.id === secili)
      ))
  );

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const kategoriler = katalog();

  const msg = await message.reply({ embeds: [anaEmbed(client, tr)], components: [menu(kategoriler, tr, null)], allowedMentions: { repliedUser: false } });
  const toplayici = msg.createMessageComponentCollector({
    time: 3 * 60 * 1000,
    filter: (i) => {
      if (i.user.id !== message.author.id) { i.reply({ content: tr('not_yours'), flags: 64 }).catch(() => {}); return false; }
      return true;
    },
  });

  toplayici.on('collect', async (i) => {
    try {
      if (!i.isStringSelectMenu() || i.customId !== 'market_kategori') return;
      const kategori = kategoriler.find((k) => k.id === i.values[0]);
      if (!kategori) return;
      const k = await eko.hesapGetir(message.author.id);
      await i.update({ embeds: [kategoriEmbed(client, kategori, tr, config, k.coin)], components: [menu(kategoriler, tr, kategori.id)] });
    } catch (err) { console.error('[MARKET] Hata:', err); }
  });

  toplayici.on('end', () => msg.edit({ components: [] }).catch(() => {}));
};
module.exports._test = { kategoriEmbed, anaEmbed };
