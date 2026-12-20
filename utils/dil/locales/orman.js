// Balta, odun ve kasa sistemi metinleri. Her anahtar [Türkçe, English] çiftidir.
const P = {
  // ---- Market ----
  cat_balta: ['Baltalar', 'Axes'], cat_balta_d: ['Ağaç kesip odun kazanmak için baltalar', 'Axes to chop trees and earn wood'],
  cat_kasa: ['Kasalar', 'Crates'], cat_kasa_d: ['Coin harca, koleksiyon eşyası topla', 'Spend coins and collect items'],
  mk_wood: ['Odun', 'Wood'], mk_chance: ['Şans', 'Chances'], mk_hint_crate: ['Satın almak için: `{p}satın-al <numara>` • Açmak için: `{p}kasa-ac <bronz|gümüş|altın>`', 'To buy: `{p}satın-al <number>` • To open: `{p}kasa-ac <bronze|silver|gold>`'],
  mk_crate_note: ['Kasadan coin çıkmaz, sadece koleksiyon eşyası çıkar.', 'Crates never give coins, only collectible items.'],
  buy_axe_ok: ['{tik_emoji} **{ad}** satın alındı! (**{hak}** kullanım hakkı)\nKalan paran: **{coin}** {coin_emoji}\n{agac_emoji} `{p}agac-kes`', '{tik_emoji} **{ad}** purchased! (**{hak}** uses)\nBalance left: **{coin}** {coin_emoji}\n{agac_emoji} `{p}agac-kes`'],
  buy_crate_ok: ['{tik_emoji} **{ad}** satın alındı! Elinde **{adet}** tane var.\nKalan paran: **{coin}** {coin_emoji}\n{kasa_emoji} `{p}kasa-ac {id}`', '{tik_emoji} **{ad}** purchased! You now have **{adet}**.\nBalance left: **{coin}** {coin_emoji}\n{kasa_emoji} `{p}kasa-ac {id}`'],

  // ---- Ağaç kesme ----
  chop_title: ['Ağaç Kesme', 'Woodcutting'], chop_ok: ['Ağaç kesme başarılı oldu!\nKestiğin odunu satmak için: `{p}odun-sat`', 'Chopping was successful!\nSell your wood with: `{p}odun-sat`'],
  lbl_wood: ['Kesilen Odun', 'Wood Chopped'], lbl_axe: ['Kullanılan Balta', 'Axe Used'],
  chop_broke: ['Hay aksi!, **{balta}** kırıldı!\nYeni baltalara bakmak için: `{p}market`', 'Oh no! Your **{balta}** broke!\nCheck new axes with: `{p}market`'],
  chop_none: ['{agac_emoji} Baltan yok! `{p}market` yazarak bir balta alabilirsin.', '{agac_emoji} You have no axe! Buy one with `{p}market`.'],

  // ---- Odun satma ----
  wood_usage: ['{uyari_emoji} Kullanım: `{p}odun-sat [adet|hepsi]`', '{uyari_emoji} Usage: `{p}odun-sat [amount|all]`'],
  wood_none: ['{carpi_emoji} Satacak odunun yok. `{p}agac-kes` ile odun kes.', "{carpi_emoji} You don't have any wood to sell. Chop some with `{p}agac-kes`."],
  wood_not_enough: ['{carpi_emoji} Yeterli odunun yok. Elindeki: **{odun}** {odun_emoji}', "{carpi_emoji} You don't have enough wood. You have: **{odun}** {odun_emoji}"],
  wood_sold: ['{tik_emoji} **{adet}** {odun_emoji} odun sattın ve **{coin}** {coin_emoji} kazandın!\n`1 odun = {fiyat} coin`', '{tik_emoji} You sold **{adet}** {odun_emoji} wood and earned **{coin}** {coin_emoji}!\n`1 wood = {fiyat} coins`'],

  // ---- Envanter ----
  env_title: ['Envanter', 'Inventory'], env_axes: ['Baltalar', 'Axes'], env_picks: ['Kazmalar', 'Pickaxes'], env_wood: ['Odun', 'Wood'], env_crates: ['Kasalar', 'Crates'],
  env_empty: ['Hiç eşyan yok', 'You have no items'],
  env_hint: ['{market_emoji} `{p}market`  •  {kazma_emoji} `{p}maden-kaz`  •  {agac_emoji} `{p}agac-kes`  •  {kasa_emoji} `{p}kasa-ac`', '{market_emoji} `{p}market`  •  {kazma_emoji} `{p}maden-kaz`  •  {agac_emoji} `{p}agac-kes`  •  {kasa_emoji} `{p}kasa-ac`'],

  // ---- Kasa açma ----
  crate_usage: ['{uyari_emoji} Kullanım: `{p}kasa-ac <bronz|gümüş|altın>`', '{uyari_emoji} Usage: `{p}kasa-ac <bronze|silver|gold>`'],
  crate_none: ['{carpi_emoji} Hiç kasan yok. `{p}market` ile kasa alabilirsin.', "{carpi_emoji} You don't have any crates. Buy one with `{p}market`."],
  crate_missing: ['{carpi_emoji} **{ad}** yok. `{p}market` ile alabilirsin.', "{carpi_emoji} You don't have a **{ad}**. Buy one with `{p}market`."],
  crate_title: ['Kasa Açıldı', 'Crate Opened'], crate_got: ['**{ad}** kasasından çıkan eşya:', 'Item from your **{ad}**:'],
  crate_new: ['{parilti_emoji} **YENİ!** Koleksiyonuna eklendi.', '{parilti_emoji} **NEW!** Added to your collection.'],
  crate_dup: ['Bu eşyadan artık **{adet}** tane var.', 'You now have **{adet}** of this item.'],
  lbl_rarity: ['Nadirlik', 'Rarity'], lbl_item: ['Eşya', 'Item'], crate_left: ['Kalan {ad}: {adet}', '{ad} left: {adet}'],

  // ---- Koleksiyon ----
  col_title: ['Koleksiyon', 'Collection'], col_progress: ['{sahip}/{toplam} eşya toplandı', '{sahip}/{toplam} items collected'],
  col_hint: ['{kasa_emoji} Yeni eşyalar için: `{p}market` → Kasalar', '{kasa_emoji} For new items: `{p}market` → Crates'],

  // ---- Yardım ----
  yrd_cmd_agac_kes: ['Baltayla ağaç kesip odun kazanırsın.', 'Chop trees with your axe to get wood.'],
  yrd_cmd_odun_sat: ['Odunlarını coine çevirir.', 'Sells your wood for coins.'],
  yrd_cmd_kasa_ac: ['Bir kasa açar ve koleksiyon eşyası çıkarır.', 'Opens a crate and gives a collectible item.'],
  yrd_cmd_koleksiyon: ['Topladığın koleksiyon eşyalarını gösterir.', 'Shows the collectible items you own.'],
  yrd_u_wood: ['[adet|hepsi]', '[amount|all]'], yrd_u_crate: ['<bronz|gümüş|altın>', '<bronze|silver|gold>'],
};
const tr = {};
const en = {};
for (const [anahtar, [t, e]] of Object.entries(P)) { tr[anahtar] = t; en[anahtar] = e; }
module.exports = { tr, en };
