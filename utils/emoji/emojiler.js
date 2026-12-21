// ==========================================================
// EMOJİ DOSYASI — emojileri BURAYA kendin ekle (sunucudan hiçbir şey çekilmez)
// ==========================================================
// Nasıl kullanılır?
//   1) Aşağıdaki listede istediğin satırdaki  id: ''  kısmına emojini yapıştır.
//      Örnek:   tik: { id: '<:yildiz_2:1579605407595757573>', degistir: '✅' },
//      Hareketli emoji:  '<a:isim:123456789012345678>'
//   2) id boş ('') bırakılırsa o emoji için normal (unicode) emoji kullanılır.
//   3) "degistir" : botun mesajlarında (yazı ve embed) geçen normal emoji(ler). Boşlukla ayır.
//      Dolu id varsa mesaj gönderilirken bu normal emojiler otomatik senin emojinle değişir.
//      Aynı normal emoji iki satırda olmasın.
//   3b) Komutlarda yazıya {isim_emoji} yazarak da kullanabilirsin:  'Günlük aldın, tebrikler {yildiz_emoji}'
//      (satırın adı  yildiz  ise)  — emoji id'si değişirse sadece bu dosyada değiştirirsin.
//   4) Yeni emoji eklemek için yeni bir satır ekle:   isim: { id: '<:...>', degistir: '🔥' },
//      Kodda doğrudan kullanmak istersen:  const { emoji } = require('../../utils/emoji/emojiler');  emoji('isim', '🔥')
//
// Yanlış yazılmış id'ler (format <:isim:123> değilse) yok sayılır ve açılışta konsola uyarı yazılır.

