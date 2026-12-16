# Claydes Bot v3.1.0 — Güncelleme Notları

## Düzeltilen ve güncellenen alanlar
- Dil sistemi yalnızca Türkçe ve İngilizce olacak şekilde sadeleştirildi. İngilizce karşılığı eksik bir anahtar artık sessizce Türkçeye dönmek yerine anahtar adıyla görünür; böylece eksik çeviri fark edilir.
- Profil komutu (`C!hesap-bilgi`) Canvas tabanlı görsel hesap kartı gönderir. Kartta coin, seviye, XP, popülerlik, rütbe ve premium durumu bulunur.
- XOX klasik 3x3 kurala geçirildi. Tahta dolduğunda kazanan yoksa oyun berabere biter.
- Crash sonucu artık ayrı bir mesajda yalnızca grafik olarak gönderilmez; sonuç embed'i ve grafik aynı mesajda gösterilir.
- Ship görselinde yüzde 100 sonucu için özel metin eşlemesi düzeltildi.
- GIF hareket aracı yanıtın gerçekten GIF olup olmadığını kontrol eder; GIF olmayan dosyayı `.gif` diye eklemez.
- Popülerlik marketine kalp, yıldız, taç ve elmas ürünleri eklendi.
- Vote komutundaki doğrulanmamış ödül butonu kaldırıldı. Gerçek oy doğrulaması olmadığı için butona basarak coin kazanılamaz. Oy bağlantısı `config.json` içindeki `oy.link` alanından ayarlanabilir.
- Sertifika sistemi ve bot-test kanalı komutları kaldırıldı.
- Ülke ve burç ayar komutları kaldırıldı; profil kartında da bu alanlar gösterilmez.
- Komut dosyalarındaki bozuk Türkçe dosya adları düzeltildi.
- Eski, artık kullanılmayan yardımcı alanlar ve komutlar temizlendi.

## Kurulum
1. Botu durdur.
2. Mevcut dosyalarının yedeğini al.
3. ZIP içeriğini bot klasörüne yükle ve eski dosyaların üzerine yaz.
4. `.env` ve kendi `config.json` dosyanı koru.
5. `npm install` çalıştır ve botu başlat.

`config.json` içinde oy bağlantısı göstermek istersen:
```json
"oy": {
  "link": "https://oy-verme-sayfan"
}
```

## Test kapsamı
- 92 JavaScript dosyasının tamamı `node --check` ile sözdizimi kontrolünden geçti.
- Örnek config JSON olarak doğrulandı.
- Türkçe ve İngilizce çeviri anahtarları sayıca eşit ve eksiksiz kontrol edildi.
- Canlı Micup/Discord ve MongoDB bağlantısı bu ortamda test edilemedi.
