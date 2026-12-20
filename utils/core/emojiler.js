// ==========================================================
// EMOJİ SİSTEMİ  (all-in-onee'deki "emoji manifest" sisteminin Micup uyarlaması)
// ==========================================================
// • utils/emoji/applicationEmojiManifest.json : alias -> emoji adı listesi (tik, para, market, kapat ...)
// • utils/emoji/generalEmojiData.js           : bu emojilerin görselleri (base64)
// Micup'ta "uygulama emojisi" yok; bu yüzden emojiler bir EMOJİ SUNUCUSUNA yüklenir.
//   1) Botu emoji sunucusuna ekle ve ona "İfadeleri yönet" izni ver.
//   2) config.json içine  "emojiSunucuId": "SUNUCU_ID"  yaz.
//   3) Bot açılırken eksik emojileri kendisi yükler ve komutlarda kullanır.
// Sunucu ID'si yazılmazsa ya da yükleme olmazsa aşağıdaki varsayılan (unicode) emojiler kullanılır.
// Elle emoji vermek istersen config.json -> "emojiler": { "coin": "<:para:123456789012345678>" }
//
// Not: Micup'ta bir sunucuya en fazla 50 emoji sığar. Bot yalnızca komutların kullandığı emojileri
// (ve config.json -> "emojiEkstra": ["tik","crown"] ile istediklerini) yükler.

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

// E anahtarı -> manifest alias'ı (listede olmayanlar unicode kalır)
const ESLEME = {
  coin: 'para',
  market: 'market',
  kapat: 'kapat',
  rulet_guvenli: 'tik',
  rulet_bilinmeyen: 'glowingquestion',
  rulet_mermi: 'nuke',
  parti: 'konfeti',
};

// Blackjack kartları için özel emoji (isteğe bağlı). Örnek: { '7♣': '<:7c:123>', 'A♠': '<:as:456>', gizli: '<:arka:789>' }
// Boş bırakırsan kartlar `7♣` biçiminde yazı olarak gösterilir.
const KART_EMOJI = {};

// Market menüsünün üstünde görünecek banner görseli (boş bırakırsan görsel olmaz)
const MARKET_GORSEL = '';

// ---------- Manifest / alias ----------
const manifest = require('../emoji/applicationEmojiManifest.json');
const MAKS_EMOJI = 50;
const yukluEmojiler = new Map(); // alias (küçük harf) -> '<:ad:id>'

const adTemizle = (ad) => {
  let s = String(ad).replace(/_(?:arviis|avriis)$/i, '').replace(/[^A-Za-z0-9_]/g, '_');
  if (s.length < 2) s = `e_${s}`;
  return s.slice(0, 32);
};
const girdiBul = (alias) => manifest.find((m) => m.alias.toLowerCase() === String(alias).toLowerCase() || m.name.toLowerCase() === String(alias).toLowerCase());
const emojiYazi = (e) => `<${e.animated ? 'a' : ''}:${e.name}:${e.id}>`;

// Yüklenmiş özel emojiyi döner, yoksa yedek (unicode ya da boş) döner
function emoji(alias, yedek = '') {
  return yukluEmojiler.get(String(alias).toLowerCase()) || yedek;
}

async function istek(client, yontem, yol, body) {
  return client.rest[yontem](yol, body ? { body } : undefined);
}

async function emojiYukle(client, config = {}) {
  const sunucuId = String(config.emojiSunucuId || process.env.EMOJI_SUNUCU_ID || '').trim();
  const elle = config.emojiler && typeof config.emojiler === 'object' ? config.emojiler : {};

  // Elle yazılanlar her zaman önceliklidir
  const elleUygula = () => { for (const [k, v] of Object.entries(elle)) if (k in E && v) E[k] = String(v); };

  if (!sunucuId || /EMOJI|SUNUCU_ID/i.test(sunucuId)) {
    console.log('[EMOJİ] config.json -> "emojiSunucuId" boş; varsayılan emojiler kullanılıyor.');
    elleUygula();
    return { durum: 'kapali' };
  }

  const sonuc = { durum: 'tamam', olusturulan: 0, mevcut: 0, basarisiz: [] };
  try {
    const liste = await istek(client, 'get', `/guilds/${sunucuId}/emojis`);
    const mevcutAdlar = new Map((Array.isArray(liste) ? liste : []).map((e) => [e.name.toLowerCase(), e]));
    let toplam = mevcutAdlar.size;

    const gerekli = new Set([
      ...Object.keys(E).map((k) => ESLEME[k]).filter(Boolean),
      ...(Array.isArray(config.emojiEkstra) ? config.emojiEkstra : []),
    ]);

    let veri = null;
    for (const alias of gerekli) {
      const girdi = girdiBul(alias);
      if (!girdi) { sonuc.basarisiz.push(alias); console.warn(`[EMOJİ] "${alias}" manifestte yok.`); continue; }
      const ad = adTemizle(girdi.name);
      const var_ = mevcutAdlar.get(ad.toLowerCase());
      if (var_) { yukluEmojiler.set(girdi.alias.toLowerCase(), emojiYazi(var_)); sonuc.mevcut++; continue; }
      if (toplam >= MAKS_EMOJI) { sonuc.basarisiz.push(alias); console.warn(`[EMOJİ] Sunucu dolu (${MAKS_EMOJI}); "${alias}" yüklenemedi.`); continue; }
      try {
        veri = veri || require('../emoji/generalEmojiData');
        const b64 = veri[girdi.name];
        if (!b64) throw new Error('görsel verisi yok');
        let yeni;
        try { yeni = await istek(client, 'post', `/guilds/${sunucuId}/emojis`, { name: ad, image: b64 }); }
        catch (e) { yeni = await istek(client, 'post', `/guilds/${sunucuId}/emojis`, { name: ad, image: `data:image/png;base64,${b64}` }); }
        yukluEmojiler.set(girdi.alias.toLowerCase(), emojiYazi(yeni));
        mevcutAdlar.set(ad.toLowerCase(), yeni); toplam++; sonuc.olusturulan++;
      } catch (e) {
        sonuc.basarisiz.push(alias);
        console.warn(`[EMOJİ] "${alias}" yüklenemedi: ${e.message || e}`);
      }
    }

    for (const [k, alias] of Object.entries(ESLEME)) {
      const y = yukluEmojiler.get(alias);
      if (y && k in E) E[k] = y;
    }
  } catch (e) {
    sonuc.durum = 'hata';
    console.warn(`[EMOJİ] Emoji sunucusuna ulaşılamadı (${e.message || e}). Varsayılan emojiler kullanılacak. Botun sunucuda olduğundan ve "İfadeleri yönet" izni olduğundan emin ol.`);
  }
  elleUygula();
  console.log(`[EMOJİ] ${sonuc.durum}: ${sonuc.olusturulan || 0} yüklendi, ${sonuc.mevcut || 0} hazırdı, ${sonuc.basarisiz.length} sorunlu.`);
  return sonuc;
}

module.exports = { E, KART_EMOJI, MARKET_GORSEL, emoji, emojiYukle, ESLEME };
