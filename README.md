# Claydes Bot v3 (Micup)

## Kurulum
1. `.env` dosyası oluştur: `BOT_TOKEN=...` ve `MONGO_URI=...`
2. `config.ornek.json` dosyasını `config.json` olarak kopyala; `prefix` ve `ownerIds` alanlarını düzenle.
3. Host üzerinde `npm install` ve ardından `npm start` çalıştır. Node.js 18 veya üzeri gerekir.

Güncelleme yaparken botu durdur, dosyaları yükle ve `.env`, `config.json` dosyalarını koru.

## Sistemler
- **Botlist:** `C!botlist-kur` ve `C!botlist-değiştir`
- **Ekonomi:** günlük ödül, para transferi, market, kazmalar, gül, tüy, kalp, yıldız, taç ve elmas hediyeleri, liderlik, premium ve promo kodları
- **Oyunlar:** blackjack, rulet, taş-kağıt-makas, crash ve XOX
- **Eğlence:** `yumruk-at`, `öp`, `sarıl`, `tokat`, `okşa`
- **Profil:** `C!hesap-bilgi` kullanıcı hesabını görsel kart olarak gösterir.
- **Diller:** Türkçe ve English (`C!dil`)

## Klasör yapısı
- `commands/`: komutlar
- `events/`: Micup/Discord olayları
- `models/`: MongoDB şemaları
- `utils/core/`: ortak yardımcılar, alias, stil ve emojiler
- `utils/dil/`: Türkçe ve İngilizce metinler
- `utils/ekonomi/`: ekonomi ve market mantığı
- `utils/oyun/`: oyun mantığı, görseller ve eğlence hareketleri
- `utils/botlist/`: botlist mesajları

## Ayarlar
- `utils/core/emojiler.js`: botun emoji ve market görseli ayarları
- `utils/core/stil.js`: embed başlık biçimi
- `config.json` içindeki `oy.link`: oy sayfası bağlantısı (isteğe bağlı)

## Önemli notlar
- Vote komutu gerçek oy doğrulaması bağlı olmadığı için artık doğrudan coin dağıtmaz. İleride güvenilir bir oy doğrulama servisi bağlanmadan ödül verilmez.
- GIF komutları nekos.best ve waifu.pics servislerini dener. Bu servisler erişilemezse mesaj GIF olmadan gönderilebilir.
- Eski veritabanındaki kullanılmayan alanlar otomatik silinmez; yeni kod bunları kullanmaz.

## Emoji sistemi
Emojiler `utils/emoji/applicationEmojiManifest.json` listesinden gelir (alias → emoji). Micup'ta uygulama emojisi olmadığı için emojiler bir **emoji sunucusuna** yüklenir:

1. Botu bir sunucuya ekle ve ona **İfadeleri yönet** izni ver.
2. `config.json` içine sunucu ID'sini yaz: `"emojiSunucuId": "123..."`.
3. Bot açılırken eksik emojileri kendisi yükler (sunucu başına en fazla 50 emoji; sunucu boş/yeni olmalı).
4. Hangi normal emoji hangi emojiyle değişecek: `utils/emoji/emojiListesi.js` (`'✅': 'tik'` gibi). Oraya satır ekleyerek yenisini ekleyebilirsin.
5. Kendi emojini vermek istersen: `"emojiler": { "coin": "<:para:123456789012345678>" }`.

`emojiSunucuId` boşsa varsayılan (unicode) emojiler kullanılır.
