RPH BERES v0.6 (dahulu Auto RPH)
RPT SKBSP 2026 • Tahun 3 • Bahasa Melayu, Pendidikan Jasmani, Pendidikan Kesihatan

PASANG
1. Ekstrak ZIP ke folder tetap pada komputer.
2. Buka chrome://extensions dalam Chrome.
3. Hidupkan Developer mode, tekan Load unpacked, pilih folder yang mengandungi manifest.json.
4. Jika versi 0.1 dipasang, nyahaktifkannya dahulu supaya tidak bertindih.
5. Buka/muat semula Yilmu. Pin Auto RPH melalui ikon Extensions jika mahu.

GUNA
1. Pilih minggu di Yilmu, buka RPH kosong dan klik extension.
2. Semak tarikh, kelas, subjek, tempoh, minggu RPT dan fokus SK/SP.
3. BM dan PK mempunyai pilihan fokus apabila beberapa topik tersedia; default berdasarkan hari atau urutan RPT. Jika RPT menggabungkan beberapa minggu, pilihan kandungan sama boleh digunakan sebagai pengukuhan; guru memilih mengikut kemajuan sebenar.
4. Klik Isi draf RPH. Semak ruangan yang dilaporkan dan semua kandungan sebelum Save & Submit secara manual.
5. Refleksi perlu diisi guru berdasarkan PdP sebenar.

SKOP & HAD
- 40 minggu pengajaran RPT, 19 Jan hingga 4 Dis 2026. Tarikh di luar julat RPT termasuk cuti penggal tidak dijana. Cuti peristiwa/cuti umum dalam minggu perlu disemak guru.
- Sumber: RPT BM THN 3 (SK) 2026.pdf, RPT PJ TAHUN 3 SKBSP 2026.pdf, RPT PK TAHUN 3 SKBSP 2026.pdf.
- Bank tajuk dan standard disimpan secara lokal; BM menggunakan templat mengikut kemahiran, PJ mempunyai fokus utama dan aktiviti khusus mingguan, PK menggunakan fokus dan aktiviti berdasarkan SP. Tidak semua SP PJ dalam RPT dimasukkan dalam satu sesi.
- RPT boleh mempunyai kesilapan ejaan, kod atau teks; bandingkan draf dengan RPT/DSKP sebelum simpan. Jangan anggap semua standard atau aktiviti yang dijana telah disahkan oleh sekolah.
- Tiada API, akaun AI, kos token, atau pengumpulan kata laluan.
- Isi draf satu sesi pada satu masa. Tidak menekan Save, Submit, Delete, Submit All atau Upload to DELIMa. Automasi DELIMa ditangguh sehingga integrasi dijelaskan admin.
- RPH yang dikesan mempunyai isi sedia ada tidak ditimpa. Jika medan tak dapat dikenal pasti, extension melaporkan kegagalan. Ujian halaman Yilmu sebenar masih diperlukan.

