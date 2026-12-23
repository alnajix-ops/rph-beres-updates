const $ = id => document.getElementById(id);
const CWORK = 'https://classroom.google.com/u/1/c/ODM4MjM3Mjg4MTI1/sp/NTc1NjI3NjA1OTla/all/default';
const CPATH = '/c/ODM4MjM3Mjg4MTI1/sp/';
const CAL = '6945eb79bf91173f2908dd00';
const WEEKS = 43;
const defaultBase = 'https://www.yilmu.com/dashboard?week=23&takwimId=' + CAL;
function validateBase(s) {
  try {
    const u = new URL(s);
    if (/^https:\/\/(www\.)?yilmu\.com$/.test(u.origin) && u.pathname === '/dashboard' && u.searchParams.get('takwimId') === CAL) return u.href;
  } catch {}
  return defaultBase;
}
const base = validateBase(new URL(location.href).searchParams.get('base'));
const key = AUDIT_KEY;
const weekURL = w => { const u = new URL(base); u.searchParams.set('week', w); return u.href; };
$('openY').href = base; $('openC').href = CWORK;

let data = { y: {}, c: [], cAt: '' }, active = false, stop = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = s => { $('log').textContent = s; };
const save = () => chrome.storage.local.set({ [key]: data });
const finished = y => !!y?.ok && y.total > 0 && y.submitted === y.total;

