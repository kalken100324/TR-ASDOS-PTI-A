/* ================================================== */
/* BAGIAN 0: TEKS (pengganti pengaturan.js) */
/* ================================================== */

function terjemah(kunci, angka) { // Fungsi: mengembalikan teks Indonesia berdasarkan kunci. Alasan: semua kalimat di satu tempat; mudah diubah dan tidak perlu pengaturan.js
    const teks = { // Fungsi: daftar kunci dan kalimatnya. Alasan: kode lain cukup menulis terjemah("kunci")
        videoGagal: "video tidak ditemukan, cek folder dan nama file", // Fungsi: kalimat tiap kunci. Alasan: kode lain cukup memanggil terjemah("kunci")
        klikPutar: "Klik video untuk memutar",
        loginSuka: "Masuk dulu untuk menyukai video.",
        loginSimpan: "Masuk dulu untuk menyimpan video.",
        loginIkut: "Masuk dulu untuk mengikuti kreator.",
        loginKomentar: "Masuk dulu untuk berkomentar.",
        loginMengikuti: "Masuk dulu untuk melihat video yang kamu ikuti.",
        loginUnggah: "Masuk dulu untuk mengunggah video.",
        videoDisimpan: "Video disimpan",
        videoDihapus: "Video dihapus dari simpanan",
        ikuti: "Ikuti",
        mengikuti: "Mengikuti",
        komentar: "Komentar",
        hapus: "Hapus",
        belumKomentar: "Belum ada komentar. Jadilah yang pertama!",
        belumIkut: "Kamu belum mengikuti siapa pun.",
        tidakCocok: "Tidak ada video yang cocok.",
        baruSaja: "Baru saja",
        menitLalu: angka + " menit lalu", // Fungsi: kalimat waktu relatif. Alasan: angka disisipkan lewat parameter angka
        jamLalu: angka + " jam lalu",
        hariLalu: angka + " hari lalu"
    };
    return teks[kunci]; // Fungsi: mengambil kalimat sesuai kunci
}

/* ================================================== */
/* BAGIAN 1: DATA DAN ELEMEN UTAMA */
/* ================================================== */

const wadahVideo = document.querySelector(".video-feed"); // Fungsi: mengambil wadah video dari HTML. Alasan: dipakai sebagai area pengamatan dan guliran
let postinganAktif = null; // Fungsi: menyimpan video yang sedang diputar. Alasan: null karena belum ada yang aktif
let inginSuara = true; // Fungsi: pilihan suara pengguna. Alasan: satu variabel untuk semua video agar pilihan konsisten
const daftarKecepatan = [1, 1.25, 1.5, 2, 0.5, 0.75]; // Fungsi: urutan kecepatan putar. Alasan: tombol berputar mengikuti daftar ini

/* ================================================== */
/* BAGIAN 2: FUNGSI BANTUAN */
/* ================================================== */

function ambilVideo(post) { // Fungsi: mengambil elemen video dari satu postingan. Alasan: agar querySelector tidak ditulis berulang
    return post ? post.querySelector(".feed-video") : null; // Fungsi: jika post ada ambil videonya, jika tidak null. Alasan: mencegah error
}

function formatWaktu(detik) { // Fungsi: mengubah detik menjadi tulisan 00:00. Alasan: mudah dibaca pengguna
    if (!isFinite(detik)) return "00:00"; // Fungsi: jika durasi belum terbaca tampilkan 00:00. Alasan: mencegah tulisan NaN
    const menit = Math.floor(detik / 60); // Fungsi: menghitung menit. Alasan: Math.floor membuang pecahan
    const sisa = Math.floor(detik % 60); // Fungsi: menghitung sisa detik. Alasan: % adalah sisa bagi
    return String(menit).padStart(2, "0") + ":" + String(sisa).padStart(2, "0"); // Fungsi: menggabungkan menit:detik. Alasan: padStart menambah angka nol agar selalu 2 digit
}

function ubahAngka(span, selisih) { // Fungsi: menambah atau mengurangi angka pada tombol. Alasan: dipakai Like, Simpan, dan pemulihan
    const sekarang = parseInt(span.textContent.replace(/\D/g, "")) || 0; // Fungsi: mengambil angka dari teks. Alasan: || 0 jika hasilnya bukan angka
    span.textContent = Math.max(0, sekarang + selisih); // Fungsi: menampilkan angka baru. Alasan: Math.max mencegah angka di bawah 0
}

function tampilkanToast(pesan) { // Fungsi: pemberitahuan kecil di bawah layar. Alasan: lebih nyaman daripada alert yang memblokir halaman
    let toast = document.querySelector(".toast"); // Fungsi: mencari toast yang sudah dibuat. Alasan: dipakai ulang agar tidak menumpuk
    if (!toast) { // Fungsi: jika toast belum ada, buat. Alasan: dibuat sekali lalu dipakai ulang
        toast = document.createElement("div"); // Fungsi: membuat elemen toast baru. Alasan: hanya dibuat sekali
        toast.className = "toast"; // Fungsi: memberi class agar dikenali CSS
        document.body.appendChild(toast); // Fungsi: memasukkan toast ke halaman
    }
    toast.textContent = pesan; // Fungsi: mengisi tulisan pemberitahuan
    toast.classList.add("tampil"); // Fungsi: menampilkan toast. Alasan: animasi diatur CSS
    clearTimeout(toast.timer); // Fungsi: membatalkan timer lama. Alasan: agar toast tidak hilang terlalu cepat bila ditekan beruntun
    toast.timer = setTimeout(() => toast.classList.remove("tampil"), 2000); // Fungsi: menyembunyikan toast setelah 2 detik
}

/* ================================================== */
/* BAGIAN 3: MEMPERBARUI TAMPILAN KONTROL VIDEO */
/* ================================================== */