const EMOJILER = {
  // ===== GENEL EMOJİLER (her komutta çıkar) =====
  tik:        { id: '', degistir: '✅' },        // Başarılı işlem mesajları
  carpi:      { id: '', degistir: '❌' },        // Hata / başarısız işlem mesajları
  uyari:      { id: '', degistir: '⚠️ ⚠' },      // Uyarı mesajları
  bilgi:      { id: '', degistir: 'ℹ️' },        // Bilgi mesajları
  yukleniyor: { id: '', degistir: '⏳' },        // Bekleme süresi / yükleniyor
  konfeti:    { id: '', degistir: '🎉' },        // Kutlama, ödül, promo
  kapat:      { id: '', degistir: '✖️' },        // Kapat düğmesi / mesajı
  soru:       { id: '', degistir: '❓' },        // Bilinmeyen / soru işareti
  arti:       { id: '', degistir: '➕' },        // Ekleme
  cop:        { id: '', degistir: '🗑️' },        // Silme
  link:       { id: '', degistir: '🔗' },        // Bağlantı
  ara:        { id: '', degistir: '🔍 🔎' },     // Arama
  ev:         { id: '', degistir: '🏠' },        // Ana sayfa
  pin:        { id: '', degistir: '📍 📌' },     // Sabitleme / konum
  mesaj:      { id: '', degistir: '💬' },        // Mesaj / konuşma
  kalkan:     { id: '', degistir: '🛡️' },        // Koruma / yetki
  bot:        { id: '', degistir: '🤖' },        // Bot bilgisi

  // ===== KENDİ EMOJİLERİM (yazıda {yildiz_emoji} diye kullan) =====
  yildiz:     { id: '', degistir: '⭐' },        // Örnek: 'Günlük aldın, tebrikler {yildiz_emoji}'

  // ===== DURUM EMOJİLERİ =====
  online:     { id: '', degistir: '🟢' },        // Çevrimiçi / aktif
  dnd:        { id: '', degistir: '🔴' },        // Rahatsız etmeyin / kapalı

  // ===== EKONOMİ EMOJİLERİ =====
  coin:       { id: '', degistir: '🪙 💰' },     // Coin / para (bakiye, ödül, market fiyatları)
  market:     { id: '', degistir: '🏪' },        // Market
  elmas:      { id: '', degistir: '💎' },        // Elmas / premium eşya
  odul:       { id: '', degistir: '🎁' },        // Günlük ödül, hediye
  seri_atesi: { id: '', normal: '🔥' },          // Günlük ödül serisi ({seri_atesi_emoji}) — günlük, bakiye ve profil kartında
  saat:       { id: '', degistir: '⏰ ⏱️' },      // Süre / zamanlayıcı
  istatistik: { id: '', degistir: '📊' },        // İstatistikler
  grafik:     { id: '', degistir: '📈' },        // Yükseliş / grafik
  uye:        { id: '', degistir: '👥' },        // Üyeler
  tac:        { id: '', degistir: '👑' },        // Premium / sıralama birincisi
  kalp:       { id: '', degistir: '❤️ 💖' },     // Popülerlik / sevgi
  ban:        { id: '', degistir: '🔨' },        // Ban / moderasyon

  // ===== DİĞER EMOJİLER (komutlarda geçen diğer emojiler) =====
  oyun:         { id: '', degistir: '🎮' },     // Oyun komutları, oyun başlıkları
  parilti:      { id: '', degistir: '✨' },     // Süs / parıltı
  kazma:        { id: '', degistir: '⛏️' },    // Kazma, madencilik
  nokta:        { id: '', degistir: '🔹' },     // Liste maddesi işareti
  simsek:       { id: '', degistir: '⚡' },     // Hız / enerji
  kafatasi:     { id: '', degistir: '💀' },     // Ölüm / kaybetme
  kupa:         { id: '', degistir: '🏆' },     // Kupa / kazanan / sıralama
  kilit:        { id: '', degistir: '🔒' },     // Kilitli / kapalı
  kilit_acik:   { id: '', degistir: '🔓' },     // Kilit açıldı
  liste:        { id: '', degistir: '📋' },     // Liste / ayar listesi
  alet:         { id: '', degistir: '🛠️' },    // Ayarlar / bakım
  kalem:        { id: '', degistir: '✏️' },    // Düzenleme
  sayi:         { id: '', degistir: '🔢' },     // Sayı oyunları
  kelebek:      { id: '', degistir: '🦋' },     // Popülerlik market bölümü
  panda:        { id: '', degistir: '🐼' },     // Bot / başvuru paneli süsü
  elsikisma:    { id: '', degistir: '🤝' },     // Anlaşma / takas
  tekme:        { id: '', degistir: '👢' },     // Atma (kick)
  ates:         { id: '', degistir: '🔥' },     // Seri / sıcak
  hedef:        { id: '', degistir: '🎯' },     // Hedef / tutturma
  bos_kutu:     { id: '', degistir: '📭' },     // Boş liste
  ip:           { id: '', degistir: '🪢' },     // Adam asmaca
  bomba:        { id: '', degistir: '💣' },     // Bom oyunu / mayın
  zarf:         { id: '', degistir: '📩' },     // Mesaj gönderme
  bilgisayar:   { id: '', degistir: '💻' },     // Sistem / teknik
  zar:          { id: '', degistir: '🎲' },     // Şans oyunları
  kristal:      { id: '', degistir: '🔮' },     // Fal / tahmin
  yenile:       { id: '', degistir: '🔄' },     // Yenileme / yeniden kurulum
  polis:        { id: '', degistir: '👮' },     // Yetkili / moderatör
  supurge:      { id: '', degistir: '🧹' },     // Temizleme
  kisi:         { id: '', degistir: '👤' },     // Kullanıcı
  klasor:       { id: '', degistir: '📁' },     // Kategori / klasör
  dunya:        { id: '', degistir: '🌍' },     // Dil / dünya
  baris:        { id: '', degistir: '🕊️' },    // Barış / af
  soguk:        { id: '', degistir: '🥶' },     // Susturma / soğuk
  kirik_kalp:   { id: '', degistir: '💔' },     // Ayrılık / kırgınlık
  dusunen:      { id: '', degistir: '🤔' },     // Düşünme
  gozler:       { id: '', degistir: '👀' },     // Bakma / izleme
  yuzuk:        { id: '', degistir: '💍' },     // Evlilik
  ok_kalp:      { id: '', degistir: '💘' },     // Aşk
  kitap:        { id: '', degistir: '📖' },     // Rehber / bilgi
  madalya_bronz:{ id: '', degistir: '🥉' },     // 3. sıra / rütbe
  madalya_gumus:{ id: '', degistir: '🥈' },     // 2. sıra / rütbe
  madalya_altin:{ id: '', degistir: '🥇' },     // 1. sıra / rütbe
  harf:         { id: '', degistir: '🔤' },     // Kelime oyunları
  anahtar:      { id: '', degistir: '🔧' },     // Araç / düzeltme
  roket:        { id: '', degistir: '🚀' },     // Boost / hızlı
  kovboy:       { id: '', degistir: '🤠' },     // Eğlence
  mezar:        { id: '', degistir: '🪦' },     // Ölüm / mezar
  not:          { id: '', degistir: '📝' },     // Not / log kaydı
  rutbe_yeni:     { id: '', degistir: '🔰' },     // En düşük rütbe (Kullanıcısı)
  kazma_tahta:    { id: '', degistir: '🪵' },     // Tahta kazma
  kazma_tas:      { id: '', degistir: '🪨' },     // Taş kazma
  kazma_demir:    { id: '', degistir: '⛓️' },    // Demir kazma
  kazma_kromatik: { id: '', degistir: '🌈' },     // Kromatik kazma
  gul:            { id: '', degistir: '🌹' },     // Gül hediyesi
  tuy:            { id: '', degistir: '🪶' },     // Tüy hediyesi
  parlak_yildiz:  { id: '', degistir: '🌟' },     // Genel kategori / parlak yıldız
  balta:          { id: '', degistir: '🪓' },     // Maden kazma mesajı
  pingpong:       { id: '', degistir: '🏓' },     // Ping komutu
  mavi_kare:      { id: '', degistir: '🟦' },     // Rank çubuğu / süs
  beyaz_nokta:    { id: '', degistir: '⚪' },     // Kurulu olmayan oyun durumu
  kure:           { id: '', degistir: '🌐' },     // Dil seçimi
  yukari:         { id: '', degistir: '⬆️' },    // Seviye yukarı oku
  sasirmis:       { id: '', degistir: '😵' },     // Rulet: vuruldu tepkisi
  havali:         { id: '', degistir: '😎' },     // Rulet: kazanma tepkisi
  rahatlamis:     { id: '', degistir: '😅' },     // Rulet: son anda kurtuldu
  notr:           { id: '', degistir: '😐' },     // Rulet: nötr tepki

  // ===== ODUN / AĞAÇ / KASA EMOJİLERİ =====
  agac:       { id: '', degistir: '🌳' },        // Ağaç kesme komutu
  kasa:       { id: '', degistir: '📦' },        // Kasalar (market, kasa-ac)
  odun:       { id: '', normal: '🪵' },          // Odun ({odun_emoji}); normal 🪵 mesajlarda değişmez

  // ===== RULET EMOJİLERİ (mesajdaki) =====
  tabanca:          { id: '' },                  // Tabanca (normal: 🔫)
  rulet_guvenli:    { id: '' },                  // Güvenli yuva (normal: ✅)
  rulet_bilinmeyen: { id: '' },                  // Henüz açılmamış yuva (normal: ❓)
  rulet_mermi:      { id: '' },                  // Mermi çıktı (normal: 💥)

  // ===== TAŞ KAĞIT MAKAS EMOJİLERİ (mesajdaki) =====
  tas:        { id: '' },                        // Taş (normal: 🪨)
  kagit:      { id: '' },                        // Kağıt (normal: 📄)
  makas:      { id: '' },                        // Makas (normal: ✂️)

  // ===== BUTONLU EMOJİLER (sadece DÜĞMELERİN üstünde görünür; mesajdaki emojilerden ayrıdır) =====
  // Micup düğmede özel emojiyi göstermezse buradaki id'leri boş bırak, normal emoji görünür.
  buton_tabanca:   { id: '' },                   // Rulet "Devam" düğmesi (normal: 🔫)
  buton_coin:      { id: '' },                   // Rulet "Çekil" düğmesi (normal: 🪙)
  buton_bjKartCek: { id: '' },                   // Blackjack "Kart çek" düğmesi (normal: ✊)
  buton_bjDur:     { id: '' },                   // Blackjack "Dur" düğmesi (normal: ✋)
  buton_tas:       { id: '' },                   // Taş kağıt makas "Taş" düğmesi (normal: 🪨)
  buton_kagit:     { id: '' },                   // Taş kağıt makas "Kağıt" düğmesi (normal: 📄)
  buton_makas:     { id: '' },                   // Taş kağıt makas "Makas" düğmesi (normal: ✂️)
  buton_kapat:     { id: '' },                   // Taş kağıt makas "Kapat" düğmesi (normal: ✖️)
  buton_link:      { id: '' },                   // Oy ver (vote) bağlantı düğmesi (normal: 🔗)
};

