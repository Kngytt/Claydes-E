// TDK Güncel Türkçe Sözlük kontrolü (https://sozluk.gov.tr/gts?ara=kelime)
// Kelime varsa dolu bir liste, yoksa { error: ... } nesnesi döner.
const onbellek = new Map(); // aynı kelimeyi tekrar tekrar sormamak için
const ONBELLEK_LIMITI = 5000;

/**
 * @returns {Promise<boolean|null>} true = TDK'da var, false = yok, null = TDK'ya ulaşılamadı
 */
async function tdkdeVarMi(kelime) {
  const anahtar = String(kelime).toLocaleLowerCase('tr-TR');
  if (onbellek.has(anahtar)) return onbellek.get(anahtar);

  const kontrol = new AbortController();
  const zamanAsimi = setTimeout(() => kontrol.abort(), 4000);
  try {
    const cevap = await fetch(`https://sozluk.gov.tr/gts?ara=${encodeURIComponent(anahtar)}`, {
      signal: kontrol.signal,
      headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
    });
    if (!cevap.ok) return null;

    const veri = await cevap.json();
    const var_mi = Array.isArray(veri) && veri.length > 0;

    if (onbellek.size >= ONBELLEK_LIMITI) onbellek.delete(onbellek.keys().next().value);
    onbellek.set(anahtar, var_mi);
    return var_mi;
  } catch (err) {
    console.error('[TDK] Sözlüğe ulaşılamadı:', err.message);
    return null; // TDK çalışmıyorsa oyuncuları cezalandırma
  } finally {
    clearTimeout(zamanAsimi);
  }
}

module.exports = { tdkdeVarMi };
