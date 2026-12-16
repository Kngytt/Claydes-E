const fs = require('fs');
const path = require('path');

const DOSYA = path.join(__dirname, '..', 'data', 'disabled_commands.json');

function oku() {
  try {
    if (!fs.existsSync(DOSYA)) return {};
    return JSON.parse(fs.readFileSync(DOSYA, 'utf8')) || {};
  } catch (e) {
    console.error('[KAPALI KOMUTLAR] Dosya okunamadı, yedeği alınıyor:', e.message);
    try { fs.copyFileSync(DOSYA, DOSYA + '.bozuk.bak'); } catch (_) {}
    return {};
  }
}

function yaz(db) {
  fs.mkdirSync(path.dirname(DOSYA), { recursive: true });
  const gecici = DOSYA + '.tmp';
  fs.writeFileSync(gecici, JSON.stringify(db, null, 2));
  fs.renameSync(gecici, DOSYA);
}

module.exports = { oku, yaz };
