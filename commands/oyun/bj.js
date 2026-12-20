const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const M = require('../../utils/oyun/oyunMantik');
const { baslik, yazar } = require('../../utils/core/stil');
const { E, B, KART_EMOJI } = require('../../utils/core/emojiler');
const { hataEmbed, uyariEmbed } = require('../../utils/core/yardimci');

// Blackjack: C!bj <bahis>   |  ✊ kart çek, ✋ dur. Blackjack 2.5x, kazanma 2x, beraberlik iade.
const MIN_BAHIS = 1, MAX_BAHIS = 5000000, SURE_MS = 60000;
const aktif = new Set(); // aynı anda tek oyun

const kart = (c) => KART_EMOJI[`${c.d}${c.k}`] || `\`${c.d}${c.k}\``;
const gizli = () => KART_EMOJI.gizli || '`??`';
const eller = (el, gizliIkinci) => el.map((c, i) => (gizliIkinci && i === 1 ? gizli() : kart(c))).join(' ');

const RENK = { oyun: '#FFFFFF', kazandi: '#2ECC71', blackjack: '#2ECC71', kaybetti: '#E74C3C', bust: '#E74C3C', berabere: '#95A5A6' };

function panel({ client, tr, ad, oyuncu, dagitici, sonuc, mesaj, bakiye }) {
  const bitti = Boolean(sonuc);
  const dagPuan = bitti ? `${M.puan(dagitici)}` : `${M.puan([dagitici[0]])}+?`;
  const satirlar = [mesaj || tr('bj_playing'), '',
    `${baslik(tr('bj_dealer'), 3)} *(${dagPuan})*`, eller(dagitici, !bitti), '',
    `${baslik(ad, 3)} *(${M.puan(oyuncu)})*`, eller(oyuncu, false)];
  const e = new EmbedBuilder().setColor(RENK[sonuc || 'oyun']).setAuthor(yazar(client, tr('t_bj'))).setDescription(satirlar.join('\n'));
  if (!bitti) e.setFooter({ text: tr('bj_hint') });
  else if (bakiye !== null && bakiye !== undefined) e.setFooter({ text: tr('mk_balance', { coin: eko.sayi(bakiye) }) });
  return e;
}

const butonlar = () => [new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId('bj_cek').setEmoji(B.bjKartCek).setStyle(ButtonStyle.Secondary),
  new ButtonBuilder().setCustomId('bj_dur').setEmoji(B.bjDur).setStyle(ButtonStyle.Secondary)
)];

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const yanit = (embed) => message.reply({ embeds: [embed], allowedMentions: { repliedUser: false } });

  if (aktif.has(id)) return yanit(uyariEmbed(tr('err_busy')));

  const k = await eko.hesapGetir(id);
  const bahis = eko.miktarCoz(args[0], k.coin);
  if (!bahis) return yanit(uyariEmbed(tr('err_bet', { usage: `${config.prefix}bj <${tr('rl_bet').toLowerCase()}>` })));
  if (bahis < MIN_BAHIS || bahis > MAX_BAHIS) return yanit(hataEmbed(tr('err_bet_range', { min: eko.sayi(MIN_BAHIS), max: eko.sayi(MAX_BAHIS) })));

  // Bahsi atomik olarak düş (yetersiz bakiyede null döner)
  const dusen = await eko.coinDus(id, bahis);
  if (!dusen) return yanit(hataEmbed(tr('err_money', { coin: eko.sayi(k.coin) })));
  aktif.add(id);

  const deste = M.desteOlustur();
  const oyuncu = [deste.pop(), deste.pop()];
  const dagitici = [deste.pop(), deste.pop()];
  const ad = message.author.username;
  let bitti = false;
  let msg;

  const bitir = async (i) => {
    if (bitti) return;
    bitti = true;
    aktif.delete(id);
    if (M.puan(oyuncu) <= 21) M.dagiticiOyna(deste, dagitici);
    const sonuc = M.blackjackSonuc(oyuncu, dagitici);
    const odeme = M.blackjackOdeme(sonuc, bahis);

    let bakiye = null;
    try { bakiye = odeme > 0 ? (await eko.coinEkle(id, odeme)).coin : (await eko.hesapGetir(id)).coin; }
    catch (err) { console.error('[BJ] Ödeme/bakiye hatası:', err); }

    const mesaj = {
      blackjack: tr('bj_blackjack', { kazanc: eko.sayi(odeme - bahis) }),
      kazandi: tr('bj_win', { kazanc: eko.sayi(bahis) }),
      kaybetti: tr('bj_lose', { kayip: eko.sayi(bahis) }),
      bust: tr('bj_bust', { kayip: eko.sayi(bahis) }),
      berabere: tr('bj_push'),
    }[sonuc];

    const yuk = { embeds: [panel({ client, tr, ad, oyuncu, dagitici, sonuc, mesaj, bakiye })], components: [] };
    if (i) await i.update(yuk).catch(() => msg.edit(yuk).catch(() => {}));
    else await msg.edit(yuk).catch(() => {});
  };

  try {
    msg = await message.reply({ embeds: [panel({ client, tr, ad, oyuncu, dagitici })], components: butonlar(), allowedMentions: { repliedUser: false } });
  } catch (err) {
    aktif.delete(id);
    await eko.coinEkle(id, bahis).catch(() => {});
    console.error('[BJ] Mesaj gönderilemedi, bahis iade edildi:', err.message);
    return;
  }

  // Başlangıçta blackjack varsa oyun hemen biter
  if (M.blackjackMi(oyuncu) || M.blackjackMi(dagitici)) return bitir(null);

  const toplayici = msg.createMessageComponentCollector({
    time: SURE_MS,
    filter: (i) => {
      if (i.user.id !== id) { i.reply({ content: tr('not_yours'), flags: 64 }).catch(() => {}); return false; }
      return true;
    },
  });

  toplayici.on('collect', async (i) => {
    try {
      if (bitti) return;
      if (i.customId === 'bj_cek') {
        oyuncu.push(deste.pop());
        if (M.puan(oyuncu) >= 21) { const son = bitir(i); toplayici.stop('bitti'); return son; } // 21 ya da bust
        return i.update({ embeds: [panel({ client, tr, ad, oyuncu, dagitici })], components: butonlar() });
      }
      if (i.customId === 'bj_dur') { const son = bitir(i); toplayici.stop('bitti'); return son; }
    } catch (err) { console.error('[BJ] Etkileşim hatası:', err); }
  });

  // Süre dolarsa oyuncu otomatik "dur" demiş sayılır
  toplayici.on('end', () => { if (!bitti) bitir(null).catch((err) => console.error('[BJ] Bitiş hatası:', err)); });
};
module.exports._test = { aktif };
