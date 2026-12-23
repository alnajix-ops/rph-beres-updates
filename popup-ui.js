(() => {
  const names = ['Semak', 'Isi', 'Pukal'];
  function show(name) {
    for (const n of names) {
      const on = n === name, tab = document.getElementById('tab' + n);
      tab.setAttribute('aria-selected', on); tab.tabIndex = on ? 0 : -1; document.getElementById('pane' + n).hidden = !on;
    }
  }
  names.forEach((n, i) => {
    const tab = document.getElementById('tab' + n);
    tab.onclick = () => show(n);
    tab.onkeydown = e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
      const next = names[(i + step + names.length) % names.length]; show(next); document.getElementById('tab' + next).focus();
    };
  });
  function summary(data) {
    const y = data?.y || {}, done = Object.values(y).filter(r => r.ok && r.total && r.submitted === r.total).length;
    const turned = new Set((data?.c || []).filter(r => /^(Turned in|Handed in|Done|Submitted|Dihantar|Diserahkan)( late| lewat)?$/i.test(r.status)).map(r => r.week)).size;
    document.getElementById('sumHead').textContent = data ? done + ' minggu lengkap di Yilmu, ' + turned + ' sudah Turn in' : 'Semak RPH setahun dalam sekali tekan';
    const at = [data?.cAt, ...Object.values(y).map(r => r.at)].filter(Boolean).sort().at(-1);
    document.getElementById('sumNote').textContent = at ? 'Setiap petak satu minggu. Semakan terakhir ' + new Date(at).toLocaleDateString('ms-MY', { dateStyle: 'long' }) + '.' : 'Yilmu dan Classroom disemak sekali. Tiada apa yang dihantar.';
    document.getElementById('strip').replaceChildren(...WEEK_STARTS.map((_, i) => {
      const r = y[i + 1], e = document.createElement('i');
      if (r?.ok) e.className = r.total && r.submitted === r.total ? 'full' : r.submitted + r.draft + r.noreflect > 0 ? 'part' : '';
      return e;
    }));
  }
  show('Semak');
  (async () => {
    const s = await chrome.storage.local.get([AUDIT_KEY, 'arph_batch_job']); summary(s[AUDIT_KEY]);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (/yilmu\.com\/.*rph-edit/.test(tab?.url || '') && s.arph_batch_job?.status === 'paused') show('Isi');
    else if (['running', 'paused', 'verify'].includes(s.arph_batch_job?.status)) show('Pukal');
    else if (/yilmu\.com\/.*rph-edit/.test(tab?.url || '')) show('Isi');
  })();
})();