function perbaruiKontrol(post) { // Fungsi: menyamakan tampilan kontrol dengan kondisi video. Alasan: dipanggil setiap kondisi video berubah
    const video = ambilVideo(post); // Fungsi: mengambil video dari postingan
    if (!video) return; // Fungsi: berhenti jika video tidak ada. Alasan: mencegah error

    post.querySelector(".play-button i").className = video.paused ? "fa-solid fa-play" : "fa-solid fa-pause"; // Fungsi: ikon play saat berhenti, pause saat berjalan. Alasan: ikon harus sesuai kondisi video
    post.querySelector(".sound-button i").className = video.muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high"; // Fungsi: ikon silang saat mute, speaker saat bersuara
    post.querySelector(".video-time").textContent = formatWaktu(video.currentTime) + " / " + formatWaktu(video.duration); // Fungsi: menampilkan waktu berjalan dan durasi total

    const persen = video.duration ? (video.currentTime / video.duration) * 100 : 0; // Fungsi: posisi video dalam persen. Alasan: 0 jika durasi belum ada, menghindari pembagian dengan nol
    const progres = post.querySelector(".video-progress"); // Fungsi: mengambil penggeser progres
    progres.value = persen; // Fungsi: menggeser penggeser sesuai posisi video
    progres.style.setProperty("--progress", persen + "%"); // Fungsi: mengirim persen ke CSS. Alasan: agar bagian yang sudah ditonton berwarna merah
}

function siapkanPostingan(post) { // Fungsi: memasang pendengar kejadian pada satu postingan
    if (post.dataset.siap) return; // Fungsi: berhenti jika sudah pernah disiapkan. Alasan: mencegah pemasangan ganda
    post.dataset.siap = "1"; // Fungsi: menandai postingan sudah disiapkan

    const video = ambilVideo(post); // Fungsi: mengambil video dari postingan
    const progres = post.querySelector(".video-progress"); // Fungsi: mengambil penggeser progres

    ["timeupdate", "loadedmetadata", "play", "pause", "volumechange"].forEach(kejadian => { // Fungsi: daftar kejadian video yang perlu memperbarui tampilan
        video.addEventListener(kejadian, () => perbaruiKontrol(post)); // Fungsi: setiap kejadian terjadi, kontrol diperbarui. Alasan: tampilan selalu akurat
    });

    video.addEventListener("click", () => togglePlay(post.querySelector(".play-button"))); // Fungsi: klik pada video = play/pause. Alasan: meniru TikTok

    video.addEventListener("error", () => { // Fungsi: menangani video gagal dimuat. Alasan: capture=true di bawah agar error dari <source> ikut tertangkap
        const kode = video.error ? video.error.code : 0; // Fungsi: kode error video. Alasan: 4 artinya file tidak ditemukan atau format tidak didukung
        if (video.networkState === 3 || kode === 4) { // Fungsi: memeriksa tidak ada sumber yang bisa dimuat. Alasan: networkState 3 = no source
            tampilkanToast(post.id + ": " + terjemah("videoGagal")); // Fungsi: memberi tahu pengguna penyebab umumnya
            console.error("Video gagal dimuat:", post.id, "src:", video.currentSrc || "(tidak ada)", "kode:", kode); // Fungsi: menulis detail di Console (F12). Alasan: memudahkan mencari masalah path video
        }
    }, true); // Fungsi: fase capture. Alasan: error pada elemen source tidak menjalar ke atas

    progres.addEventListener("input", () => { // Fungsi: saat pengguna menggeser progres
        if (video.duration) { // Fungsi: hanya jalan jika durasi diketahui. Alasan: mencegah hasil NaN
            video.currentTime = (progres.value / 100) * video.duration; // Fungsi: mengubah persen menjadi detik. Alasan: untuk memindahkan posisi video
            perbaruiKontrol(post);
        }
    });

    perbaruiKontrol(post);
}

/* ================================================== */
/* BAGIAN 4: MEMUTAR VIDEO YANG AKTIF */
/* ================================================== */

function hentikanVideoLain(videoAktif) { // Fungsi: menjeda semua video kecuali yang aktif. Alasan: agar suara tidak tumpang tindih
    document.querySelectorAll(".feed-video").forEach(video => {
        if (video !== videoAktif) video.pause(); // Fungsi: jika bukan video aktif, jeda
    });
}

function putarVideo(post) { // Fungsi: memutar video yang sedang terlihat
    const video = ambilVideo(post); // Fungsi: mengambil video dari postingan
    if (!video || postinganAktif === post) return; // Fungsi: berhenti jika sudah aktif. Alasan: mencegah video mengulang dari awal terus

    postinganAktif = post; // Fungsi: mencatat postingan ini sebagai yang aktif
    hentikanVideoLain(video); // Fungsi: menjeda video lain

    video.muted = !inginSuara; // Fungsi: mengikuti pilihan suara pengguna
    video.volume = 1; // Fungsi: volume penuh
    video.currentTime = 0; // Fungsi: mulai dari awal. Alasan: seperti TikTok

    const hasil = video.play(); // Fungsi: memutar video. Alasan: play() mengembalikan Promise di browser modern
    if (hasil !== undefined) { // Fungsi: memeriksa apakah browser mengembalikan Promise
        hasil.catch(() => { // Fungsi: jika browser menolak autoplay bersuara. Alasan: bisukan lalu coba lagi karena video tanpa suara boleh autoplay
            video.muted = true; // Fungsi: membisukan video
            video.play().catch(() => tampilkanToast(terjemah("klikPutar"))); // Fungsi: jika tetap ditolak, minta pengguna klik video
        });
    }
}

/* ================================================== */
/* BAGIAN 5: FITUR KONTROL PEMUTAR */
/* ================================================== */

function togglePlay(button) { // Fungsi: play atau pause. Alasan: dipanggil dari onclick di HTML
    const video = ambilVideo(button.closest(".video-post")); // Fungsi: closest mencari postingan terdekat dari tombol lalu mengambil videonya
    if (video.paused) video.play().catch(() => {}); // Fungsi: jika berhenti, putar
    else video.pause(); // Fungsi: jika berjalan, hentikan
}

