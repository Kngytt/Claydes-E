// ==========================================================
// GÖRÜNÜM AYARLARI
// ==========================================================
// Başlık stili:
//   'kalin'  -> **Yazı**   (her yerde çalışır, varsayılan)
//   'baslik' -> ## Yazı    (büyük başlık; Micup markdown başlıklarını (#) destekliyorsa bunu seç)
const STIL = 'kalin';
// ==========================================================

// seviye 1 = en büyük başlık, 3 = küçük başlık
const baslik = (metin, seviye = 2) => (STIL === 'baslik' ? `${'#'.repeat(seviye)} ${metin}` : `**${metin}**`);

// Embed'in üst satırı: "Bot Adı — Komut" (botun avatarıyla)
const yazar = (client, ad) => ({ name: `${client.user.username} — ${ad}`, iconURL: client.user.displayAvatarURL() });

module.exports = { STIL, baslik, yazar };
