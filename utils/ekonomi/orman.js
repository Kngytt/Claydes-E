// ==========================================================
// ORMAN: baltalar, odun ve kasalar
// ==========================================================
// • Baltalar kazmalar gibi çalışır: markette alınır, her kesimde 1 kullanım hakkı gider.
// • Kesilen odun envantere girer ve `C!odun-sat` ile coine çevrilir.
// • Kasalar markette coinle alınır. İçinden coin ÇIKMAZ, sadece koleksiyon eşyası çıkar
//   (satılamaz, paraya çevrilemez). Yani kasa sadece coin harcama / koleksiyon yapma sistemidir.

const ODUN_FIYAT = 20; // 1 odun = 20 coin

// Balta numaraları (markette sırayla verilir). `odun` = bir kesimde çıkan odun aralığı.
const BALTALAR = [
  { id: 'tahta', ad: 'Tahta Balta', adEn: 'Wooden Axe', emoji: '🪵', fiyat: 500, hak: 15, odun: [10, 30], xp: [2, 4] },
  { id: 'tas', ad: 'Taş Balta', adEn: 'Stone Axe', emoji: '🪨', fiyat: 25000, hak: 25, odun: [60, 150], xp: [4, 6] },
  { id: 'demir', ad: 'Demir Balta', adEn: 'Iron Axe', emoji: '⛓️', fiyat: 100000, hak: 30, odun: [200, 600], xp: [6, 9] },
  { id: 'elmas', ad: 'Elmas Balta', adEn: 'Diamond Axe', emoji: '💎', fiyat: 500000, hak: 40, odun: [1000, 3000], xp: [8, 12] },
  { id: 'kromatik', ad: 'Kromatik Balta', adEn: 'Chromatic Axe', emoji: '🌈', fiyat: 2000000, hak: 50, odun: [5000, 15000], xp: [8, 14] },
];

// Nadirlik seviyeleri
const NADIRLIK = {
  siradan: { ad: 'Sıradan', adEn: 'Common', emoji: '⚪', renk: '#95A5A6' },
  nadir: { ad: 'Nadir', adEn: 'Rare', emoji: '🔵', renk: '#3498DB' },
  destansi: { ad: 'Destansı', adEn: 'Epic', emoji: '🟣', renk: '#9B59B6' },
  efsanevi: { ad: 'Efsanevi', adEn: 'Legendary', emoji: '🟡', renk: '#F1C40F' },
};

// Koleksiyon eşyaları
const ESYALAR = [
  { id: 'kedi', ad: 'Kedi', adEn: 'Cat', emoji: '🐱', nadirlik: 'siradan' },
  { id: 'kopek', ad: 'Köpek', adEn: 'Dog', emoji: '🐶', nadirlik: 'siradan' },
  { id: 'tavsan', ad: 'Tavşan', adEn: 'Rabbit', emoji: '🐰', nadirlik: 'siradan' },
  { id: 'balik', ad: 'Balık', adEn: 'Fish', emoji: '🐟', nadirlik: 'siradan' },
  { id: 'kus', ad: 'Kuş', adEn: 'Bird', emoji: '🐦', nadirlik: 'siradan' },
  { id: 'kurbaga', ad: 'Kurbağa', adEn: 'Frog', emoji: '🐸', nadirlik: 'siradan' },
  { id: 'tilki', ad: 'Tilki', adEn: 'Fox', emoji: '🦊', nadirlik: 'nadir' },
  { id: 'panda', ad: 'Panda', adEn: 'Panda', emoji: '🐼', nadirlik: 'nadir' },
  { id: 'baykus', ad: 'Baykuş', adEn: 'Owl', emoji: '🦉', nadirlik: 'nadir' },
  { id: 'kaplan', ad: 'Kaplan', adEn: 'Tiger', emoji: '🐯', nadirlik: 'nadir' },
  { id: 'penguen', ad: 'Penguen', adEn: 'Penguin', emoji: '🐧', nadirlik: 'nadir' },
  { id: 'kartal', ad: 'Kartal', adEn: 'Eagle', emoji: '🦅', nadirlik: 'destansi' },
  { id: 'ejderha', ad: 'Ejderha', adEn: 'Dragon', emoji: '🐲', nadirlik: 'destansi' },
  { id: 'yunus', ad: 'Yunus', adEn: 'Dolphin', emoji: '🐬', nadirlik: 'destansi' },
  { id: 'kurt', ad: 'Kurt', adEn: 'Wolf', emoji: '🐺', nadirlik: 'destansi' },
  { id: 'unicorn', ad: 'Tek Boynuzlu At', adEn: 'Unicorn', emoji: '🦄', nadirlik: 'efsanevi' },
  { id: 'kraken', ad: 'Kraken', adEn: 'Kraken', emoji: '🐙', nadirlik: 'efsanevi' },
  { id: 'trex', ad: 'T-Rex', adEn: 'T-Rex', emoji: '🦖', nadirlik: 'efsanevi' },
];

// Kasalar: şans = nadirlik ağırlıkları (toplamı 100)
const KASALAR = [
  { id: 'bronz', ad: 'Bronz Kasa', adEn: 'Bronze Crate', emoji: '📦', fiyat: 5000, sans: { siradan: 70, nadir: 25, destansi: 5, efsanevi: 0 } },
  { id: 'gumus', ad: 'Gümüş Kasa', adEn: 'Silver Crate', emoji: '📦', fiyat: 50000, sans: { siradan: 40, nadir: 38, destansi: 18, efsanevi: 4 } },
  { id: 'altin', ad: 'Altın Kasa', adEn: 'Gold Crate', emoji: '📦', fiyat: 500000, sans: { siradan: 10, nadir: 40, destansi: 35, efsanevi: 15 } },
];

const adGetir = (o, dil) => (dil === 'en' && o.adEn ? o.adEn : o.ad);
const kasaBul = (id) => KASALAR.find((k) => k.id === id) || null;
const esyaBul = (id) => ESYALAR.find((e) => e.id === id) || null;

// Kasa kimliğini yazıdan bulur: "bronz", "gümüş", "gumus", "altın", "altin", "1", "2", "3"
function kasaCoz(metin) {
  const m = String(metin || '').toLocaleLowerCase('tr-TR').replace(/ü/g, 'u').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/\s+/g, '').replace(/kasa$/, '');
  if (/^[1-3]$/.test(m)) return KASALAR[Number(m) - 1];
  const harita = { bronz: 'bronz', bronze: 'bronz', gumus: 'gumus', silver: 'gumus', altin: 'altin', gold: 'altin' };
  return harita[m] ? kasaBul(harita[m]) : null;
}

// Kasadan rastgele bir eşya çıkarır. rnd: test için 0-1 arası rastgele sayı üreticisi
function kasaCek(kasa, rnd = Math.random) {
  const sans = kasa.sans;
  let x = rnd() * Object.values(sans).reduce((a, b) => a + b, 0);
  let secilen = 'siradan';
  for (const [nadirlik, agirlik] of Object.entries(sans)) {
    if (agirlik <= 0) continue;
    if (x < agirlik) { secilen = nadirlik; break; }
    x -= agirlik;
  }
  const havuz = ESYALAR.filter((e) => e.nadirlik === secilen);
  return havuz[Math.floor(rnd() * havuz.length)];
}

module.exports = { ODUN_FIYAT, BALTALAR, NADIRLIK, ESYALAR, KASALAR, adGetir, kasaBul, esyaBul, kasaCoz, kasaCek };
