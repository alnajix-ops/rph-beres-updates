(() => {
const $=id=>document.getElementById(id);let tab,hold=0;
async function rpc(type,extra={}){[tab]=await chrome.tabs.query({active:true,currentWindow:true});let r=await chrome.runtime.sendMessage({type,tabId:tab.id,...extra});if(!r.ok)throw Error(r.error);return r.job}
function show(j){$('batchState').textContent=j?('Minggu '+Math.min(j.week,j.end)+' / '+j.end+', '+({running:'sedang berjalan',paused:'dijeda',verify:'perlu kau sahkan',done:'siap',stopped:'dihentikan'}[j.status]||j.status)+'\n'+j.detail):'Tiada kerja aktif.';$('batchNow').hidden=!j;$('batchForm').hidden=!!j&&['running','paused','verify'].includes(j.status);$('batchLog').replaceChildren();for(const entry of j?.history||[]){let p=document.createElement('p');p.textContent='Minggu '+entry.week+' — '+entry.status;$('batchLog').append(p)}
 $('batchStart').disabled=!!j&&['running','paused','verify'].includes(j.status);$('batchPause').disabled=j?.status!=='running';$('batchResume').disabled=j?.status!=='paused';$('batchStop').disabled=!j||['done','stopped'].includes(j.status);$('batchConfirm').hidden=j?.status!=='verify';}
async function update(){if(Date.now()<hold)return;try{show(await rpc('BATCH_GET'))}catch(e){tell(e.message)}}
function tell(t){$('batchNow').hidden=false;$('batchState').textContent=t}
function action(type,extra){return async()=>{try{hold=0;show(await rpc(type,extra?.()))}catch(e){hold=Date.now()+8000;tell(e.message)}}}
$('batchStart').onclick=async()=>{if(!$('batchConsent').checked){hold=Date.now()+8000;tell('Tandakan persetujuan dahulu.');return}
 const start=+$('batchFrom').value,end=+$('batchTo').value,mode=$('batchMode').value;if(mode==='auto'&&!confirm('Hantar RPH secara automatik bagi minggu '+start+' hingga '+end+' ke RPH GURU BESAR 2026? Semak dahulu draf dan pilih julat kecil untuk ujian.'))return;
 await action('BATCH_START',()=>({start,end,mode,reflection:$('batchReflect').checked,consent:true}))();};
$('batchPause').onclick=action('BATCH_PAUSE');$('batchResume').onclick=action('BATCH_RESUME');$('batchStop').onclick=action('BATCH_STOP');
$('batchConfirm').onclick=async()=>{if(confirm('Aku telah menyemak status sebenar di Yilmu / DELIMa. Teruskan proses?'))await action('BATCH_CONFIRM',()=>({confirm:true}))()};
// Julat asal: minggu yang belum lengkap pada semakan terakhir.
chrome.storage.local.get(AUDIT_KEY).then(s=>{const w=Object.entries(s[AUDIT_KEY]?.y||{}).filter(([,y])=>y.ok&&y.total&&y.submitted<y.total).map(([w])=>+w);if(w.length){$('batchFrom').value=Math.min(...w);$('batchTo').value=Math.max(...w)}});
setInterval(update,1200);update();
})();
