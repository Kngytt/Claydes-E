const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const M = require('../../utils/oyun/oyunMantik');
const { baslik, yazar } = require('../../utils/core/stil');
const { E, B } = require('../../utils/core/emojiler');
const { hataEmbed, uyariEmbed } = require('../../utils/core/yardimci');

// Rulet (rus ruleti): C!rulet [bahis]  |  "Devam et" tetiği çeker, "Çekil" parayı alır.
const VARSAYILAN_BAHIS = 20, MIN_BAHIS = 10, MAX_BAHIS = 5000000, SURE_MS = 60000;
const aktif = new Set();

const cs = (n) => Number(n.toFixed(2));

function panel({ client, tr, oyun, bahis, durum, mesaj }) {
  const guvenli = durum === 'olu' ? oyun.cekilen - 1 : oyun.cekilen;
  const carpan = durum === 'olu' ? 0 : M.ruletCarpan(guvenli);
  const simdi = Math.floor(bahis * carpan);
  const yuz = durum === 'olu' ? '😵' : durum === 'cekildi' ? '😎' : guvenli > 0 ? '😅' : '😐';

  const mermiler = [];
  for (let i = 0; i < M.RULET_YUVA; i++) {
    if (i < guvenli) mermiler.push(E.rulet_guvenli);
    else if (durum === 'olu' && i === oyun.cekilen - 1) mermiler.push(E.rulet_mermi);
    else mermiler.push(E.rulet_bilinmeyen);
  }

  const satirlar = [
    baslik(tr('rl_title'), 2), '',
    `${yuz}${E.tabanca}`, '',
    baslik(`• ${tr('rl_bet')}`, 3), `${eko.sayi(bahis)} ${E.coin}`,
    baslik(`• ${tr('rl_now')}`, 3), `(${cs(carpan)}x) ${eko.sayi(simdi)} ${E.coin}`,
    baslik(`• ${tr('rl_bullets')}`, 3), mermiler.join(' '),
  ];
  if (mesaj) satirlar.push('', mesaj);

  const renk = durum === 'cekildi' ? '#2ECC71' : '#E74C3C';
  return new EmbedBuilder().setColor(renk).setAuthor(yazar(client, tr('t_rulet'))).setDescription(satirlar.join('\n'));
}

const butonlar = (tr, oyun, kapali = false) => [new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId('rl_devam').setLabel(tr('rl_go')).setEmoji(B.tabanca).setStyle(ButtonStyle.Primary).setDisabled(kapali),
  new ButtonBuilder().setCustomId('rl_cekil').setLabel(tr('rl_out')).setEmoji(B.coin).setStyle(ButtonStyle.Secondary).setDisabled(kapali || oyun.cekilen === 0)
)];

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const yanit = (embed) => message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });

  if (aktif.has(id)) return yanit(uyariEmbed(tr('err_busy')));

  const k = await eko.hesapGetir(id);
  const bahis = args[0] === undefined ? VARSAYILAN_BAHIS : eko.miktarCoz(args[0], k.coin);
  if (!bahis) return yanit(uyariEmbed(tr('err_bet', { usage: `${config.prefix}rulet [${tr('rl_bet').toLowerCase()}]` })));
  if (bahis < MIN_BAHIS || bahis > MAX_BAHIS) return yanit(hataEmbed(tr('err_bet_range', { min: eko.sayi(MIN_BAHIS), max: eko.sayi(MAX_BAHIS) })));

  const dusen = await eko.coinDus(id, bahis);
  if (!dusen) return yanit(hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) })));
  aktif.add(id);

  const oyun = M.ruletOlustur();
  let bitti = false;
  let msg;

  // durum: 'olu' | 'cekildi' | 'tam' (tüm mermiler atlatıldı) | 'sure' (süre doldu)
  const bitir = async (i, durum) => {
    if (bitti) return;
    bitti = true;
    aktif.delete(id);

    const guvenli = oyun.cekilen;
    let mesaj, gosterilen = 'cekildi';
    if (durum === 'olu') {
      gosterilen = 'olu';
      mesaj = tr('rl_dead', { kayip: eko.sayi(bahis) });
    } else if (durum === 'sure' && guvenli === 0) {
      await eko.coinEkle(id, bahis).catch((err) => console.error('[RULET] İade hatası:', err));
      mesaj = tr('rl_refund');
    } else {
      const toplam = Math.floor(bahis * M.ruletCarpan(guvenli));
      await eko.coinEkle(id, toplam).catch((err) => console.error('[RULET] Ödeme hatası:', err));
      mesaj = tr(durum === 'tam' ? 'rl_all' : 'rl_cash', { kazanc: eko.sayi(toplam - bahis), toplam: eko.sayi(toplam) });
    }

    // Ekranda "Şuan" satırı için güvenli çekiş sayısı doğru kalsın
    const yuk = { embeds: [panel({ client, tr, oyun, bahis, durum: gosterilen, mesaj })], components: butonlar(tr, oyun, true) };
    if (i) await i.update(yuk).catch(() => msg.edit(yuk).catch(() => {}));
    else await msg.edit(yuk).catch(() => {});
  };

  try {
    msg = await message.reply({ embeds: [panel({ client, tr, oyun, bahis, durum: 'oyun' })], components: butonlar(tr, oyun), allowedMentions: { repliedUser: false } });
  } catch (err) {
    aktif.delete(id);
    await eko.coinEkle(id, bahis).catch(() => {});
    console.error('[RULET] Mesaj gönderilemedi, bahis iade edildi:', err.message);
    return;
  }

  const toplayici = msg.createMessageComponentCollector({
    time: SURE_MS,
    filter: (i) => {
      if (i.user.id !== id) { i.reply({ content: tr('not_yours'), flags: 64 }).catch(() => {}); return false; }
      return true;
    },
  });
  const durdur = (i, durum) => { const son = bitir(i, durum); toplayici.stop('bitti'); return son; };

  toplayici.on('collect', async (i) => {
    try {
      if (bitti) return;
      if (i.customId === 'rl_devam') {
        if (M.ruletCek(oyun)) return durdur(i, 'olu');
        if (oyun.cekilen >= M.RULET_CARPANLAR.length) return durdur(i, 'tam');
        return i.update({ embeds: [panel({ client, tr, oyun, bahis, durum: 'oyun' })], components: butonlar(tr, oyun) });
      }
      if (i.customId === 'rl_cekil' && oyun.cekilen > 0) return durdur(i, 'cekildi');
    } catch (err) { console.error('[RULET] Etkileşim hatası:', err); }
  });

  // Süre dolunca: hiç çekmediysen bahis iade edilir, çektiysen kazancın verilir
  toplayici.on('end', () => { if (!bitti) bitir(null, 'sure').catch((err) => console.error('[RULET] Bitiş hatası:', err)); });
};
module.exports._test = { aktif };