function toggleSuara(button) { // Fungsi: menyalakan atau mematikan suara
    const video = ambilVideo(button.closest(".video-post")); // Fungsi: closest mencari postingan terdekat dari tombol lalu mengambil videonya
    video.muted = !video.muted; // Fungsi: membalik status mute
    inginSuara = !video.muted; // Fungsi: menyimpan pilihan. Alasan: berlaku juga untuk video berikutnya
    if (!video.muted && video.volume === 0) video.volume = 1; // Fungsi: menaikkan volume jika 0. Alasan: agar suara benar-benar terdengar
}

function changeSpeed(button) { // Fungsi: mengganti kecepatan putar
    const video = ambilVideo(button.closest(".video-post")); // Fungsi: closest mencari postingan terdekat dari tombol lalu mengambil videonya
    const indeks = daftarKecepatan.indexOf(video.playbackRate); // Fungsi: mencari posisi kecepatan sekarang dalam daftar
    const berikutnya = daftarKecepatan[(indeks + 1) % daftarKecepatan.length]; // Fungsi: kecepatan berikutnya. Alasan: % membuat kembali ke awal setelah yang terakhir
    video.playbackRate = berikutnya; // Fungsi: menerapkan kecepatan ke video
    button.textContent = berikutnya.toFixed(2).replace(/0$/, "") + "x"; // Fungsi: menampilkan tulisan, misalnya 1.00 menjadi 1.0x
}

/* ================================================== */
/* BAGIAN 6: TOMBOL INTERAKSI */
/* ================================================== */

function wajibLogin(pesan) { // Fungsi: memeriksa login. Alasan: dipakai Like, Simpan, Ikuti, Komentar, Unggah
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Fungsi: mengambil pengguna yang masuk. Alasan: penggunaAktif dari auth.js; typeof mencegah error jika auth.js tidak termuat
    if (!pengguna) tampilkanToast(pesan); // Fungsi: jika belum masuk, tampilkan alasan
    return pengguna; // Fungsi: mengembalikan nama pengguna atau null
}

function toggleLike(button) { // Fungsi: Like atau batal Like
    const pengguna = wajibLogin(terjemah("loginSuka")); // Fungsi: Like hanya untuk pengguna yang masuk
    if (!pengguna) return; // Fungsi: berhenti jika belum masuk
    const sudah = button.classList.toggle("liked"); // Fungsi: toggle menambah class jika belum ada, menghapus jika ada, lalu mengembalikan status terbaru
    ubahAngka(button.querySelector(".action-count"), sudah ? 1 : -1); // Fungsi: tambah satu jika baru dipilih, kurangi satu jika dibatalkan
    ubahInteraksi(pengguna, "suka", button.closest(".video-post").id, sudah); // Fungsi: menyimpan agar tetap ada setelah halaman dimuat ulang. Alasan: fungsi dari auth.js
}

function toggleSave(button) { // Fungsi: simpan atau batal simpan
    const pengguna = wajibLogin(terjemah("loginSimpan")); // Fungsi: Simpan hanya untuk pengguna yang masuk
    if (!pengguna) return; // Fungsi: berhenti jika belum masuk
    const sudah = button.classList.toggle("saved"); // Fungsi: membalik status simpan
    ubahAngka(button.querySelector(".action-count"), sudah ? 1 : -1); // Fungsi: tambah satu jika baru dipilih, kurangi satu jika dibatalkan
    ubahInteraksi(pengguna, "simpan", button.closest(".video-post").id, sudah); // Fungsi: menyimpan status simpan per akun
    tampilkanToast(terjemah(sudah ? "videoDisimpan" : "videoDihapus")); // Fungsi: umpan balik kepada pengguna
}

/* ================================================== */
/* BAGIAN 7: BERPINDAH VIDEO */
/* ================================================== */

function scrollVideo(arah) { // Fungsi: pindah ke video sebelumnya (-1) atau berikutnya (1)
    const daftar = Array.from(document.querySelectorAll(".video-post:not([hidden])")); // Fungsi: video yang tidak tersembunyi hasil pencarian. Alasan: Array.from agar bisa memakai indexOf
    const indeksAktif = Math.max(0, daftar.indexOf(postinganAktif)); // Fungsi: posisi video aktif. Alasan: Math.max agar tidak -1
    const tujuan = Math.max(0, Math.min(daftar.length - 1, indeksAktif + arah)); // Fungsi: menghitung tujuan dan menjaganya dalam batas daftar
    if (daftar[tujuan]) daftar[tujuan].scrollIntoView({ behavior: "smooth", block: "start" }); // Fungsi: menggulir halus ke video tujuan
}

/* ================================================== */
/* BAGIAN 8: PENGAMAT VIDEO YANG TERLIHAT */
/* ================================================== */

let pengamatVideo = null; // Fungsi: menyiapkan variabel pengamat. Alasan: null dulu agar aman jika halaman tidak punya video
if (wadahVideo) { // Fungsi: pengamat hanya dibuat jika wadah video ada
    pengamatVideo = new IntersectionObserver((daftar) => { // Fungsi: mendeteksi video yang terlihat di layar. Alasan: tidak perlu menghitung posisi manual
        let terbaik = null; // Fungsi: menyimpan postingan yang paling terlihat
        daftar.forEach(item => {
            if (item.isIntersecting && (!terbaik || item.intersectionRatio > terbaik.intersectionRatio)) terbaik = item; // Fungsi: memilih yang terlihat dengan bagian terlihat terbesar
        });
        if (terbaik && terbaik.intersectionRatio >= 0.6) putarVideo(terbaik.target); // Fungsi: memutar hanya jika minimal 60% terlihat. Alasan: agar tidak berpindah terlalu cepat
    }, { root: wadahVideo, threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] }); // Fungsi: root = area yang digulir; threshold = tingkat visibilitas yang dilaporkan
}

