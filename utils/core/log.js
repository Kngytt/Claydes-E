const Sunucu = require('../../models/Sunucu');

// Sunucunun log kanalına embed gönderir (log kanalı ayarlı değilse sessizce çıkar)
async function logGonder(guild, embed) {
  try {
    if (!guild) return;
    const sunucu = await Sunucu.findOne({ guildId: guild.id }).select('logKanalId').lean();
    if (!sunucu || !sunucu.logKanalId) return;
    const kanal = guild.channels.cache.get(sunucu.logKanalId);
    if (!kanal) return;
    await kanal.send({ embeds: [embed] });
  } catch (_) { /* log gönderilemezse bot çalışmaya devam etsin */ }
}

module.exports = { logGonder };
