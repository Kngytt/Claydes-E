// Ekonomi komutları, ekonomi yardımcıları ve etkinlikler (messageCreate / guildMemberAdd / interactionCreate rol-otorol) için çeviriler.
// Her anahtar [Türkçe, English] çifti olarak yazılır; tr ve en anahtar kümeleri bu sayede her zaman aynıdır.
const P = {
  // ---- Ortak ----
  ekn_owner_only: ['❌ Bu komutu sadece bot sahibi kullanabilir.', '❌ Only the bot owner can use this command.'],
  ekn_owner_only_cfg: ['❌ Bu komutu sadece bot sahibi kullanabilir. (`config.json` -> `"ownerIds"`)', '❌ Only the bot owner can use this command. (`config.json` -> `"ownerIds"`)'],
  ekn_owner_missing: ['❌ Bu komut için `config.json` içine `"ownerIds": ["SENİN_ID_N"]` eklemelisin.', '❌ To use this command, add `"ownerIds": ["YOUR_ID"]` to `config.json`.'],
  ekn_dm_fail: ["❌ DM gönderemedim, DM'lerini açıp tekrar dene.", "❌ I couldn't send you a DM. Open your DMs and try again."],

  // ---- Süre ----
  ekn_t_h: ['{n} saat', '{n} hr'],
  ekn_t_m: ['{n} dakika', '{n} min'],
  ekn_t_s: ['{n} saniye', '{n} sec'],
  ekn_t_1s: ['1 saniye', '1 sec'],

  // ---- Rütbeler / burçlar ----
  ekn_rb_usage: ['⚠️ Kullanım: `{p}rütbe-bilgi <1-{n}>`', '⚠️ Usage: `{p}rütbe-bilgi <1-{n}>`'],
  ekn_rb_title: ['Rütbe Bilgisi', 'Rank Info'],
  ekn_rb_need: ['Gereken Seviye', 'Required Level'],
  ekn_rb_reward: ['Rütbe Ödülü', 'Rank Reward'],
  ekn_rb_status: ['Durumun', 'Your Status'],
  ekn_rb_reached: ['✅ Bu rütbeye ulaştın', '✅ You have reached this rank'],
  ekn_rb_left: ['🔒 {n} seviye kaldı', '🔒 {n} levels to go'],
  ekn_rl_desc: [
    '🤖 • İşte rütbeler ekranı!\n📖 • Örnek komut: `{p}rütbe-bilgi 1`\n✏️ • Bazı rütbeler destek sunucusunda rol kazandırır!\n\n{liste}',
    '🤖 • Here is the ranks screen!\n📖 • Example command: `{p}rütbe-bilgi 1`\n✏️ • Some ranks grant a role in the support server!\n\n{liste}',
  ],
  ekn_rl_footer: ['Senin seviyen: {seviye} • {tag} Kullandı!', 'Your level: {seviye} • Used by {tag}!'],
  ekn_rank_card: ['{user} — Seviye Kartı', '{user} — Level Card'],

  // ---- Liderlik ----
  ekn_lb_coin: ['🪙 En Zenginler', '🪙 Richest'],
  ekn_lb_level: ['⬆️ En Yüksek Seviyeler', '⬆️ Highest Levels'],
  ekn_lb_pop: ['🦋 En Popülerler', '🦋 Most Popular'],
  ekn_lb_level_row: ['Seviye {n}', 'Level {n}'],
  ekn_lb_empty: ['📭 Henüz sıralamada kimse yok.', '📭 Nobody is on the leaderboard yet.'],
  ekn_lb_footer: ['{p}liderlik <coin | seviye | popülerlik>', '{p}liderlik <coin | level | popularity>'],

  // ---- Para / popülerlik ----
  ekn_usage_pay: ['{p}para-gönder @kişi <miktar> [not]', '{p}para-gönder @user <amount> [note]'],
  ekn_usage_pop: ['{p}{cmd} @kişi [not]', '{p}{cmd} @user [note]'],
  ekn_pop_title: ['Popülerlik', 'Popularity'],
  ekn_pop_added: ['🤖 • {hedef} adlı kullanıcıya **{puan}** popülerlik ekledim!', '🤖 • I added **{puan}** popularity to {hedef}!'],
  ekn_pop_hint: ['📝 • `{p}hesap-bilgi` yazarak hesabına bakabilirsin', '📝 • Check your account with `{p}hesap-bilgi`'],
  ekn_pop_footer: ['{bot} genelinde toplam {n} {ad} gönderildi!', 'A total of {n} {ad} have been sent across {bot}!'],
  ekn_pop_msg_gul: ['Bu güzel kokuda ne! Harika bir gül..', 'What is this lovely scent?! A wonderful rose..'],
  ekn_pop_msg_tuy: ['Bu uçuşan şeylerde ne! bir tüy..', 'What is this floating thing?! A feather..'],
  ekn_pop_total_gul: ['Toplam Gül', 'Total Roses'],
  ekn_pop_total_tuy: ['Toplam Tüy', 'Total Feathers'],
  ekn_pop_all_gul: ['gül', 'roses'],
  ekn_pop_all_tuy: ['tüy', 'feathers'],

  ekn_pop_msg_kalp: ['Bu kalp sana gönderildi! 💖', 'A heart has been sent to you! 💖'],
  ekn_pop_total_kalp: ['Toplam Kalp', 'Total Hearts'],
  ekn_pop_all_kalp: ['kalp', 'hearts'],
  ekn_pop_msg_yildiz: ['Senin için parlayan bir yıldız! ⭐', 'A shining star just for you! ⭐'],
  ekn_pop_total_yildiz: ['Toplam Yıldız', 'Total Stars'],
  ekn_pop_all_yildiz: ['yıldız', 'stars'],
  ekn_pop_msg_tac: ['Bu taç sana çok yakıştı! 👑', 'This crown looks great on you! 👑'],
  ekn_pop_total_tac: ['Toplam Taç', 'Total Crowns'],
  ekn_pop_all_tac: ['taç', 'crowns'],
  ekn_pop_msg_elmas: ['Değerli bir elmas, değerli birine! 💎', 'A precious diamond for someone precious! 💎'],
  ekn_pop_total_elmas: ['Toplam Elmas', 'Total Diamonds'],
  ekn_pop_all_elmas: ['elmas', 'diamonds'],

  // ---- Premium ----
  ekn_prem_plan_1w: ['1 Haftalık Üyelik', '1 Week Membership'],
  ekn_prem_plan_1m: ['1 Aylık Üyelik', '1 Month Membership'],
  ekn_prem_plan_3m: ['3 Aylık Üyelik', '3 Month Membership'],
  ekn_prem_title: ['Fiyatlandırma', 'Pricing'],
  ekn_prem_price: ['Fiyat', 'Price'],
  ekn_prem_intro: ['● H-hey! {bot}+ üyeliği hakkında bilgiler aşağıda!', '● H-hey! Here is everything about the {bot}+ membership!'],
  ekn_prem_perks: [
    '**✨ Avantajlar**\n• Günlük ödül **×2**\n• Maden kazma kazancı **×1.5**\n• Hesapta **Premium Üye** rozeti',
    '**✨ Perks**\n• Daily reward **×2**\n• Mining earnings **×1.5**\n• **Premium Member** badge on your account',
  ],
  ekn_prem_buy_link: ['🔹 [{bot}+ almak için tıkla!]({link})', '🔹 [Click to get {bot}+!]({link})'],
  ekn_prem_buy_owner: ['🔹 Satın almak için bot sahibiyle iletişime geç.', '🔹 Contact the bot owner to purchase.'],
  ekn_prem_status: ['**Durumun:** {durum}', '**Your status:** {durum}'],
  ekn_prem_active: ['✅ Premium aktif! Bitiş: {bitis} ({kalan} kaldı)', '✅ Premium is active! Expires: {bitis} ({kalan} left)'],
  ekn_prem_inactive: ['❌ Premium aktif değil.', '❌ Premium is not active.'],
  ekn_pv_usage: ['⚠️ Kullanım: `{p}premium-ver @kişi <gün>` (kaldırmak için `0`)', '⚠️ Usage: `{p}premium-ver @user <days>` (use `0` to remove)'],
  ekn_pv_removed: ['✅ {user} kullanıcısının premium üyeliği kaldırıldı.', "✅ {user}'s premium membership was removed."],
  ekn_pv_given: ['✅ {user} kullanıcısına **{gun}** gün premium verildi. Bitiş: {bitis}', '✅ Gave **{gun}** days of premium to {user}. Expires: {bitis}'],

  // ---- Promo kodları ----
  ekn_promo_list_none: ['📭 Kullanılmamış kod yok.', '📭 There are no unused codes.'],
  ekn_promo_list_dm: [
    '🎁 Kullanılmamış kod: **{toplam}** (son {n} tanesi)\n```\n{liste}\n```',
    '🎁 Unused codes: **{toplam}** (latest {n})\n```\n{liste}\n```',
  ],
  ekn_promo_list_sent: ["✅ Liste DM'den gönderildi.", '✅ The list was sent to your DMs.'],
  ekn_promo_new_usage: ['⚠️ Kullanım: `{p}promo-olustur <coin> [adet]` (en fazla {max} adet)', '⚠️ Usage: `{p}promo-olustur <coins> [amount]` (max {max} codes)'],
  ekn_promo_new_save_fail: ['❌ Kodlar kaydedilemedi, tekrar dene.', '❌ The codes could not be saved, please try again.'],
  ekn_promo_new_dm: [
    '🎁 **{adet}** kod oluşturuldu (her biri **{coin}** coin, tek kullanımlık):\n```\n{kodlar}\n```',
    '🎁 Created **{adet}** codes (**{coin}** coins each, single use):\n```\n{kodlar}\n```',
  ],
  ekn_promo_new_ok: ["✅ **{adet}** kod oluşturuldu ve DM'den gönderildi.", '✅ Created **{adet}** codes and sent them to your DMs.'],
  ekn_promo_new_dmfail: [
    "❌ DM gönderemedim (DM'lerin kapalı olabilir). Kodlar silindi, DM'ni açıp tekrar dene.",
    "❌ I couldn't send a DM (your DMs may be closed). The codes were deleted, so open your DMs and try again.",
  ],
  ekn_promo_del_usage: ['⚠️ Kullanım: `{p}promo-sil <kod>`', '⚠️ Usage: `{p}promo-sil <code>`'],
  ekn_promo_del_ok: ['✅ `{kod}` kodu silindi.', '✅ Code `{kod}` was deleted.'],
  ekn_promo_del_none: ['❌ Böyle bir kod bulunamadı.', '❌ No such code was found.'],
  ekn_promo_err: ['❌ Bir hata oluştu, kod harcanmadı. Tekrar dene.', '❌ Something went wrong and the code was not spent. Please try again.'],

  // ---- messageCreate (genel / oyun kanalları) ----
  ekn_mc_error: ['❌ Bir hata oluştu.', '❌ An error occurred.'],
  ekn_mc_cant_delete: [
    '⚠️ Hatalı mesajları silemiyorum. Bu kanalda bana **Mesajları Yönet** yetkisi vermelisiniz.',
    "⚠️ I can't delete invalid messages. You need to give me the **Manage Messages** permission in this channel.",
  ],
  ekn_mc_num_only: ['Bu kanalda sadece sayı yazabilirsin.', 'You can only send numbers in this channel.'],
  ekn_mc_num_turn: ['Sıra sende değil! Başka biri sayı yazmalı.', "It's not your turn! Someone else has to send a number."],
  ekn_mc_num_wrong: ['Yanlış sayı! Sıradaki sayı **{n}**.', 'Wrong number! The next number is **{n}**.'],
  ekn_mc_num_milestone: ['🎉 **Harika!** {user} sayesinde **{n}** sayısına ulaştık!', '🎉 **Awesome!** Thanks to {user}, we reached **{n}**!'],
  ekn_mc_word_only: ['Bu kanalda sadece **tek bir kelime** yazabilirsin.', 'You can only send **a single word** in this channel.'],
  ekn_mc_word_single: ['Kelime türetmede tek harfli kelime kabul etmiyoruz.', "Single-letter words aren't accepted in the word chain."],
  ekn_mc_word_turn: ['Sıra sende değil! Başka biri kelime yazmalı.', "It's not your turn! Someone else has to send a word."],
  ekn_mc_word_start: ['Kelime **{harf}** harfiyle başlamalı! (Son kelime: **{kelime}**)', 'The word must start with **{harf}**! (Last word: **{kelime}**)'],
  ekn_mc_word_used: ['**{kelime}** kelimesi daha önce kullanıldı!', '**{kelime}** has already been used!'],
  ekn_mc_word_tdk: ['**{kelime}** kelimesi TDK sözlüğünde bulunamadı!', '**{kelime}** was not found in the TDK dictionary!'],
  ekn_mc_word_milestone: [
    '🔥 **Mükemmel!** Tam **{n}** kelime türettiniz. Sıradaki kelime **"{harf}"** harfiyle başlamalı!',
    '🔥 **Perfect!** You have chained exactly **{n}** words. The next word must start with **"{harf}"**!',
  ],

  // ---- guildMemberAdd (oto rol log) ----
  ekn_ev_joined: ['✅ `{user}` adlı kullanıcı sunucuya katıldı!', '✅ `{user}` joined the server!'],
  ekn_ev_roles_given: ['\n\n• {liste}\nadlı roller başarıyla verildi!', '\n\nThe following roles were assigned successfully:\n• {liste}'],
  ekn_ev_roles_failed: [
    '\n\n⚠️ Şu roller **verilemedi** (botun rolü bu rollerden düşük olabilir):\n• {liste}',
    "\n\n⚠️ These roles **could not be assigned** (the bot's role may be lower than these roles):\n• {liste}",
  ],

  // ---- interactionCreate: rol menüsü / otorol paneli / genel ----
  ekn_ev_error: ['❌ Bir hata oluştu, lütfen tekrar dene.', '❌ An error occurred, please try again.'],
  ekn_ev_role_checking: ['⏳ Rolünüz kontrol ediliyor, lütfen bekleyin...', '⏳ Checking your role, please wait...'],
  ekn_ev_role_deleted: ['❌ Bu rol sunucudan silinmiş.', '❌ This role has been deleted from the server.'],
  ekn_ev_role_too_high: ["❌ Botun rolü bu rolden düşük olduğu için veremiyorum.", "❌ I can't give this role because my role is lower than it."],
  ekn_ev_role_removed: ['✅ **{rol}** rolü üzerinizden alındı.', '✅ The **{rol}** role was removed from you.'],
  ekn_ev_role_added: ['✅ **{rol}** rolü başarıyla verildi!', '✅ The **{rol}** role was given successfully!'],
  ekn_ev_role_error: ['❌ Rol verilirken bir hata oluştu.', '❌ An error occurred while assigning the role.'],
  ekn_ev_otorol_admin: ['❌ Bu paneli sadece **Yönetici** yetkisi olanlar kullanabilir.', '❌ Only members with the **Administrator** permission can use this panel.'],
  ekn_ev_otorol_none: [
    '❌ Eklenebilecek uygun rol bulunamadı. (Botun rolünün altında olan ve henüz eklenmemiş roller listelenir.)',
    '❌ No suitable roles to add were found. (Roles below the bot\'s role that have not been added yet are listed.)',
  ],
  ekn_ev_otorol_pick: ['Eklemek istediğiniz rolleri seçin (Çoklu seçim)', 'Select the roles you want to add (multiple choice)'],
  ekn_ev_otorol_cleared: ['✅ Tüm oto roller başarıyla kaldırıldı!', '✅ All auto roles were removed successfully!'],
  ekn_ev_no_text_ch: ['❌ Sunucuda metin kanalı bulunamadı.', '❌ No text channel was found in this server.'],
  ekn_ev_log_pick: ['Log kanalını seçin', 'Select the log channel'],
  ekn_ev_otorol_added: ['✅ Seçilen roller oto rol listesine eklendi!', '✅ The selected roles were added to the auto role list!'],
  ekn_ev_log_set: ['✅ Log kanalı başarıyla <#{kanal}> olarak ayarlandı!', '✅ The log channel was set to <#{kanal}> successfully!'],
};

const tr = {};
const en = {};
for (const [anahtar, [t, e]] of Object.entries(P)) { tr[anahtar] = t; en[anahtar] = e; }
module.exports = { tr, en };
