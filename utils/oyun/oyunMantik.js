const crypto = require('crypto');

// Saf oyun mantığı (Discord'dan bağımsız): blackjack, rulet, taş-kağıt-makas.

const rastgeleSayi = (min, maxDahilDegil) => crypto.randomInt(min, maxDahilDegil);

// ---------- BLACKJACK ----------
const KOZLAR = ['♠', '♥', '♦', '♣'];
const DEGERLER = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function desteOlustur() {
  const deste = [];
  for (const k of KOZLAR) for (const d of DEGERLER) deste.push({ d, k });
  for (let i = deste.length - 1; i > 0; i--) {
    const j = rastgeleSayi(0, i + 1);
    [deste[i], deste[j]] = [deste[j], deste[i]];
  }
  return deste;
}

function puan(el) {
  let toplam = 0, as = 0;
  for (const { d } of el) {
    if (d === 'A') { as++; toplam += 11; }
    else if (['J', 'Q', 'K'].includes(d)) toplam += 10;
    else toplam += Number(d);
  }
  while (toplam > 21 && as > 0) { toplam -= 10; as--; }
  return toplam;
}

const blackjackMi = (el) => el.length === 2 && puan(el) === 21;

// Dağıtıcı 17 ve üstünde durur
function dagiticiOyna(deste, el) {
  while (puan(el) < 17) el.push(deste.pop());
  return el;
}

// Sonuç: 'blackjack' | 'kazandi' | 'kaybetti' | 'bust' | 'berabere'
function blackjackSonuc(oyuncu, dagitici) {
  const o = puan(oyuncu), d = puan(dagitici);
  if (o > 21) return 'bust';
  if (blackjackMi(oyuncu)) return blackjackMi(dagitici) ? 'berabere' : 'blackjack';
  if (d > 21 || o > d) return 'kazandi';
  if (o === d) return 'berabere';
  return 'kaybetti';
}

// Geri ödeme (bahis dahil): blackjack 2.5x, kazanma 2x, beraberlik 1x, kaybetme 0
function blackjackOdeme(sonuc, bahis) {
  if (sonuc === 'blackjack') return Math.floor(bahis * 2.5);
  if (sonuc === 'kazandi') return bahis * 2;
  if (sonuc === 'berabere') return bahis;
  return 0;
}

// ---------- RULET (rus ruleti) ----------
// 6 yuvalı tabanca, 1 mermi. Her güvenli çekişten sonra çarpan artar (~%95 geri ödeme oranı).
const RULET_YUVA = 6;
const RULET_CARPANLAR = [1.15, 1.45, 1.9, 2.85, 5.7]; // 1., 2., 3., 4., 5. güvenli çekiş

const ruletOlustur = () => ({ mermi: rastgeleSayi(0, RULET_YUVA), cekilen: 0 });

// true dönerse mermi çıktı (kaybettin)
function ruletCek(oyun) {
  const olu = oyun.cekilen === oyun.mermi;
  oyun.cekilen++;
  return olu;
}

const ruletCarpan = (guvenliSayi) => (guvenliSayi <= 0 ? 0 : RULET_CARPANLAR[Math.min(guvenliSayi, RULET_CARPANLAR.length) - 1]);

// ---------- TAŞ KAĞIT MAKAS ----------
// 0 = taş, 1 = kağıt, 2 = makas. Dönüş: 'berabere' | 'kazandi' | 'kaybetti' (a'nın gözünden)
function tkmSonuc(a, b) {
  const f = (a - b + 3) % 3;
  return f === 0 ? 'berabere' : f === 1 ? 'kazandi' : 'kaybetti';
}

module.exports = {
  rastgeleSayi, desteOlustur, puan, blackjackMi, dagiticiOyna, blackjackSonuc, blackjackOdeme,
  RULET_YUVA, RULET_CARPANLAR, ruletOlustur, ruletCek, ruletCarpan, tkmSonuc,
};
