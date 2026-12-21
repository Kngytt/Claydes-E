// Günlük ödül ve seri metinleri. Her anahtar [Türkçe, English] çiftidir.
const P = {
  daily_title: ['Günlük Ödül', 'Daily Reward'],
  daily_got: ['**Günlük ödülünü aldın!**', '**You claimed your daily reward!**'],
  daily_streak_bonus: ['{seri_atesi_emoji} Seri bonusu: **+{bonus}**', '{seri_atesi_emoji} Streak bonus: **+{bonus}**'],
  lbl_new_balance: ['Yeni Bakiye', 'New Balance'], lbl_streak: ['Seri', 'Streak'],
  streak_days: ['{n} gün', '{n} days'], streak_none: ['Yok (`{p}günlük`)', 'None (`{p}günlük`)'],
  daily_week: ['Haftalık Seri', 'Weekly Streak'], daily_week_done: ['Hafta tamam, harikasın!', 'Week complete, great job!'],
  daily_footer: ['Serini korumak için 48 saat içinde tekrar gel!', 'Come back within 48 hours to keep your streak!'],
};
const tr = {};
const en = {};
for (const [anahtar, [t, e]] of Object.entries(P)) { tr[anahtar] = t; en[anahtar] = e; }
module.exports = { tr, en };