// Normal (varsayılan) emojiler — id boşsa bunlar kullanılır. Dokunmana gerek yok.
const E = {
  coin: '🪙', market: '🏪', parti: '🎉',
  tabanca: '🔫', rulet_guvenli: '✅', rulet_bilinmeyen: '❓', rulet_mermi: '💥',
  tas: '🪨', kagit: '📄', makas: '✂️',
};
// Düğmelerde kullanılan emojiler (mesajdaki E'den ayrı) — listedeki buton_* satırlarından dolanır
const B = {
  tabanca: '🔫', coin: '🪙', bjKartCek: '✊', bjDur: '✋',
  tas: '🪨', kagit: '📄', makas: '✂️', kapat: '✖️', link: '🔗',
};
// E anahtarı -> yukarıdaki listede hangi satıra bakacak
const ESLEME = { parti: 'konfeti' };

// Blackjack kartları için özel emoji (isteğe bağlı). Örnek: { '7♣': '<:7c:123>', 'A♠': '<:as:456>', gizli: '<:arka:789>' }
// Boş bırakırsan kartlar `7♣` biçiminde yazı olarak gösterilir.
const KART_EMOJI = {};

// Market menüsünün üstünde görünecek banner görseli (boş bırakırsan görsel olmaz)
const MARKET_GORSEL = 'https://i.imgur.com/QVkFrXC.jpg';

