// Kemas kini terus dari GitHub ke folder extension. Hanya berjalan bila guru tekan butang.
(() => {
  const SRC = 'https://raw.githubusercontent.com/alnajix-ops/rph-beres-updates/main/';
  const $ = id => document.getElementById(id), now = chrome.runtime.getManifest().version, say = t => { $('verNote').textContent = t; };
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const get = async p => { const r = await fetch(SRC + p + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw Error(r.status === 404 ? 'Belum ada versi yang diterbitkan di GitHub.' : 'GitHub tak dapat dihubungi. Cuba sebentar lagi.'); return r; };
  const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  // Folder yang dipilih diingat dalam IndexedDB, jadi cukup pilih sekali.
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('rph-beres', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const kv = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const r = f(d.transaction('kv', mode).objectStore('kv')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
  const isOurs = async dir => { try { const m = JSON.parse(await (await (await dir.getFileHandle('manifest.json')).getFile()).text()); return m.name === 'RPH Beres' && m.version === now; } catch { return false; } };
  async function folder() {
    let dir = await kv('readonly', s => s.get('dir'));
    if (dir && await dir.requestPermission({ mode: 'readwrite' }) === 'granted' && await isOurs(dir)) return dir;
    dir = await showDirectoryPicker({ mode: 'readwrite', id: 'rphberes' });
    if (!await isOurs(dir)) throw Error('Itu bukan folder RPH Beres yang sedang dipakai. Pilih folder yang ada manifest.json versi ' + now + '.');
    await kv('readwrite', s => s.put(dir, 'dir')); return dir;
  }
  let release;
  async function check(quiet) {
    try {
      const r = await (await get('rilis.json')).json();
      if (!/^\d+(\.\d+){1,2}$/.test(r.version) || !r.files?.['manifest.json'] || Object.keys(r.files).some(p => !/^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/.test(p))) throw Error('Fail versi di GitHub tidak sah.');
      release = newer(r.version, now) ? r : null;
      say(release ? 'Versi ' + r.version + ' sudah ada. ' + (r.notes || '') : 'Versi ' + now + ' ialah yang terbaru.');
    } catch (e) { release = null; say(quiet ? 'Kau guna versi ' + now + '.' : e.message); }
    $('verGo').hidden = !release; $('verTop').hidden = !release; if (release) $('verTop').textContent = 'Versi ' + release.version + ' sudah ada';
  }
  async function apply() {
    $('verGo').disabled = true;
    try {
      const dir = await folder();
      const job = (await chrome.storage.local.get('arph_batch_job')).arph_batch_job;
      if (job?.status === 'running' || active) throw Error('Ada kerja sedang berjalan. Tunggu siap dahulu.');
      say('Memuat turun versi ' + release.version + '...');
      // Semua fail disahkan dahulu. Kalau satu gagal, folder tidak disentuh.
      const files = await Promise.all(Object.entries(release.files).map(async ([p, h]) => { const b = await (await get(p)).arrayBuffer(); if (await sha(b) !== h) throw Error('Fail ' + p + ' belum sepadan. Tunggu 5 minit dan cuba lagi. Tiada apa diubah.'); return [p, b]; }));
      if (JSON.parse(new TextDecoder().decode(files.find(f => f[0] === 'manifest.json')[1])).version !== release.version) throw Error('Nombor versi tidak sepadan. Tiada apa diubah.');
      files.sort((a, b) => (a[0] === 'manifest.json') - (b[0] === 'manifest.json'));
      for (const [p, b] of files) {
        const parts = p.split('/'), name = parts.pop(); let d = dir; for (const x of parts) d = await d.getDirectoryHandle(x, { create: true });
        const w = await (await d.getFileHandle(name, { create: true })).createWritable(); await w.write(b); await w.close();
      }
      say('Siap. Extension dimuat semula sekarang.'); setTimeout(() => chrome.runtime.reload(), 1200);
    } catch (e) { say(e.name === 'AbortError' ? 'Folder tidak dipilih. Tiada apa diubah.' : e.message); $('verGo').disabled = false; }
  }
  $('verCheck').onclick = () => check(false); $('verGo').onclick = apply; $('verTop').onclick = () => $('verBox').scrollIntoView({ block: 'center' });
  check(true);
})();
