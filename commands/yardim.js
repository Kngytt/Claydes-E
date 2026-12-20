const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

// Komut verisi: açıklamalar `yrd_cmd_<id>`, kullanım metinleri `yrd_u_<anahtar>` çeviri anahtarlarından gelir.
// [komut adı, çeviri id'si, kullanım anahtarı | null]
const KATEGORILER = {
  genel: { emoji: "🌟", color: 0x5865F2, commands: [
    ["yardım", "yardim", null], ["ping", "ping", null], ["bilgi", "bilgi", null], ["davet", "davet", null],
    ["dil", "dil", null], ["rank", "rank", "opt_user"], ["oyunlar", "oyunlar", null],
  ] },
  ekonomi: { emoji: "💰", color: 0xF1C40F, commands: [
    ["hesap-bilgi", "hesap_bilgi", "opt_user"], ["param", "param", "opt_user"], ["günlük", "gunluk", null],
    ["para-gönder", "para_gonder", "user_amount_note"], ["maden-kaz", "maden_kaz", null], ["agac-kes", "agac_kes", null], ["odun-sat", "odun_sat", "wood"],
    ["kasa-ac", "kasa_ac", "crate"], ["koleksiyon", "koleksiyon", null], ["market", "market", null],
    ["satın-al", "satin_al", "buy"], ["kazmalar", "kazmalar", null], ["vote", "vote", null], ["promo", "promo", "code"],
    ["gül-gönder", "gul_gonder", "user_note"], ["tüy-gönder", "tuy_gonder", "user_note"], ["rütbeler", "rutbeler", null],
    ["rütbe-bilgi", "rutbe_bilgi", "rank_no"],
    ["liderlik", "liderlik", "leaderboard"], ["premium", "premium", null], ["premium-ver", "premium_ver", "user_days"],
    ["promo-olustur", "promo_olustur", "promo_create"], ["promo-liste", "promo_liste", null], ["promo-sil", "promo_sil", "code"],
  ] },
  eglence: { emoji: "🎉", color: 0xFF69B4, commands: [
    ["ship", "ship", "user"], ["yumruk-at", "yumruk_at", "user"], ["öp", "op", "user"],
    ["sarıl", "saril", "user"], ["tokat", "tokat", "user"], ["okşa", "oksa", "user"],
  ] },
  oyun: { emoji: "🎮", color: 0x57F287, commands: [
    ["bj", "bj", "bet"], ["rulet", "rulet", "opt_bet"], ["tkm", "tkm", null],
    ["crash", "crash", "crash"], ["xox", "xox", "xox"],
  ] },
  moderasyon: { emoji: "🛡️", color: 0xED4245, commands: [
    ["ban", "ban", "user_reason"], ["kick", "kick", "user_reason"], ["sil", "sil", "amount"], ["kilitle", "kilitle", "lock"],
    ["otorol", "otorol", null], ["otomesaj", "otomesaj", "autoreply"], ["hayalet-ping", "hayalet_ping", "channel_off"],
    ["log-ayarla", "log_ayarla", "channel_off"], ["rol-kur", "rol_kur", null], ["prefix-değiştir", "prefix_degistir", "prefix"],
    ["disable", "disable", "cmd_all"], ["enable", "enable", "cmd_all"],
  ] },
  botlist: { emoji: "🤖", color: 0x2b2d31, commands: [
    ["botlist-kur", "botlist_kur", null], ["botlist-değiştir", "botlist_degistir", null],
  ] },
};

function getCategories(tr) {
  const out = {};
  for (const [key, c] of Object.entries(KATEGORILER)) {
    out[key] = {
      label: tr(`yrd_cat_${key}`),
      emoji: c.emoji,
      description: tr(`yrd_catd_${key}`),
      color: c.color,
      commands: c.commands.map(([name, id, u]) => ({ name, usage: u ? tr(`yrd_u_${u}`) : "", desc: tr(`yrd_cmd_${id}`) })),
    };
  }
  return out;
}

function buildMainEmbed(client, prefix, tr) {
  const cats = getCategories(tr);
  const guilds = client.guilds.cache.size;
  const members = client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0);
  const cmdCount = Object.values(cats).reduce((a, c) => a + c.commands.length, 0);

  const catLine = Object.values(cats)
    .map((c) => `${c.emoji} **${c.label}**`)
    .join("  ·  ");

  const desc = tr('yrd_intro', { bot: client.user.username });

  return new EmbedBuilder()
    .setColor(0x5865F2)
    .setAuthor({
      name: `➜ ${tr('yrd_title', { bot: client.user.username })}`,
      iconURL: client.user.displayAvatarURL(),
    })
    .setThumbnail(client.user.displayAvatarURL({ size: 256 }))
    .setDescription(desc)
    .addFields(
      {
        name: tr("yrd_stats"),
        value: [
          `<:megaphone:1577608027761541120> ${tr('yrd_dev')} <a:danger:1577779463805472768>`,
          `> {tac_emoji} **${tr('yrd_stat_guilds')}:** ${guilds}`,
          `> {uye_emoji} **${tr('yrd_stat_users')}:** ${members.toLocaleString()}`,
          `> ⌨️ **${tr('yrd_stat_cmds')}:** ${cmdCount}`,
        ].join("\n"),
        inline: false,
      },
      { name: tr("yrd_cats"), value: catLine, inline: false },
      { name: tr("yrd_links"), value: `[🔗 ${tr('yrd_invite')}](https://micup.gg/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot%20applications.commands)  ·  [💬 ${tr('yrd_support')}](https://micup.gg)`, inline: false },
    )
    .setFooter({ text: tr('yrd_footer_main', { bot: client.user.username }), iconURL: client.user.displayAvatarURL() })
    .setTimestamp();
}