v0.3 - AUTO PUKAL (UJIAN)
- Pilih dashboard takwim 2026, tentukan minggu mula/akhir dalam popup. Default 23 hingga 23.
- Mod Auto + Semak: berhenti untuk semakan draf dan penghantaran. Tekan Save & Submit sendiri jika diminta, buka dashboard, kemudian Sambung.
- Mod Auto penuh: jika semua medan dapat disahkan, tekan Save & Submit, tunggu dashboard menunjukkan kenaikan jumlah sesi, pilih Print Week / Upload to Delima / RPH GURU BESAR 2026 serta tugasan mengikut nombor dan tarikh, kemudian upload.
- Penghantaran diteruskan ke minggu berikutnya hanya selepas mesej kejayaan yang jelas atau pengesahan sebenar daripada guru. Jika tiada pengesahan, SEMAK dalam Classroom sebelum menekan Sahkan status sebenar; jangan ulang upload. Jangan sahkan sekiranya gagal.
- Pause, Sambung dan Stop berfungsi pada tab asal. Tindakan yang sudah dihantar sebelum Pause/Stop mungkin masih diproses laman. Jangan jalankan dua tab atau ubah takwim semasa proses. Kekalkan Chrome dan tab terbuka.
- Langkau cuti hanya jika dashboard jelas menunjukkan 0 sesi untuk semua 5 hari. Tidak mengarang refleksi.
- Rekod dalam pelayar menyimpan status penghantaran disahkan mengikut takwim dan minggu, termasuk kerja terdahulu; tiada jaminan deduplikasi penghantaran yang dibuat di luar sambungan. Semak Classroom sebelum memulakan julat lama.
- Struktur HTML sebenar Yilmu belum diuji untuk mod pukal; jika pemetaan tidak unik, sambungan berhenti tanpa cuba meneka. Uji satu minggu menggunakan Auto + Semak dahulu. Jangan jalankan pukal sebelum satu minggu berjaya.
- Kekalkan v0.2 sebagai backup; nyahaktifkannya sebelum Load unpacked v0.3 supaya skrip tidak bertindih.


v0.4 — Audit RPH (baca sahaja)
1. Di Chrome, buka chrome://extensions. Aktifkan Developer mode, pilih Load unpacked dan folder Yilmu-Auto-RPH-v0.4. Matikan versi lama supaya skrip tidak bertindih.
2. Muat semula tab Yilmu dan Classroom setelah pemasangan.
3. Buka extension > Buka Audit RPH. Pilih julat 1–43.
4. Imbas Yilmu untuk membaca status kad; imbas DELIMa daripada Your work > All dalam kelas RPH GURU BESAR 2026. Pastikan akaun sekolah betul. Jika diminta, buka Classroom kemudian cuba imbas lagi.
5. Tugasan DELIMa yang tak ditemui atau tarikh tak sepadan kekal tidak pasti. Returned/Graded tidak dikira sudah Turn in secara pasti. Jika Yilmu belum diimbas, status Classroom ditunjukkan dengan catatan tarikh belum dipadankan.
6. Audit tidak mengisi, submit, upload atau turn in. Ia menyimpan hasil imbasan terakhir pada Chrome. Imbas semula untuk status terkini. Henti boleh menghentikan imbasan.
7. Imbasan memerlukan laman kekal boleh diakses. Uji minggu 3 dan 23 dahulu. Pemetaan DOM berdasarkan pemerhatian UI, belum diuji hujung-ke-hujung pada extension yang dipasang.


v0.5 — Audit laju
1. Yilmu: minggu ditukar tanpa memuat semula halaman. Bacaan diterima hanya selepas rekod minggu itu sampai dan jadual tidak berubah lagi.
2. Kelas dan subjek sama pada hari sama (dua slot) dikira satu RPH, sama seperti kaunter Yilmu. Dahulu minggu begini sentiasa gagal.
3. Label "Saved" dikira draf. "Non-Reflection Submission" dikira dihantar tanpa refleksi dan belum lengkap, sama seperti kaunter Yilmu.
4. Classroom: tab dibuka sendiri, senarai ditatal sampai habis, kemudian tab ditutup. Status "late" dikenali.
5. Minggu yang sudah lengkap di Yilmu dilangkau pada imbasan berikutnya. Tandakan "Imbas semula" untuk semak semuanya.
6. Extension perlukan kebenaran tambahan "scripting" untuk membaca kedua-dua halaman. Bahagian Auto Pukal tidak diubah.


v0.6 - RPH Beres
1. Nama, ikon dan paparan baharu. Popup dibahagi kepada Semak, Isi RPH dan Pukal.
2. Laporan menunjukkan 43 minggu mengikut bulan dan apa yang perlu dibuat bagi setiap minggu. Klik petak minggu untuk pergi ke barisnya.
3. Cara mengisi, submit dan upload tidak diubah.