function category(s) {
  if (/^(Assigned|Missing|Not turned in|Not handed in|Ditugaskan|Belum dihantar|Hilang)$/i.test(s)) return 'no';
  if (/^(Turned in|Handed in|Done|Submitted|Dihantar|Diserahkan)( late| lewat)?$/i.test(s)) return 'yes';
  if (/^(Returned|Graded|Dipulangkan|Dinilai|\d+(\.\d+)?\s*\/\s*\d+)$/i.test(s)) return 'returned';
  return 'unk';
}
function delima(w, y) {
  const rows = data.c.filter(x => x.week === w);
  if (!rows.length) return { kind: 'unk', text: data.cAt ? 'Tugasan tidak ditemui' : 'Belum disemak' };
  const range = y?.ok && y.range;
  const exact = range ? rows.filter(r => r.start === range.start && r.end === range.end) : rows;
  if (!exact.length) return { kind: 'unk', text: 'Tarikh tidak sepadan' };
  const states = [...new Set(exact.map(r => r.status))];
  if (states.length !== 1) return { kind: 'unk', text: 'Status bercanggah' };
  const kind = category(states[0]);
  return { kind, text: { yes: 'Sudah Turn in', no: 'Belum Turn in', returned: 'Dipulangkan / dinilai', unk: 'Tidak dapat disahkan' }[kind] };
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const day = iso => { const [, m, d] = iso.split('-'); return +d + ' ' + (+m === 8 ? 'Ogos' : MONTHS[m - 1].slice(0, 3)); };
const FILTERS = [['all', 'Semua'], ['empty', 'Belum buat'], ['draft', 'Belum submit'], ['noreflect', 'Tanpa refleksi'], ['delima', 'Belum Turn in'], ['done', 'Beres'], ['unknown', 'Perlu disemak']];
let filter = 'all', picked = 0;
function inspect(w) {
  const y = data.y[w], good = !!y?.ok, d = delima(w, y);
  const flags = {
    all: true, empty: good && y.empty > 0, draft: good && y.draft > 0, noreflect: good && y.noreflect > 0,
    delima: d.kind === 'no', done: finished(y) && d.kind === 'yes',
    unknown: !good || y.unknown > 0 || d.kind === 'unk' || d.kind === 'returned'
  };
  const tone = !good ? 'y-unk' : finished(y) ? 'y-full' : y.submitted + y.draft + y.noreflect > 0 ? 'y-part' : 'y-none';
  return { y, good, d, flags, tone };
}
function todo({ w, y, good, d }) {
  if (!y) return 'Semak minggu ini dahulu';
  if (!good) return y.error + ' Cuba semak semula.';
  const out = [];
  if (!y.total) out.push('Tiada sesi PdP');
  if (y.empty) out.push('Buat ' + y.empty + ' RPH');
  if (y.draft) out.push('Submit ' + y.draft + ' draf');
  if (y.noreflect) out.push('Isi refleksi untuk ' + y.noreflect + ' RPH');
  if (y.unknown) out.push('Semak ' + y.unknown + ' kad di Yilmu');
  if (!out.length && d.kind === 'no') out.push('Tekan Hantar semua di atas');
  if (!out.length && d.kind !== 'yes') out.push('Semak status di Classroom');
  return out.join(', kemudian ') || 'Beres';
}
function render() {
  const all = WEEK_STARTS.map((start, i) => ({ w: i + 1, start, ...inspect(i + 1) }));
  const count = k => all.filter(x => x.flags[k]).length;
  const lengkap = all.filter(x => finished(x.y)).length, turned = all.filter(x => x.d.kind === 'yes').length;
  $('headline').textContent = !Object.keys(data.y).length && !data.c.length ? 'Semak RPH setahun dalam sekali tekan'
    : count('done') === WEEKS ? 'Semua 43 minggu sudah beres'
    : lengkap + ' minggu lengkap di Yilmu, ' + turned + ' sudah Turn in di Classroom';

  const map = $('map'); map.replaceChildren(); let month = '', box;
  for (const x of all) {
    const m = MONTHS[+x.start.split('-')[1] - 1];
    if (m !== month) { month = m; const g = el('div', 'month'); g.append(el('h3', '', m)); box = el('div'); g.append(box); map.append(g); }
    const mark = x.d.kind === 'yes' ? 'c-yes' : x.d.kind === 'no' ? 'c-no' : 'c-unk';
    const b = el('button', 'wk ' + x.tone + (x.flags[filter] ? '' : ' dim')); b.append(el('b', '', x.w), el('i', mark, mark === 'c-unk' ? '?' : undefined));
    b.title = 'Minggu ' + x.w + ', ' + (x.good ? 'Yilmu ' + x.y.submitted + '/' + x.y.total : 'Yilmu belum disemak') + ', Classroom: ' + x.d.text;
    b.setAttribute('aria-label', b.title); b.onclick = () => pick(x.w); box.append(b);
  }

  allButton();
  $('filters').replaceChildren(...FILTERS.map(([k, name]) => {
    const b = el('button', '', name); b.append(el('b', '', count(k))); b.setAttribute('aria-pressed', k === filter);
    b.dataset.filter = k; b.onclick = () => { filter = k; picked = 0; render(); $('filters').querySelector('[data-filter=' + k + ']').focus(); }; return b;
  }));

  const shown = all.filter(x => x.flags[filter]); $('none').hidden = shown.length > 0;
  $('rows').replaceChildren(...shown.map(x => {
    const tr = el('tr', x.w === picked ? 'hit' : ''); tr.id = 'w' + x.w;
    const end = x.good ? x.y.range.end : new Date(Date.parse(x.start) + 4 * 864e5).toISOString().slice(0, 10);
    const c1 = el('td'); c1.append(el('b', '', 'Minggu ' + x.w), el('small', '', day(x.good ? x.y.range.start : x.start) + ' hingga ' + day(end)));
    const c2 = el('td');
    if (x.good) {
      const m = el('div', 'meter'), ok = el('i', 'm-ok'), part = el('i', 'm-part'), t = x.y.total || 1;
      ok.style.width = 100 * x.y.submitted / t + '%'; part.style.width = 100 * (x.y.draft + x.y.noreflect) / t + '%'; m.append(ok, part);
      c2.append(m, el('small', '', x.y.submitted + ' daripada ' + x.y.total + ' submit'));
    } else c2.append(el('small', '', x.y ? 'Gagal dibaca' : 'Belum disemak'));
    const c3 = el('td'); c3.append(el('span', 'tag ' + (x.d.kind === 'yes' ? 'c-yes' : x.d.kind === 'no' ? 'c-no' : 'c-unk'), x.d.text));
    const what = todo(x), c4 = el('td', 'todo' + (what === 'Beres' ? ' ok' : ''), what);
    const c5 = el('td'), a = el('a', '', finished(x.y) && x.d.kind !== 'yes' ? 'Buka Classroom' : 'Buka di Yilmu');
    a.href = finished(x.y) && x.d.kind !== 'yes' ? CWORK : weekURL(x.w); a.target = '_blank'; c5.append(a);
    if (a.href === CWORK) { const e = el('a', '', 'Edit di Yilmu'); e.href = weekURL(x.w); e.target = '_blank'; c5.append(el('br'), e); }
    tr.append(c1, c2, c3, c4, c5); return tr;
  }));
}
function pick(w) {
  picked = w; if (!inspect(w).flags[filter]) filter = 'all'; render();
  $('w' + w).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
}

async function inject(tabId, func, args, world) {
  const [r] = await chrome.scripting.executeScript({ target: { tabId }, world, func, args });
  return r?.result || { ok: false, error: 'Tiada jawapan daripada halaman.', code: 'empty' };
}
async function waitLoaded(tabId, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end && !stop) {
    if ((await chrome.tabs.get(tabId)).status === 'complete') return true;
    await sleep(150);
  }
  return false;
}
async function readWeek(tabId, w) {
  let r;
  for (let i = 0; i < 20 && !stop; i++) {
    try { r = await inject(tabId, pageYilmuWeek, [w, CAL, 12000], 'MAIN'); }
    catch (e) { r = { ok: false, error: 'Halaman Yilmu dimuat semula. ' + e.message, code: 'router' }; }
    if (r.code !== 'router') break;
    await sleep(500);
  }
  return r || { ok: false, error: 'Imbasan dihentikan.' };
}
async function scanY(from, to, full) {
  const todo = [];
  for (let w = from; w <= to; w++) if (full || !finished(data.y[w])) todo.push(w);
  if (!todo.length) { say('Semua minggu dalam julat ini sudah lengkap di Yilmu pada semakan lepas.'); return; }
  $('progress').max = todo.length; $('progress').value = 0; $('progress').hidden = false;
  let n = 0, login = false; const retry = [];
  const put = async (w, r) => { data.y[w] = r; await save(); render(); $('progress').value = ++n; };
  // Tiga tab belakang berkongsi satu barisan minggu.
  const worker = async () => {
    let t;
    try {
      t = await chrome.tabs.create({ url: weekURL(todo[0] === 1 ? 2 : 1), active: false });
      await waitLoaded(t.id, 30000);
      while (queue.length && !stop && !login) {
        const w = queue.shift(); say('Menyemak Yilmu. ' + (todo.length - n) + ' minggu lagi.');
        const r = await readWeek(t.id, w);
        if (r.code === 'login') { login = true; break; }
        if (r.ok) await put(w, r); else if (!stop) retry.push(w);
      }
    } finally { if (t?.id) try { await chrome.tabs.remove(t.id); } catch {} }
  };
  const queue = [...todo];
  await Promise.all(Array.from({ length: Math.min(3, todo.length) }, worker));
  if (login) throw Error('Belum log masuk Yilmu. Log masuk dahulu, kemudian semak semula.');
  return { retry, put };
}
// Minggu yang gagal di tab belakang dicuba sekali lagi dengan tab di depan.
async function retryY({ retry, put }) {
  if (!retry.length || stop) return;
  const home = await chrome.tabs.getCurrent(); let t;
  try {
    t = await chrome.tabs.create({ url: weekURL(retry[0] === 1 ? 2 : 1), active: true }); await waitLoaded(t.id, 30000);
    for (const w of retry) { if (stop) break; await put(w, await readWeek(t.id, w)); }
  } finally {
    if (t?.id) try { await chrome.tabs.remove(t.id); } catch {}
    if (home?.id) try { await chrome.tabs.update(home.id, { active: true }); } catch {}
  }
}
async function scanC() {
  say('Menyemak Classroom. Tab dia dibuka sekejap, kemudian kembali ke sini.');
  const home = await chrome.tabs.getCurrent();
  const tabs = await chrome.tabs.query({ url: 'https://classroom.google.com/*' });
  let t = tabs.find(x => x.url?.includes(CPATH) && /\/all\/default\/?$/.test(x.url)), own = false;
  try {
    // Classroom hanya memuatkan baki senarai apabila tab kelihatan.
    if (t) { await chrome.tabs.update(t.id, { active: true }); if (t.windowId !== home?.windowId) await chrome.windows.update(t.windowId, { focused: true }); }
    else { own = true; t = await chrome.tabs.create({ url: CWORK, active: true }); }
    await waitLoaded(t.id, 30000);
    const url = (await chrome.tabs.get(t.id)).url || '';
    if (!url.startsWith('https://classroom.google.com/')) { own = false; throw Error('Classroom minta log masuk. Log masuk akaun sekolah dalam tab tadi, kemudian tekan Classroom sahaja.'); }
    const r = await inject(t.id, pageClassroom, [WEEKS, 40000], 'ISOLATED');
    if (!r.ok) throw Error(r.error);
    const found = r.list.map(x => ({ ...BatchCore.assignment(x.title), title: x.title, status: x.status || 'Tidak dapat disahkan' })).filter(x => x.week);
    data.c = [...new Map(found.map(x => [x.title, x])).values()]; data.cAt = new Date().toISOString();
    await save(); render();
  } finally {
    if (own && t?.id) try { await chrome.tabs.remove(t.id); } catch {}
    if (home?.id) try { await chrome.tabs.update(home.id, { active: true }); if (home.windowId !== t?.windowId) await chrome.windows.update(home.windowId, { focused: true }); } catch {}
  }
}
// Hantar ke Classroom: cari minggu yang sedia, guru pilih, kemudian lampir dan Turn in.
const DRIVE = 'https://drive.google.com/drive/u/1/search?q=' + encodeURIComponent('"RPH Report Week" owner:me type:pdf after:2026-01-01');
let ready = [];
const sendSay = t => { $('sendNote').textContent = t; };
function sendButton() {
  const n = $('sendList').querySelectorAll('input:checked').length;
  $('send').hidden = !ready.length; $('send').disabled = !n; $('send').textContent = 'Lampir dan Turn in ' + n + ' minggu';
}
async function withTab(url, fn) {
  const home = await chrome.tabs.getCurrent(); let t;
  try {
    t = await chrome.tabs.create({ url, active: true }); await waitLoaded(t.id, 30000);
    return await fn(t);
  } finally {
    if (t?.id) try { await chrome.tabs.remove(t.id); } catch {}
    if (home?.id) try { await chrome.tabs.update(home.id, { active: true }); } catch {}
  }
}
async function exclusive(fn) {
  if (active) return;
  active = true; stop = false;
  for (const id of [...CONTROLS, 'prepare', 'send', 'make', 'remake', 'all', 'fillToo']) $(id).disabled = true;
  $('stop').hidden = false; $('both').hidden = true;
  try { await fn(); } catch (e) { sendSay(e.message); }
  active = false; for (const id of [...CONTROLS, 'prepare', 'remake', 'fillToo']) $(id).disabled = false;
  $('stop').hidden = true; $('both').hidden = false; sendButton(); makeButton(); allButton();
}
function chips(box, weeks, changed) {
  $(box).replaceChildren(...weeks.map(w => {
    const l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = true; c.value = w; c.onchange = changed; l.append(c, 'Minggu ' + w); return l;
  }));
}
const ticked = box => [...$(box).querySelectorAll('input:checked')].map(c => +c.value);
const ticksAll = box => [...$(box).querySelectorAll('input')].map(c => +c.value);
function makeButton() {
  const n = ticked('makeList').length;
  $('makeBox').hidden = !$('makeList').children.length; $('make').disabled = !n; $('make').textContent = 'Jana PDF untuk ' + n + ' minggu';
}
async function driveFiles() {
  const r = await withTab(DRIVE, async t => {
    if (!((await chrome.tabs.get(t.id)).url || '').startsWith('https://drive.google.com/')) throw Error('Drive minta log masuk. Log masuk akaun sekolah dahulu, kemudian cuba lagi.');
    return inject(t.id, pageDrive, [25000], 'ISOLATED');
  });
  if (!r.ok) throw Error(r.error); return r.files;
}
async function prepareNow() {
  ready = []; $('sendList').replaceChildren(); $('makeList').replaceChildren(); makeButton();
  sendSay('Membaca status Classroom...'); await scanC();
  if (stop) return sendSay('Dihentikan. Tiada apa dihantar.');
  sendSay('Mencari PDF dalam Drive...');
  const drive = { files: await driveFiles() };
  const from = Number($('from').value), to = Number($('to').value), why = { pdf: [], many: [], yilmu: [], unread: [] };
  for (let w = from; w <= to; w++) {
    const d = delima(w, data.y[w]); if (d.kind === 'yes' || d.kind === 'returned') continue;
    const files = drive.files.filter(f => f.week === w);
    if (d.kind !== 'no' || !data.y[w]?.ok) why.unread.push(w);
    else if (!finished(data.y[w])) why.yilmu.push(w);
    else if (!files.length) why.pdf.push(w);
    else if (files.length > 1) why.many.push(w);
    else ready.push({ week: w, file: 'https://drive.google.com/file/d/' + files[0].id + '/view', title: data.c.find(x => x.week === w && x.start === data.y[w].range.start).title });
  }
  chips('sendList', ready.map(x => x.week), sendButton); chips('makeList', why.pdf, makeButton); makeButton();
  const out = [ready.length ? ready.length + ' minggu sedia dihantar. Buang tanda pada minggu yang kau tak nak hantar.' : 'Tiada minggu yang sedia dihantar.'];
  if (why.pdf.length) out.push(why.pdf.length + ' minggu lagi belum ada PDF dalam Drive.');
  if (why.many.length) out.push('Lebih daripada satu PDF: ' + why.many.join(', ') + '. Padam salinan lama dalam Drive.');
  if (why.yilmu.length) out.push('Belum lengkap di Yilmu: ' + why.yilmu.join(', ') + '.');
  if (why.unread.length) out.push('Status belum pasti: ' + why.unread.join(', ') + '. Tekan Semak semua sekarang.');
  sendSay(out.join(' '));
}
const prepare = () => exclusive(() => { $('sendLog').replaceChildren(); return prepareNow(); });
const logWeek = (w, t, good) => { $('sendLog').append(el('li', good ? 'good' : 'bad', 'Minggu ' + w + ': ' + t)); };
// Yilmu menjana PDF minggu demi minggu dalam tab di depan. Tiada RPH diisi atau disubmit.
const makePdf = weeks => exclusive(async () => {
  $('sendLog').replaceChildren(); await makeNow(weeks);
  if (stop) return sendSay('Dihentikan.');
  await sleep(3000); await prepareNow();
});
async function makeNow(weeks, fill = false, tag = '') {
  const home = await chrome.tabs.getCurrent();
  const t = await chrome.tabs.create({ url: weekURL(weeks[0]), active: true }); let j, keep = false, bad = '';
  const rpc = async (type, extra) => { const r = await chrome.runtime.sendMessage({ type, tabId: t.id, ...extra }); if (!r?.ok) throw Error(r?.error || 'Extension tidak menjawab.'); return r.job; };
  try {
    await waitLoaded(t.id, 30000); j = await rpc('BATCH_START', { weeks, fill, reflection: fill, consent: true });
    while (j?.status === 'running') {
      if (stop) { j = await rpc('BATCH_STOP'); break; }
      sendSay((tag || 'Minggu ' + j.week + '. ') + (fill ? 'Menyiapkan RPH dan PDF' : 'Menjana PDF') + '. Biarkan tab Yilmu terbuka di depan.'); await sleep(1000); j = await rpc('BATCH_GET');
    }
    for (const x of j?.history || []) { const good = /PDF sudah masuk Drive/.test(x.status); if (!good) bad = x.status + '.'; if (!tag) logWeek(x.week, good ? 'PDF sudah masuk Drive.' : bad, good); }
    if (tag && j?.status === 'paused') { bad = j.detail; await rpc('BATCH_STOP'); }
    else if (tag && j?.status === 'verify') { keep = true; return { error: j.detail, lock: true }; }
    else if (['paused', 'verify'].includes(j?.status)) { keep = true; throw Error('Berhenti di minggu ' + j.week + '. ' + j.detail + ' Tab Yilmu dibiarkan terbuka supaya kau boleh semak.'); }
  } finally {
    if (!keep) { try { await chrome.tabs.remove(t.id); } catch {} if (home?.id) try { await chrome.tabs.update(home.id, { active: true }); } catch {} }
  }
  return { error: bad || (j?.history?.length ? '' : 'Yilmu tidak menjana PDF.') };
}
function remake() {
  const raw = $('remakeWeeks').value.trim(), weeks = [...new Set(raw.split(/[\s,]+/).map(Number))].sort((a, b) => a - b);
  if (!raw || !weeks.every(w => Number.isInteger(w) && w >= 1 && w <= WEEKS)) return sendSay('Tulis nombor minggu antara 1 dan 43, contohnya 5, 12.');
  makePdf(weeks);
}
const sendAll = () => exclusive(async () => {
  const weeks = ticked('sendList'); $('sendLog').replaceChildren(); const r = await sendNow(weeks);
  sendSay((stop ? 'Dihentikan. ' : '') + r.sent + ' daripada ' + weeks.length + ' minggu sudah Turn in.');
});
async function sendNow(weeks) {
  const jobs = ready.filter(x => weeks.includes(x.week)), log = logWeek; let sent = 0, row = 0;
  if (!jobs.length) return { sent, ok: true };
  await withTab(CWORK, async t => {
    sendSay('Membuka senarai tugasan...');
    const list = await inject(t.id, pageClassroom, [WEEKS, 40000], 'ISOLATED'); if (!list.ok) throw Error(list.error);
    const { links = {} } = await inject(t.id, pageLinks, [jobs.map(x => x.week)], 'ISOLATED');
    for (const x of jobs) {
      if (stop) break;
      const link = links[x.week];
      if (!link || !new URL(link).pathname.includes('/c/ODM4MjM3Mjg4MTI1/a/')) { log(x.week, 'Alamat tugasan tidak ditemui.'); continue; }
      sendSay('Menghantar minggu ' + x.week + '. Jangan tutup tab yang terbuka.');
      await chrome.tabs.update(t.id, { url: link }); await sleep(700); await waitLoaded(t.id, 30000);
      const r = await inject(t.id, pageTurnIn, [x.week, x.title, x.file], 'ISOLATED');
      if (r.ok) {
        row = 0; sent++; for (const c of data.c) if (c.week === x.week && c.title === x.title) c.status = 'Turned in';
        ready = ready.filter(y => y !== x); await save(); render(); log(x.week, r.already ? 'Memang sudah Turn in.' : 'Sudah Turn in.', true);
      } else { log(x.week, r.error); if (++row === 2) { log(x.week, 'Berhenti selepas dua kegagalan berturut-turut.'); break; } }
    }
  });
  for (const c of [...$('sendList').querySelectorAll('input')]) if (!ready.some(x => x.week === +c.value)) c.closest('label').remove();
  return { sent, ok: row < 2 };
}
// Satu butang. Minggu yang dipersetujui sahaja disentuh. Yang sudah ada PDF dihantar dahulu.
const isOpen = w => !['yes', 'returned'].includes(delima(w, data.y[w]).kind);
function plan() {
  const from = Number($('from').value) || 1, to = Number($('to').value) || WEEKS, full = [], part = [];
  for (let w = from; w <= Math.min(to, WEEKS); w++) { const y = data.y[w]; if (!y?.ok || !y.total || !isOpen(w)) continue; (finished(y) ? full : part).push(w); }
  return { full, part };
}
function allButton() {
  const p = plan(), n = p.full.length + ($('fillToo').checked ? p.part.length : 0), seen = Object.keys(data.y).length;
  $('all').textContent = n ? 'Hantar semua ' + n + ' minggu' : seen ? 'Tiada minggu untuk dihantar' : 'Semak semua dahulu'; $('all').disabled = active || !n;
}
function doAll() {
  const p = plan(), fill = $('fillToo').checked ? p.part : [], weeks = [...p.full, ...fill].sort((a, b) => a - b);
  if (!weeks.length || !confirm('Turn in RPH minggu ' + weeks.join(', ') + ' ke RPH GURU BESAR 2026?' + (fill.length ? '\n\nMinggu ' + fill.join(', ') + ' akan diisi ikut RPT dan disubmit di Yilmu dahulu.' : '') + '\n\nBiarkan Chrome terbuka di depan sehingga siap.')) return;
  exclusive(async () => {
    $('sendLog').replaceChildren(); let sent = 0, row = 0, links = {}, why = '';
    sendSay('Membaca status Classroom...'); await scanC();
    let files = stop ? [] : await driveFiles();
    if (!stop) await withTab(CWORK, async t => {
      const list = await inject(t.id, pageClassroom, [WEEKS, 40000], 'ISOLATED'); if (!list.ok) throw Error(list.error);
      sendSay('Mengambil alamat tugasan...'); links = (await inject(t.id, pageLinks, [weeks.filter(isOpen)], 'ISOLATED')).links || {};
    });
    // Satu minggu disiapkan sampai Turn in sebelum minggu seterusnya.
    for (const w of weeks) {
      if (stop) break;
      if (!isOpen(w)) { sent++; continue; }
      const y = data.y[w], task = data.c.find(x => x.week === w && x.start === y.range.start), tag = 'Minggu ' + w + ' (' + (weeks.indexOf(w) + 1) + ' daripada ' + weeks.length + '). ';
      let error = !task || !links[w] || !new URL(links[w]).pathname.includes('/c/ODM4MjM3Mjg4MTI1/a/') ? 'Tugasan di Classroom tidak ditemui.' : '', file;
      if (!error) {
        const old = files.filter(f => f.week === w);
        if (finished(y) && old.length === 1) file = old[0];
        else {
          const m = await makeNow([w], fill.includes(w), tag); if (stop) break;
          if (m.lock) { logWeek(w, m.error); why = 'Semak tab Yilmu yang dibiarkan terbuka, kemudian tekan semula.'; break; }
          error = m.error;
          if (!error) {
            data.y[w] = { ...y, submitted: y.total, empty: 0, draft: 0, noreflect: 0, unknown: 0 }; await save();
            // PDF baharu ialah yang belum ada dalam senarai tadi.
            for (let i = 0; i < 8 && !file && !stop; i++) {
              sendSay(tag + 'Mencari PDF dalam Drive...'); await sleep(i ? 6000 : 2000);
              files = await driveFiles(); file = files.find(f => f.week === w && !old.some(o => o.id === f.id));
            }
            if (stop) break;
            if (!file) error = 'PDF sudah dijana tapi belum muncul dalam Drive. Tekan semula sebentar lagi.';
          }
        }
      }
      if (!error) {
        sendSay(tag + 'Melampirkan PDF dan Turn in...');
        const r = await withTab(links[w], t => inject(t.id, pageTurnIn, [w, task.title, 'https://drive.google.com/file/d/' + file.id + '/view'], 'ISOLATED'));
        if (r.ok) { task.status = 'Turned in'; sent++; row = 0; await save(); render(); logWeek(w, r.already ? 'Memang sudah Turn in.' : 'Sudah Turn in.', true); continue; }
        error = r.error;
      }
      logWeek(w, error); if (++row === 3) { why = 'Berhenti selepas tiga kegagalan berturut-turut.'; break; }
    }
    const left = weeks.filter(isOpen); render();
    sendSay((stop ? 'Dihentikan. ' : '') + sent + ' daripada ' + weeks.length + ' minggu sudah Turn in.' + (left.length ? ' Belum selesai: ' + left.join(', ') + '. ' + why : ''));
  });
}
$('all').onclick = doAll; $('fillToo').onchange = allButton; $('from').oninput = $('to').oninput = allButton;
$('prepare').onclick = prepare; $('send').onclick = sendAll; $('make').onclick = () => makePdf(ticked('makeList')); $('remake').onclick = remake;