// ==========================================================
// Aşağısı sistemin kendisi — dokunmana gerek yok
// ==========================================================
const GECERLI = /^<a?:\w{2,32}:\d{15,25}>$/;
const gecerliId = (v) => typeof v === 'string' && GECERLI.test(v.trim());

function emoji(ad, yedek = '') {
  const e = EMOJILER[ad];
  return e && gecerliId(e.id) ? e.id.trim() : yedek;
}

// E'yi doldur
for (const k of Object.keys(E)) {
  const v = emoji(ESLEME[k] || k, '');
  if (v) E[k] = v;
}

for (const k of Object.keys(B)) {
  const v = emoji('buton_' + k, '');
  if (v) B[k] = v;
}

// Mesajlardaki normal emojiyi özel emojiyle değiştirme tablosu
const degisimHarita = new Map();
const uyarilar = [];
for (const [ad, e] of Object.entries(EMOJILER)) {
  if (!e.id) continue;
  if (!gecerliId(e.id)) { uyarilar.push(ad); continue; }
  for (const u of String(e.degistir || '').split(/\s+/).filter(Boolean)) if (!degisimHarita.has(u)) degisimHarita.set(u, e.id.trim());
}
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const degisimRegex = degisimHarita.size
  ? new RegExp([...degisimHarita.keys()].sort((a, b) => b.length - a.length).map(kacis).join('|'), 'g')
  : null;

