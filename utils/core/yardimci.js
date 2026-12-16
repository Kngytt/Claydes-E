const { EmbedBuilder } = require('discord.js');

const hataEmbed = (d) => new EmbedBuilder().setColor('Red').setDescription(d);
const uyariEmbed = (d) => new EmbedBuilder().setColor('Orange').setDescription(d);
const basariEmbed = (d) => new EmbedBuilder().setColor('Green').setDescription(d);

// Metni kısaltır (embed/alan limitlerini aşmamak için)
function kisalt(text, max = 1000) {
  const t = String(text ?? '');
  return t.length > max ? t.slice(0, max - 3) + '...' : t;
}

// Kod bloğunu bozmaması için ` işaretlerini temizler ve kısaltır
function kod(text, max = 1000) {
  return kisalt(String(text ?? '').replace(/`/g, "'"), max);
}

// Türkçe karakterleri sadeleştirir: "Çiçek" -> "cicek"
function normalize(text) {
  return String(text ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
    .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');
}

// Etiket (<@123>) ya da ID'den üyeyi bulur. Yanıt verdiğin kişiyi yanlışlıkla seçmemek için sadece ilk argümana bakar.
async function uyeBul(message, arguman) {
  if (!arguman) return null;
  const id = (arguman.match(/^<@!?(\d+)>$/) || [])[1] || arguman;
  if (!/^\d{15,25}$/.test(id)) return null;
  return message.guild.members.fetch(id).catch(() => null);
}

// Etiket (<@123>) ya da ID'den kullanıcıyı (sunucuda olması gerekmez) bulur
async function kullaniciBul(client, arguman) {
  if (!arguman) return null;
  const id = (arguman.match(/^<@!?(\d+)>$/) || [])[1] || arguman;
  if (!/^\d{15,25}$/.test(id)) return null;
  return client.users.fetch(id).catch(() => null);
}

// config.json -> "ownerIds": ["ID"] listesindeki bot sahibi mi?
const sahipMi = (config, userId) => (config.ownerIds || []).includes(userId);

module.exports = { sahipMi, kullaniciBul, hataEmbed, uyariEmbed, basariEmbed, kisalt, kod, normalize, uyeBul };
