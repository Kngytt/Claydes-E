// ==========================================================
// EMOJİ LİSTESİ — buraya bakarak emojileri değiştirebilirsin
// ==========================================================
// DEGISIM : botun mesajlarında geçen NORMAL emoji  ->  applicationEmojiManifest.json içindeki "alias"
//           Bot açılırken bu aliasların emojilerini emoji sunucusuna yükler ve mesajlardaki
//           normal emojiyi otomatik olarak özel emojiyle değiştirir.
// EKSTRA  : mesajda geçmese de yüklenmesini istediğin aliaslar (kodda emoji('alias') ile kullanılır)
// Not: Bir sunucuya en fazla 50 emoji sığar; liste yukarıdan aşağıya öncelik sırasıyla yüklenir.
//      Yeni emoji eklemek için: DEGISIM'e  '🔥': 'alias'  satırı ekle (alias manifestte olmalı).

const DEGISIM = {
  '❌': 'carpi',
  '✅': 'tik',
  '⚠️': 'uyari',
  '⚠': 'uyari',
  '🪙': 'para',
  '💰': 'para',
  '⏳': 'donensaat',
  '🎉': 'konfeti',
  '🤖': 'bot',
  '🟢': 'online',
  '🔴': 'dnd',
  '🎁': 'odul',
  '💥': 'nuke',
  '👥': 'uye',
  '🔨': 'ban',
  '📊': 'istatistik',
  '📈': 'chart',
  '🏪': 'market',
  '💎': 'elmas',
  'ℹ️': 'info',
  '⏰': 'saat',
  '⏱️': 'saat',
  '➕': 'arti',
  '🗑️': 'cop',
  '👑': 'crown',
  '🛡️': 'kalkan',
  '🔍': 'ara',
  '🔎': 'ara',
  '🏠': 'home',
  '❤️': 'redheart',
  '💖': 'redheart',
  '📍': 'pin',
  '📌': 'pin',
  '💬': 'speechbubble',
  '✖️': 'kapat',
  '❓': 'glowingquestion',
};

const EKSTRA = [];

module.exports = { DEGISIM, EKSTRA };