function daftarkanVideo() { // Fungsi: mendaftarkan semua postingan ke pengamat
    document.querySelectorAll(".video-post").forEach(post => {
        siapkanPostingan(post); // Fungsi: memasang pendengar kejadian
        pengamatVideo.observe(post); // Fungsi: mulai diamati. Alasan: observe pada elemen yang sama tidak membuat ganda
    });
}

/* ================================================== */
/* BAGIAN 9: FITUR TAMBAHAN */
/* ================================================== */

function aktifkanFiturTambahan() { // Fungsi: mengaktifkan Ikuti, pencarian, sidebar, dan keyboard
    document.addEventListener("click", (e) => { // Fungsi: satu pendengar klik untuk seluruh halaman. Alasan: hemat dan mencakup elemen baru
        const tombol = e.target.closest(".follow-button"); // Fungsi: mencari tombol Ikuti dari elemen yang diklik
        if (!tombol) return; // Fungsi: berhenti jika yang diklik bukan tombol Ikuti
        const pengguna = wajibLogin(terjemah("loginIkut")); // Fungsi: Ikuti hanya untuk pengguna yang masuk
        if (!pengguna) return; // Fungsi: berhenti jika belum masuk
        const mengikuti = tombol.classList.toggle("following"); // Fungsi: membalik status mengikuti
        tombol.textContent = terjemah(mengikuti ? "mengikuti" : "ikuti"); // Fungsi: mengubah tulisan sesuai status
        ubahInteraksi(pengguna, "ikut", tombol.parentElement.querySelector("strong").textContent, mengikuti); // Fungsi: menyimpan nama kreator yang diikuti
    });

    const kolomCari = document.getElementById("searchVideo"); // Fungsi: mengambil kolom pencarian lewat id
    if (kolomCari) kolomCari.addEventListener("input", terapkanFilter); // Fungsi: setiap pengguna mengetik, filter (pencarian + tab) dijalankan ulang

    const tombolSidebar = document.querySelector(".sidebar-toggle"); // Fungsi: mengambil tombol sidebar
    if (tombolSidebar) tombolSidebar.addEventListener("click", () => document.body.classList.toggle("sidebar-kecil")); // Fungsi: klik menambah/menghapus class sidebar-kecil. Alasan: CSS yang mengecilkan sidebar

    document.addEventListener("keydown", (e) => {
        if (e.target.tagName === "INPUT" && e.target.type !== "range") return; // Fungsi: abaikan saat mengetik di kolom input. Alasan: agar panah dan huruf M tidak mengganggu
        if (e.key === "ArrowDown") { e.preventDefault(); scrollVideo(1); } // Fungsi: panah bawah = video berikutnya. Alasan: preventDefault mencegah guliran bawaan browser
        if (e.key === "ArrowUp") { e.preventDefault(); scrollVideo(-1); } // Fungsi: panah atas = video sebelumnya
        if (e.key === "m" || e.key === "M") { // Fungsi: tombol M = mute. Alasan: seperti TikTok
            const tombol = postinganAktif && postinganAktif.querySelector(".sound-button");
            if (tombol) toggleSuara(tombol);
        }
    });

    const nyalakanSuara = () => { // Fungsi: menyalakan suara setelah pengguna berinteraksi. Alasan: browser melarang suara otomatis sebelum ada interaksi
        const video = ambilVideo(postinganAktif);
        if (video && inginSuara) video.muted = false;
    };
    ["pointerdown", "keydown", "touchend"].forEach(k => document.addEventListener(k, nyalakanSuara, { once: true })); // Fungsi: kejadian yang dihitung browser sebagai interaksi. Alasan: once: true membuatnya hanya berjalan sekali
}

/* ================================================== */
/* BAGIAN 9B: FITUR KOMENTAR */
/* ================================================== */

const kunciKomentar = "toktok_komentar"; // Fungsi: nama penyimpanan di browser. Alasan: agar komentar tidak hilang saat halaman dimuat ulang
const panelKomentar = document.getElementById("commentPanel"); // Fungsi: mengambil panel komentar. Alasan: null jika halaman tidak memilikinya
const daftarKomentar = document.getElementById("commentList"); // Fungsi: tempat daftar komentar
const kolomKomentar = document.getElementById("commentInput"); // Fungsi: kolom ketik komentar
let komentarData = {}; // Fungsi: komentar semua video dengan kunci id postingan
let postKomentarAktif = null; // Fungsi: video yang komentarnya sedang dibuka

function simpanKomentar() { // Fungsi: menyimpan komentar ke browser
    try { // Fungsi: mencoba menjalankan blok ini. Alasan: try-catch agar website tidak error jika penyimpanan diblokir atau data rusak
        localStorage.setItem(kunciKomentar, JSON.stringify(komentarData)); // Fungsi: localStorage hanya bisa menyimpan teks. Alasan: data diubah ke JSON dulu
    } catch (e) { // Fungsi: dijalankan jika blok try gagal. Alasan: halaman tetap berjalan
        console.warn("Komentar tidak bisa disimpan:", e); // Fungsi: cukup beri peringatan di Console. Alasan: komentar tetap tampil selama halaman terbuka
    }
}

function muatKomentar() { // Fungsi: memuat komentar dari browser. Alasan: setiap video dimulai dengan 0 komentar
    try { // Fungsi: mencoba menjalankan blok ini. Alasan: try-catch agar website tidak error jika penyimpanan diblokir atau data rusak
        const tersimpan = localStorage.getItem(kunciKomentar); // Fungsi: mengambil data tersimpan
        if (tersimpan) komentarData = JSON.parse(tersimpan) || {}; // Fungsi: mengubah teks JSON kembali menjadi objek
    } catch (e) { // Fungsi: dijalankan jika blok try gagal. Alasan: halaman tetap berjalan
        komentarData = {}; // Fungsi: mulai dari kosong. Alasan: agar halaman tetap jalan
    }

    Object.keys(komentarData).forEach(id => { // Fungsi: membersihkan komentar contoh lama di browser
        komentarData[id] = (komentarData[id] || []).filter(k => String(k.id).indexOf("-awal-") === -1); // Fungsi: membuang komentar berid -awal-. Alasan: komentar buatan pengguna tidak ikut terhapus
    });

    document.querySelectorAll(".video-post").forEach(post => {
        if (!komentarData[post.id]) komentarData[post.id] = []; // Fungsi: video yang belum punya data dimulai dari daftar kosong (0 komentar)
    });
    simpanKomentar();
}

