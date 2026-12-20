// Takma adlar: yazılan -> gerçek komut dosyası adı
const ALIAS = {
  'yardım': 'yardim', 'help': 'yardim', 'komutlar': 'yardim', 'menü': 'yardim', 'menu': 'yardim',
  'satın-al': 'satin-al', 'satinal': 'satin-al', 'buy': 'satin-al', 'kazma-al': 'satin-al', 'kazmaal': 'satin-al',
  'shop': 'market', 'magaza': 'market', 'mağaza': 'market', 'populerlik': 'market', 'popülerlik': 'market',
  'blackjack': 'bj', '21': 'bj', 'rus-ruleti': 'rulet', 'roulette': 'rulet',
  'taskagitmakas': 'tkm', 'rps': 'tkm', 'oy': 'vote', 'oyver': 'vote', 'kod': 'promo',
  'promoolustur': 'promo-olustur', 'promoliste': 'promo-liste', 'promosil': 'promo-sil',
  'botlistkur': 'botlist-kur', 'botlist-ayarla': 'botlist-kur',
  'botlistdegistir': 'botlist-değiştir', 'botlist-degistir': 'botlist-değiştir',
  'prefixdegistir': 'prefix-değiştir', 'prefix-degistir': 'prefix-değiştir',
  'kilit': 'kilitle', 'kilit-aç': 'kilitle', 'kilit-ac': 'kilitle', 'kilitac': 'kilitle',
  'kapat': 'disable', 'aç': 'enable', 'ac': 'enable',
  'hayaletping': 'hayalet-ping', 'logayarla': 'log-ayarla', 'rolkur': 'rol-kur',
  'hesap': 'hesap-bilgi', 'profil': 'hesap-bilgi', 'bakiye': 'param', 'cüzdan': 'param', 'cuzdan': 'param',
  'agac': 'agac-kes', 'ağaç': 'agac-kes', 'ağaç-kes': 'agac-kes', 'agackes': 'agac-kes', 'chop': 'agac-kes', 'odun': 'odun-sat', 'odunsat': 'odun-sat', 'sellwood': 'odun-sat',
  'kasa': 'kasa-ac', 'kasaac': 'kasa-ac', 'kasa-aç': 'kasa-ac', 'crate': 'kasa-ac', 'koleksiyonum': 'koleksiyon', 'collection': 'koleksiyon',
  'daily': 'gunluk', 'maden': 'maden-kaz', 'madenkaz': 'maden-kaz', 'kazma': 'kazmalar', 'envanter': 'kazmalar', 'inventory': 'kazmalar',
  'rütbe': 'rutbeler', 'rutbe': 'rutbeler', 'level': 'rank', 'seviye': 'rank',
  'top': 'liderlik', 'leaderboard': 'liderlik', 'yumruk': 'yumruk-at', 'kiss': 'op', 'hug': 'saril', 'slap': 'tokat', 'pat': 'oksa',
  'sos': 'xox', 'tictactoe': 'xox', 'ttt': 'xox', 'lang': 'dil', 'language': 'dil', 'invite': 'davet',
};

// Bazı takma adlar komuta otomatik argüman ekler (örn. kilit-aç => kilitle aç)
const ALIAS_ARGS = {
  'kilit-aç': ['aç'], 'kilit-ac': ['aç'], 'kilitac': ['aç'],
};

module.exports = { ALIAS, ALIAS_ARGS };
