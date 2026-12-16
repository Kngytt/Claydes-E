const mongoose = require('mongoose');

// Bot geneli sayaçlar (örn. toplam gönderilen gül sayısı)
const istatistikSchema = new mongoose.Schema({
  anahtar: { type: String, required: true, unique: true },
  deger: { type: Number, default: 0 },
}, { versionKey: false });

module.exports = mongoose.model('Istatistik', istatistikSchema);
