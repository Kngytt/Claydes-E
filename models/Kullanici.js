const mongoose = require('mongoose');

// Global ekonomi hesabı (tüm sunucularda aynı hesap kullanılır).
// Yer kazanmak için: tarih damgası (timestamps) ve __v alanı yok, boş/null alanlar kaydedilmez.
const kullaniciSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coin: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  seviye: { type: Number, default: 1 },
  populerlik: { type: Number, default: undefined },
  premiumBitis: Date,
  kazmalar: [{ id: String, kalan: Number, _id: false }],
  baltalar: [{ id: String, kalan: Number, _id: false }],
  odun: { type: Number, default: undefined },
  // Kasalar ve koleksiyon: { bronz: 2 } / { kedi: 3 } biçiminde sayaçlar (Mixed: nokta yoluyla $inc yapılır)
  kasalar: { type: mongoose.Schema.Types.Mixed, default: undefined },
  koleksiyon: { type: mongoose.Schema.Types.Mixed, default: undefined },
  gulGonderilen: { type: Number, default: undefined },
  tuyGonderilen: { type: Number, default: undefined },
  kalpGonderilen: { type: Number, default: undefined },
  yildizGonderilen: { type: Number, default: undefined },
  tacGonderilen: { type: Number, default: undefined },
  elmasGonderilen: { type: Number, default: undefined },
  sonGunluk: Date,
  seri: { type: Number, default: undefined }, // günlük ödül serisi (üst üste gün)
  // Oy (vote) sistemi
}, { versionKey: false });

module.exports = mongoose.model('Kullanici', kullaniciSchema);
