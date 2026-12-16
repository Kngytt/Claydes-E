// ==========================================================
// EMOJİ AYARLARI – kendi emojilerini buraya yazabilirsin
// ==========================================================
// Özel emoji formatı: '<:isim:123456789012345678>'  (hareketli: '<a:isim:123456789012345678>')
// Boş bırakırsan varsayılan emoji kullanılır.
const E = {
  coin: '🪙',
  market: '🏪',
  // Blackjack düğmeleri
  bjKartCek: '✊',
  bjDur: '✋',
  // Rulet
  tabanca: '🔫',
  rulet_guvenli: '✅',
  rulet_bilinmeyen: '❓',
  rulet_mermi: '💥',
  // Taş Kağıt Makas
  tas: '🪨',
  kagit: '📄',
  makas: '✂️',
  kapat: '✖️',
  link: '🔗',
  // Promo
  parti: '🎉',
};

// Blackjack kartları için özel emoji (isteğe bağlı). Örnek: { '7♣': '<:7c:123>', 'A♠': '<:as:456>', gizli: '<:arka:789>' }
// Boş bırakırsan kartlar `7♣` biçiminde yazı olarak gösterilir.
const KART_EMOJI = {};

// Market menüsünün üstünde görünecek banner görseli (boş bırakırsan görsel olmaz)
const MARKET_GORSEL = '';

module.exports = { E, KART_EMOJI, MARKET_GORSEL };
