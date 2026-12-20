const eko = require('./ekonomi');
const { ITEMLER } = require('./populerlik');
const orman = require('./orman');

// ==========================================================
// MARKET KATALOĞU
// Her ürünün kendi numarası vardır (satın alırken `C!satın-al <numara>`).
// Yeni kategori/ürün eklemek için KATEGORILER listesine eklemen yeterli; numaralar otomatik verilir.
// ==========================================================
const KATEGORILER = [
  {
    id: 'kazma', emoji: '⛏️', ad: 'cat_kazma', aciklama: 'cat_kazma_d',
    urunler: () => eko.KAZMALAR.map((k) => ({ tur: 'kazma', id: k.id, ad: k.ad, adEn: k.adEn, emoji: k.emoji, fiyat: k.fiyat, kazma: k })),
  },
  {
    id: 'balta', emoji: '🪓', ad: 'cat_balta', aciklama: 'cat_balta_d',
    urunler: () => orman.BALTALAR.map((b) => ({ tur: 'balta', id: b.id, ad: b.ad, adEn: b.adEn, emoji: b.emoji, fiyat: b.fiyat, balta: b })),
  },
  {
    id: 'kasa', emoji: '📦', ad: 'cat_kasa', aciklama: 'cat_kasa_d',
    urunler: () => orman.KASALAR.map((k) => ({ tur: 'kasa', id: k.id, ad: k.ad, adEn: k.adEn, emoji: k.emoji, fiyat: k.fiyat, kasa: k })),
  },
  {
    id: 'pop', emoji: '🦋', ad: 'cat_pop', aciklama: 'cat_pop_d',
    urunler: () => Object.entries(ITEMLER).map(([id, i]) => ({ tur: 'pop', id, ad: i.ad, adEn: i.adEn, emoji: i.emoji, fiyat: i.fiyat, puan: i.puan })),
  },
];

// Numaralandırılmış katalog: [{ ...kategori, urunler: [{ no, ... }] }]
function katalog() {
  let no = 0;
  return KATEGORILER.map((k) => ({ ...k, urunler: k.urunler().map((u) => ({ ...u, no: ++no, kategori: k.id })) }));
}

const urunBul = (no) => katalog().flatMap((k) => k.urunler).find((u) => u.no === no) || null;

module.exports = { KATEGORILER, katalog, urunBul };