const CONTROLS = ['both', 'yilmu', 'classroom', 'from', 'to', 'full'];
async function run(mode) {
  if (active) return;
  const from = Number($('from').value), to = Number($('to').value);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > WEEKS || from > to) { say('Pilih minggu antara 1 dan 43. Minggu mula tak boleh lebih besar daripada minggu akhir.'); return; }
  active = true; stop = false; const began = Date.now();
  for (const id of [...CONTROLS, 'prepare', 'send', 'make', 'remake', 'all', 'fillToo']) $(id).disabled = true; $('stop').hidden = false; $('both').hidden = true;
  const errors = [];
  let left;
  await Promise.all([
    mode !== 'y' && scanC().catch(e => errors.push('Classroom: ' + e.message)),
    mode !== 'c' && scanY(from, to, $('full').checked).then(x => { left = x; }).catch(e => errors.push('Yilmu: ' + e.message))
  ]);
  if (left) try { await retryY(left); } catch (e) { errors.push('Yilmu: ' + e.message); }
  render();
  const failed = Object.entries(data.y).filter(([w, y]) => +w >= from && +w <= to && !y.ok).map(([w]) => w);
  if (mode !== 'c' && !stop && failed.length) errors.push('Minggu gagal dibaca: ' + failed.join(', ') + '. Tekan semak sekali lagi.');
  say((stop ? 'Semakan dihentikan. Hasil setakat ini disimpan.' : 'Semakan selesai dalam ' + Math.round((Date.now() - began) / 1000) + ' saat.') + (errors.length ? ' ' + errors.join(' ') : ''));
  active = false; for (const id of [...CONTROLS, 'prepare', 'send', 'make', 'remake', 'all', 'fillToo']) $(id).disabled = false; sendButton(); makeButton(); allButton(); $('stop').hidden = true; $('both').hidden = false; $('progress').hidden = true;
}
$('both').onclick = () => run('both'); $('yilmu').onclick = () => run('y'); $('classroom').onclick = () => run('c');
$('stop').onclick = () => { stop = true; say('Menghentikan semakan...'); };
function lastSeen() {
  const t = [data.cAt, ...Object.values(data.y).map(y => y.at)].filter(Boolean).sort().at(-1);
  return t ? 'Semakan terakhir ' + new Date(t).toLocaleString('ms-MY', { dateStyle: 'long', timeStyle: 'short' }) + '.' : 'Belum ada rekod. Tekan butang di bawah untuk mula.';
}
(async () => {
  const old = (await chrome.storage.local.get(key))[key];
  if (old?.y && Array.isArray(old.c)) { data = old; say(lastSeen()); }
  render();
  if (new URL(location.href).searchParams.get('mula') === '1') { history.replaceState(null, '', location.pathname); run('both'); }
})();
