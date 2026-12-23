(() => {
const names={bm:'Bahasa Melayu',pj:'Pendidikan Jasmani',pk:'Pendidikan Kesihatan'};
function weekFor(date){return Object.entries(RPH_BANK).find(([k,v])=>date>=v.start&&date<=v.end)}
function options(subject,date){const w=weekFor(date);return w?.[1]?.[subject]||[]}
function defaultChoice(subject,date){const opts=options(subject,date);if(subject!=='bm'||!opts.length)return 0;const day=new Date(date+'T12:00:00Z').getUTCDay();return Math.max(0,Math.min(opts.length-1,day-1))}
function bmContent(r){
 const sp=r.pairs[0][1], code=sp.match(/^\d/)?.[0], title=r.title;
 const topic=sp.replace(/^\d+\.\d+\.\d+\s*/,'').replace(/\s*\(\w+\)\s*/g,'; ').replace(/[.; ]+$/,'');
 let obj,main,end;
 if(code==='1'){
 obj='memberikan respons tepat kepada sekurang-kurangnya tiga daripada empat tugasan mendengar dan bertutur berdasarkan fokus '+topic.toLowerCase().replace(/^mendengar[^:]*:/,'')+'.';
 main='Guru membacakan atau memperdengarkan bahan “'+title+'”. Murid mendengar dua kali, mencatat kata kunci dan menjawab empat soalan/arahan lisan berpandukan standard. Murid berpasangan menyemak respons dengan merujuk bahan; guru membetulkan sebutan dan respons.';
 end='Murid memberikan satu respons lisan secara individu; guru merumuskan cara mendengar dan bertutur dengan tepat.';
 }else if(code==='2'){
 obj='membaca bahan berkaitan tajuk dengan sebutan sesuai dan menjawab sekurang-kurangnya tiga daripada empat tugasan kefahaman mengikut fokus: '+topic+'.';
 main='Murid membaca bahan “'+title+'” secara senyap dan bergilir. Guru membimbing murid meneliti fokus SP (kosa kata, maklumat, idea, atau bentuk teks yang dinyatakan). Secara berpasangan, murid menjawab empat tugasan berpandukan bahan dan menunjukkan bukti jawapan.';
 end='Murid berkongsi satu dapatan daripada bahan dan melengkapkan tiket keluar.';
 }else if(code==='3'){
 obj='menghasilkan satu hasil tulisan mengikut fokus SP: '+topic+', dengan sekurang-kurangnya tiga daripada empat kriteria guru dipenuhi (ketepatan, kejelasan, lengkap dan kekemasan).';
 main='Guru memodelkan satu contoh hasil tulisan berdasarkan “'+title+'” dan fokus SP. Murid mengenal pasti ciri contoh, membuat latihan berpandu, kemudian menghasilkan tulisan secara individu. Pasangan menyemak berdasarkan empat kriteria dan murid membetulkan hasil.';
 end='Murid mempamerkan satu hasil tulisan dan menyatakan pembetulan yang dibuat.';
 }else if(code==='4'){
 obj='menghasilkan atau mempersembahkan satu tugasan seni bahasa menepati fokus: '+topic+', memenuhi tiga daripada empat kriteria (isi, bahasa, penyampaian dan kerjasama).';
 main='Guru memperkenalkan bahan seni bahasa “'+title+'” dan menunjukkan contoh mengikut fokus SP. Kumpulan kecil meneroka maksud, berlatih atau menghasilkan karya berpandu, kemudian mempersembahkan hasil. Guru dan rakan memberi maklum balas.';
 end='Murid berkongsi satu ungkapan atau unsur bahasa yang menarik dan menilai hasil.';
 }else{
 obj='menggunakan unsur tatabahasa mengikut fokus '+topic+' dengan betul dalam sekurang-kurangnya empat daripada lima item latihan.';
 main='Guru memperkenalkan fokus tatabahasa melalui petikan “'+title+'”. Murid mengesan contoh dalam konteks, mengelaskan atau menjelaskan fungsi unsur bahasa, kemudian melengkapkan lima item dan membina ayat yang sesuai. Rakan menyemak jawapan sebelum pembetulan guru.';
 end='Murid menjawab dua item lisan sebagai pengukuhan dan guru merumuskan peraturan bahasa.';
 }
 return {obj,main,end,intro:'Guru memperkenalkan “'+title+'” melalui bahan rangsangan dan mengaitkan pengalaman murid dengan fokus pembelajaran.',aids:r.aids+'; buku teks/aktiviti, kad tugasan, lembaran semakan.',eval:'Soal jawab, pemerhatian dan semakan hasil tugasan.'};
}
const pkTask={
'1.1.1':['menyatakan sekurang-kurangnya empat istilah anggota seksual dengan tepat','Murid memadankan istilah anatomi dengan bahan pendidikan yang sesuai umur dan dibimbing guru. Tekankan privasi, hormat dan hak menjaga tubuh; tiada pendedahan tubuh.'],
'1.1.2':['menyatakan dua peraturan menjaga kehormatan diri dan menunjukkan satu respons selamat','Kad situasi privasi; murid memilih tindakan selamat, berlatih berkata tidak, menjauh dan mendapatkan bantuan orang dewasa dipercayai.'],
'1.1.3':['menjelaskan dua kesan pelanggaran batas tubuh dan satu saluran bantuan','Murid menilai situasi rekaan, mengenal pasti tindakan tidak selamat dan menyusun langkah mendapatkan bantuan tanpa menyalahkan mangsa.'],
'2.1.1':['menunjukkan dua cara menolak pelawaan merokok secara tegas','Main peranan pelawaan rekaan: murid berlatih menolak, menjauh dan mencari orang dewasa dipercayai.'],
'2.1.2':['menjelaskan dua kesan bahaya merokok kepada diri dan persekitaran','Murid mengelaskan kad kesan kepada diri dan persekitaran; bina peta sebab dan akibat.'],
'2.1.3':['mencadangkan tiga cara mengelakkan asap rokok orang lain','Murid menilai situasi tempat awam dan rumah, memilih tindakan selamat serta menghasilkan kad nasihat kepada rakan.'],
'3.1.1':['menerangkan maksud keyakinan diri dan dua contoh tingkah laku positif','Murid meneliti watak dalam kad situasi, mengenal pasti tingkah laku yakin dan memberikan contoh harian.'],
'3.1.2':['menunjukkan dua cara meningkatkan keyakinan diri','Murid berlatih memperkenalkan diri dan menyampaikan idea ringkas dalam pasangan; rakan memberi sokongan positif.'],
'3.1.3':['mencadangkan tiga amalan positif untuk meningkatkan keyakinan diri','Murid membina peta amalan positif dan memilih satu matlamat kecil untuk dilatih.'],
'4.1.1':['membezakan dua contoh batas sentuhan dan mengenal pasti orang dewasa dipercayai','Guru membincangkan situasi rekaan sesuai umur; murid mengelaskan tindakan yang menghormati batas tubuh dan tindakan yang memerlukan bantuan.'],
'4.1.2':['menunjukkan langkah berkata tidak, menjauh dan melapor dalam situasi rekaan','Main peranan menggunakan dialog sahaja tanpa sentuhan; murid berlatih berkata tidak dan mencari bantuan.'],
'4.1.3':['menjelaskan dua kesan pelanggaran batas sentuhan dan satu langkah bantuan','Murid mengkaji kad situasi tanpa butiran peribadi, membincangkan kesan dan membina pelan mendapatkan bantuan; tegaskan mangsa tidak bersalah.'],
'5.1.1':['menerangkan maksud konflik dan dua contoh konflik harian','Murid membandingkan kad situasi perselisihan dan kerjasama, kemudian menerangkan konsep konflik.'],
'5.1.2':['mengenal pasti tiga tanda konflik dalam situasi rekaan','Murid meneliti dialog ringkas, mengesan tanda konflik dan mencadangkan cara bertenang.'],
'5.1.3':['mencadangkan dua cara mengurus konflik secara berhemah','Kumpulan meneliti kad konflik adik-beradik dan rakan sebaya, berlakon dialog menghormati pihak lain dan menjelaskan sebab pilihan.'],
'6.1.1':['menyatakan dua penyakit bawaan nyamuk dan dua langkah pencegahan','Murid menggunakan bahan bergambar untuk membezakan denggi dan malaria serta menghasilkan peta maklumat.'],
'6.1.2':['menyenaraikan tiga tindakan mencegah pembiakan nyamuk','Murid memeriksa gambar kawasan bertakung, menanda lokasi berisiko dan memilih tindakan pencegahan selamat.'],
'6.1.3':['menghasilkan satu poster dengan sekurang-kurangnya tiga mesej pencegahan','Kumpulan menyediakan poster pencegahan denggi dan malaria, mempersembahkan dan menyemak ketepatan mesej.'],
'7.1.1':['menerangkan maksud ancaman sekeliling dan dua contoh','Murid mengelaskan kad situasi selamat dan berisiko, membincangkan sebab dan cara mendapatkan bantuan.'],
'7.1.2':['mengenal pasti tiga keadaan persekitaran berisiko','Murid meneliti ilustrasi persekitaran, menanda risiko dan berkongsi langkah melindungi diri.'],
'7.1.3':['menunjukkan tiga langkah mengelakkan ancaman dalam situasi rekaan','Main peranan tanpa sentuhan: berhenti, menjauh ke tempat selamat dan meminta bantuan orang dewasa dipercayai.'],
'7.1.4':['mencadangkan tiga cara mengelakkan situasi berbahaya','Kumpulan membina peta tindakan berdasarkan situasi di rumah, sekolah dan tempat awam.'],
'8.1.1':['menamakan tiga jenis snek berkhasiat','Murid mengelaskan gambar snek berdasarkan pelbagai pilihan yang menyokong pemakanan seimbang.'],
'8.1.2':['menerangkan dua kepentingan snek berkhasiat','Murid memadankan gambar snek dengan fungsi pemakanan dan berkongsi pilihan tanpa menilai tubuh atau berat badan.'],
'8.1.3':['memilih dua contoh snek berkhasiat dengan alasan yang sesuai','Murid membandingkan pilihan snek rekaan dan menerangkan sebab berdasarkan variasi serta kandungan nutrien.'],
'8.1.4':['membandingkan dua contoh label snek dan memberikan dua alasan pilihan','Murid membaca label contoh bagi gula, garam dan lemak, kemudian membincangkan pilihan yang pelbagai dan seimbang tanpa mengehadkan makan.'],
'9.1.1':['menamakan tiga jenis kecederaan ringan','Murid memadankan kad gambar kecederaan dan istilah sesuai; bincangkan kepentingan melapor kepada guru.'],
'9.1.2':['menerangkan dua perbezaan kecederaan ringan berdasarkan kad situasi','Kumpulan mengelaskan contoh kecederaan dan mengenal pasti bila perlu meminta bantuan.'],
'9.1.3':['menyatakan dua langkah bantu mula asas dan bila mendapatkan bantuan','Guru menerangkan langkah selamat berpandukan panduan sekolah; murid menyusun kad urutan dan tahu bila memanggil orang dewasa.'],
'9.1.4':['menunjukkan urutan meminta bantuan dan demonstrasi bantu mula mudah dengan bimbingan guru','Guru menunjukkan penggunaan bahan bantu mula pada patung atau simulasi; murid berlatih di bawah pengawasan, tanpa merawat kecederaan sebenar.']
};
function getPlan(subject,date,minutes,choice){
 const w=weekFor(date), opts=options(subject,date);if(!w||!opts.length||!Number.isFinite(minutes)||minutes<20||minutes>180)return null;
 const index=Number.isInteger(choice)&&choice>=0&&choice<opts.length?choice:defaultChoice(subject,date);
 const r=opts[index];let c;
 if(subject==='bm')c=bmContent(r);
 if(subject==='pj')c={obj:r.obj,main:r.main,intro:'Guru memeriksa ruang dan alatan, menerangkan peraturan keselamatan, dan membimbing pemanasan sesuai aktiviti.',end:'Penyejukan badan yang sesuai, maklum balas teknik dan rumusan keselamatan.',aids:r.aids,eval:'Pemerhatian teknik menggunakan senarai semak dan soal jawab.'};
 if(subject==='pk'){
 const code=r.pairs[0][1].match(/^\d+\.\d+\.\d+/)?.[0];const t=pkTask[code];if(!t)return null;
 c={obj:t[0],main:t[1],intro:'Guru memperkenalkan situasi berkaitan '+r.theme.toLowerCase()+' dan menyoal pengetahuan sedia ada.',end:'Murid menyatakan satu langkah atau maklumat penting melalui tiket keluar.',aids:r.aids,eval:'Pemerhatian, soal jawab, kad respons dan hasil kerja.'};
 }
 const intro=minutes<=30?5:10,close=minutes<=30?5:10;
 return {subject:names[subject],sourceWeek:Number(w[0]),date,minutes,title:r.title,pairs:r.pairs,warning:r.warning||'',sourcePage:r.page,fields:{theme:r.theme+'\nTajuk: '+r.title,objective:'Pada akhir PdP, murid dapat '+c.obj+'.',criteria:'Murid berjaya apabila dapat '+c.obj+'.',activity:'Set induksi ('+intro+' minit): '+c.intro+'\nAktiviti utama ('+(minutes-intro-close)+' minit): '+c.main+'\nPenutup ('+close+' minit): '+c.end,values:subject==='pj'?'Disiplin, kerjasama, tanggungjawab.':'Hormat-menghormati, kerjasama, tanggungjawab.',emk:subject==='pj'?'Kreativiti dan inovasi; nilai murni.':'Bahasa; nilai murni.',evalTool:subject==='pj'?'Senarai semak perlakuan.':'Senarai semak dan hasil kerja murid.',evalMethod:c.eval,pak21:'Komunikasi dan kolaborasi; pemikiran kritis.',aids:c.aids}};
}
globalThis.AutoRPH={getPlan,names,options,defaultChoice,weekFor};
})();

AutoRPH.followUp=(subject,plan)=>{
 const sp=String(plan.pairs?.[0]?.[1]||'');
 const bm=/menulis|tulisan/i.test(sp)?'Semak bentuk dan jarak huruf pada hasil tulisan murid. Beri latihan berpandu sebelum murid menulis contoh baharu secara kendiri.':/membaca/i.test(sp)?'Semak bacaan individu dan bimbing murid membaca semula bahagian yang sukar secara berpasangan.':'Gunakan contoh jawapan untuk membimbing murid yang memerlukan bantuan. Minta murid mencuba semula dengan contoh baharu.';
 return 'Tindakan susulan bagi tajuk '+plan.title+': '+({bm,pj:'Perhatikan teknik pergerakan semasa latihan berpasangan. Tunjukkan semula langkah yang perlu diperbaiki sebelum murid mencuba pada aras yang sesuai.',pk:'Gunakan situasi harian untuk menilai pilihan tindakan murid. Bimbing murid menjelaskan sebab pilihan mereka dan cuba situasi lain.'})[subject];
};
