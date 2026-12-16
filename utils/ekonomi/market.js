const eko = require('./ekonomi');
const { ITEMLER } = require('./populerlik');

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
