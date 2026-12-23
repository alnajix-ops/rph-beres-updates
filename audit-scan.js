// Fungsi di bawah disuntik ke dalam halaman oleh audit.js (chrome.scripting.executeScript).
// Setiap satu mesti berdiri sendiri: jangan rujuk pemboleh ubah di luar fungsi. Semuanya baca sahaja.

// Yilmu, dunia MAIN. Tukar minggu melalui penghala laman (tanpa muat semula) dan baca jadual.
async function pageYilmuWeek(week, calendar, timeout) {
  const clean = e => (e?.innerText || '').replace(/\s+/g, ' ').trim();
  const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const fail = (error, code) => ({ ok: false, error, code, at: new Date().toISOString() });
  if (location.pathname.startsWith('/login')) return fail('Belum log masuk Yilmu.', 'login');
  if (!window.next?.router?.push) return fail('Halaman Yilmu belum sedia.', 'router');

  // Simpan ringkasan jawapan rekod RPH yang laman sendiri minta. Token tidak disentuh.
  if (!window.__arphAudit) {
    const store = window.__arphAudit = { weeks: {} };
    const original = window.fetch;
    window.fetch = async function (...args) {
      const response = await original.apply(this, args);
      try {
        const url = new URL(args[0]?.url || args[0], location.href);
        if (url.pathname.endsWith('/subject/rph-week-all')) {
          const w = url.searchParams.get('week'), cal = url.searchParams.get('takwim');
          response.clone().json().then(j => {
            if (!response.ok || !Array.isArray(j?.list)) return;
            const list = j.list.filter(x => !x.is_placeholder);
            const submitted = list.filter(x => x.submitted).length;
            store.weeks[w] = { cal, submitted, saved: list.length - submitted };
          }).catch(() => {});
        }
      } catch {}
      return response;
    };
  }
  const store = window.__arphAudit;
  delete store.weeks[week];

  const read = () => {
    const url = new URL(location.href);
    if (url.pathname !== '/dashboard' || url.searchParams.get('week') !== String(week) || url.searchParams.get('takwimId') !== calendar) return null;
    const m = clean(document.querySelector('#weekPicker')).match(/\bWeek\s+(\d+)\s*\(\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*[-–—]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    if (!m || +m[1] !== week) return null;
    const iso = (d, mo, y) => `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
    const text = document.body.innerText;
    let done = 0, total = 0;
    for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']) {
      const hit = [...text.matchAll(new RegExp('\\b' + day + '\\s*[·•:]?\\s*(\\d+)\\s*\\/\\s*(\\d+)', 'g'))];
      if (hit.length !== 1) return null;
      done += +hit[0][1]; total += +hit[0][2];
    }
    // Kelas dan subjek sama pada hari sama (contoh P1 dan P8) ialah satu RPH walaupun ada dua kad.
    const rank = { unknown: 4, empty: 3, draft: 2, noreflect: 1, submitted: 0 }, groups = new Map();
    for (const b of document.querySelectorAll('button')) {
      if (clean(b) !== 'RPH' || !visible(b)) continue;
      const td = b.closest('td,[role="cell"]');
      if (!td) return null;
      const t = clean(td), cut = t.search(/\b(Not Saved|Saved|Last Saved|Last Submitted|Non-Reflection Submission)\b/i);
      const kind = /\bNot Saved\b/i.test(t) ? 'empty' : /\bLast Submitted\b/i.test(t) ? 'submitted' : /\bNon-Reflection Submission\b/i.test(t) ? 'noreflect' : /\bSaved\b/i.test(t) ? 'draft' : 'unknown';
      const key = Math.round(td.getBoundingClientRect().left) + '|' + (cut < 0 ? t : t.slice(0, cut));
      if (!groups.has(key) || rank[kind] > rank[groups.get(key)]) groups.set(key, kind);
    }
    if (groups.size !== total) return null;
    const r = { submitted: 0, noreflect: 0, draft: 0, empty: 0, unknown: 0 };
    for (const kind of groups.values()) r[kind]++;
    if (r.submitted !== done) return null;
    return { ok: true, week, range: { start: iso(m[2], m[3], m[4]), end: iso(m[5], m[6], m[7]) }, ...r, total, dayDone: done };
  };

  const url = new URL(location.href);
  const same = url.pathname === '/dashboard' && url.searchParams.get('week') === String(week) && url.searchParams.get('takwimId') === calendar;
  if (!same) {
    url.pathname = '/dashboard'; url.searchParams.set('week', week); url.searchParams.set('takwimId', calendar);
    window.next.router.push(url.pathname + url.search);
  }
  // Yilmu memaparkan data minggu lain sekejap sebelum yang betul. Terima bacaan hanya bila
  // rekod minggu ini sudah sampai dan paparan tidak berubah (0.35 saat jika sepadan, 1.2 saat jika tidak).
  return await new Promise(resolve => {
    let last = '', since = Date.now(), finished = false;
    const finish = v => { if (finished) return; finished = true; observer.disconnect(); clearInterval(timer); clearTimeout(limit); resolve(v); };
    const check = () => {
      if (finished) return;
      if (location.pathname.startsWith('/login')) return finish(fail('Belum log masuk Yilmu.', 'login'));
      const r = read(), sig = JSON.stringify(r);
      if (sig !== last) { last = sig; since = Date.now(); }
      if (!r) return;
      const rec = store.weeks[week];
      const quiet = Date.now() - since;
      const match = rec && rec.cal === calendar && rec.submitted === r.submitted && rec.saved === r.draft + r.noreflect;
      if (quiet >= (match ? 350 : rec ? 1200 : 4000)) finish({ ...r, at: new Date().toISOString() });
    };
    let queued = false;
    const observer = new MutationObserver(() => { if (queued) return; queued = true; Promise.resolve().then(() => { queued = false; check(); }); });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
    const timer = setInterval(check, 100);
    const limit = setTimeout(() => finish(fail('Jadual minggu ini tidak habis dimuatkan.', 'timeout')), timeout);
    check();
  });
}

// Classroom. Tatal sehingga semua tugasan "RPH MINGGU n" dimuatkan, kemudian baca statusnya.
async function pageClassroom(expected, timeout) {
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const statusRE = /^(Assigned|Missing|Turned in|Handed in|Submitted|Returned|Graded|Not turned in|Not handed in|(?:Turned in|Handed in|Done|Submitted) late|Diserahkan|Dihantar|Ditugaskan|Belum dihantar|Hilang|Dipulangkan|Dinilai|Diserahkan lewat|Dihantar lewat|\d+(?:\.\d+)?\s*\/\s*\d+)$/i;
  const titleRE = /RPH\s+MINGGU\s+\d+\s*\([^)]*\)/i;
  const collect = () => {
    const out = [];
    for (const b of document.querySelectorAll('[role="button"],button,a')) {
      if (!b.getClientRects().length) continue;
      const title = clean(b.innerText || b.getAttribute('aria-label')).match(titleRE)?.[0];
      if (!title) continue;
      let status = '';
      for (let e = b, i = 0; e && i < 8; e = e.parentElement, i++) {
        const text = e.innerText || '';
        if (new Set([...text.matchAll(/RPH\s+MINGGU\s+(\d+)/gi)].map(x => x[1])).size > 1) break;
        const found = [...new Set(text.split('\n').map(clean).filter(x => statusRE.test(x)))];
        if (found.length) { status = found.find(x => /late|lewat/i.test(x)) || found[0]; break; }
      }
      out.push({ title, status });
    }
    return out;
  };
  const start = Date.now();
  let list = [], size = -1, changed = Date.now();
  while (Date.now() - start < timeout) {
    if (/accounts\.google\.com/.test(location.host)) return { ok: false, error: 'Belum log masuk Google.' };
    list = collect();
    const n = new Set(list.map(x => x.title)).size, mark = n * 1000 + list.filter(x => x.status).length;
    if (mark !== size) { size = mark; changed = Date.now(); }
    if (n >= expected && list.every(x => x.status)) break;
    if (n && Date.now() - changed > (list.every(x => x.status) ? 4000 : 9000)) break;
    window.scrollTo(0, 0); window.scrollTo(0, document.documentElement.scrollHeight);
    window.dispatchEvent(new Event('scroll')); document.dispatchEvent(new Event('scroll'));
    await sleep(250);
  }
  if (!list.length) return { ok: false, error: 'Tiada tugasan RPH MINGGU ditemui. Semak akaun Google dan paparan Your work > All.' };
  return { ok: true, list, ms: Date.now() - start };
}

// Drive. Senaraikan PDF "RPH Report Week n" milik sendiri yang dijana Yilmu.
async function pageDrive(timeout) {
  const start = Date.now(); let size = -1, changed = Date.now(), found = new Map();
  while (Date.now() - start < timeout) {
    for (const e of document.querySelectorAll('[data-id]')) {
      const m = (e.innerText || e.textContent || '').replace(/\s+/g, ' ').match(/RPH Report Week (\d+)\b/);
      if (m && /^[\w-]{20,}$/.test(e.getAttribute('data-id'))) found.set(e.getAttribute('data-id'), +m[1]);
    }
    if (found.size !== size) { size = found.size; changed = Date.now(); }
    if (Date.now() - changed > (size ? 2000 : 9000)) break;
    await new Promise(r => setTimeout(r, 250));
  }
  return { ok: true, files: [...found].map(([id, week]) => ({ id, week })) };
}

// Classroom, senarai Your work. Dapatkan alamat tugasan bagi minggu yang dipilih.
async function pageLinks(weeks) {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), out = {};
  const row = w => [...document.querySelectorAll('[role="button"]')].filter(e => new RegExp('^\\s*RPH\\s+MINGGU\\s+' + w + '\\b', 'i').test(e.getAttribute('aria-label') || ''));
  for (const w of weeks) {
    const hit = row(w); if (hit.length !== 1) continue;
    const b = hit[0]; b.scrollIntoView({ block: 'center' });
    const find = () => {
      for (let p = b.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) {
        if (new Set([...(p.innerText || '').matchAll(/RPH\s+MINGGU\s+(\d+)/gi)].map(m => m[1])).size > 1) return null;
        const a = p.querySelector('a[href*="/a/"]'); if (a) return a.href;
      }
      return null;
    };
    let href = find(); if (!href) b.click();
    for (let i = 0; i < 50 && !href; i++) { await sleep(150); href = find(); }
    if (href) out[w] = href;
  }
  return { ok: true, links: out };
}

// Classroom, halaman satu tugasan. Lampirkan PDF minggu yang sama, kemudian Turn in.
async function pageTurnIn(week, title, fileUrl) {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const visible = e => !!e && e.getClientRects().length > 0;
  const text = e => clean(e?.innerText);
  const fail = error => ({ ok: false, error });
  const until = async (f, ms) => { const end = Date.now() + ms; let v; while (!(v = f()) && Date.now() < end) await sleep(150); return v; };
  const panel = () => {
    let p = [...document.querySelectorAll('h2')].find(e => visible(e) && /^Your work/.test(text(e)));
    for (let i = 0; p && i < 6; i++, p = p.parentElement) if ([...p.querySelectorAll('button')].some(b => /(Add or create|Turn in|Mark as done|Unsubmit|Resubmit)$/.test(text(b)))) return p;
    return null;
  };
  const button = (root, re) => { const l = [...(root?.querySelectorAll('button') || [])].filter(b => visible(b) && !b.disabled && re.test(text(b))); return l.length === 1 ? l[0] : null; };
  const files = () => [...(panel()?.querySelectorAll('a[aria-label^="Attachment:"]') || [])].map(a => clean(a.getAttribute('aria-label')));
  const own = name => new RegExp('RPH Report Week ' + week + '\\b').test(name);
  const done = () => /\bTurned in\b/.test(text(panel())) && !!button(panel(), /^Unsubmit$/);
  const dialog = re => [...document.querySelectorAll('[role="dialog"]')].filter(d => visible(d) && re.test(text(d))).at(-1);

  if (!await until(panel, 20000)) return fail('Ruangan Your work tidak ditemui. Paparan Classroom mesti dalam bahasa Inggeris.');
  // Classroom memaparkan Your work dahulu, tajuk menyusul.
  if (!await until(() => [...document.querySelectorAll('h1')].some(h => visible(h) && text(h) === clean(title)), 15000)) return fail('Tajuk tugasan tidak sepadan.');
  // Butang kekal mati sehingga halaman habis dimuatkan.
  await until(() => done() || button(panel(), /Add or create$/) || button(panel(), /^Turn in$/), 20000);
  await sleep(600);
  if (done()) return { ok: true, already: true };
  if (!/\b(Assigned|Missing)\b/.test(text(panel()))) return fail('Status tugasan bukan Assigned. Semak sendiri.');

  if (files().length > 1 || files().length === 1 && !own(files()[0])) return fail('Tugasan sudah ada lampiran lain. Semak sendiri.');
  if (!files().length) {
    const add = button(panel(), /Add or create$/); if (!add) return fail('Butang Add or create tidak ditemui.');
    const item = () => { const l = [...document.querySelectorAll('[role="menuitem"]')].filter(e => visible(e) && /(^|\s)Link$/.test(text(e))); return l.length === 1 && l[0]; };
    let link; for (let i = 0; i < 3 && !link; i++) { add.click(); link = await until(item, 3000); }
    if (!link) return fail('Pilihan Link tidak ditemui.');
    link.click();
    const box = await until(() => dialog(/^Add link/), 5000), input = box?.querySelector('input');
    if (!input) return fail('Kotak Add link tidak terbuka.');
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, fileUrl);
    input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(400);
    const ok = button(box, /^Add link$/); if (!ok || input.value !== fileUrl) return fail('Pautan tidak dapat dimasukkan.');
    ok.click();
    // Lampiran bermula sebagai "Link" dan bertukar menjadi PDF selepas beberapa saat.
    if (!await until(() => files().length === 1 && own(files()[0]), 30000)) return fail('PDF tidak melekat pada tugasan.');
  }
  await sleep(500);
  if (files().length !== 1 || !own(files()[0])) return fail('Lampiran bukan PDF minggu ' + week + '. Belum Turn in.');
  const turn = await until(() => button(panel(), /^Turn in$/), 8000); if (!turn) return fail('PDF sudah dilampirkan, tapi butang Turn in tidak ditemui.');
  turn.click();
  const ask = await until(() => dialog(/^Turn in your work\?/), 8000);
  if (!ask || !text(ask).includes(clean(title)) || !own(text(ask)) || !/\b1 attachment\b/.test(text(ask))) return fail('Kotak pengesahan Turn in tidak sepadan. Belum dihantar.');
  const yes = button(ask, /^Turn in$/); if (!yes) return fail('Butang pengesahan Turn in tidak ditemui.');
  yes.click();
  return await until(done, 20000) ? { ok: true } : fail('Turn in sudah ditekan tapi status belum berubah. Semak di Classroom.');
}
