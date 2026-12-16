const mongoose = require('mongoose');

// Tek kullanımlık promosyon kodları. Kod kullanılınca kayıt silinir (veritabanında yer kaplamaz).
const promoSchema = new mongoose.Schema({
  kod: { type: String, required: true, unique: true },
  coin: { type: Number, required: true },
}, { versionKey: false });

module.exports = mongoose.model('PromoKod', promoSchema);