function formatWaktuKomentar(waktu) { // Fungsi: mengubah waktu kirim menjadi tulisan seperti 5 menit lalu
    const selisih = Math.floor((Date.now() - waktu) / 60000); // Fungsi: selisih waktu dalam menit
    if (selisih < 1) return terjemah("baruSaja"); // Fungsi: kurang dari satu menit
    if (selisih < 60) return terjemah("menitLalu", selisih); // Fungsi: kurang dari satu jam
    if (selisih < 1440) return terjemah("jamLalu", Math.floor(selisih / 60)); // Fungsi: kurang dari satu hari (1440 menit)
    return terjemah("hariLalu", Math.floor(selisih / 1440)); // Fungsi: selebihnya dalam hari
}

function perbaruiJumlahKomentar(post) { // Fungsi: menyamakan angka komentar pada tombol dan judul panel
    const jumlah = (komentarData[post.id] || []).length; // Fungsi: menghitung jumlah komentar video
    post.querySelector(".comment-button .action-count").textContent = jumlah; // Fungsi: menampilkan angka pada tombol komentar
    if (postKomentarAktif === post) { // Fungsi: jika panel menampilkan video ini, perbarui judulnya
        document.getElementById("commentTitle").textContent = terjemah("komentar") + " (" + jumlah + ")";
    }
}

function buatElemenKomentar(k) { // Fungsi: membuat tampilan satu komentar. Alasan: textContent (bukan innerHTML) agar kode berbahaya yang diketik pengguna tidak dijalankan
    const item = document.createElement("div"); // Fungsi: wadah satu komentar
    item.className = "comment-item";
    item.dataset.id = k.id; // Fungsi: menyimpan id komentar. Alasan: agar klik suka/hapus tahu komentar mana

    const avatar = document.createElement("div"); // Fungsi: lingkaran inisial pengirim
    avatar.className = "comment-avatar";
    avatar.textContent = k.nama.charAt(1).toUpperCase(); // Fungsi: huruf pertama setelah @ sebagai inisial
    item.appendChild(avatar);

    const isi = document.createElement("div"); // Fungsi: wadah nama, teks, dan keterangan
    isi.className = "comment-body";

    const nama = document.createElement("span"); // Fungsi: nama pengirim
    nama.className = "comment-name";
    nama.textContent = k.nama;
    isi.appendChild(nama);

    const teks = document.createElement("p"); // Fungsi: isi komentar
    teks.className = "comment-text";
    teks.textContent = k.teks;
    isi.appendChild(teks);

    const meta = document.createElement("div"); // Fungsi: baris waktu dan tombol hapus
    meta.className = "comment-meta";
    const waktu = document.createElement("span");
    waktu.textContent = formatWaktuKomentar(k.waktu);
    meta.appendChild(waktu);
    if (k.milikSaya) { // Fungsi: tombol hapus hanya untuk komentar milik pengguna
        const hapus = document.createElement("button");
        hapus.className = "comment-delete";
        hapus.type = "button";
        hapus.textContent = terjemah("hapus");
        meta.appendChild(hapus);
    }
    isi.appendChild(meta);
    item.appendChild(isi);

    const suka = document.createElement("button"); // Fungsi: tombol suka pada komentar
    suka.className = "comment-like" + (k.disukai ? " liked" : ""); // Fungsi: tambah class liked jika sudah disukai
    suka.type = "button";
    suka.setAttribute("aria-label", "Sukai komentar");
    const ikon = document.createElement("i");
    ikon.className = "fa-solid fa-heart";
    const angka = document.createElement("span");
    angka.textContent = k.suka;
    suka.appendChild(ikon);
    suka.appendChild(angka);
    item.appendChild(suka);

    return item;
}

function tampilkanKomentar() { // Fungsi: menggambar ulang seluruh daftar komentar video aktif
    daftarKomentar.textContent = ""; // Fungsi: mengosongkan daftar. Alasan: cara aman menghapus semua isi
    const daftar = komentarData[postKomentarAktif.id] || [];
    if (daftar.length === 0) { // Fungsi: jika belum ada komentar, tampilkan ajakan menulis
        const kosong = document.createElement("p");
        kosong.className = "comment-empty";
        kosong.textContent = terjemah("belumKomentar");
        daftarKomentar.appendChild(kosong);
    } else {
        daftar.forEach(k => daftarKomentar.appendChild(buatElemenKomentar(k)));
    }
}

function bukaKomentar(post) { // Fungsi: membuka panel komentar untuk satu video
    postKomentarAktif = post;
    tampilkanKomentar();
    perbaruiJumlahKomentar(post);
    panelKomentar.classList.add("terbuka"); // Fungsi: memunculkan panel. Alasan: animasi diatur CSS
    panelKomentar.setAttribute("aria-hidden", "false"); // Fungsi: memberi tahu pembaca layar bahwa panel terlihat
    setTimeout(() => kolomKomentar.focus(), 300); // Fungsi: memfokuskan kolom ketik setelah animasi selesai (0,3 detik)
}

function tutupKomentar() { // Fungsi: menutup panel komentar
    panelKomentar.classList.remove("terbuka"); // Fungsi: menyembunyikan panel
    panelKomentar.setAttribute("aria-hidden", "true"); // Fungsi: memberi tahu pembaca layar bahwa panel tersembunyi
    postKomentarAktif = null; // Fungsi: tidak ada video yang komentarnya dibuka
}