// --- SAYFALAMA DESTEKLİ KATEGORİ EMBED'İ ---
function buildCategoryEmbed(client, catKey, prefix, tr, page = 1, itemsPerPage = 5) {
  const cats = getCategories(tr);
  const cat = cats[catKey];

  const totalPages = Math.ceil(cat.commands.length / itemsPerPage);
  const start = (page - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const currentCommands = cat.commands.slice(start, end);

  const list = currentCommands
    .map((c) => {
      // Eğer usage (kullanım) varsa yanına ekle, yoksa hiçbir şey ekleme
      const kullanim = c.usage ? ` \`${c.usage}\`` : '';
      return `> {nokta_emoji} **${prefix}${c.name}**${kullanim}\n> └ {not_emoji} *${c.desc}*`;
    })
    .join("\n\n");

  return new EmbedBuilder()
    .setColor(cat.color)
    .setAuthor({
      name: `➜ ${client.user.username} — ${cat.label}`,
      iconURL: client.user.displayAvatarURL(),
    })
    .setDescription(`${tr('yrd_cat_desc', { kategori: cat.label })}\n\n${list || tr('yrd_cat_empty')}`)
    .setFooter({ text: tr('yrd_footer_cat', { sayfa: page, toplam: totalPages, n: cat.commands.length }), iconURL: client.user.displayAvatarURL() })
    .setTimestamp();
}

function buildMenu(placeholder, cats) {
  const options = Object.entries(cats).map(([key, cat]) =>
    new StringSelectMenuOptionBuilder()
      .setLabel(cat.label)
      .setDescription(cat.description)
      .setEmoji(cat.emoji)
      .setValue(key)
  );
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("yardim_menu")
      .setPlaceholder(placeholder)
      .addOptions(options)
  );
}

// --- SAYFALAMA BUTONLARI ---
function buildCategoryButtons(catKey, page, totalPages, tr) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`sayfa_geri_${catKey}_${page}`)
      .setLabel(tr('yrd_btn_prev'))
      .setEmoji('◀️')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === 1), // İlk sayfadaysa geri butonunu kilitle
    
    new ButtonBuilder()
      .setCustomId("yardim_geri")
      .setLabel(tr("yrd_btn_home"))
      .setEmoji("🏠")
      .setStyle(ButtonStyle.Primary),
      
    new ButtonBuilder()
      .setCustomId(`sayfa_ileri_${catKey}_${page}`)
      .setLabel(tr('yrd_btn_next'))
      .setEmoji('▶️')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page === totalPages) // Son sayfadaysa ileri butonunu kilitle
  );
}

function buildDisabledMenu(tr) {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("yardim_expired")
      .setPlaceholder(tr("yrd_expired"))
      .setDisabled(true)
      .addOptions(new StringSelectMenuOptionBuilder().setLabel("Expired").setValue("expired"))
  );
}

module.exports.run = async (client, message, args, config) => {
  const prefix = config.prefix; 
  const uid = message.author.id;
  const tr = config.t;
  const cats = getCategories(tr);
  const placeholder = tr("yrd_placeholder");

  const embed = buildMainEmbed(client, prefix, tr);
  const row = buildMenu(placeholder, cats);
  const reply = await message.reply({ embeds: [embed], components: [row] });

  const collector = reply.createMessageComponentCollector({
    filter: (i) => {
      if (i.user.id !== uid) {
        i.reply({ content: tr("yrd_not_yours"), flags: 64 }).catch(() => {});
        return false;
      }
      return true;
    },
    time: 5 * 60 * 1000,
  });

  collector.on("collect", async (interaction) => {
    
    // Ana Menüye Dönüş
    if (interaction.isButton() && interaction.customId === 'yardim_geri') {
      const mainEmbed = buildMainEmbed(client, prefix, tr);
      const mainMenu = buildMenu(placeholder, cats);
      await interaction.update({ embeds: [mainEmbed], components: [mainMenu] }).catch(() => {});
      return;
    }

    // Kategori Seçimi
    if (interaction.isStringSelectMenu() && interaction.customId === 'yardim_menu') {
      const sel = interaction.values[0];
      const page = 1;
      const totalPages = Math.ceil(cats[sel].commands.length / 5);
      const catEmbed = buildCategoryEmbed(client, sel, prefix, tr, page);
      const updRow = buildMenu(`${cats[sel].emoji} ${cats[sel].label}`, cats);
      const butonRow = buildCategoryButtons(sel, page, totalPages, tr); 
      
      await interaction.update({ embeds: [catEmbed], components: [updRow, butonRow] }).catch(() => {});
      return;
    }

    // Sayfa İleri / Geri Butonları
    if (interaction.isButton() && interaction.customId.startsWith('sayfa_')) {
        const parts = interaction.customId.split('_');
        const yon = parts[1]; // geri veya ileri
        const catKey = parts[2];
        let page = parseInt(parts[3]);
        
        if (yon === 'ileri') page++;
        if (yon === 'geri') page--;

        const totalPages = Math.ceil(cats[catKey].commands.length / 5);
        const catEmbed = buildCategoryEmbed(client, catKey, prefix, tr, page);
        const updRow = buildMenu(`${cats[catKey].emoji} ${cats[catKey].label}`, cats);
        const butonRow = buildCategoryButtons(catKey, page, totalPages, tr);
        
        await interaction.update({ embeds: [catEmbed], components: [updRow, butonRow] }).catch(() => {});
        return;
    }
  });

  collector.on("end", async () => {
    await reply.edit({ components: [buildDisabledMenu(tr)] }).catch(() => {});
  });
};