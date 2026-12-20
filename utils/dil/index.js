// İki dilli mesaj sistemi: Türkçe (ana dil) ve English. Çevirisi olmayan anahtarlar Türkçe gösterilir.
const DILLER = {
  tr: { ad: 'Türkçe', emoji: '🇹🇷' },
  en: { ad: 'English', emoji: '🇬🇧' },
};

const S = {
  tr: {
    err_admin: '{carpi_emoji} Bu komutu kullanmak için **Yönetici** olmalısın.',
    err_mention: '{uyari_emoji} Birini etiketlemelisin. Kullanım: `{usage}`',
    err_self: '{carpi_emoji} Bunu kendine yapamazsın.',
    err_bot: '{carpi_emoji} Botlara bunu yapamazsın.',
    err_amount: '{carpi_emoji} Geçerli bir miktar girmelisin.',
    err_money: '{carpi_emoji} Yeterli paran yok! Bakiyen: **{coin}** {coin_emoji}',
    cooldown: '{yukleniyor_emoji} Lütfen **{sn}** saniye bekle.',
    daily_ok: '{odul_emoji} Günlük ödülünü aldın: **{miktar}** {coin_emoji}{bonus}\nYeni bakiyen: **{coin}** {coin_emoji}',
    daily_wait: '{yukleniyor_emoji} Günlük ödülünü zaten aldın. Tekrar alabilmek için **{sure}** beklemelisin.',
    bonus_premium: ' ({parilti_emoji} Premium ×2)',
    bal: '{coin_emoji} **{ad}** adlı kullanıcının bakiyesi: **{coin}** {coin_emoji}',
    tr_title: 'Para Transferi',
    tr_ok: 'Para transferi başarıyla gerçekleşti.',
    tr_hint: "Ne kadar coin'in kaldı? `{p}param` yazarak bakabilirsin!",
    lbl_sender: 'Gönderen', lbl_amount: 'Miktar', lbl_receiver: 'Gönderilen', lbl_note: 'Bırakılan not', no_note: 'Bırakılmamış.',
    tr_self: '{carpi_emoji} Kendine para gönderemezsin.',
    acc_title: 'Hesap', acc_intro: 'İşte hesap bilgilerin!',
    lbl_name: 'Hesap İsmi', lbl_coin: 'Coin', lbl_level: 'Seviye',
    lbl_premium: 'Premium', lbl_badge: 'Rozet', lbl_pop: 'Popülerlik', lbl_rank: 'Rütbe',
    not_set: 'Ayarlanmadı!', active: 'Aktif!', inactive: 'Pasif',
    badge_user: 'Kullanıcı', badge_premium: 'Premium Üye', badge_legend: 'Efsane',
    lvl_title: 'Seviye', lvl_desc: '{user} Seviye Atladın!\nÇok iyisin, böyle devam!', lvl_footer: '{tag} Tebrikler!', lbl_reward: 'Alınan Ödül',
    rank_title: 'Rütbe', rank_desc: '**{seviye}** Seviyesine ulaştın ve rütbe atladın!', lbl_new_rank: 'Alınan Rütbe', lbl_rank_reward: 'Verilen Ödül',
    mine_title: 'Maden Kazma', mine_ok: 'Maden kazma başarılı oldu!\nYeni bir kazmaya ne dersin? `{p}market`',
    lbl_earned: 'Kazanılan Para', lbl_pick: 'Kullanılan Kazma', lbl_xp: 'Kazanılan Xp', xp_gained: '**{xp}** xp kazandın!', lbl_uses: 'Kullanım Hakkı',
    mine_broke: 'Hay aksi!, **{kazma}** kırıldı!\nYeni kazmalara bakmak için: `{p}market`',
    mine_none: '{kazma_emoji} Kazman yok! `{p}market` yazarak bir kazma alabilirsin.',
    used_footer: '{tag} Kullandı!',
    card_balance: 'Bakiye', card_global_rank: 'Genel Sıra', card_coin_rank: "Coin'de #{n}", card_streak: '{n} gün seri',
    card_xp_left: 'Sonraki seviyeye {n} XP kaldı', card_path: 'Rütbe Yolu', card_lv_short: 'Sev.',
    act_punch_t: 'Yumruk', act_punch: '{a}, {b} adlı kullanıcıya bir kroşe attı!!',
    act_kiss_t: 'Öp', act_kiss: '{a}, {b} adlı kullanıcıyı dudağından öptü!!',
    act_hug_t: 'Sarılma', act_hug: '{a}, {b} adlı kullanıcıya sarıldı!',
    act_slap_t: 'Tokat', act_slap: '{a}, {b} adlı kullanıcıya tokat attı!',
    act_pat_t: 'Okşama', act_pat: '{a}, {b} adlı kullanıcının başını okşadı!',
    inv_title: 'Davet Menüsü', inv_desc: '• Üst düzey bir ekonomi & eğlence botu\n• Aşağıda davet linkleri mevcuttur.',
    inv_8: '• 8 Perm ( Önerilir )', inv_8_link: '[Tıkla ve sunucuna ekle!]({url})',
    inv_0: '• 0 Perm', inv_0_link: '[Tıkla ve sunucuna yetkisiz ekle!]({url})',
    pref_msg: '• Prefixim: **{p}**\n• Komutlarımı görmek için: **{p}yardım**',
    lang_title: '{bot} — Sunucu Dil Seçimi', lang_desc: 'Hoş geldin **{user}**! Sunucunda **{bot}** için kullanılacak varsayılan dili seç.',
    lang_current: 'Mevcut sunucu dili: **{dil}**', lang_note: 'Seçimin bu sunucudaki komutlara ve bot yanıtlarına uygulanır.',
    lang_set: '{tik_emoji} Sunucu dili **{dil}** olarak ayarlandı!', lang_placeholder: 'Bir dil seçin...',

    // ---- Market ----
    t_market: 'Market', t_bj: 'Bj', t_rulet: 'Rulet', t_tkm: 'Tkm', t_promo: 'Promo', t_vote: 'Vote',
    mk_menu_title: '{market_emoji} • Market Menüsü', mk_menu_desc: '● Görüntülemek istediğiniz market kategorisini aşağıdaki menüden seçin.',
    mk_placeholder: 'Market kategorisini seçin...', mk_balance: 'Paran: {coin}',
    cat_kazma: 'Kazmalar', cat_pop: 'Popülerlik',
    cat_kazma_d: 'Maden kazmak için kazmalar', cat_pop_d: 'Gül ve tüy ile birine popülerlik kazandır',
    mk_hint: 'Satın almak için: `{p}satın-al <numara>`', mk_hint_pop: 'Satın almak için: `{p}satın-al <numara> @kişi [not]`',
    mk_price: 'Fiyat', mk_uses: 'Kullanım', mk_earn: 'Kazanç', mk_pop: 'popülerlik',
    buy_usage: '{uyari_emoji} Kullanım: `{p}satın-al <numara>` (liste: `{p}market`)',
    buy_invalid: '{carpi_emoji} Böyle bir ürün yok. Ürün listesi için `{p}market` yaz.',
    buy_pick_ok: '{tik_emoji} **{ad}** satın alındı! (**{hak}** kullanım hakkı)\nKalan paran: **{coin}** {coin_emoji}\n{kazma_emoji} `{p}maden-kaz`',
    buy_need_target: '{uyari_emoji} Bu ürün için birini etiketlemelisin: `{p}satın-al {no} @kişi [not]`',
    env_pick: 'Kazmaların', env_none: 'Hiç kazman yok', env_uses: 'hak',
    // ---- Blackjack ----
    err_bet: '{uyari_emoji} Geçerli bir bahis gir. Kullanım: `{usage}`', err_bet_range: '{carpi_emoji} Bahis **{min}** ile **{max}** {coin_emoji} arasında olmalı.',
    err_busy: '{uyari_emoji} Zaten devam eden bir oyunun var, önce onu bitir.', not_yours: '{carpi_emoji} Bu oyun sana ait değil!',
    bj_playing: 'Oyun devam ediyor...', bj_dealer: 'Dağıtıcı', bj_hint: '✊ Kart çek  •  ✋ Dur',
    bj_win: '{konfeti_emoji} Kazandın! **+{kazanc}** {coin_emoji}', bj_blackjack: '🃏 Blackjack! **+{kazanc}** {coin_emoji}',
    bj_lose: '{kafatasi_emoji} Kaybettin! **-{kayip}** {coin_emoji}', bj_bust: '💥 Battın! **-{kayip}** {coin_emoji}', bj_push: '{elsikisma_emoji} Berabere! Bahsin iade edildi.',
    // ---- Rulet ----
    rl_title: 'Rulet', rl_bet: 'Bahis', rl_now: 'Şuan', rl_bullets: 'Mermiler', rl_go: 'Devam et', rl_out: 'Çekil',
    rl_dead: '{kafatasi_emoji} Vurulduun! **-{kayip}** {coin_emoji}', rl_cash: '{coin_emoji} Çekildin! **+{kazanc}** {coin_emoji} kazandın (toplam {toplam})',
    rl_all: '{kupa_emoji} Tüm mermileri atlattın! **+{kazanc}** {coin_emoji} kazandın (toplam {toplam})', rl_refund: '↩️ Süre doldu, bahsin iade edildi.',
    // ---- Taş Kağıt Makas ----
    tkm_title: 'Taş, Kağıt, Makas!', tkm_you: 'Sen', tkm_bot: 'Bot', tkm_choose: 'Seçimini yap!',
    tkm_win: 'Kazandın!', tkm_lose: 'Kaybettin!', tkm_draw: 'Berabere!', tkm_bot_win: 'Kazandı!', tkm_bot_lose: 'Kaybetti!',
    tkm_closed: 'Oyun kapatıldı.',
    // ---- Promo ----
    promo_title: '{konfeti_emoji} Vay be! Bu harika.', promo_ok: 'Başarıyla **{kod}** kodunu kullandın ve hesabına **{coin}** coin yatırıldı. Tebrikler!',
    promo_bad: '{carpi_emoji} Bu kod geçersiz ya da daha önce kullanılmış.', promo_usage: '{uyari_emoji} Kullanım: `{p}promo <kod>`',
    // ---- Vote ----
    vote_title: 'Vote',
    vote_desc: 'Claydes için oy vererek destek olabilirsin. Gerçek oy doğrulaması eklenene kadar oy ödülleri kapalıdır.',
    vote_status: 'Ödül Durumu', vote_verification_disabled: '{kilit_emoji} Otomatik oy doğrulaması bağlı değil. Bu nedenle butonla ücretsiz coin kazanılamaz.',
    vote_link_ready: 'Aşağıdaki butonla oy verme sayfasını açabilirsin.', vote_link_missing: 'Oy bağlantısı ayarlanmamış. config.json içindeki oy.link alanına oy sayfasının adresini ekleyebilirsin.',
    vote_open: 'Oy Ver', 
  },
  en: {
    err_admin: '{carpi_emoji} You need the **Administrator** permission to use this command.',
    err_mention: '{uyari_emoji} You must mention someone. Usage: `{usage}`',
    err_self: "{carpi_emoji} You can't do that to yourself.",
    err_bot: "{carpi_emoji} You can't do that to bots.",
    err_amount: '{carpi_emoji} Enter a valid amount.',
    err_money: "{carpi_emoji} You don't have enough money! Balance: **{coin}** {coin_emoji}",
    cooldown: '{yukleniyor_emoji} Please wait **{sn}** seconds.',
    daily_ok: '{odul_emoji} You claimed your daily reward: **{miktar}** {coin_emoji}{bonus}\nNew balance: **{coin}** {coin_emoji}',
    daily_wait: '{yukleniyor_emoji} You already claimed your daily reward. Come back in **{sure}**.',
    bonus_premium: ' ({parilti_emoji} Premium ×2)',
    bal: "{coin_emoji} **{ad}**'s balance: **{coin}** {coin_emoji}",
    tr_title: 'Money Transfer', tr_ok: 'The transfer was completed successfully.',
    tr_hint: 'How much is left? Check with `{p}param`!',
    lbl_sender: 'Sender', lbl_amount: 'Amount', lbl_receiver: 'Receiver', lbl_note: 'Note', no_note: 'No note left.',
    tr_self: "{carpi_emoji} You can't send money to yourself.",
    acc_title: 'Account', acc_intro: 'Here is your account info!',
    lbl_name: 'Account Name', lbl_coin: 'Coin', lbl_level: 'Level',
    lbl_premium: 'Premium', lbl_badge: 'Badge', lbl_pop: 'Popularity', lbl_rank: 'Rank',
    not_set: 'Not set!', active: 'Active!', inactive: 'Inactive',
    badge_user: 'User', badge_premium: 'Premium Member', badge_legend: 'Legend',
    lvl_title: 'Level', lvl_desc: '{user} you leveled up!\nGreat job, keep going!', lvl_footer: '{tag} Congrats!', lbl_reward: 'Reward',
    rank_title: 'Rank', rank_desc: 'You reached level **{seviye}** and ranked up!', lbl_new_rank: 'New Rank', lbl_rank_reward: 'Reward Given',
    mine_title: 'Mining', mine_ok: 'Mining was successful!\nHow about a new pickaxe? `{p}market`',
    lbl_earned: 'Money Earned', lbl_pick: 'Pickaxe Used', lbl_xp: 'XP Earned', xp_gained: 'You earned **{xp}** xp!', lbl_uses: 'Uses Left',
    mine_broke: 'Oh no! Your **{kazma}** broke!\nCheck new pickaxes with: `{p}market`',
    mine_none: "{kazma_emoji} You have no pickaxe! Buy one with `{p}market`.",
    used_footer: 'Used by {tag}!',
    card_balance: 'Balance', card_global_rank: 'Global Rank', card_coin_rank: '#{n} in Coin', card_streak: '{n} day streak',
    card_xp_left: '{n} XP to next level', card_path: 'Rank Path', card_lv_short: 'Lv.',
    act_punch_t: 'Punch', act_punch: '{a} threw a punch at {b}!!',
    act_kiss_t: 'Kiss', act_kiss: '{a} kissed {b} on the lips!!',
    act_hug_t: 'Hug', act_hug: '{a} hugged {b}!',
    act_slap_t: 'Slap', act_slap: '{a} slapped {b}!',
    act_pat_t: 'Pat', act_pat: '{a} patted {b} on the head!',
    inv_title: 'Invite Menu', inv_desc: '• A top-tier economy & fun bot\n• Invite links are below.',
    inv_8: '• 8 Perm ( Recommended )', inv_8_link: '[Click to add to your server!]({url})',
    inv_0: '• 0 Perm', inv_0_link: '[Click to add without permissions!]({url})',
    pref_msg: '• My prefix: **{p}**\n• To see my commands: **{p}yardım**',
    lang_title: '{bot} — Server Language', lang_desc: 'Welcome **{user}**! Choose the default language **{bot}** will use on your server.',
    lang_current: 'Current server language: **{dil}**', lang_note: 'Your choice applies to commands and bot replies in this server.',
    lang_set: '{tik_emoji} Server language set to **{dil}**!', lang_placeholder: 'Choose a language...',

    // ---- Market ----
    t_market: 'Market', t_bj: 'Bj', t_rulet: 'Roulette', t_tkm: 'Rps', t_promo: 'Promo', t_vote: 'Vote',
    mk_menu_title: '{market_emoji} • Market Menu', mk_menu_desc: '● Choose the market category you want to view from the menu below.',
    mk_placeholder: 'Select a market category...', mk_balance: 'Balance: {coin}',
    cat_kazma: 'Pickaxes', cat_pop: 'Popularity',
    cat_kazma_d: 'Pickaxes for mining', cat_pop_d: 'Give someone popularity with roses and feathers',
    mk_hint: 'To buy: `{p}satın-al <number>`', mk_hint_pop: 'To buy: `{p}satın-al <number> @user [note]`',
    mk_price: 'Price', mk_uses: 'Uses', mk_earn: 'Earnings', mk_pop: 'popularity',
    buy_usage: '{uyari_emoji} Usage: `{p}satın-al <number>` (list: `{p}market`)',
    buy_invalid: "{carpi_emoji} There's no such item. Type `{p}market` to see the list.",
    buy_pick_ok: '{tik_emoji} **{ad}** purchased! (**{hak}** uses)\nBalance left: **{coin}** {coin_emoji}\n{kazma_emoji} `{p}maden-kaz`',
    buy_need_target: '{uyari_emoji} You must mention someone for this item: `{p}satın-al {no} @user [note]`',
    env_pick: 'Your Pickaxes', env_none: "You don't have any pickaxes", env_uses: 'uses',
    // ---- Blackjack ----
    err_bet: '{uyari_emoji} Enter a valid bet. Usage: `{usage}`', err_bet_range: '{carpi_emoji} The bet must be between **{min}** and **{max}** {coin_emoji}.',
    err_busy: '{uyari_emoji} You already have a game in progress, finish it first.', not_yours: "{carpi_emoji} This game isn't yours!",
    bj_playing: 'Game in progress...', bj_dealer: 'Dealer', bj_hint: '✊ Hit  •  ✋ Stand',
    bj_win: '{konfeti_emoji} You won! **+{kazanc}** {coin_emoji}', bj_blackjack: '🃏 Blackjack! **+{kazanc}** {coin_emoji}',
    bj_lose: '{kafatasi_emoji} You lost! **-{kayip}** {coin_emoji}', bj_bust: '💥 Bust! **-{kayip}** {coin_emoji}', bj_push: '{elsikisma_emoji} Push! Your bet was refunded.',
    // ---- Roulette ----
    rl_title: 'Roulette', rl_bet: 'Bet', rl_now: 'Now', rl_bullets: 'Bullets', rl_go: 'Continue', rl_out: 'Cash out',
    rl_dead: '{kafatasi_emoji} You got shot! **-{kayip}** {coin_emoji}', rl_cash: '{coin_emoji} You cashed out! **+{kazanc}** {coin_emoji} profit (total {toplam})',
    rl_all: '{kupa_emoji} You survived every chamber! **+{kazanc}** {coin_emoji} profit (total {toplam})', rl_refund: '↩️ Time is up, your bet was refunded.',
    // ---- Rock Paper Scissors ----
    tkm_title: 'Rock, Paper, Scissors!', tkm_you: 'You', tkm_bot: 'Bot', tkm_choose: 'Make your choice!',
    tkm_win: 'You won!', tkm_lose: 'You lost!', tkm_draw: 'Draw!', tkm_bot_win: 'Won!', tkm_bot_lose: 'Lost!',
    tkm_closed: 'Game closed.',
    // ---- Promo ----
    promo_title: '{konfeti_emoji} Wow! That is awesome.', promo_ok: 'You successfully redeemed **{kod}** and **{coin}** coins were added to your account. Congrats!',
    promo_bad: '{carpi_emoji} This code is invalid or has already been used.', promo_usage: '{uyari_emoji} Usage: `{p}promo <code>`',
    // ---- Vote ----
    vote_title: 'Vote',
    vote_desc: 'You can support Claydes by voting. Vote rewards are disabled until real vote verification is connected.',
    vote_status: 'Reward Status', vote_verification_disabled: '{kilit_emoji} Automatic vote verification is not connected, so coins cannot be claimed through a button.',
    vote_link_ready: 'Use the button below to open the voting page.', vote_link_missing: 'The voting link is not configured. Add the voting page URL to oy.link in config.json.',
    vote_open: 'Vote Now', 
  },
};