function openComment(button) { // Fungsi: dipanggil dari tombol komentar di HTML
    if (!panelKomentar) return; // Fungsi: berhenti jika panel tidak ada di halaman ini
    const post = button.closest(".video-post");
    if (postKomentarAktif === post) tutupKomentar(); // Fungsi: jika panel sudah terbuka untuk video ini, tutup. Alasan: klik kedua = tutup
    else bukaKomentar(post);
}

function kirimKomentar() { // Fungsi: mengirim komentar baru
    const teks = kolomKomentar.value.trim(); // Fungsi: mengambil isi dan membuang spasi di pinggir
    if (!teks || !postKomentarAktif) return; // Fungsi: komentar kosong tidak dikirim
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Fungsi: mengambil pengguna yang masuk. Alasan: penggunaAktif dari auth.js; typeof mencegah error jika auth.js tidak termuat
    if (!pengguna) {
        tampilkanToast(terjemah("loginKomentar")); // Fungsi: memberi tahu alasan komentar tidak terkirim
        return;
    }

    const id = postKomentarAktif.id;
    komentarData[id].unshift({ // Fungsi: unshift menaruh komentar baru di paling atas
        id: id + "-" + Date.now(), // Fungsi: id unik dari waktu kirim
        nama: "@" + pengguna, // Fungsi: memakai nama akun yang sedang masuk
        teks: teks,
        waktu: Date.now(),
        suka: 0,
        disukai: false,
        milikSaya: true // Fungsi: penanda milik pengguna. Alasan: agar bisa dihapus
    });

    kolomKomentar.value = ""; // Fungsi: mengosongkan kolom ketik
    simpanKomentar();
    tampilkanKomentar();
    perbaruiJumlahKomentar(postKomentarAktif);
    daftarKomentar.scrollTop = 0; // Fungsi: menggulir ke atas. Alasan: agar komentar baru langsung terlihat
}

function siapkanKomentar() { // Fungsi: memasang semua pendengar kejadian fitur komentar
    if (!panelKomentar) return; // Fungsi: berhenti jika panel tidak ada di halaman ini

    muatKomentar(); // Fungsi: memuat komentar tersimpan
    document.querySelectorAll(".video-post").forEach(perbaruiJumlahKomentar); // Fungsi: menyamakan angka komentar di semua tombol

    document.getElementById("commentClose").addEventListener("click", tutupKomentar); // Fungsi: tombol X menutup panel
    document.getElementById("commentSend").addEventListener("click", kirimKomentar); // Fungsi: tombol kirim mengirim komentar

    kolomKomentar.addEventListener("keydown", (e) => {
        if (e.key === "Enter") kirimKomentar(); // Fungsi: Enter = kirim. Alasan: kebiasaan di aplikasi chat
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && postKomentarAktif) tutupKomentar(); // Fungsi: Esc menutup panel jika sedang terbuka
    });

    daftarKomentar.addEventListener("click", (e) => { // Fungsi: satu pendengar klik untuk seluruh daftar. Alasan: hemat dan mencakup komentar baru
        const item = e.target.closest(".comment-item"); // Fungsi: mencari komentar yang diklik
        if (!item) return;
        const daftar = komentarData[postKomentarAktif.id];
        const indeks = daftar.findIndex(k => k.id === item.dataset.id); // Fungsi: mencari posisi komentar berdasarkan id
        if (indeks === -1) return;

        if (e.target.closest(".comment-like")) { // Fungsi: jika yang diklik tombol suka, balik statusnya dan ubah jumlahnya
            const k = daftar[indeks];
            k.disukai = !k.disukai;
            k.suka += k.disukai ? 1 : -1;
        } else if (e.target.closest(".comment-delete")) { // Fungsi: jika yang diklik tombol hapus, hapus dari daftar
            daftar.splice(indeks, 1);
            perbaruiJumlahKomentar(postKomentarAktif);
        } else {
            return;
        }
        simpanKomentar();
        tampilkanKomentar();
    });
}

/* ================================================== */
/* BAGIAN 9C: MEMULIHKAN INTERAKSI DAN LOMPAT KE VIDEO */
/* ================================================== */

function pulihkanInteraksi() { // Fungsi: menampilkan kembali Like, Simpan, dan Ikuti milik pengguna yang masuk. Alasan: data tersimpan, tampilan harus disamakan setelah dimuat ulang
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Fungsi: mengambil pengguna yang masuk. Alasan: penggunaAktif dari auth.js; typeof mencegah error jika auth.js tidak termuat
    if (!pengguna) return; // Fungsi: berhenti jika belum masuk
    const data = ambilInteraksi(pengguna); // Fungsi: mengambil interaksi tersimpan (fungsi dari auth.js)

    document.querySelectorAll(".video-post").forEach(post => {
        if (data.suka.includes(post.id)) { // Fungsi: jika video ini pernah disukai, warnai tombol dan tambah angka
            const tombol = post.querySelector(".like-button");
            tombol.classList.add("liked");
            ubahAngka(tombol.querySelector(".action-count"), 1);
        }
        if (data.simpan.includes(post.id)) { // Fungsi: jika video ini pernah disimpan, warnai tombol dan tambah angka
            const tombol = post.querySelector(".save-button");
            tombol.classList.add("saved");
            ubahAngka(tombol.querySelector(".action-count"), 1);
        }
        const tombolIkut = post.querySelector(".follow-button");
        if (tombolIkut && data.ikut.includes(post.querySelector(".creator-row strong").textContent)) { // Fungsi: jika kreatornya sudah diikuti, ubah warna dan tulisan tombol. Alasan: video milik sendiri tidak punya tombol Ikuti
            tombolIkut.classList.add("following");
            tombolIkut.textContent = terjemah("mengikuti");
        }
    });
}

function bukaDariHash() { // Fungsi: jika alamat berisi #video-2, langsung gulir ke video itu
    const id = location.hash.replace("#", "");
    if (!/^video-u?\d+$/.test(id)) return; // Fungsi: hanya menerima video-angka atau video-uAngka. Alasan: mencegah isi hash sembarang
    const post = document.getElementById(id);
    if (post) post.scrollIntoView({ block: "start" });
}

