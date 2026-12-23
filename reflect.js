// Refleksi ikut tajuk, tanpa bilangan murid. Tiada pencapaian kelas diandaikan.
(() => {
  const KEY = 'rph_reflect_2026';
  const REASONS = { cuti: 'cuti', program: 'program sekolah', kursus: 'guru menghadiri kursus atau mesyuarat', sakit: 'guru bercuti sakit' };
  const key = (date, className, subject) => [date, String(className).toLowerCase().replace(/\s+/g, ' ').trim(), subject].join('|');
  const load = async () => (await chrome.storage.local.get(KEY))[KEY] || { entries: {} };
  let chain = Promise.resolve();
  const save = (k, entry) => chain = chain.then(async () => {
    const s = await load(); s.entries[k] = entry;
    await chrome.storage.local.set({ [KEY]: s });
  });
  function text(e, followUp) {
    if (REASONS[e?.off]) return 'PdP tidak dijalankan kerana ' + REASONS[e.off] + '. Objektif dibawa ke sesi PdP yang lain.';
    return [(e?.note || '').trim(), followUp].filter(Boolean).join(' ');
  }
  globalThis.RPHReflect = { key, load, save, text, REASONS };
})();
