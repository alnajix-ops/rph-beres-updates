(() => {
const D=globalThis.ARPH_DOM,C=BatchCore;
const send=m=>chrome.runtime.sendMessage(m);
let calm='',busy=false,phaseTime=0,lastKey='',startAt=Date.now();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const body=()=>document.body.innerText;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
const labels=(s)=>[...document.querySelectorAll('button,[role=button],a,div,span,p,h2,h3,label')].filter(e=>visible(e)&&clean(e.innerText||e.textContent)===s&&!Array.from(e.children).some(c=>clean(c.innerText||c.textContent)===s));
function target(e){return e?.closest('button,[role=button],a,label,[role=radio],[role=option]')||e?.closest('[class*="cursor-pointer"]')||e}
function dialog(heading){
 const hits=[...document.querySelectorAll('[role=dialog],dialog[open]')].filter(e=>visible(e)&&clean(e.innerText).includes(heading));
 return hits.find(e=>!hits.some(c=>c!==e&&e.contains(c)))||null;
}
function courseDialog(){return dialog('Choose a class')||dialog('Pick the Google Classroom class to upload this RPH to')}
function actionButtons(root){return [...(root||document).querySelectorAll('button,[role=button]')].filter(e=>visible(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true')}
function labelMatch(e,s,extra=''){
 const lines=String(e.innerText||'').split(/\n/).map(clean).filter(Boolean);
 const full=clean(e.innerText);
 return [e.title,e.getAttribute('aria-label'),full].some(x=>clean(x)===s)||lines.includes(s)&&(!extra||lines.includes(extra))||extra&&full===s+' '+extra||
 [...e.querySelectorAll('[title],[aria-label],h1,h2,h3,h4,h5,span,p,div')].some(c=>[c.title,c.getAttribute('aria-label'),c.innerText].some(x=>clean(x)===s));
}
function oneButton(root,s,extra){const list=actionButtons(root).filter(e=>labelMatch(e,s,extra));return list.length===1?list[0]:null}
let selectionProof=null;
document.addEventListener('click',e=>{if(e.isTrusted&&selectionProof?.root.contains(e.target))selectionProof=null;},true);
function uploadFooter(root){const hits=root?[...root.querySelectorAll('button,[role=button]')].filter(e=>visible(e)&&['Upload to Delima','Go To Assignment'].includes(clean(e.innerText))):[];return hits.length===1?hits[0]:null}
function enabled(e){return visible(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'}
function selectedMarker(row){return !!row&&[row,...row.querySelectorAll('[aria-selected],[aria-pressed],[aria-checked],[data-state],[class*="border-blue-"],[class*="border-primary"],svg')].some(e=>e.getAttribute('aria-selected')==='true'||e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-checked')==='true'||e.getAttribute('data-state')==='checked'||/(?:^|\s)ring-\[#1a73e8\]|\bborder-blue-(?:400|500|600)\b|\bborder-primary\b|\blucide-(?:circle-check|check-circle)(?:-big)?\b/.test(e.getAttribute('class')||''))}
function assignmentButton(root,j){const rows=actionButtons(root).filter(e=>C.matches(clean(e.innerText||e.getAttribute('aria-label')),j.week,j.range));return rows.length===1?rows[0]:null}
function unique(s){const a=[...new Set(labels(s).map(target))];return a.length===1?a[0]:null}
function click(e){if(!visible(e)||e.disabled||e.getAttribute('aria-disabled')==='true')throw Error('Butang tidak tersedia.');e.click()}
function dash(j){const url=new URL(j.base);url.searchParams.set('week',j.week);return url}
function atDash(j){const u=new URL(location.href),v=dash(j);return u.pathname==='/dashboard'&&u.searchParams.get('week')===String(j.week)&&u.searchParams.get('takwimId')===v.searchParams.get('takwimId')}
async function patch(j,p){let r=await send({type:'BATCH_PATCH',id:j.id,rev:j.rev,patch:p});return r.ok?r.job:null}
async function advance(j,status){const week=j.weeks?j.weeks.find(w=>w>j.week)??j.end+1:j.week+1;let history=[...j.history,{week:j.week,status,at:new Date().toISOString()}];await patch(j,{history,week,phase:'scan',range:null,attempts:0,resetSelection:false,inspectOnly:false,status:j.week>=j.end?'done':'running',detail:'Minggu '+j.week+': '+status+(j.week>=j.end?'. Buka laporan dan tekan Hantar semua.':'. Teruskan minggu berikutnya.')});}
async function pause(j,detail,verify=false){await patch(j,{status:verify?'verify':'paused',detail});}
function waitExpired(ms=18000){return Date.now()-phaseTime>ms}
async function doTick(){
 if(busy)return;busy=true;let j;
 try{
  const res=await send({type:'BATCH_GET'});j=res.job;if(!j||j.status!=='running')return;
  const key=j.id+':'+j.rev+':'+j.phase;if(key!==lastKey){lastKey=key;phaseTime=Date.now();}
  if(Date.now()-startAt<1600)return;
  if(j.phase==='scan'){ if(j.known?.[j.week]?.confirmed)return advance(j,'Langkau: penghantaran terdahulu disahkan'); if(j.known?.[j.week]?.yilmuLinked)return advance(j,'Langkau: PDF sudah masuk Drive; belum Turn in'); if(j.known?.[j.week]&&!j.known[j.week].confirmed&&!j.inspectOnly)return patch(j,{inspectOnly:true,detail:'Menyemak percubaan terdahulu tanpa upload ulang.'});
   if(!atDash(j)){location.assign(dash(j));return;}
   const range=C.dashboardRange(body(),j.week),counts=C.counts(body());if(!range||!counts){if(waitExpired())await pause(j,'Tak dapat sahkan minggu atau jumlah sesi. Semak dashboard.');return}
   if(!range.start.startsWith('2026-')||!range.end.startsWith('2026-'))return pause(j,'Takwim bukan 2026.');
   // Yilmu memaparkan data minggu lain sekejap. Tunggu dua bacaan berturut-turut yang sama.
   const now=j.week+'|'+range.start+'|'+counts.done+'/'+counts.total+'|'+D.signature();if(now!==calm){calm=now;return}
   const list=D.cards();
   if(list.length&&j.pdfOnly)return advance(j,'Dilangkau: ada RPH belum submit');
   if(list.some(c=>c.state==='empty')&&![0,1,2,3,4].some(d=>AutoRPH.weekFor(new Date(Date.parse(range.start)+d*864e5).toISOString().slice(0,10))))return advance(j,'Dilangkau: RPT tiada data untuk minggu ini. Isi sendiri di Yilmu');
   if(list.length){
    if(j.attempts>=counts.total+1)return pause(j,'Bilangan cubaan melebihi jumlah sesi. Semak rekod.');
    const x=list[0];const next=await patch(j,{range,phase:'opening',attempts:j.attempts+1,cardKey:x.key,cardState:x.state,priorDone:counts.done,priorTotal:counts.total,checkAt:null,detail:'Membuka '+x.caption});if(next)click(x.btn);return;
   }
   if(counts.total===0)return advance(j,'Tiada sesi PdP');
   if(!counts.complete&&j.pdfOnly)return advance(j,'Dilangkau: Yilmu belum lengkap');
   if(!counts.complete)return pause(j,'Masih ada sesi belum Submitted atau kad tidak dapat dipetakan.');
   // Each visible RPH cell must show Last Submitted, not merely saved.
   const verification=D.batchCards();
   if(verification.total!==counts.total||verification.submitted!==counts.total)return pause(j,'Kaunter penuh tetapi status Submitted setiap kad belum dapat disahkan.');
   if(dialog('Choose an assignment')&&body().includes('Week '+j.week+' RPH Preview'))return patch(j,{range,phase:'assignment',detail:'Menyambung pilihan tugasan.'});
   if(courseDialog()&&body().includes('Week '+j.week+' RPH Preview'))return patch(j,{range,phase:'course',detail:'Menyambung pilihan kelas.'});
   if(body().includes('Week '+j.week+' RPH Preview'))return patch(j,{range,phase:'preview',detail:'Menyambung pratonton.'});
   const print=unique('Print Week');if(!print){if(waitExpired())return pause(j,'Print Week tidak ditemui.');return}
   const next=await patch(j,{range,phase:'preview',detail:'Minggu lengkap. Membuka Print Week.'});if(next)click(print);return;
  }
  if(j.phase==='opening'){
   const current=D.status();if(current.mode!=='editor'||!current.ready){if(waitExpired())return pause(j,'Borang belum dapat dikenal pasti.');return}
   const x=current.info;if(!x.date||x.date<j.range.start||x.date>j.range.end||+x.week!==j.week)return pause(j,'Tarikh editor tidak sepadan dengan minggu.');
   if(j.cardKey){const [, , cls,subject]=j.cardKey.split('|');if(clean(x.className).toLowerCase()!==cls||x.subject!==subject)return pause(j,'Kelas atau subjek editor tidak sepadan dengan kad.');}
   // Draf sedia ada dihantar seperti asal. Hanya refleksi kosong atau baris 0/0 dibetulkan jika pilihan ditanda.
   if(j.cardState==='draft'||D.existingRph()){
    if(!D.existingRph()){if(waitExpired(9000))return pause(j,'Draf ini tiada objektif atau aktiviti. Lengkapkan di Yilmu dahulu.');return}
    if(j.reflection){const f=await D.fixReflection();if(!f.ok)return pause(j,f.error);}
    return patch(j,{phase:j.mode==='auto'?'findSave':'manual',editor:x.url,detail:j.mode==='auto'?'RPH sudah berisi. Terus Save and Submit.':'RPH telah diisi. Kekalkan isi asal, semak dan hantar sendiri.'});
   }
   const plan=AutoRPH.getPlan(x.subject,x.date,x.minutes,AutoRPH.defaultChoice(x.subject,x.date));if(!plan||plan.warning)return pause(j,'Tiada draf disahkan atau SK/SP perlu semak: '+(plan?.warning||x.date));
   const next=await patch(j,{phase:'filling',detail:'Mengisi '+x.className+' '+plan.title});if(!next)return;
   const result=await D.fill({url:x.url,choice:AutoRPH.defaultChoice(x.subject,x.date),standards:true,reflection:j.reflection});
   if(!result.ok||!result.skippedExisting&&(result.missing.length||(result.standards.verified??result.standards.added)!==plan.pairs.length))return pause(next,'Pengisian tidak lengkap. '+(result.error||result.missing.join(', ')||result.standards.note));
   if(location.href!==x.url)return pause(next,'Borang berubah. Semak draf dahulu.');
   return patch(next,{phase:next.mode==='auto'?'findSave':'manual',editor:x.url,detail:next.mode==='auto'?'Mencari butang penghantaran…':'Semak draf dan hantar sendiri di Yilmu. Kembali ke dashboard minggu ini dalam tab sama. Proses bersambung apabila kiraan meningkat.'});
  }
  if(j.phase==='manual'){
   if(atDash(j)){
    const c=C.counts(body()),r=C.dashboardRange(body(),j.week);
    if(c&&r&&r.start===j.range.start&&r.end===j.range.end&&c.total===j.priorTotal&&(j.cardKey?D.cardSubmitted(j.cardKey):c.done===j.priorDone+1))
      return patch(j,{phase:'scan',detail:'Kiraan bertambah. Menyemak sesi seterusnya.'});
    if(!j.checkAt)return patch(j,{checkAt:Date.now(),detail:'Menunggu kiraan dashboard berubah…'});
    if(Date.now()-j.checkAt>20000)return pause(j,'Kiraan belum sepadan. Semak status RPH dan muat semula dashboard sebelum Sambung.');
   }
   return;
  }
  if(['findSave','options'].includes(j.phase)){
   if(j.mode!=='auto'||location.href!==j.editor||D.status().mode!=='editor')return pause(j,'Semak borang sebelum meneruskan.');
   const menu=/^Save Options$/im.test(body().trim())&&/Save without Reflection/i.test(body())&&/Save for myself/i.test(body());
   if(!menu){
    if(j.phase==='findSave'){
     const open=unique('Save');
     if(open&&!open.disabled&&open.getAttribute('aria-disabled')!=='true'){
      const token=await patch(j,{phase:'options',detail:'Membuka Save Options...'});
      if(token&&location.href===j.editor)click(open);
      return;
     }
    }
    if(waitExpired(8000))return patch(j,{phase:'manual',detail:'Semak draf dan pilih Save > Save and Submit sendiri. Kembali ke dashboard minggu ini.'});
    return;
   }
   if(location.href!==j.editor||D.status().mode!=='editor')return pause(j,'Borang berubah. Semak status sebelum sambung.');
   const buttons=[...new Set(['Save and Submit','Save & Submit'].flatMap(s=>labels(s).map(target)))];
   const save=buttons[0];
   if(buttons.length!==1||save.disabled||save.getAttribute('aria-disabled')==='true'){
    if(waitExpired(8000))return patch(j,{phase:'manual',detail:'Butang hantar tidak jelas. Semak dan hantar sendiri di Yilmu. Kembali ke dashboard minggu ini dalam tab sama untuk teruskan secara automatik.'});
    return;
   }
   const next=j;
   
   const pending=await patch(next,{phase:'submitting',detail:'Menekan Save and Submit. Tunggu pengesahan dashboard.'});if(pending&&location.href===j.editor)click(save);return;
  }
  if(j.phase==='filling'){return pause(j,'Pengisian terputus. Semak draf secara manual.');}
  if(j.phase==='submitting'){
   if(location.pathname==='/dashboard'&&!atDash(j)){location.assign(dash(j));return}
   const counts=atDash(j)&&C.counts(body());if(counts&&counts.total===j.priorTotal&&(j.cardKey?D.cardSubmitted(j.cardKey):counts.done>j.priorDone)){await patch(j,{phase:'scan',detail:'Sesi dihantar; menyemak sesi seterusnya.'});return}
   if(waitExpired(28000))return pause(j,'Status Save and Submit belum jelas. Semak dan sambung secara manual.',true);return;
  }
  if(j.phase==='preview'){
   if(!body().includes('Week '+j.week+' RPH Preview')){if(waitExpired())return pause(j,'Pratonton minggu tidak disahkan.');return}
   if(dialog('Choose an assignment'))return patch(j,{phase:'assignment',detail:'Senarai tugasan terbuka.'});
   if(courseDialog())return patch(j,{phase:'course',detail:'Senarai kelas terbuka.'});
   const root=dialog('Week '+j.week+' RPH Preview')||document;
   const button=oneButton(root,'Upload to Delima','Share to Google Classroom');if(!button){if(waitExpired())return pause(j,'Upload to Delima tidak ditemui.');return}
   let next=await patch(j,{phase:'course',detail:'Memilih kelas DELIMa.'});if(next)click(button);return;
  }
  if(j.phase==='course'){
   const root=courseDialog();
   const e=root&&oneButton(root,'RPH GURU BESAR 2026','R');if(!root||!e){if(waitExpired())return pause(j,'Kelas RPH GURU BESAR 2026 tidak ditemui. Semak sambungan DELIMa.');return}
   const next=await patch(j,{phase:'assignment',detail:'Memadankan nombor minggu dan tarikh.'});if(next)click(e);return;
  }
  if(j.phase==='assignment'){
   if(!body().includes('Choose an assignment')||!body().includes('RPH GURU BESAR 2026')){if(waitExpired())return pause(j,'Senarai tugasan belum tersedia.');return}
   const root=dialog('Choose an assignment');
   const row=root&&assignmentButton(root,j);
   if(!row){if(waitExpired(30000))return pause(j,'Tugasan mingguan dan tarikh tidak sepadan / tidak unik.');return}
   if(/turned in|already submitted|submitted|telah dihantar/i.test(clean(row.innerText||row.textContent)))return pause(j,'Tugasan mungkin sudah dihantar. Sahkan Google Classroom dahulu.');
   const footer=uploadFooter(root);
   if(!footer){if(waitExpired())return pause(j,'Butang Upload to Delima belum ditemui dalam dialog tugasan.');return}
   if(enabled(footer)&&!selectedMarker(row)&&clean(footer.innerText)!=='Go To Assignment'){
    // Open a fresh choice so the only action enabling Upload is selection of the exact matched assignment.
    if(j.resetSelection){return pause(j,'Pilihan sedia ada tidak dapat dipastikan. Semak pilihan minggu dan penghantaran.');}
    const backs=actionButtons(root).filter(e=>clean(e.innerText)==='Back');
    if(backs.length!==1)return pause(j,'Tidak dapat menetapkan semula pilihan tugasan.');
    const next=await patch(j,{phase:'course',resetSelection:true,detail:'Membuka semula senarai untuk mengesahkan pilihan.'});if(next)click(backs[0]);return;
   }
   const wasDisabled=!enabled(footer)&&clean(footer.innerText)==='Upload to Delima';
   const next=await patch(j,{phase:'selected',detail:'Tugasan minggu '+j.week+' sepadan dengan '+j.range.start+' hingga '+j.range.end});
   if(next){selectionProof=wasDisabled?{root,job:j.id,week:j.week,rev:next.rev}:null;click(row)}return;
  }
  if(j.phase==='selected'){
   if(!body().includes('Choose an assignment')||!body().includes('RPH GURU BESAR 2026'))return pause(j,'Pilihan kelas berubah.');
   // Exact selected element required; if UI does not expose selection, hand off instead of guessing.
   const root=dialog('Choose an assignment'),row=root&&assignmentButton(root,j);
   const footer=uploadFooter(root);
   const confirmed=!!row&&!!root&&(selectedMarker(row)||!!selectionProof&&selectionProof.root===root&&selectionProof.job===j.id&&selectionProof.week===j.week&&selectionProof.rev===j.rev&&enabled(footer));
   if(!confirmed||!enabled(footer)||clean(footer.innerText)==='Go To Assignment'&&!selectedMarker(row)&&!selectionProof){if(waitExpired())return pause(j,!confirmed?'Pilihan minggu belum disahkan.':'Butang Upload to Delima masih tidak aktif.');return}
   if(clean(footer.innerText)==='Go To Assignment')return advance(j,'PDF sudah masuk Drive; belum Turn in');
   if(j.inspectOnly)return patch(j,{phase:'uploading',status:'verify',detail:'Percubaan terdahulu belum disahkan dan pilihan masih Upload. Semak Classroom; jangan ulang upload automatik.'});
   const submit=[footer];
   if(j.mode==='review')return patch(j,{phase:'uploading',status:'verify',detail:'Tugasan tepat. Hantar sendiri, sahkan benar-benar berjaya di DELIMa, kemudian klik Sahkan status sebenar.'});
   // Record ambiguous-to-retry state BEFORE clicking, to avoid repeat uploads.
   const next=await patch(j,{phase:'uploading',detail:'Menghantar PDF ke tugasan yang sepadan.'});if(next)click(submit[0]);return;
  }
  if(j.phase==='uploading'){
   const root=dialog('Choose an assignment'),row=root&&assignmentButton(root,j),footer=uploadFooter(root);
   const correct=!!row&&body().includes('RPH GURU BESAR 2026')&&(selectedMarker(row)||!!selectionProof&&selectionProof.root===root&&selectionProof.job===j.id&&selectionProof.week===j.week);
   if(correct&&enabled(footer)&&clean(footer.innerText)==='Go To Assignment')return advance(j,'PDF sudah masuk Drive; belum Turn in');
   const alerts=[...document.querySelectorAll('[role=alert],[role=status],[data-sonner-toast]')].filter(visible).map(e=>clean(e.innerText||e.textContent)).join(' ');
   if(/(?:successfully uploaded to delima|uploaded to delima successfully|berjaya dihantar ke delima|successfully uploaded to google classroom)/i.test(alerts))return advance(j,'PDF sudah masuk Drive; belum Turn in');
   if(/failed|gagal|error/i.test(alerts)||waitExpired(90000))return pause(j,'Penghantaran tidak dapat disahkan. Semak DELIMa / Classroom sebelum menanda berjaya. Jangan cuba hantar dua kali.',true);
  }
 }catch(e){try{const now=(await send({type:'BATCH_GET'})).job;if(now?.status==='running')await pause(now,'Ralat automasi: '+e.message,['submitting','uploading'].includes(now.phase));}catch{}}finally{busy=false}
}
setInterval(doTick,1000);doTick();
})();