/* ================================================== */
/* BAGIAN 9E: TAB SARAN DAN MENGIKUTI */
/* ================================================== */

let modeBeranda = "saran"; // Fungsi: tab aktif. Alasan: saran = semua video, mengikuti = kreator yang diikuti
let pesanKosong = null; // Fungsi: elemen tulisan saat tidak ada video yang tampil

function terapkanFilter() { // Fungsi: menentukan video yang tampil berdasarkan kata pencarian DAN tab aktif
    const kolom = document.getElementById("searchVideo");
    const kata = kolom ? kolom.value.trim().toLowerCase() : ""; // Fungsi: kata pencarian dalam huruf kecil. Alasan: agar tidak peka huruf besar
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Fungsi: mengambil pengguna yang masuk. Alasan: penggunaAktif dari auth.js; typeof mencegah error jika auth.js tidak termuat
    const diikuti = pengguna ? ambilInteraksi(pengguna).ikut : []; // Fungsi: daftar kreator yang diikuti. Alasan: kosong jika belum masuk
    let tampil = 0; // Fungsi: menghitung video yang tampil

    document.querySelectorAll(".video-post").forEach(post => {
        const teks = post.querySelector(".video-description").textContent.toLowerCase();
        const kreator = post.querySelector(".creator-row strong").textContent;
        const cocokCari = kata === "" || teks.includes(kata); // Fungsi: cocok jika tidak ada kata atau teks memuat kata
        const cocokTab = modeBeranda === "saran" || diikuti.includes(kreator); // Fungsi: tab Saran menampilkan semua; tab Mengikuti hanya kreator yang diikuti
        post.hidden = !(cocokCari && cocokTab); // Fungsi: sembunyikan jika salah satu syarat tidak terpenuhi
        if (!post.hidden) tampil++;
    });

    hentikanVideoLain(null); // Fungsi: menjeda semua video. Alasan: video yang disembunyikan tetap bersuara jika tidak dijeda
    postinganAktif = null; // Fungsi: mengosongkan video aktif. Alasan: agar dipilih ulang oleh pengamat
    wadahVideo.scrollTo({ top: 0 }); // Fungsi: kembali ke atas

    if (pesanKosong) {
        pesanKosong.hidden = tampil > 0; // Fungsi: pesan tampil hanya jika tidak ada video
        pesanKosong.textContent = terjemah(modeBeranda === "mengikuti" && kata === "" ? "belumIkut" : "tidakCocok"); // Fungsi: pesan sesuai penyebab kosong
    }
}

function pindahTab(mode) { // Fungsi: berpindah antara tab Saran dan Mengikuti
    modeBeranda = mode;
    document.querySelectorAll(".sidebar-navigation .nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.tab === mode); // Fungsi: hanya menu dengan data-tab yang cocok yang aktif
    });
    terapkanFilter();
}

function siapkanMenuBeranda() { // Fungsi: memasang klik pada menu Saran dan Mengikuti
    const menuSaran = document.querySelector('.sidebar-navigation .nav-link[href="homepage.html"]');
    const menuIkut = document.querySelector('.sidebar-navigation .nav-link[href="#mengikuti"]');
    if (!menuSaran || !menuIkut) return;

    menuSaran.dataset.tab = "saran"; // Fungsi: penanda tab. Alasan: agar pindahTab bisa menandai menu aktif
    menuIkut.dataset.tab = "mengikuti"; // Fungsi: penanda tab untuk Mengikuti

    pesanKosong = document.createElement("div"); // Fungsi: membuat tempat pesan saat video kosong
    pesanKosong.className = "feed-empty";
    pesanKosong.hidden = true; // Fungsi: tersembunyi sampai dibutuhkan
    document.querySelector(".main-content").appendChild(pesanKosong); // Fungsi: menaruhnya di atas area video

    menuSaran.addEventListener("click", (e) => { // Fungsi: klik menu Saran
        e.preventDefault(); // Fungsi: mencegah perilaku bawaan tautan. Alasan: tidak memuat ulang atau melompat halaman
        pindahTab("saran"); // Fungsi: menampilkan semua video
    });

    menuIkut.addEventListener("click", (e) => { // Fungsi: klik menu Mengikuti
        e.preventDefault(); // Fungsi: mencegah perilaku bawaan tautan. Alasan: tidak memuat ulang atau melompat halaman
        if (!wajibLogin(terjemah("loginMengikuti"))) return; // Fungsi: tab ini butuh login. Alasan: daftar ikut tersimpan per akun
        pindahTab("mengikuti"); // Fungsi: menampilkan video kreator yang diikuti
    });
}

/* ================================================== */
/* BAGIAN 9D: VIDEO UNGGAHAN PENGGUNA */
/* ================================================== */

