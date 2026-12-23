(() => {
  const $ = id => document.getElementById(id), DAYS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat'];
  const say = m => { $('result').hidden = false; $('result').textContent = m; };
  function fillOff(select, value) {
    select.replaceChildren(...[['', 'PdP berjalan'], ...Object.entries(RPHReflect.REASONS).map(([k, v]) => [k, 'Tidak dijalankan: ' + v])].map(([v, t]) => new Option(t, v)));
    select.value = value || '';
  }
  // Sambungkan pilihan status dengan satu rekod sesi.
  function bind(k, state, off, changed, note) {
    const e = state.entries[k] || {};
    fillOff(off, e.off);
    if (note) note.value = e.note || '';
    const read = () => ({ ...state.entries[k], off: off.value, ...(note && { note: note.value, choice: Number($('choose').value) }) });
    const show = () => { changed(read()); };
    const store = () => { show(); return RPHReflect.save(k, read()); };
    off.oninput = store; if (note) { note.oninput = store; $('choose').addEventListener('change', store); }
    show(); return store;
  }
  async function editor(tab) {
    const s = await chrome.tabs.sendMessage(tab.id, { type: 'ARPH_STATUS' }); if (s?.mode !== 'editor' || !s.ready) return;
    const x = s.info, store = bind(RPHReflect.key(x.date, x.className, x.subject), await RPHReflect.load(), $('rfOff'),
      e => { const plan = AutoRPH.getPlan(x.subject, x.date, x.minutes, e.choice); $('rfText').textContent = RPHReflect.text(e, plan ? AutoRPH.followUp(x.subject, plan) : ''); }, $('rfNote'));
    const send = (button, type, done) => { button.onclick = async () => {
      button.disabled = true;
      try { await store(); const r = await chrome.tabs.sendMessage(tab.id, { type, url: x.url }); say(r.ok ? done : r.error); } catch (e) { say(e.message); }
      button.disabled = false;
    }; };
    send($('rfFill'), 'ARPH_REFLECT', 'Refleksi sudah diisi. Semak di Yilmu.');
    send($('rfSubmit'), 'ARPH_SUBMIT', 'Save and Submit sudah ditekan. Tunggu mesej "Saved successfully" di Yilmu.');
  }
  async function grid(tab) {
    const r = await chrome.tabs.sendMessage(tab.id, { type: 'ARPH_SESSIONS' }); if (!r?.ok) { $('gridNote').textContent = r?.error || 'Buka dashboard Yilmu dahulu.'; return; }
    const state = await RPHReflect.load(); let day = -1, stopped = new Set(); const rows = [];
    const note = () => { $('gridNote').textContent = r.list.length ? 'Minggu ' + r.week + ': ' + r.list.length + ' sesi belum dihantar, ' + stopped.size + ' ditanda tidak berjalan.' : 'Semua RPH minggu ' + r.week + ' sudah dihantar.'; };
    for (const s of r.list) {
      if (s.day !== day) { day = s.day; const h = document.createElement('h4'); h.textContent = DAYS[day]; rows.push(h); }
      const row = document.createElement('div'), b = document.createElement('b'), small = document.createElement('small'), off = document.createElement('select');
      row.className = 'ses'; b.textContent = s.className; small.textContent = s.subject; b.append(small);
      const who = ', ' + s.className + ' ' + s.subject + ' ' + DAYS[day];
      off.setAttribute('aria-label', 'Status PdP' + who);
      row.append(b, off); rows.push(row);
      bind(s.key, state, off, () => { off.value ? stopped.add(s.key) : stopped.delete(s.key); note(); });
    }
    $('grid').replaceChildren(...rows); note();
  }
  (async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    try { await editor(tab); } catch {}
    try { await grid(tab); } catch { $('gridNote').textContent = 'Buka dashboard Yilmu, kemudian buka semula popup ini.'; }
  })();
})();
