// Ekonomi komutları, ekonomi yardımcıları ve etkinlikler (messageCreate / guildMemberAdd / interactionCreate rol-otorol) için çeviriler.
// Her anahtar [Türkçe, English] çifti olarak yazılır; tr ve en anahtar kümeleri bu sayede her zaman aynıdır.
const P = {
  // ---- Ortak ----
  ekn_owner_only: ['{carpi_emoji} Bu komutu sadece bot sahibi kullanabilir.', '{carpi_emoji} Only the bot owner can use this command.'],
  ekn_owner_only_cfg: ['{carpi_emoji} Bu komutu sadece bot sahibi kullanabilir. (`config.json` -> `"ownerIds"`)', '{carpi_emoji} Only the bot owner can use this command. (`config.json` -> `"ownerIds"`)'],
  ekn_owner_missing: ['{carpi_emoji} Bu komut için `config.json` içine `"ownerIds": ["SENİN_ID_N"]` eklemelisin.', '{carpi_emoji} To use this command, add `"ownerIds": ["YOUR_ID"]` to `config.json`.'],
  ekn_dm_fail: ["{carpi_emoji} DM gönderemedim, DM'lerini açıp tekrar dene.", "{carpi_emoji} I couldn't send you a DM. Open your DMs and try again."],

  // ---- Süre ----
  ekn_t_h: ['{n} saat', '{n} hr'],
  ekn_t_m: ['{n} dakika', '{n} min'],
  ekn_t_s: ['{n} saniye', '{n} sec'],
  ekn_t_1s: ['1 saniye', '1 sec'],

  // ---- Rütbeler / burçlar ----
  ekn_rb_usage: ['{uyari_emoji} Kullanım: `{p}rütbe-bilgi <1-{n}>`', '{uyari_emoji} Usage: `{p}rütbe-bilgi <1-{n}>`'],
  ekn_rb_title: ['Rütbe Bilgisi', 'Rank Info'],
  ekn_rb_need: ['Gereken Seviye', 'Required Level'],
  ekn_rb_reward: ['Rütbe Ödülü', 'Rank Reward'],
  ekn_rb_status: ['Durumun', 'Your Status'],
  ekn_rb_reached: ['{tik_emoji} Bu rütbeye ulaştın', '{tik_emoji} You have reached this rank'],
  ekn_rb_left: ['{kilit_emoji} {n} seviye kaldı', '{kilit_emoji} {n} levels to go'],
  ekn_rl_desc: [
    '{bot_emoji} • İşte rütbeler ekranı!\n{kitap_emoji} • Örnek komut: `{p}rütbe-bilgi 1`\n{kalem_emoji} • Bazı rütbeler destek sunucusunda rol kazandırır!\n\n{liste}',
    '{bot_emoji} • Here is the ranks screen!\n{kitap_emoji} • Example command: `{p}rütbe-bilgi 1`\n{kalem_emoji} • Some ranks grant a role in the support server!\n\n{liste}',
  ],
  ekn_rl_footer: ['Senin seviyen: {seviye} • {tag} Kullandı!', 'Your level: {seviye} • Used by {tag}!'],
  ekn_rank_card: ['{user} — Seviye Kartı', '{user} — Level Card'],

  // ---- Liderlik ----
  ekn_lb_coin: ['{coin_emoji} En Zenginler', '{coin_emoji} Richest'],
  ekn_lb_level: ['{yukari_emoji} En Yüksek Seviyeler', '{yukari_emoji} Highest Levels'],
  ekn_lb_pop: ['{kelebek_emoji} En Popülerler', '{kelebek_emoji} Most Popular'],
  ekn_lb_level_row: ['Seviye {n}', 'Level {n}'],
  ekn_lb_empty: ['{bos_kutu_emoji} Henüz sıralamada kimse yok.', '{bos_kutu_emoji} Nobody is on the leaderboard yet.'],
  ekn_lb_footer: ['{p}liderlik <coin | seviye | popülerlik>', '{p}liderlik <coin | level | popularity>'],

  // ---- Para / popülerlik ----
  ekn_usage_pay: ['{p}para-gönder @kişi <miktar> [not]', '{p}para-gönder @user <amount> [note]'],
  ekn_usage_pop: ['{p}{cmd} @kişi [not]', '{p}{cmd} @user [note]'],
  ekn_pop_title: ['Popülerlik', 'Popularity'],
  ekn_pop_added: ['{bot_emoji} • {hedef} adlı kullanıcıya **{puan}** popülerlik ekledim!', '{bot_emoji} • I added **{puan}** popularity to {hedef}!'],
  ekn_pop_hint: ['{not_emoji} • `{p}hesap-bilgi` yazarak hesabına bakabilirsin', '{not_emoji} • Check your account with `{p}hesap-bilgi`'],
  ekn_pop_footer: ['{bot} genelinde toplam {n} {ad} gönderildi!', 'A total of {n} {ad} have been sent across {bot}!'],
  ekn_pop_msg_gul: ['Bu güzel kokuda ne! Harika bir gül..', 'What is this lovely scent?! A wonderful rose..'],
  ekn_pop_msg_tuy: ['Bu uçuşan şeylerde ne! bir tüy..', 'What is this floating thing?! A feather..'],
  ekn_pop_total_gul: ['Toplam Gül', 'Total Roses'],
  ekn_pop_total_tuy: ['Toplam Tüy', 'Total Feathers'],
  ekn_pop_all_gul: ['gül', 'roses'],
  ekn_pop_all_tuy: ['tüy', 'feathers'],

  ekn_pop_msg_kalp: ['Bu kalp sana gönderildi! {kalp_emoji}', 'A heart has been sent to you! {kalp_emoji}'],
  ekn_pop_total_kalp: ['Toplam Kalp', 'Total Hearts'],
  ekn_pop_all_kalp: ['kalp', 'hearts'],
  ekn_pop_msg_yildiz: ['Senin için parlayan bir yıldız! {yildiz_emoji}', 'A shining star just for you! {yildiz_emoji}'],
  ekn_pop_total_yildiz: ['Toplam Yıldız', 'Total Stars'],
  ekn_pop_all_yildiz: ['yıldız', 'stars'],
  ekn_pop_msg_tac: ['Bu taç sana çok yakıştı! {tac_emoji}', 'This crown looks great on you! {tac_emoji}'],
  ekn_pop_total_tac: ['Toplam Taç', 'Total Crowns'],
  ekn_pop_all_tac: ['taç', 'crowns'],
  ekn_pop_msg_elmas: ['Değerli bir elmas, değerli birine! {elmas_emoji}', 'A precious diamond for someone precious! {elmas_emoji}'],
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
    '**{parilti_emoji} Avantajlar**\n• Günlük ödül **×2**\n• Maden kazma kazancı **×1.5**\n• Hesapta **Premium Üye** rozeti',
    '**{parilti_emoji} Perks**\n• Daily reward **×2**\n• Mining earnings **×1.5**\n• **Premium Member** badge on your account',
  ],
  ekn_prem_buy_link: ['{nokta_emoji} [{bot}+ almak için tıkla!]({link})', '{nokta_emoji} [Click to get {bot}+!]({link})'],
  ekn_prem_buy_owner: ['{nokta_emoji} Satın almak için bot sahibiyle iletişime geç.', '{nokta_emoji} Contact the bot owner to purchase.'],
  ekn_prem_status: ['**Durumun:** {durum}', '**Your status:** {durum}'],
  ekn_prem_active: ['{tik_emoji} Premium aktif! Bitiş: {bitis} ({kalan} kaldı)', '{tik_emoji} Premium is active! Expires: {bitis} ({kalan} left)'],
  ekn_prem_inactive: ['{carpi_emoji} Premium aktif değil.', '{carpi_emoji} Premium is not active.'],
  ekn_pv_usage: ['{uyari_emoji} Kullanım: `{p}premium-ver @kişi <gün>` (kaldırmak için `0`)', '{uyari_emoji} Usage: `{p}premium-ver @user <days>` (use `0` to remove)'],
  ekn_pv_removed: ['{tik_emoji} {user} kullanıcısının premium üyeliği kaldırıldı.', "{tik_emoji} {user}'s premium membership was removed."],
  ekn_pv_given: ['{tik_emoji} {user} kullanıcısına **{gun}** gün premium verildi. Bitiş: {bitis}', '{tik_emoji} Gave **{gun}** days of premium to {user}. Expires: {bitis}'],

  // ---- Promo kodları ----
  ekn_promo_list_none: ['{bos_kutu_emoji} Kullanılmamış kod yok.', '{bos_kutu_emoji} There are no unused codes.'],
  ekn_promo_list_dm: [
    '{odul_emoji} Kullanılmamış kod: **{toplam}** (son {n} tanesi)\n```\n{liste}\n```',
    '{odul_emoji} Unused codes: **{toplam}** (latest {n})\n```\n{liste}\n```',
  ],
  ekn_promo_list_sent: ["{tik_emoji} Liste DM'den gönderildi.", '{tik_emoji} The list was sent to your DMs.'],
  ekn_promo_new_usage: ['{uyari_emoji} Kullanım: `{p}promo-olustur <coin> [adet]` (en fazla {max} adet)', '{uyari_emoji} Usage: `{p}promo-olustur <coins> [amount]` (max {max} codes)'],
  ekn_promo_new_save_fail: ['{carpi_emoji} Kodlar kaydedilemedi, tekrar dene.', '{carpi_emoji} The codes could not be saved, please try again.'],
  ekn_promo_new_dm: [
    '{odul_emoji} **{adet}** kod oluşturuldu (her biri **{coin}** coin, tek kullanımlık):\n```\n{kodlar}\n```',
    '{odul_emoji} Created **{adet}** codes (**{coin}** coins each, single use):\n```\n{kodlar}\n```',
  ],
  ekn_promo_new_ok: ["{tik_emoji} **{adet}** kod oluşturuldu ve DM'den gönderildi.", '{tik_emoji} Created **{adet}** codes and sent them to your DMs.'],
  ekn_promo_new_dmfail: [
    "{carpi_emoji} DM gönderemedim (DM'lerin kapalı olabilir). Kodlar silindi, DM'ni açıp tekrar dene.",
    "{carpi_emoji} I couldn't send a DM (your DMs may be closed). The codes were deleted, so open your DMs and try again.",
  ],
  ekn_promo_del_usage: ['{uyari_emoji} Kullanım: `{p}promo-sil <kod>`', '{uyari_emoji} Usage: `{p}promo-sil <code>`'],
  ekn_promo_del_ok: ['{tik_emoji} `{kod}` kodu silindi.', '{tik_emoji} Code `{kod}` was deleted.'],
  ekn_promo_del_none: ['{carpi_emoji} Böyle bir kod bulunamadı.', '{carpi_emoji} No such code was found.'],
  ekn_promo_err: ['{carpi_emoji} Bir hata oluştu, kod harcanmadı. Tekrar dene.', '{carpi_emoji} Something went wrong and the code was not spent. Please try again.'],

  // ---- messageCreate (genel / oyun kanalları) ----
  ekn_mc_error: ['{carpi_emoji} Bir hata oluştu.', '{carpi_emoji} An error occurred.'],
  ekn_mc_cant_delete: [
    '{uyari_emoji} Hatalı mesajları silemiyorum. Bu kanalda bana **Mesajları Yönet** yetkisi vermelisiniz.',
    "{uyari_emoji} I can't delete invalid messages. You need to give me the **Manage Messages** permission in this channel.",
  ],
  ekn_mc_num_only: ['Bu kanalda sadece sayı yazabilirsin.', 'You can only send numbers in this channel.'],
  ekn_mc_num_turn: ['Sıra sende değil! Başka biri sayı yazmalı.', "It's not your turn! Someone else has to send a number."],
  ekn_mc_num_wrong: ['Yanlış sayı! Sıradaki sayı **{n}**.', 'Wrong number! The next number is **{n}**.'],
  ekn_mc_num_milestone: ['{konfeti_emoji} **Harika!** {user} sayesinde **{n}** sayısına ulaştık!', '{konfeti_emoji} **Awesome!** Thanks to {user}, we reached **{n}**!'],
  ekn_mc_word_only: ['Bu kanalda sadece **tek bir kelime** yazabilirsin.', 'You can only send **a single word** in this channel.'],
  ekn_mc_word_single: ['Kelime türetmede tek harfli kelime kabul etmiyoruz.', "Single-letter words aren't accepted in the word chain."],
  ekn_mc_word_turn: ['Sıra sende değil! Başka biri kelime yazmalı.', "It's not your turn! Someone else has to send a word."],
  ekn_mc_word_start: ['Kelime **{harf}** harfiyle başlamalı! (Son kelime: **{kelime}**)', 'The word must start with **{harf}**! (Last word: **{kelime}**)'],
  ekn_mc_word_used: ['**{kelime}** kelimesi daha önce kullanıldı!', '**{kelime}** has already been used!'],
  ekn_mc_word_tdk: ['**{kelime}** kelimesi TDK sözlüğünde bulunamadı!', '**{kelime}** was not found in the TDK dictionary!'],
  ekn_mc_word_milestone: [
    '{ates_emoji} **Mükemmel!** Tam **{n}** kelime türettiniz. Sıradaki kelime **"{harf}"** harfiyle başlamalı!',
    '{ates_emoji} **Perfect!** You have chained exactly **{n}** words. The next word must start with **"{harf}"**!',
  ],

  // ---- guildMemberAdd (oto rol log) ----
  ekn_ev_joined: ['{tik_emoji} `{user}` adlı kullanıcı sunucuya katıldı!', '{tik_emoji} `{user}` joined the server!'],
  ekn_ev_roles_given: ['\n\n• {liste}\nadlı roller başarıyla verildi!', '\n\nThe following roles were assigned successfully:\n• {liste}'],
  ekn_ev_roles_failed: [
    '\n\n{uyari_emoji} Şu roller **verilemedi** (botun rolü bu rollerden düşük olabilir):\n• {liste}',
    "\n\n{uyari_emoji} These roles **could not be assigned** (the bot's role may be lower than these roles):\n• {liste}",
  ],

  // ---- interactionCreate: rol menüsü / otorol paneli / genel ----
  ekn_ev_error: ['{carpi_emoji} Bir hata oluştu, lütfen tekrar dene.', '{carpi_emoji} An error occurred, please try again.'],
  ekn_ev_role_checking: ['{yukleniyor_emoji} Rolünüz kontrol ediliyor, lütfen bekleyin...', '{yukleniyor_emoji} Checking your role, please wait...'],
  ekn_ev_role_deleted: ['{carpi_emoji} Bu rol sunucudan silinmiş.', '{carpi_emoji} This role has been deleted from the server.'],
  ekn_ev_role_too_high: ["{carpi_emoji} Botun rolü bu rolden düşük olduğu için veremiyorum.", "{carpi_emoji} I can't give this role because my role is lower than it."],
  ekn_ev_role_removed: ['{tik_emoji} **{rol}** rolü üzerinizden alındı.', '{tik_emoji} The **{rol}** role was removed from you.'],
  ekn_ev_role_added: ['{tik_emoji} **{rol}** rolü başarıyla verildi!', '{tik_emoji} The **{rol}** role was given successfully!'],
  ekn_ev_role_error: ['{carpi_emoji} Rol verilirken bir hata oluştu.', '{carpi_emoji} An error occurred while assigning the role.'],
  ekn_ev_otorol_admin: ['{carpi_emoji} Bu paneli sadece **Yönetici** yetkisi olanlar kullanabilir.', '{carpi_emoji} Only members with the **Administrator** permission can use this panel.'],
  ekn_ev_otorol_none: [
    '{carpi_emoji} Eklenebilecek uygun rol bulunamadı. (Botun rolünün altında olan ve henüz eklenmemiş roller listelenir.)',
    '{carpi_emoji} No suitable roles to add were found. (Roles below the bot\'s role that have not been added yet are listed.)',
  ],
  ekn_ev_otorol_pick: ['Eklemek istediğiniz rolleri seçin (Çoklu seçim)', 'Select the roles you want to add (multiple choice)'],
  ekn_ev_otorol_cleared: ['{tik_emoji} Tüm oto roller başarıyla kaldırıldı!', '{tik_emoji} All auto roles were removed successfully!'],
  ekn_ev_no_text_ch: ['{carpi_emoji} Sunucuda metin kanalı bulunamadı.', '{carpi_emoji} No text channel was found in this server.'],
  ekn_ev_log_pick: ['Log kanalını seçin', 'Select the log channel'],
  ekn_ev_otorol_added: ['{tik_emoji} Seçilen roller oto rol listesine eklendi!', '{tik_emoji} The selected roles were added to the auto role list!'],
  ekn_ev_log_set: ['{tik_emoji} Log kanalı başarıyla <#{kanal}> olarak ayarlandı!', '{tik_emoji} The log channel was set to <#{kanal}> successfully!'],
};

const tr = {};
const en = {};
for (const [anahtar, [t, e]] of Object.entries(P)) { tr[anahtar] = t; en[anahtar] = e; }
module.exports = { tr, en };
