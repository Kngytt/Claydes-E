const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const M = require('../../utils/oyun/oyunMantik');
const { baslik, yazar } = require('../../utils/core/stil');
const { E, B } = require('../../utils/core/emojiler');

// Taş, Kağıt, Makas: C!tkm  (bahissiz, bota karşı)
const SECENEKLER = [E.tas, E.kagit, E.makas]; // mesajlarda görünen (0 taş, 1 kağıt, 2 makas)
const SECENEK_BUTON = [B.tas, B.kagit, B.makas]; // düğmelerdeki
const SURE_MS = 30000;

const RENK = { kazandi: '#2ECC71', kaybetti: '#E74C3C', berabere: '#FFFFFF' };
const TERS = { kazandi: 'kaybetti', kaybetti: 'kazandi', berabere: 'berabere' };

function panel({ client, tr, sen, bot, sonuc }) {
  const senMetin = sen === null ? tr('tkm_choose') : `${SECENEKLER[sen]} ${tr({ kazandi: 'tkm_win', kaybetti: 'tkm_lose', berabere: 'tkm_draw' }[sonuc])}`;
  const botMetin = bot === null ? '❓' : `${SECENEKLER[bot]} ${tr({ kazandi: 'tkm_bot_win', kaybetti: 'tkm_bot_lose', berabere: 'tkm_draw' }[TERS[sonuc]])}`;
  return new EmbedBuilder()
    .setColor(sonuc ? RENK[sonuc] : '#FFFFFF')
    .setAuthor(yazar(client, tr('t_tkm')))
    .setDescription([baslik(tr('tkm_title'), 2), '', baslik(`• ${tr('tkm_you')}`, 3), senMetin, baslik(`• ${tr('tkm_bot')}`, 3), botMetin].join('\n'));
}

const butonlar = (kapali = false) => [new ActionRowBuilder().addComponents(
  ...SECENEK_BUTON.map((emoji, i) => new ButtonBuilder().setCustomId(`tkm_${i}`).setEmoji(emoji).setStyle(ButtonStyle.Primary).setDisabled(kapali)),
  new ButtonBuilder().setCustomId('tkm_kapat').setEmoji(B.kapat).setStyle(ButtonStyle.Danger).setDisabled(kapali)
)];

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  const id = message.author.id;
  const msg = await message.reply({ embeds: [panel({ client, tr, sen: null, bot: null })], components: butonlar(), allowedMentions: { repliedUser: false } });

  let bitti = false;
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
      bitti = true;
      if (i.customId === 'tkm_kapat') {
        toplayici.stop('kapat');
        return i.update({ components: butonlar(true) });
      }
      const sen = parseInt(i.customId.split('_')[1], 10);
      const bot = M.rastgeleSayi(0, 3);
      const sonuc = M.tkmSonuc(sen, bot);
      toplayici.stop('bitti');
      return i.update({ embeds: [panel({ client, tr, sen, bot, sonuc })], components: butonlar(true) });
    } catch (err) { console.error('[TKM] Etkileşim hatası:', err); }
  });

  toplayici.on('end', () => { if (!bitti) msg.edit({ components: butonlar(true) }).catch(() => {}); });
};
