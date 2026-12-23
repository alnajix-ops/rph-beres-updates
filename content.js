(() => {
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const clean=s=>(s||'').replace(/\s+/g,' ').trim();
  const vis=e=>e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
  const text=e=>clean(e?.innerText||e?.textContent);
  const buttons=(s,root=document)=>Array.from(root.querySelectorAll('button')).filter(e=>vis(e)&&text(e).replace(/^[+−-]\s*/,'')===s);
  const month={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
  const fieldMap={reflection:['Refleksi','reflection','enter refleksi'],theme:['Tema / Topik','tema-mode','tema','topik'],objective:['Objektif','objective','objektif'],criteria:['Kriteria Kejayaan','successCriteria','kriteria kejayaan'],activity:['Aktiviti','activity','aktiviti'],values:['Nilai Murni','moralValues','nilai murni'],emk:['Elemen Merentas Kurikulum','emk','elemen merentas kurikulum'],evalTool:['Alat Evaluasi','evaluationTools','alat evaluasi'],evalMethod:['Kaedah Evaluasi','evaluationMethod','kaedah evaluasi'],pak21:['Kemahiran Abad Ke-21','p21','kemahiran abad ke-21'],aids:['Alat Bantu Mengajar','teachingAids','alat bantu mengajar']};
  function editorInfo(){
    if(!location.pathname.includes('/rph-edit'))return null;
    const p=new URLSearchParams(location.search), page=document.body.innerText;
    const d=page.match(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s+(\d{1,2})\s+([A-Z][a-z]{2})\s+(\d{4})\b/);
    const t=page.match(/\b(\d{2}):(\d{2})\s*[–—-]\s*(\d{2}):(\d{2})\b/);
    const cls=p.get('class_name')||'', subject=(p.get('subject_name')||'').toLowerCase();
    return {className:cls,subject:Object.keys(AutoRPH.names).find(k=>AutoRPH.names[k].toLowerCase()===subject),date:d&&month[d[2]]?`${d[3]}-${String(month[d[2]]).padStart(2,'0')}-${d[1].padStart(2,'0')}`:'',minutes:t?(+t[3]*60 + +t[4]- +t[1]*60- +t[2]):0,week:p.get('week'),url:location.href};
  }
  function cardState(t){
    if(/\bLast Submitted\b/i.test(t))return 'submitted';
    if(/\bNon-Reflection Submission\b/i.test(t))return 'draft';
    if(/\bNot Saved\b/i.test(t))return 'empty';
    if(/\b(?:Last Saved|Saved)\b/i.test(t))return 'draft';
    return 'unknown';
  }
  function timetableCards(){
    const rows=Array.from(document.querySelectorAll('tr,[role="row"]')),out=[];
    rows.forEach(row=>{const cells=Array.from(row.children).filter(e=>e.matches('td,[role="cell"],th,[role="rowheader"]'));if(cells.length<2)return;
      const period=text(cells[0]).match(/\bP\d+\b/)?.[0]||'';if(!period)return;
      let col=0;
      for(const cell of cells.slice(1)){const span=Math.max(1,Number(cell.getAttribute('colspan')||1)),ct=text(cell),b=buttons('RPH',cell),subject=Object.keys(AutoRPH.names).find(k=>ct.toLowerCase().includes(AutoRPH.names[k].toLowerCase()));
        if(b.length===1&&subject){const cls=ct.match(/\b3\s+[\p{L}]+(?=\s+Standard\s+3)/iu)?.[0]||'';if(cls){const key=[period,col,cls.toLowerCase(),subject].join('|');out.push({key,caption:period+' / '+cls+' / '+AutoRPH.names[subject],btn:b[0],state:cardState(ct)});}}col+=span;
      }
    });return out;
  }
  function cards(){return timetableCards().filter(c=>c.state==='empty'||c.state==='draft');}
  function cardSubmitted(key){const found=timetableCards().filter(c=>c.key===key);return found.length===1&&found[0].state==='submitted';}
  const editable='textarea,input:not([type="hidden"]):not([type="checkbox"]),[contenteditable="true"],[contenteditable="plaintext-only"]';
  function locate(key){const [label,...hints]=fieldMap[key];const all=Array.from(document.querySelectorAll(editable)).filter(vis);
    const hit=all.filter(e=>{const a=[e.id,e.getAttribute('placeholder'),e.getAttribute('data-placeholder'),e.getAttribute('aria-label'),e.getAttribute('name'),...Array.from(e.querySelectorAll('[data-placeholder]')).map(x=>x.getAttribute('data-placeholder'))].join(' ').toLowerCase();const wrapper=e.closest('[id*="-field_"]');return hints.some(h=>a.includes(h.toLowerCase())||wrapper?.id.toLowerCase().startsWith(h.toLowerCase()+'-field_'));});
    if(hit.length===1)return hit[0];
    const labels=Array.from(document.querySelectorAll('label,span,div,p,h3,h4')).filter(e=>vis(e)&&text(e)===label&&!(Array.from(e.children).some(c=>text(c)===label)));
    const matches=new Set();for(const l of labels){let n=l;for(let i=0;i<5&&n;i++,n=n.parentElement){const edits=Array.from(n.querySelectorAll(editable)).filter(vis);if(edits.length===1){matches.add(edits[0]);break;}if(edits.length>1)break;}}
    return matches.size===1?[...matches][0]:null;
  }
  function value(e){return clean(e?.isContentEditable?e.innerText:e?.value);}
  function existingRph(){const objective=locate('objective'),activity=locate('activity');return !!objective&&!!activity&&objective!==activity&&!!value(objective)&&!!value(activity);}
  function put(e,v){e.focus();if(e.isContentEditable){const sel=window.getSelection(),range=document.createRange();range.selectNodeContents(e);sel.removeAllRanges();sel.addRange(range);const ok=document.execCommand('insertText',false,v);if(!ok){e.textContent=v;e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:v}));}}else{const proto=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}e.blur();}
  function status(){const ed=editorInfo();if(ed)return {mode:'editor',info:ed,ready:!!ed.date&&!!ed.subject&&ed.minutes>=20&&ed.minutes<=180&&/^3\s/i.test(ed.className)};
    const list=cards();return {mode:'dashboard',count:list.length,cards:list.map((x,i)=>({i,caption:x.caption})),week:text(document.querySelector('#weekPicker'))};}
  async function addStandards(plan){if(plan.warning)return {added:0,note:plan.warning};
    const body=document.body.innerText;
    const norm=t=>(t||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const normalized=norm(body);
    const matches=plan.pairs.filter(([sk,sp])=>normalized.includes(norm(sk))&&normalized.includes(norm(sp))).length;
    if(matches===plan.pairs.length)return {added:0,verified:matches,note:'SK/SP sedia ada sepadan dengan RPT; dikekalkan.'};
    if(matches||/(?:^|\n)\s*(?:SK|SP)\s*:\s*\d/m.test(body))return {added:0,verified:matches,note:'SK/SP sedia ada tidak dapat disahkan sepenuhnya. Semak tanpa menambah pendua.'};
    let sk=document.querySelector('input[placeholder="Enter SK..."],textarea[placeholder="Enter SK..."]');
    if(!vis(sk)){const c=buttons('Custom');if(c.length!==1)return {added:0,note:'Butang Custom tidak dikenal pasti.'};c[0].click();await sleep(250);}
    let added=0;
    for(const [s,p] of plan.pairs){sk=document.querySelector('input[placeholder="Enter SK..."],textarea[placeholder="Enter SK..."]');const sp=document.querySelector('input[placeholder="Enter SP..."],textarea[placeholder="Enter SP..."]');
      if(!vis(sk)||!vis(sp)||value(sk)||value(sp))break;
      let root=sk.parentElement;while(root&&!root.contains(sp))root=root.parentElement;
      const bs=root?buttons('Add',root):[];if(bs.length!==1)break;
      put(sk,s);put(sp,p);await sleep(120);if(bs[0].disabled||value(sk)!==clean(s)||value(sp)!==clean(p))break;
      bs[0].click();await sleep(350);if(value(sk)||value(sp))break;added++;
    }return {added,verified:added,note:added===plan.pairs.length?'SK/SP dimasukkan; semak semula di Yilmu.':'SK/SP hanya dimasukkan sebahagian atau tidak berjaya; masukkan baki secara manual.'};
  }
  async function fill(msg){const current=status();const x=current.info;if(!current.ready||x.url!==msg.url)return {ok:false,error:'Halaman atau tarikh berubah. Muat semula pratonton.'};
    if(existingRph())return {ok:true,skippedExisting:true,filled:[],preserved:[],missing:[],standards:{added:0,note:'Isi dan SK/SP asal dikekalkan.'}};
    const plan=AutoRPH.getPlan(x.subject,x.date,x.minutes,msg.choice);if(!plan)return {ok:false,error:'Tiada RPT disahkan untuk tarikh ini.'};
    let noReflection=false;const values={...plan.fields};
    if(msg.reflection){
      const el=locate('reflection');
      if(!el||!['TEXTAREA','INPUT'].includes(el.tagName)&&!el.isContentEditable||el.tagName==='INPUT'&&el.type!=='text'||el.disabled||el.readOnly)noReflection=true;else if(!value(el))values.reflection=RPHReflect.text((await RPHReflect.load()).entries[RPHReflect.key(x.date,x.className,x.subject)],AutoRPH.followUp(x.subject,plan));
    }
    const fields=Object.entries(values).map(([key,val])=>({key,val,el:locate(key)}));
    const missing=fields.filter(x=>!x.el).map(x=>fieldMap[x.key][0]);
    if(noReflection)missing.push("Refleksi (isi sendiri sebelum hantar)");const found=fields.filter(x=>x.el);if(new Set(found.map(x=>x.el)).size!==found.length)return {ok:false,error:'Pemetaan medan bertindih. Tiada perubahan dibuat.'};
    if(!found.some(x=>x.key==='objective')||!found.some(x=>x.key==='activity'))return {ok:false,error:'Medan utama tidak ditemui. Tiada perubahan dibuat.'};
    const occupied=found.filter(x=>value(x.el));
    let filled=[],failed=[],preserved=occupied.map(x=>fieldMap[x.key][0]);for(const f of found){if(value(f.el))continue;try{if(f.el.disabled||f.el.readOnly)throw Error('Medan dikunci');put(f.el,f.val);await sleep(60);(value(f.el)===clean(f.val)?filled:failed).push(fieldMap[f.key][0]);}catch{failed.push(fieldMap[f.key][0]);}}
    let standards={added:0,note:'SK/SP perlu diisi manual.'};if(msg.standards)try{standards=await addStandards(plan);}catch{standards.note='SK/SP gagal disahkan.';}
    return {ok:true,filled,preserved,missing:[...missing,...failed],standards};
  }
  const reflectionFor=async x=>{const e=(await RPHReflect.load()).entries[RPHReflect.key(x.date,x.className,x.subject)],plan=AutoRPH.getPlan(x.subject,x.date,x.minutes,e?.choice??AutoRPH.defaultChoice(x.subject,x.date));return RPHReflect.text(e,plan?AutoRPH.followUp(x.subject,plan):'');};
  const ZERO=/(^|\D)0\s*\/\s*0(\D|$)/;
  // Lengkapkan refleksi kosong dan buang baris "0/0 murid" yang ikut tersalin. Isi lain dikekalkan.
  async function fixReflection(){const x=editorInfo(),e=locate('reflection');if(!x||!e||e.disabled||e.readOnly)return {ok:false,error:'Ruangan Refleksi tidak ditemui.'};
    const entry=(await RPHReflect.load()).entries[RPHReflect.key(x.date,x.className,x.subject)],raw=e.isContentEditable?e.innerText:e.value,old=clean(raw);
    if(old&&!ZERO.test(old)&&!entry?.off)return {ok:true,changed:false};
    let want=entry?.off?'':raw.replace(/(?<!\d)0\s*\/\s*0\s+(?:orang\s+)?murid\s+(?:dapat\s+)?(?:memenuhi|mencapai|menguasai)\s+objektif(?:\s+pembelajaran)?\.?/gi,'').split('\n').map(clean).filter(l=>l&&!ZERO.test(l)).join('\n');if(!want)want=await reflectionFor(x);
    if(!want)return {ok:false,error:'Tiada refleksi untuk tarikh ini. Isi sendiri di Yilmu.'};
    if(clean(want)===old)return {ok:true,changed:false};
    put(e,want);await sleep(200);return value(e)===clean(want)?{ok:true,changed:true}:{ok:false,error:'Refleksi tidak dapat dimasukkan. Isi sendiri di Yilmu.'};}
  async function fillReflection(msg){return location.href===msg.url?fixReflection():{ok:false,error:'Halaman berubah. Buka semula popup.'};}
  // Yilmu: Save membuka kotak "Save Options", kemudian "Save and Submit".
  async function submit(url){
    if(url&&location.href!==url)return {ok:false,error:'Halaman berubah. Buka semula popup.'};
    for(const k of ['objective','activity','reflection']){const e=locate(k);if(!e||!value(e))return {ok:false,error:fieldMap[k][0]+' masih kosong, jadi belum dihantar. '+'Tekan "'+(k==='reflection'?'Isi refleksi sahaja':'Isi draf RPH')+'" dahulu.'};if(k==='reflection'&&/(^|\D)0\s*\/\s*0(\D|$)/.test(value(e)))return {ok:false,error:'Refleksi masih tertulis 0/0 murid. Belum dihantar.'};}
    const options=()=>buttons('Save and Submit').filter(b=>!b.disabled);
    if(!options().length){const s=buttons('Save').filter(b=>!b.disabled);if(s.length!==1)return {ok:false,error:'Butang Save tidak ditemui. Belum dihantar.'};s[0].click();for(let i=0;i<30&&!options().length;i++)await sleep(100);}
    const o=options();if(o.length!==1)return {ok:false,error:'Kotak Save Options tidak terbuka. Belum dihantar.'};
    o[0].click();return {ok:true};
  }
  // Sesi yang belum dihantar pada minggu yang sedang dipaparkan.
  function sessions(){
    const r=BatchCore.dashboardRange(text(document.querySelector('#weekPicker')),+new URL(location.href).searchParams.get('week'));if(!r)return {ok:false,error:'Buka dashboard Yilmu pada minggu yang kau nak.'};
    const days=['Monday','Tuesday','Wednesday','Thursday','Friday'],heads=days.map(d=>{const e=Array.from(document.querySelectorAll('th,td,div,span,p,h2,h3,h4')).find(e=>vis(e)&&new RegExp('^'+d+'\\s*[·•:]?\\s*\\d+\\s*/\\s*\\d+$').test(text(e))&&!Array.from(e.children).some(c=>/\d\s*\/\s*\d+$/.test(text(c))&&text(c).startsWith(d)));return e?.getBoundingClientRect().left;});
    if(heads.some(x=>x===undefined))return {ok:false,error:'Jadual belum habis dimuatkan. Cuba sekali lagi.'};
    const out=new Map();
    for(const b of buttons('RPH')){const td=b.closest('td,[role="cell"]');if(!td)continue;const t=text(td);if(/\bLast Submitted\b/i.test(t))continue;
      const className=t.match(/\b3\s+[\p{L}]+(?=\s+Standard\s+3)/iu)?.[0],subject=Object.keys(AutoRPH.names).find(k=>t.toLowerCase().includes(AutoRPH.names[k].toLowerCase()));if(!className||!subject)continue;
      const left=td.getBoundingClientRect().left,gaps=heads.map(h=>Math.abs(h-left)),day=gaps.indexOf(Math.min(...gaps));
      const date=new Date(Date.parse(r.start)+day*864e5).toISOString().slice(0,10),k=RPHReflect.key(date,className,subject);
      if(!out.has(k))out.set(k,{key:k,date,day,className,subject:AutoRPH.names[subject]});}
    return {ok:true,week:+new URL(location.href).searchParams.get('week'),list:[...out.values()].sort((a,b)=>a.day-b.day)};
  }
  // Kelas dan subjek sama pada hari sama dikira satu RPH, seperti kaunter Yilmu.
  function batchCards(){
    const groups=new Map();
    for(const b of buttons('RPH')){const td=b.closest('td,[role="cell"]');if(!td)continue;const t=text(td),cut=t.search(/\b(Not Saved|Saved|Last Saved|Last Submitted|Non-Reflection Submission)\b/i),key=Math.round(td.getBoundingClientRect().left)+'|'+(cut<0?t:t.slice(0,cut)),ok=cardState(t)==='submitted';groups.set(key,(groups.get(key)??true)&&ok);}
    return {total:groups.size,submitted:[...groups.values()].filter(Boolean).length};
  }
  // Cap jari jadual, untuk pastikan paparan sudah tenang sebelum bertindak.
  function signature(){return timetableCards().map(c=>c.key+c.state).join(';');}
  globalThis.ARPH_DOM={status,cards,fill,batchCards,cardSubmitted,existingRph,fixReflection,signature};
  chrome.runtime.onMessage.addListener((msg,sender,respond)=>{if(!msg?.type?.startsWith('ARPH_'))return;
    (async()=>{if(msg.type==='ARPH_PING')return {ok:true};if(msg.type==='ARPH_STATUS')return status();if(msg.type==='ARPH_OPEN'){const list=cards(),c=list[msg.index];if(!c||c.caption!==msg.caption)return {ok:false,error:'Jadual berubah. Imbas semula.'};c.btn.click();return {ok:true};}if(msg.type==='ARPH_FILL')return await fill(msg);if(msg.type==='ARPH_REFLECT')return await fillReflection(msg);if(msg.type==='ARPH_SUBMIT')return await submit(msg.url);if(msg.type==='ARPH_SESSIONS')return sessions();return {error:'Arahan tidak dikenali.'};})().then(respond).catch(e=>respond({ok:false,error:String(e.message||e)}));return true;
  });
})();