// utils/dil/locales/*.js içindeki her dosya { tr: {...}, en: {...} } döner; otomatik birleştirilir.
const fs = require('fs');
const path = require('path');
const LOCALE_KLASOR = path.join(__dirname, 'locales');
if (fs.existsSync(LOCALE_KLASOR)) {
  for (const dosya of fs.readdirSync(LOCALE_KLASOR).filter((f) => f.endsWith('.js'))) {
    const parca = require(path.join(LOCALE_KLASOR, dosya));
    for (const kod of Object.keys(DILLER)) Object.assign(S[kod], parca[kod] || {});
  }
}

function t(dil, anahtar, degiskenler = {}) {
  const metin = (S[dil] && S[dil][anahtar]) ?? (dil === 'tr' ? S.en[anahtar] : undefined) ?? anahtar;
  return metin.replace(/\{(\w+)\}/g, (_, k) => (degiskenler[k] !== undefined ? degiskenler[k] : `{${k}}`));
}

// Veritabanında eskiden es/pt seçilmiş sunucular için güvenli dil seçimi
const dilSec = (dil) => (DILLER[dil] ? dil : 'tr');

// Event'lerde (komut dışı) sunucunun dilini bulup hazır çevirici döner: const tr = await dilAl(guildId)
async function dilAl(guildId) {
  let dil = 'tr';
  try {
    const Sunucu = require('../../models/Sunucu');
    const kayit = await Sunucu.findOne({ guildId }).select('dil').lean();
    dil = dilSec(kayit && kayit.dil);
  } catch { /* varsayılan tr */ }
  const cevir = (k, v) => t(dil, k, v);
  cevir.dil = dil;
  return cevir;
}

module.exports = { DILLER, S, t, dilSec, dilAl };
