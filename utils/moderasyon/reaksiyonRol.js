const RolMenu = require('../../models/RolMenu');

// Emoji ile rol menüsü: tepki eklenince rol ver, kaldırılınca rolü al
async function isle(reaction, user, ekle) {
  try {
    if (user.partial) user = await user.fetch();
    if (user.bot) return;
    if (reaction.partial) reaction = await reaction.fetch();

    const guildId = reaction.message.guildId;
    if (!guildId) return;

    const menu = await RolMenu.findOne({ messageId: reaction.message.id, type: 'emoji' }).lean();
    if (!menu) return;

    const e = reaction.emoji;
    const adaylar = [e.name, e.id, e.id && `<:${e.name}:${e.id}>`, e.id && `<a:${e.name}:${e.id}>`].filter(Boolean);
    const hedef = menu.rollers.find((r) => adaylar.includes(r.emoji));
    if (!hedef) return;

    const guild = reaction.client.guilds.cache.get(guildId);
    if (!guild) return;
    const member = await guild.members.fetch(user.id).catch(() => null);
    if (!member) return;

    if (ekle) await member.roles.add(hedef.rolId);
    else await member.roles.remove(hedef.rolId);
  } catch (err) {
    console.log(`[ROL] Emoji ile rol ${ekle ? 'verme' : 'alma'} hatası:`, err.message);
  }
}

module.exports = { isle };