// {isim_emoji} yer tutucusu: yazıda {yildiz_emoji} yazılırsa listedeki "yildiz" emojisi gelir.
// Emoji tanımlı değilse "degistir" alanındaki ilk normal emoji, o da yoksa boş görünür.
const yerTutucu = (m, ad) => {
  const e = EMOJILER[ad];
  if (!e) return m; // listede yoksa yazıyı olduğu gibi bırak
  return gecerliId(e.id) ? e.id.trim() : e.normal || String(e.degistir || '').split(/\s+/)[0] || '';
};
const yazi = (s) => {
  if (typeof s !== 'string') return s;
  if (s.includes('_emoji}')) s = s.replace(/\{(\w+)_emoji\}/g, yerTutucu);
  return degisimRegex ? s.replace(degisimRegex, (m) => degisimHarita.get(m) || m) : s;
};
function embedDegistir(e) {
  if (!e || typeof e !== 'object') return e;
  const y = { ...e };
  if (y.title) y.title = yazi(y.title);
  if (y.description) y.description = yazi(y.description);
  if (y.footer && y.footer.text) y.footer = { ...y.footer, text: yazi(y.footer.text) };
  if (y.author && y.author.name) y.author = { ...y.author, name: yazi(y.author.name) };
  if (Array.isArray(y.fields)) y.fields = y.fields.map((f) => ({ ...f, name: yazi(f.name), value: yazi(f.value) }));
  return y;
}
// Düğme / menü / form yazılarında özel emoji görünmez; {isim_emoji} yerine normal emoji (ya da boş) konur
const etiket = (v) => (typeof v === 'string' && v.includes('_emoji}')
  ? v.replace(/\{(\w+)_emoji\}/g, (m, ad) => { const e = EMOJILER[ad]; return e ? e.normal || String(e.degistir || '').split(/\s+/)[0] || '' : m; }).trim()
  : v);
function bilesenDegistir(c) {
  if (!c || typeof c !== 'object') return c;
  const y = { ...c };
  for (const k of ['label', 'placeholder', 'description']) if (y[k]) y[k] = etiket(y[k]);
  if (Array.isArray(y.options)) y.options = y.options.map(bilesenDegistir);
  if (Array.isArray(y.components)) y.components = y.components.map(bilesenDegistir);
  return y;
}
function govdeDegistir(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return body;
  const b = { ...body };
  if (b.content) b.content = yazi(b.content);
  if (Array.isArray(b.embeds)) b.embeds = b.embeds.map(embedDegistir);
  if (Array.isArray(b.components)) b.components = b.components.map(bilesenDegistir);
  if (b.title) b.title = etiket(b.title); // form (modal) başlığı
  if (b.data && typeof b.data === 'object') b.data = govdeDegistir(b.data); // interaction yanıtları
  return b;
}

// Açılışta bir kez çağrılır: giden mesajlardaki emojileri değiştiren yamayı kurar (internetten bir şey çekmez)
function emojiYukle(client) {
  for (const ad of uyarilar) console.warn(`[EMOJİ] "${ad}" satırındaki id geçersiz (örnek: <:isim:123456789012345678>). Normal emoji kullanılacak.`);
  if (!client.rest.__emojiYama) {
    client.rest.__emojiYama = true;
    const orijinal = client.rest.request.bind(client.rest);
    client.rest.request = (opts) => {
      try {
        if (opts && opts.body && /^\/(channels\/\d+\/messages|webhooks\/|interactions\/)/.test(opts.fullRoute || '')) opts = { ...opts, body: govdeDegistir(opts.body) };
      } catch (e) { /* değiştirilemezse mesaj olduğu gibi gider */ }
      return orijinal(opts);
    };
  }
  const dolu = Object.values(EMOJILER).filter((e) => gecerliId(e.id)).length;
  console.log(`[EMOJİ] ${dolu}/${Object.keys(EMOJILER).length} özel emoji tanımlı (utils/emoji/emojiler.js).`);
}

module.exports = { E, B, KART_EMOJI, MARKET_GORSEL, EMOJILER, emoji, emojiYukle, govdeDegistir };