v0.7 - Submit dan refleksi
1. Submit mengikut aliran sebenar Yilmu: Save, kemudian Save and Submit dalam kotak Save Options.
2. Refleksi dibina daripada bilangan murid yang guru masukkan. Extension tidak meneka nombor.
3. Submit dihalang jika objektif, aktiviti atau refleksi kosong, atau refleksi masih tertulis 0/0 murid.
4. Mod automatik berhenti pada sesi yang tiada bilangan murid.

v0.7.1: Ruangan jumlah murid dibuang. Refleksi hanya perlukan bilangan murid yang capai objektif.

v0.8: Tiada bilangan murid. Refleksi umum diisi sendiri; hanya PdP yang tidak berjalan perlu ditanda. SP 5.2.3 minggu 6 Julai dibetulkan kepada kata ganda. Peraturan bilangan murid dalam v0.7 tidak lagi terpakai.

v0.9: Gabungan dengan pembaikan Auto RPH 0.6.9.
- Draf Saved dihantar tanpa dijana semula. Setiap kad disemak sendiri selepas submit. Pilihan kelas dan tugasan DELIMa mengikut dialog sebenar.
- Refleksi ikut tajuk. Baris "0/0 murid" dibuang sebelum hantar jika pilihan ditanda; isi refleksi lain dikekalkan.
- Pukal menunggu jadual tenang sebelum bertindak. Minggu dengan kelas dua slot tidak lagi tersangkut.
- Semakan Yilmu guna tiga tab serentak dan berjalan bersama Classroom.
- Laporan menanda minggu yang Yilmu kata sudah upload tetapi Classroom belum terima.

v1.0: Hantar ke Classroom.
- Upload to Delima di Yilmu menyimpan PDF dalam Google Drive sahaja. Butang baharu dalam laporan melampirkan PDF itu pada tugasan minggu yang sama dan menekan Turn in.
- Hanya minggu yang lengkap di Yilmu, berstatus Assigned dan mempunyai tepat satu PDF milik sendiri disenaraikan. Guru memilih minggu sebelum dihantar.
- Tajuk tugasan, nombor minggu PDF dan kotak pengesahan disemak sebelum Turn in. Berhenti selepas dua kegagalan berturut-turut.
- Kebenaran baharu: drive.google.com, untuk membaca senarai PDF tersebut. Paparan Classroom mesti dalam bahasa Inggeris.

v1.1
- Hantar ke Classroom: minggu yang lengkap di Yilmu tapi belum ada PDF boleh dijana terus dari laporan.
- Jana PDF semula untuk minggu yang RPHnya sudah diedit. Pautan Edit di Yilmu ditambah dalam senarai minggu.
- Kemas kini dari GitHub (alnajix-ops/rph-beres-updates). Pilih folder extension sekali, kemudian tekan Kemas kini sekarang.
- Kerja Pukal yang tabnya sudah ditutup tidak lagi menghalang kerja baharu.

v1.2
- Butang Hantar semua: jana PDF yang belum ada, lampirkan dan Turn in, sekali pengesahan sahaja.
- Pilihan untuk isi dan submit RPH yang belum siap di Yilmu dalam proses yang sama.

v1.3
- Tab Yilmu dimuat semula sendiri selepas extension dikemas kini, supaya Mula tidak lagi tersangkut.
- Minggu tanpa data RPT (minggu 39, 2 hingga 6 Nov) dilangkau dan direkod, bukan menghentikan minggu selepasnya.
- Status kerja Pukal, Sambung dan Henti dipindahkan ke atas. Julat asal ikut minggu yang belum lengkap.

v1.4
- Hantar semua menyiapkan satu minggu sampai Turn in sebelum ke minggu seterusnya.
- Betulkan dua sebab Turn in gagal: tajuk tugasan keluar lewat, dan lampiran bermula sebagai Link sebelum menjadi PDF.
- Minggu yang gagal direkod dan minggu seterusnya diteruskan. Berhenti selepas tiga kegagalan berturut-turut.
