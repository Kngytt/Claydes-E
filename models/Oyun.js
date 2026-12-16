const mongoose = require('mongoose');

const oyunSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true, unique: true },
  type: {
    type: String,
    enum: ['sayi', 'kelime', 'bom', 'tuttu', 'sayiTahmini', 'hizliYaz', 'adamAsmaca'],
    required: true
  },
  sayi: {
    mevcutSayi: { type: Number, default: 1 },
    sonKullaniciId: String
  },
  kelime: {
    sonKelime: String,
    sonKullaniciId: String,
    sayac: { type: Number, default: 0 },
    kullanilanKelimeler: [{ type: String }]
  },
  state: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
}, { versionKey: false });

module.exports = mongoose.model('Oyun', oyunSchema);
