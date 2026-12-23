const KEY='arph_batch_job';
const get=async()=> (await chrome.storage.local.get(KEY))[KEY]||null;
const ledgerKey='arph_delima_ledger';
const scope=j=>new URL(j.base).origin+'|'+new URL(j.base).searchParams.get('takwimId')+'|RPH GURU BESAR 2026';
const set=async j=>{
 const ledger=(await chrome.storage.local.get(ledgerKey))[ledgerKey]||{};
 const key=scope(j),entries=ledger[key]||{};
 for(const x of j.history||[])if(/Penghantaran berjaya|Disahkan guru/.test(x.status))entries[x.week]={...x,confirmed:true};
 for(const x of j.history||[])if(/PDF sudah masuk Drive/.test(x.status)&&!entries[x.week]?.confirmed)entries[x.week]={...x,confirmed:false,yilmuLinked:true};
 if(j.phase==='uploading'&&!entries[j.week]?.confirmed&&!entries[j.week]?.yilmuLinked)entries[j.week]={week:j.week,confirmed:false,at:new Date().toISOString()};
 ledger[key]=entries;await chrome.storage.local.set({[KEY]:j,[ledgerKey]:ledger});return j
};
// Selepas extension dikemas kini, kod lama dalam tab Yilmu yang terbuka sudah mati. Muat semula tab itu.
const wake=async id=>{try{if((await chrome.tabs.sendMessage(id,{type:'ARPH_PING'}))?.ok)return}catch{}await chrome.tabs.reload(id)};
chrome.runtime.onInstalled.addListener(async()=>{
 const j=await get();if(j?.status==='running')await set({...j,status:['uploading','submitting'].includes(j.phase)?'verify':'paused',rev:j.rev+1,detail:'Extension dikemas kini semasa kerja berjalan. Tekan Sambung atau Henti.'});
 // Borang yang sedang diedit tidak disentuh.
 for(const t of await chrome.tabs.query({url:['https://www.yilmu.com/dashboard?*','https://yilmu.com/dashboard?*']}))if(new URL(t.url).pathname==='/dashboard')await wake(t.id).catch(()=>{});
});
let chain=Promise.resolve();
chrome.runtime.onMessage.addListener((m,s,respond)=>{
 if(!m?.type?.startsWith('BATCH_'))return;
 const run=async()=>{
 const own=s.url?.startsWith(chrome.runtime.getURL('')),page=s.tab&&!own;
 let j=await get(),tab=page?s.tab.id:m.tabId;
 if(m.type==='BATCH_GET')return j&&j.tabId===tab?j:null;
 if(m.type==='BATCH_START'){
  if(page)throw Error('Mula melalui extension sahaja.');
  if(j&&['running','paused','verify'].includes(j.status)&&await chrome.tabs.get(j.tabId).catch(()=>0))throw Error('Ada kerja Pukal belum tamat. Buka tab Yilmu itu dan tekan Henti dahulu.');
  const weeks=Array.isArray(m.weeks)?[...new Set(m.weeks)].sort((a,b)=>a-b):null;
  if(weeks){if(!weeks.length||!weeks.every(Number.isInteger))throw Error('Pilih minggu dahulu.');m.start=weeks[0];m.end=weeks.at(-1);}
  const t=await chrome.tabs.get(tab),u=new URL(t.url);
  if(!/^https:\/\/(www\.)?yilmu\.com$/.test(u.origin)||u.pathname!='/dashboard'||!u.searchParams.get('takwimId'))throw Error('Buka dashboard Yilmu dan pilih takwim 2026.');
  if(!Number.isInteger(m.start)||!Number.isInteger(m.end)||m.start<1||m.end>43||m.start>m.end||m.consent!==true)throw Error('Julat atau persetujuan tidak sah.');
  j={id:crypto.randomUUID(),tabId:tab,base:u.toString(),reflection:m.reflection===true,start:m.start,end:m.end,week:m.start,mode:weeks||m.mode==='auto'?'auto':'review',...(weeks&&{weeks,pdfOnly:m.fill!==true}),status:'running',phase:'scan',rev:0,history:[],detail:'Memulakan minggu '+m.start,range:null,attempts:0};
const ledger=(await chrome.storage.local.get(ledgerKey))[ledgerKey]||{};j.known=weeks?{}:ledger[scope(j)]||{};await set(j);await wake(tab);return j;
 }
 if(!j||j.tabId!==tab)throw Error('Tiada kerja dalam tab ini.');
 if(m.type==='BATCH_PATCH'){
  if(!page||j.id!==m.id||j.rev!==m.rev||j.status!=='running')return null;
  return set({...j,...m.patch,rev:j.rev+1});
 }
 if(page)throw Error('Kawalan hanya daripada popup.');
 if(m.type==='BATCH_PAUSE'&&j.status==='running')return set({...j,status:'paused',rev:j.rev+1,detail:'Dijeda. Semak laman sebelum sambung.'});
 if(m.type==='BATCH_STOP')return set({...j,status:j.phase==='uploading'?'verify':'stopped',rev:j.rev+1,detail:j.phase==='uploading'?'Dihentikan semasa penghantaran. Sahkan status sebenar; jangan ulang upload.':'Dihentikan; tiada tindakan baharu.'});
 if(m.type==='BATCH_RESUME'&&j.status==='paused'){
  if(new URL((await chrome.tabs.get(tab)).url).pathname==='/dashboard')await wake(tab);
  if(['manual','findSave','options'].includes(j.phase)||j.detail?.includes('butang Save & Submit tidak dijumpai'))return set({...j,status:'running',phase:'manual',checkAt:null,rev:j.rev+1,detail:'Semak dan hantar draf sendiri. Buka dashboard minggu yang sama dalam tab ini. Jangan ulang penghantaran.'});
  if(['uploading','submitting'].includes(j.phase))return set({...j,status:'verify',rev:j.rev+1,detail:'Tindakan terdahulu tidak pasti. Semak halaman sebelum sambung.'});
  return set({...j,status:'running',phase:'scan',rev:j.rev+1,detail:'Menyemak semula minggu '+j.week});
 }
 if(m.type==='BATCH_CONFIRM'&&j.status==='verify'&&m.confirm===true){
  if(j.phase==='uploading'){const history=[...j.history,{week:j.week,status:'Disahkan guru',at:new Date().toISOString()}];const week=j.weeks?j.weeks.find(w=>w>j.week)??j.end+1:j.week+1;return set({...j,history,week,range:null,attempts:0,inspectOnly:false,status:j.week>=j.end?'done':'running',phase:'scan',rev:j.rev+1,detail:'Penghantaran disahkan oleh guru.'})}
  return set({...j,status:'running',phase:'scan',rev:j.rev+1,detail:'Semak semula dashboard.'});
 }
 throw Error('Arahan tidak sepadan dengan keadaan kerja.');
 };
 chain=chain.then(run).then(v=>respond({ok:true,job:v})).catch(e=>respond({ok:false,error:e.message}));return true;
});