function buatPostUnggahan(v, pengguna) { // Fungsi: membuat satu postingan dari video yang diunggah. Alasan: strukturnya sama dengan postingan di HTML agar semua fitur berlaku
    const post = document.createElement("article");
    post.className = "video-post";
    post.id = "video-u" + v.id; // Fungsi: id berawalan u. Alasan: agar tidak bentrok dengan video-1 sampai video-10
    post.dataset.unggahan = "1"; // Fungsi: penanda bahwa ini video unggahan

    post.innerHTML = [ // Fungsi: kerangka HTML tanpa data pengguna. Alasan: data pengguna dimasukkan terpisah lewat textContent agar aman
        '<div class="video-stage">',
        '<video class="feed-video" muted loop playsinline preload="metadata"></video>',
        '<div class="video-description">',
        '<div class="creator-row">',
        '<img src="../assets/logo.png" alt="Foto kreator">',
        '<strong></strong>',
        '<button class="follow-button" type="button"></button>',
        '</div>',
        '<p class="video-caption"></p>',
        '<p class="video-music"><i class="fa-solid fa-music"></i> <span></span></p>',
        '</div></div>',
        '<div class="video-actions">',
        '<button class="video-navigation previous-video" type="button" onclick="scrollVideo(-1)" aria-label="Video sebelumnya"><i class="fa-solid fa-chevron-up"></i></button>',
        '<button class="video-navigation next-video" type="button" onclick="scrollVideo(1)" aria-label="Video berikutnya"><i class="fa-solid fa-chevron-down"></i></button>',
        '<button class="action-button like-button" type="button" onclick="toggleLike(this)" aria-label="Sukai video"><i class="fa-solid fa-heart"></i><span class="action-count">0</span></button>',
        '<button class="action-button comment-button" type="button" onclick="openComment(this)" aria-label="Komentar video"><i class="fa-solid fa-comment-dots"></i><span class="action-count">0</span></button>',
        '<button class="action-button save-button" type="button" onclick="toggleSave(this)" aria-label="Simpan video"><i class="fa-solid fa-bookmark"></i><span class="action-count">0</span></button>',
        '</div>',
        '<div class="video-player-controls">',
        '<div class="progress-container"><input class="video-progress" type="range" min="0" max="100" step="0.1" value="0" aria-label="Progres video"></div>',
        '<div class="player-bottom"><div class="player-left">',
        '<button class="player-button play-button" type="button" onclick="togglePlay(this)" aria-label="Putar atau jeda video"><i class="fa-solid fa-play"></i></button>',
        '<span class="video-time">00:00 / 00:00</span>',
        '</div><div class="player-right">',
        '<button class="player-button speed-button" type="button" onclick="changeSpeed(this)">1.0x</button>',
        '<button class="player-button caption-button" type="button" aria-label="Subtitle">CC</button>',
        '<button class="player-button sound-button" type="button" onclick="toggleSuara(this)" aria-label="Aktifkan atau matikan suara"><i class="fa-solid fa-volume-xmark"></i></button>',
        '</div></div></div>'
    ].join(""); // Fungsi: menggabungkan semua potongan menjadi satu teks HTML

    post.querySelector(".feed-video").src = URL.createObjectURL(v.blob); // Fungsi: membuat alamat sementara dari berkas yang tersimpan di browser
    post.querySelector(".creator-row strong").textContent = "@" + v.pemilik; // Fungsi: nama kreator. Alasan: textContent aman dari penyisipan kode
    post.querySelector(".video-caption").textContent = v.caption || ""; // Fungsi: deskripsi; kosong jika tidak diisi
    post.querySelector(".video-music span").textContent = "Suara asli - " + v.pemilik; // Fungsi: info audio
    if (v.pemilik === pengguna) { // Fungsi: video milik pengguna yang masuk. Alasan: tidak perlu mengikuti diri sendiri
        post.querySelector(".follow-button").remove();
    } else {
        post.querySelector(".follow-button").textContent = terjemah("ikuti");
    }
    return post;
}

async function muatVideoUnggahan() { // Fungsi: menaruh video unggahan di paling atas beranda. Alasan: async karena membaca dari penyimpanan browser
    if (!wadahVideo || typeof ambilSemuaVideo !== "function") return; // Fungsi: berhenti jika bukan beranda atau store.js tidak termuat
    const daftar = await ambilSemuaVideo(); // Fungsi: mengambil semua video unggahan (terbaru di depan)
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Fungsi: mengambil pengguna yang masuk. Alasan: penggunaAktif dari auth.js; typeof mencegah error jika auth.js tidak termuat
    const post = daftar.filter(v => v.blob).map(v => buatPostUnggahan(v, pengguna)); // Fungsi: membuat postingan; data tanpa berkas dilewati
    wadahVideo.prepend(...post); // Fungsi: prepend menaruh semuanya di awal dengan urutan tetap
}

function siapkanMenuUnggah() { // Fungsi: menu Unggah hanya bisa dibuka jika pengguna sudah masuk
    const menuUnggah = document.querySelector('.sidebar-navigation .nav-link[href="upload.html"]');
    if (!menuUnggah) return;
    menuUnggah.addEventListener("click", (e) => {
        if (!wajibLogin(terjemah("loginUnggah"))) e.preventDefault(); // Fungsi: belum masuk: tampilkan pesan dan batalkan perpindahan halaman
    });
}

/* ================================================== */
/* BAGIAN 10: MENJALANKAN SEMUANYA */
/* ================================================== */

async function mulaiHalaman() { // Fungsi: urutan menjalankan beranda. Alasan: async karena video unggahan dibaca dari browser
    try { // Fungsi: mencoba menjalankan blok ini. Alasan: try-catch agar website tidak error jika penyimpanan diblokir atau data rusak
        await muatVideoUnggahan(); // Fungsi: memasukkan video unggahan lebih dulu. Alasan: agar ikut terdaftar di langkah berikutnya
    } catch (e) { // Fungsi: dijalankan jika blok try gagal. Alasan: halaman tetap berjalan
        console.warn("Video unggahan gagal dimuat:", e); // Fungsi: video bawaan tetap jalan walau store.js bermasalah
    }
    daftarkanVideo(); // Fungsi: mendaftarkan semua video ke pengamat
    aktifkanFiturTambahan(); // Fungsi: mengaktifkan fitur tambahan
    siapkanMenuBeranda(); // Fungsi: mengaktifkan tab Saran dan Mengikuti
    siapkanMenuUnggah(); // Fungsi: mengaktifkan penjagaan menu Unggah
    new MutationObserver(daftarkanVideo).observe(wadahVideo, { childList: true }); // Fungsi: jika ada video baru ditambahkan lewat JS, otomatis terdaftar
    siapkanKomentar(); // Fungsi: mengaktifkan fitur komentar
    pulihkanInteraksi(); // Fungsi: memulihkan Like, Simpan, dan Ikuti pengguna
    bukaDariHash(); // Fungsi: menggulir ke video tertentu bila alamat memintanya
}

if (wadahVideo) mulaiHalaman(); // Fungsi: hanya jalan jika halaman memiliki daftar video