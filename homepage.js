/* ================================================== */
/* BAGIAN 1: DATA DAN ELEMEN UTAMA */
/* ================================================== */

const wadahVideo = document.querySelector(".video-feed"); // Mengambil wadah video; dibutuhkan sebagai area pengamatan dan guliran
let postinganAktif = null; // Menyimpan video yang sedang aktif; null karena belum ada video yang diputar
let inginSuara = true; // Menyimpan pilihan suara pengguna; satu variabel dipakai semua video agar pilihannya konsisten
const daftarKecepatan = [1, 1.25, 1.5, 2, 0.5, 0.75]; // Daftar kecepatan putar; tombol akan berputar mengikuti urutan ini

/* ================================================== */
/* BAGIAN 2: FUNGSI BANTUAN */
/* ================================================== */

function ambilVideo(post) { // Fungsi kecil untuk mengambil elemen video; dibuat agar tidak menulis ulang querySelector berkali-kali
    return post ? post.querySelector(".feed-video") : null; // Jika post ada, ambil videonya; jika tidak, kembalikan null agar tidak error
} // Menutup fungsi ambilVideo

function formatWaktu(detik) { // Fungsi mengubah detik menjadi tulisan 00:00; agar mudah dibaca pengguna
    if (!isFinite(detik)) return "00:00"; // Jika durasi belum terbaca (NaN), tampilkan 00:00 supaya tidak muncul tulisan NaN
    const menit = Math.floor(detik / 60); // Menghitung menit; Math.floor membuang pecahan
    const sisa = Math.floor(detik % 60); // Menghitung sisa detik; % adalah sisa bagi
    return String(menit).padStart(2, "0") + ":" + String(sisa).padStart(2, "0"); // Menggabungkan dengan angka nol di depan agar selalu 2 digit
} // Menutup fungsi formatWaktu

function ubahAngka(span, selisih) { // Fungsi menambah/mengurangi angka pada tombol; dipakai Like, Simpan, dan Bagikan
    const sekarang = parseInt(span.textContent.replace(/\D/g, "")) || 0; // Mengambil angka saja dari teks; || 0 jika hasilnya bukan angka
    span.textContent = Math.max(0, sekarang + selisih); // Menampilkan angka baru; Math.max mencegah angka di bawah 0
} // Menutup fungsi ubahAngka

function tampilkanToast(pesan) { // Fungsi pemberitahuan kecil; lebih nyaman daripada alert yang memblokir halaman
    let toast = document.querySelector(".toast"); // Mencari elemen toast yang mungkin sudah dibuat sebelumnya
    if (!toast) { // Jika belum ada
        toast = document.createElement("div"); // Membuat elemen div baru
        toast.className = "toast"; // Memberi class agar dikenali CSS
        document.body.appendChild(toast); // Memasukkannya ke halaman; dibuat sekali lalu dipakai ulang
    } // Menutup pembuatan toast
    toast.textContent = pesan; // Mengisi tulisan pemberitahuan
    toast.classList.add("tampil"); // Menambah class tampil agar toast terlihat (diatur CSS)
    clearTimeout(toast.timer); // Membatalkan timer lama agar toast tidak hilang terlalu cepat bila ditekan beruntun
    toast.timer = setTimeout(() => toast.classList.remove("tampil"), 2000); // Menyembunyikan toast setelah 2 detik
} // Menutup fungsi tampilkanToast

/* ================================================== */
/* BAGIAN 3: MEMPERBARUI TAMPILAN KONTROL VIDEO */
/* ================================================== */

function perbaruiKontrol(post) { // Menyamakan tampilan kontrol dengan kondisi video; dipanggil setiap kondisi video berubah
    const video = ambilVideo(post); // Mengambil video dari postingan
    if (!video) return; // Berhenti jika video tidak ada agar tidak error

    const ikonPlay = post.querySelector(".play-button i"); // Mengambil ikon tombol play
    ikonPlay.className = video.paused ? "fa-solid fa-play" : "fa-solid fa-pause"; // Jika video berhenti tampilkan ikon play, jika berjalan tampilkan pause

    const ikonSuara = post.querySelector(".sound-button i"); // Mengambil ikon tombol suara
    ikonSuara.className = video.muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high"; // Ikon silang jika mute, ikon speaker jika bersuara

    post.querySelector(".video-time").textContent = formatWaktu(video.currentTime) + " / " + formatWaktu(video.duration); // Menampilkan waktu berjalan dan durasi total

    const persen = video.duration ? (video.currentTime / video.duration) * 100 : 0; // Menghitung posisi video dalam persen; 0 jika durasi belum ada (hindari pembagian dengan nol)
    const progres = post.querySelector(".video-progress"); // Mengambil penggeser progres
    progres.value = persen; // Menggeser penggeser sesuai posisi video
    progres.style.setProperty("--progress", persen + "%"); // Mengirim persen ke CSS agar garis di sebelah kiri berwarna merah
} // Menutup fungsi perbaruiKontrol

function siapkanPostingan(post) { // Memasang pendengar kejadian pada satu postingan
    if (post.dataset.siap) return; // Jika sudah pernah disiapkan, berhenti; mencegah pemasangan ganda
    post.dataset.siap = "1"; // Menandai postingan sudah disiapkan

    const video = ambilVideo(post); // Mengambil video
    const progres = post.querySelector(".video-progress"); // Mengambil penggeser progres

    ["timeupdate", "loadedmetadata", "play", "pause", "volumechange"].forEach(kejadian => { // Daftar kejadian video yang perlu memperbarui tampilan
        video.addEventListener(kejadian, () => perbaruiKontrol(post)); // Setiap kejadian terjadi, kontrol diperbarui; agar tampilan selalu akurat
    }); // Menutup perulangan kejadian

    video.addEventListener("click", () => togglePlay(post.querySelector(".play-button"))); // Klik pada video = play/pause, seperti di TikTok

    video.addEventListener("error", () => { // Kejadian error pada video atau source; capture=true (di bawah) agar error source ikut tertangkap
        const nama = post.id; // Mengambil id postingan untuk disebut di pesan
        const kode = video.error ? video.error.code : 0; // Mengambil kode error video; 4 artinya file tidak ditemukan atau format tidak didukung
        if (video.networkState === 3 || kode === 4) { // networkState 3 = tidak ada sumber yang bisa dimuat
            tampilkanToast(nama + ": " + terjemah("videoGagal")); // Memberi tahu pengguna penyebab umumnya
            console.error("Video gagal dimuat:", nama, "src:", video.currentSrc || "(tidak ada)", "kode:", kode); // Menulis detail di Console (F12) untuk memudahkan pencarian masalah
        } // Menutup pemeriksaan
    }, true); // true = fase capture; error pada elemen source tidak menjalar ke atas, jadi harus ditangkap seperti ini

    progres.addEventListener("input", () => { // Saat pengguna menggeser progres
        if (video.duration) { // Hanya jalan jika durasi sudah diketahui
            video.currentTime = (progres.value / 100) * video.duration; // Mengubah persen menjadi detik lalu memindahkan posisi video
            perbaruiKontrol(post); // Memperbarui tampilan seketika
        } // Menutup pemeriksaan durasi
    }); // Menutup pendengar progres

    perbaruiKontrol(post); // Menampilkan kondisi awal kontrol
} // Menutup fungsi siapkanPostingan

/* ================================================== */
/* BAGIAN 4: MEMUTAR VIDEO YANG AKTIF */
/* ================================================== */

function hentikanVideoLain(videoAktif) { // Menghentikan semua video kecuali yang aktif; agar suara tidak tumpang tindih
    document.querySelectorAll(".feed-video").forEach(video => { // Mengulang seluruh video
        if (video !== videoAktif) video.pause(); // Jika bukan video aktif, hentikan
    }); // Menutup perulangan
} // Menutup fungsi hentikanVideoLain

function putarVideo(post) { // Memutar video yang sedang terlihat
    const video = ambilVideo(post); // Mengambil video dari postingan
    if (!video || postinganAktif === post) return; // Berhenti jika tidak ada video atau sudah aktif; mencegah video mengulang dari awal terus

    postinganAktif = post; // Mencatat postingan ini sebagai yang aktif
    hentikanVideoLain(video); // Menghentikan video lain

    video.muted = !inginSuara; // Mengikuti pilihan suara pengguna
    video.volume = 1; // Volume penuh
    video.currentTime = 0; // Mulai dari awal seperti TikTok

    const hasil = video.play(); // Memutar video; play() mengembalikan Promise di browser modern
    if (hasil !== undefined) { // Memeriksa apakah browser mengembalikan Promise
        hasil.catch(() => { // Jika browser menolak (biasanya karena autoplay dengan suara dilarang)
            video.muted = true; // Bisukan video karena video tanpa suara boleh autoplay
            video.play().catch(() => tampilkanToast(terjemah("klikPutar"))); // Coba putar lagi; jika tetap ditolak, minta pengguna mengklik video
        }); // Menutup penanganan penolakan
    } // Menutup pemeriksaan Promise
} // Menutup fungsi putarVideo

/* ================================================== */
/* BAGIAN 5: FITUR KONTROL PEMUTAR */
/* ================================================== */

function togglePlay(button) { // Play atau pause; dipanggil dari onclick di HTML
    const video = ambilVideo(button.closest(".video-post")); // closest mencari postingan terdekat dari tombol, lalu mengambil videonya
    if (video.paused) video.play().catch(() => {}); // Jika sedang berhenti, putar
    else video.pause(); // Jika sedang berjalan, hentikan
} // Menutup fungsi togglePlay

function toggleSuara(button) { // Menyalakan atau mematikan suara
    const video = ambilVideo(button.closest(".video-post")); // Mengambil video dari postingan tombol
    video.muted = !video.muted; // Membalik status mute
    inginSuara = !video.muted; // Menyimpan pilihan agar berlaku juga untuk video berikutnya
    if (!video.muted && video.volume === 0) video.volume = 1; // Jika volume 0, naikkan agar suara benar-benar terdengar
} // Menutup fungsi toggleSuara

function changeSpeed(button) { // Mengganti kecepatan putar
    const video = ambilVideo(button.closest(".video-post")); // Mengambil video
    const indeks = daftarKecepatan.indexOf(video.playbackRate); // Mencari posisi kecepatan sekarang dalam daftar
    const berikutnya = daftarKecepatan[(indeks + 1) % daftarKecepatan.length]; // Mengambil kecepatan berikutnya; % membuat kembali ke awal setelah yang terakhir
    video.playbackRate = berikutnya; // Menerapkan kecepatan ke video
    button.textContent = berikutnya.toFixed(2).replace(/0$/, "") + "x"; // Menampilkan tulisan, misalnya 1.00 menjadi 1.0x dan 1.25 tetap 1.25x
} // Menutup fungsi changeSpeed

/* ================================================== */
/* BAGIAN 6: TOMBOL INTERAKSI */
/* ================================================== */

function wajibLogin(pesan) { // Memeriksa login; dipakai Like, Simpan, dan Ikuti
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Mengambil pengguna yang masuk (fungsi dari auth.js)
    if (!pengguna) tampilkanToast(pesan); // Jika belum masuk, tampilkan alasan
    return pengguna; // Mengembalikan nama pengguna, atau null jika belum masuk
} // Menutup fungsi wajibLogin

function toggleLike(button) { // Like atau batal Like
    const pengguna = wajibLogin(terjemah("loginSuka")); // Like hanya untuk pengguna yang masuk
    if (!pengguna) return; // Berhenti jika belum masuk
    const sudah = button.classList.toggle("liked"); // toggle menambah class jika belum ada, menghapus jika ada, lalu mengembalikan status terbaru
    ubahAngka(button.querySelector(".action-count"), sudah ? 1 : -1); // Tambah satu jika baru di-Like, kurangi satu jika dibatalkan
    ubahInteraksi(pengguna, "suka", button.closest(".video-post").id, sudah); // Menyimpan agar Like tetap ada setelah halaman dimuat ulang
} // Menutup fungsi toggleLike

function toggleSave(button) { // Simpan atau batal simpan
    const pengguna = wajibLogin(terjemah("loginSimpan")); // Simpan hanya untuk pengguna yang masuk
    if (!pengguna) return; // Berhenti jika belum masuk
    const sudah = button.classList.toggle("saved"); // Membalik status simpan
    ubahAngka(button.querySelector(".action-count"), sudah ? 1 : -1); // Memperbarui jumlah simpan
    ubahInteraksi(pengguna, "simpan", button.closest(".video-post").id, sudah); // Menyimpan agar tetap ada setelah halaman dimuat ulang
    tampilkanToast(terjemah(sudah ? "videoDisimpan" : "videoDihapus")); // Memberi umpan balik kepada pengguna
} // Menutup fungsi toggleSave

function shareVideo(button) { // Membagikan video dengan menyalin tautannya
    const post = button.closest(".video-post"); // Mengambil postingan video tombol ini
    const tautan = location.href.split("#")[0] + "#" + post.id; // Membuat tautan halaman + id video; split membuang # lama
    ubahAngka(button.querySelector(".action-count"), 1); // Menambah jumlah bagikan
    if (navigator.clipboard) { // Memeriksa apakah browser mendukung clipboard
        navigator.clipboard.writeText(tautan).then( // Menyalin tautan ke clipboard
            () => tampilkanToast(terjemah("tautanDisalin")), // Jika berhasil
            () => tampilkanToast(tautan) // Jika gagal, tampilkan tautannya agar bisa disalin manual
        ); // Menutup then
    } else { // Jika browser tidak mendukung clipboard
        tampilkanToast(tautan); // Tampilkan tautannya saja
    } // Menutup if-else
} // Menutup fungsi shareVideo

/* ================================================== */
/* BAGIAN 7: BERPINDAH VIDEO */
/* ================================================== */

function scrollVideo(arah) { // Pindah ke video sebelumnya (-1) atau berikutnya (1)
    const daftar = Array.from(document.querySelectorAll(".video-post:not([hidden])")); // Mengambil video yang tidak tersembunyi hasil pencarian; Array.from agar bisa pakai indexOf
    const indeksAktif = Math.max(0, daftar.indexOf(postinganAktif)); // Mencari posisi video aktif; Math.max agar tidak -1
    const tujuan = Math.max(0, Math.min(daftar.length - 1, indeksAktif + arah)); // Menghitung tujuan dan menjaganya tetap dalam batas daftar
    if (daftar[tujuan]) daftar[tujuan].scrollIntoView({ behavior: "smooth", block: "start" }); // Menggulir halus ke video tujuan
} // Menutup fungsi scrollVideo

/* ================================================== */
/* BAGIAN 8: PENGAMAT VIDEO YANG TERLIHAT */
/* ================================================== */

let pengamatVideo = null; // Menyiapkan variabel pengamat; null dulu agar aman jika halaman tidak punya video
if (wadahVideo) { // Hanya dibuat jika wadah video ada (halaman lain tidak error)
    pengamatVideo = new IntersectionObserver((daftar) => { // IntersectionObserver mendeteksi elemen yang terlihat di layar tanpa perlu menghitung posisi manual
        let terbaik = null; // Menyimpan postingan yang paling terlihat
        daftar.forEach(item => { // Memeriksa setiap perubahan
            if (item.isIntersecting && (!terbaik || item.intersectionRatio > terbaik.intersectionRatio)) { // Memilih yang terlihat dan lebih besar bagian terlihatnya
                terbaik = item; // Menyimpan pilihan terbaik
            } // Menutup if
        }); // Menutup perulangan
        if (terbaik && terbaik.intersectionRatio >= 0.6) putarVideo(terbaik.target); // Memutar hanya jika minimal 60% terlihat agar tidak berpindah terlalu cepat
    }, { root: wadahVideo, threshold: [0, 0.25, 0.5, 0.6, 0.75, 1] }); // root = area yang digulir; threshold = tingkat visibilitas yang dilaporkan
} // Menutup if wadahVideo

function daftarkanVideo() { // Mendaftarkan semua postingan ke pengamat
    document.querySelectorAll(".video-post").forEach(post => { // Mengulang semua postingan
        siapkanPostingan(post); // Memasang pendengar kejadian
        pengamatVideo.observe(post); // Mulai diamati; observe pada elemen yang sama tidak membuat ganda
    }); // Menutup perulangan
} // Menutup fungsi daftarkanVideo

/* ================================================== */
/* BAGIAN 9: FITUR TAMBAHAN */
/* ================================================== */

function aktifkanFiturTambahan() { // Mengaktifkan Ikuti, pencarian, sidebar, dan keyboard
    document.addEventListener("click", (e) => { // Satu pendengar klik untuk seluruh halaman; hemat dan mencakup elemen baru
        const tombol = e.target.closest(".follow-button"); // Mencari tombol Ikuti dari elemen yang diklik
        if (!tombol) return; // Jika yang diklik bukan tombol Ikuti, berhenti
        const pengguna = wajibLogin(terjemah("loginIkut")); // Mengikuti hanya untuk pengguna yang masuk
        if (!pengguna) return; // Berhenti jika belum masuk
        const mengikuti = tombol.classList.toggle("following"); // Membalik status mengikuti
        tombol.textContent = terjemah(mengikuti ? "mengikuti" : "ikuti"); // Mengubah tulisan sesuai status
        ubahInteraksi(pengguna, "ikut", tombol.parentElement.querySelector("strong").textContent, mengikuti); // Menyimpan nama kreator yang diikuti
    }); // Menutup pendengar klik

    const kolomCari = document.getElementById("searchVideo"); // Mengambil kolom pencarian lewat id
    if (kolomCari) { // Jika kolom ada
        kolomCari.addEventListener("input", terapkanFilter); // Setiap pengguna mengetik, filter gabungan (pencarian + tab) dijalankan ulang
    } // Menutup if kolomCari

    const tombolSidebar = document.querySelector(".sidebar-toggle"); // Mengambil tombol sidebar
    if (tombolSidebar) { // Jika tombol ada
        tombolSidebar.addEventListener("click", () => document.body.classList.toggle("sidebar-kecil")); // Klik menambah/menghapus class yang mengecilkan sidebar lewat CSS
    } // Menutup if tombolSidebar

    document.addEventListener("keydown", (e) => { // Mendengarkan tombol keyboard
        if (e.target.tagName === "INPUT" && e.target.type !== "range") return; // Abaikan saat mengetik di kolom input agar panah/huruf M tidak mengganggu
        if (e.key === "ArrowDown") { e.preventDefault(); scrollVideo(1); } // Panah bawah = video berikutnya; preventDefault mencegah guliran bawaan browser
        if (e.key === "ArrowUp") { e.preventDefault(); scrollVideo(-1); } // Panah atas = video sebelumnya
        if (e.key === "m" || e.key === "M") { // Tombol M = mute, seperti TikTok
            const tombol = postinganAktif && postinganAktif.querySelector(".sound-button"); // Mengambil tombol suara video aktif
            if (tombol) toggleSuara(tombol); // Jika ada, ubah suara
        } // Menutup if tombol M
    }); // Menutup pendengar keyboard

    const nyalakanSuara = () => { // Fungsi menyalakan suara setelah pengguna berinteraksi; browser melarang suara otomatis sebelum ada interaksi
        const video = ambilVideo(postinganAktif); // Mengambil video aktif
        if (video && inginSuara) video.muted = false; // Menyalakan suara jika pengguna menginginkannya
    }; // Menutup fungsi nyalakanSuara
    ["pointerdown", "keydown", "touchend"].forEach(k => // Kejadian yang dihitung browser sebagai interaksi pengguna
        document.addEventListener(k, nyalakanSuara, { once: true }) // once: true membuat fungsi hanya berjalan sekali
    ); // Menutup perulangan
} // Menutup fungsi aktifkanFiturTambahan

/* ================================================== */
/* BAGIAN 9B: FITUR KOMENTAR */
/* ================================================== */

const kunciKomentar = "toktok_komentar"; // Nama penyimpanan di browser; agar komentar tidak hilang saat halaman dimuat ulang
const panelKomentar = document.getElementById("commentPanel"); // Mengambil panel komentar; bernilai null jika halaman tidak memilikinya
const daftarKomentar = document.getElementById("commentList"); // Mengambil tempat daftar komentar
const kolomKomentar = document.getElementById("commentInput"); // Mengambil kolom ketik komentar
let komentarData = {}; // Menyimpan komentar semua video dengan kunci id postingan, misalnya video-1
let postKomentarAktif = null; // Menyimpan video yang komentarnya sedang dibuka

function simpanKomentar() { // Menyimpan komentar ke browser
    try { // try-catch agar website tidak error jika penyimpanan diblokir
        localStorage.setItem(kunciKomentar, JSON.stringify(komentarData)); // localStorage hanya bisa menyimpan teks, jadi data diubah ke JSON
    } catch (e) { // Jika gagal menyimpan
        console.warn("Komentar tidak bisa disimpan:", e); // Cukup beri peringatan di Console; komentar tetap tampil selama halaman terbuka
    } // Menutup try-catch
} // Menutup fungsi simpanKomentar

function muatKomentar() { // Memuat komentar dari browser; setiap video dimulai dengan 0 komentar
    try { // Melindungi dari data rusak atau penyimpanan diblokir
        const tersimpan = localStorage.getItem(kunciKomentar); // Mengambil data tersimpan
        if (tersimpan) komentarData = JSON.parse(tersimpan) || {}; // Mengubah teks JSON kembali menjadi objek
    } catch (e) { // Jika gagal membaca
        komentarData = {}; // Mulai dari kosong agar halaman tetap jalan
    } // Menutup try-catch

    Object.keys(komentarData).forEach(id => { // Membersihkan komentar contoh lama yang pernah tersimpan di browser
        komentarData[id] = (komentarData[id] || []).filter(k => String(k.id).indexOf("-awal-") === -1); // Komentar contoh dulu berid "...-awal-N"; komentar buatan pengguna tidak ikut terhapus
    }); // Menutup perulangan pembersihan

    document.querySelectorAll(".video-post").forEach(post => { // Memeriksa setiap video
        if (!komentarData[post.id]) komentarData[post.id] = []; // Video yang belum punya data dimulai dengan daftar kosong (0 komentar)
    }); // Menutup perulangan
    simpanKomentar(); // Menyimpan hasil pembersihan agar komentar contoh lama tidak muncul lagi
} // Menutup fungsi muatKomentar

function formatWaktuKomentar(waktu) { // Mengubah waktu kirim menjadi tulisan seperti 5 menit lalu (sesuai bahasa aktif)
    const selisih = Math.floor((Date.now() - waktu) / 60000); // Menghitung selisih dalam menit
    if (selisih < 1) return terjemah("baruSaja"); // Kurang dari satu menit
    if (selisih < 60) return terjemah("menitLalu", selisih); // Kurang dari satu jam
    if (selisih < 1440) return terjemah("jamLalu", Math.floor(selisih / 60)); // Kurang dari satu hari (1440 menit)
    return terjemah("hariLalu", Math.floor(selisih / 1440)); // Selebihnya dalam hari
} // Menutup fungsi formatWaktuKomentar

function perbaruiJumlahKomentar(post) { // Menyamakan angka komentar pada tombol dan judul panel
    const jumlah = (komentarData[post.id] || []).length; // Menghitung jumlah komentar video
    post.querySelector(".comment-button .action-count").textContent = jumlah; // Menampilkan angka pada tombol komentar
    if (postKomentarAktif === post) { // Jika panel sedang menampilkan video ini
        document.getElementById("commentTitle").textContent = terjemah("komentar") + " (" + jumlah + ")"; // Memperbarui judul panel
    } // Menutup if
} // Menutup fungsi perbaruiJumlahKomentar

function buatElemenKomentar(k) { // Membuat tampilan satu komentar
    const item = document.createElement("div"); // Membuat wadah komentar
    item.className = "comment-item"; // Memberi class agar dikenali CSS
    item.dataset.id = k.id; // Menyimpan id komentar agar klik suka/hapus tahu komentar mana

    const avatar = document.createElement("div"); // Membuat lingkaran inisial
    avatar.className = "comment-avatar"; // Class untuk CSS
    avatar.textContent = k.nama.charAt(1).toUpperCase(); // Huruf pertama setelah @ sebagai inisial
    item.appendChild(avatar); // Memasukkan avatar ke komentar

    const isi = document.createElement("div"); // Membuat wadah nama, teks, dan keterangan
    isi.className = "comment-body"; // Class untuk CSS

    const nama = document.createElement("span"); // Membuat nama pengirim
    nama.className = "comment-name"; // Class untuk CSS
    nama.textContent = k.nama; // textContent (bukan innerHTML) agar kode berbahaya yang diketik pengguna tidak dijalankan
    isi.appendChild(nama); // Memasukkan nama

    const teks = document.createElement("p"); // Membuat isi komentar
    teks.className = "comment-text"; // Class untuk CSS
    teks.textContent = k.teks; // Aman dari penyisipan kode, alasan sama seperti di atas
    isi.appendChild(teks); // Memasukkan teks

    const meta = document.createElement("div"); // Membuat baris waktu dan hapus
    meta.className = "comment-meta"; // Class untuk CSS
    const waktu = document.createElement("span"); // Membuat tulisan waktu
    waktu.textContent = formatWaktuKomentar(k.waktu); // Mengisi waktu relatif
    meta.appendChild(waktu); // Memasukkan waktu
    if (k.milikSaya) { // Tombol hapus hanya untuk komentar milik pengguna
        const hapus = document.createElement("button"); // Membuat tombol hapus
        hapus.className = "comment-delete"; // Class untuk CSS dan penanda klik
        hapus.type = "button"; // Mencegah perilaku submit
        hapus.textContent = terjemah("hapus"); // Tulisan tombol
        meta.appendChild(hapus); // Memasukkan tombol hapus
    } // Menutup if milikSaya
    isi.appendChild(meta); // Memasukkan baris keterangan
    item.appendChild(isi); // Memasukkan isi ke komentar

    const suka = document.createElement("button"); // Membuat tombol suka komentar
    suka.className = "comment-like" + (k.disukai ? " liked" : ""); // Menambah class liked jika sudah disukai
    suka.type = "button"; // Mencegah perilaku submit
    suka.setAttribute("aria-label", "Sukai komentar"); // Label untuk pembaca layar
    const ikon = document.createElement("i"); // Membuat ikon hati
    ikon.className = "fa-solid fa-heart"; // Ikon hati Font Awesome
    const angka = document.createElement("span"); // Membuat angka suka
    angka.textContent = k.suka; // Mengisi jumlah suka
    suka.appendChild(ikon); // Memasukkan ikon
    suka.appendChild(angka); // Memasukkan angka
    item.appendChild(suka); // Memasukkan tombol suka ke komentar

    return item; // Mengembalikan komentar yang sudah jadi
} // Menutup fungsi buatElemenKomentar

function tampilkanKomentar() { // Menggambar ulang seluruh daftar komentar video aktif
    daftarKomentar.textContent = ""; // Mengosongkan daftar; cara aman menghapus semua isi
    const daftar = komentarData[postKomentarAktif.id] || []; // Mengambil komentar video aktif
    if (daftar.length === 0) { // Jika belum ada komentar
        const kosong = document.createElement("p"); // Membuat tulisan pengganti
        kosong.className = "comment-empty"; // Class untuk CSS
        kosong.textContent = terjemah("belumKomentar"); // Ajakan menulis komentar
        daftarKomentar.appendChild(kosong); // Menampilkannya
    } else { // Jika ada komentar
        daftar.forEach(k => daftarKomentar.appendChild(buatElemenKomentar(k))); // Membuat dan menampilkan tiap komentar
    } // Menutup if-else
} // Menutup fungsi tampilkanKomentar

function bukaKomentar(post) { // Membuka panel komentar untuk satu video
    postKomentarAktif = post; // Mencatat video yang dipilih
    tampilkanKomentar(); // Mengisi daftar komentar
    perbaruiJumlahKomentar(post); // Memperbarui judul panel
    panelKomentar.classList.add("terbuka"); // Memunculkan panel (animasi diatur CSS)
    panelKomentar.setAttribute("aria-hidden", "false"); // Memberi tahu pembaca layar bahwa panel terlihat
    setTimeout(() => kolomKomentar.focus(), 300); // Memfokuskan kolom ketik setelah animasi selesai (0,3 detik)
} // Menutup fungsi bukaKomentar

function tutupKomentar() { // Menutup panel komentar
    panelKomentar.classList.remove("terbuka"); // Menyembunyikan panel
    panelKomentar.setAttribute("aria-hidden", "true"); // Memberi tahu pembaca layar bahwa panel tersembunyi
    postKomentarAktif = null; // Tidak ada video yang komentarnya dibuka
} // Menutup fungsi tutupKomentar

function openComment(button) { // Dipanggil dari tombol komentar di HTML
    if (!panelKomentar) return; // Berhenti jika halaman tidak memiliki panel
    const post = button.closest(".video-post"); // Mencari video pemilik tombol
    if (postKomentarAktif === post) tutupKomentar(); // Jika panelnya sudah terbuka untuk video ini, tutup (klik kedua = tutup)
    else bukaKomentar(post); // Jika belum, buka
} // Menutup fungsi openComment

function kirimKomentar() { // Mengirim komentar baru
    const teks = kolomKomentar.value.trim(); // Mengambil isi dan membuang spasi di pinggir
    if (!teks || !postKomentarAktif) return; // Komentar kosong tidak dikirim
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Mengambil pengguna yang sedang masuk (fungsi dari auth.js)
    if (!pengguna) { // Jika belum masuk
        tampilkanToast(terjemah("loginKomentar")); // Memberi tahu alasan komentar tidak terkirim
        return; // Komentar tidak dikirim
    } // Menutup if belum masuk

    const id = postKomentarAktif.id; // Mengambil id video aktif
    komentarData[id].unshift({ // unshift menaruh komentar baru di paling atas
        id: id + "-" + Date.now(), // Id unik dari waktu kirim
        nama: "@" + pengguna, // Memakai nama akun yang sedang masuk
        teks: teks, // Isi komentar
        waktu: Date.now(), // Waktu kirim
        suka: 0, // Awalnya belum ada yang suka
        disukai: false, // Belum disukai
        milikSaya: true // Milik pengguna, jadi bisa dihapus
    }); // Menutup objek komentar

    kolomKomentar.value = ""; // Mengosongkan kolom ketik
    simpanKomentar(); // Menyimpan ke browser
    tampilkanKomentar(); // Menggambar ulang daftar
    perbaruiJumlahKomentar(postKomentarAktif); // Memperbarui angka komentar
    daftarKomentar.scrollTop = 0; // Menggulir ke atas agar komentar baru langsung terlihat
} // Menutup fungsi kirimKomentar

function siapkanKomentar() { // Memasang semua pendengar kejadian fitur komentar
    if (!panelKomentar) return; // Berhenti jika panel tidak ada di halaman ini

    muatKomentar(); // Memuat komentar tersimpan atau contoh
    document.querySelectorAll(".video-post").forEach(perbaruiJumlahKomentar); // Menyamakan angka komentar di semua tombol

    document.getElementById("commentClose").addEventListener("click", tutupKomentar); // Tombol X menutup panel
    document.getElementById("commentSend").addEventListener("click", kirimKomentar); // Tombol kirim mengirim komentar

    kolomKomentar.addEventListener("keydown", (e) => { // Mendengarkan tombol di kolom ketik
        if (e.key === "Enter") kirimKomentar(); // Enter = kirim, seperti kebiasaan di aplikasi chat
    }); // Menutup pendengar keydown

    document.addEventListener("keydown", (e) => { // Mendengarkan tombol di seluruh halaman
        if (e.key === "Escape" && postKomentarAktif) tutupKomentar(); // Esc menutup panel jika sedang terbuka
    }); // Menutup pendengar Escape

    daftarKomentar.addEventListener("click", (e) => { // Satu pendengar klik untuk seluruh daftar; hemat dan mencakup komentar baru
        const item = e.target.closest(".comment-item"); // Mencari komentar yang diklik
        if (!item) return; // Jika klik di luar komentar, berhenti
        const daftar = komentarData[postKomentarAktif.id]; // Mengambil komentar video aktif
        const indeks = daftar.findIndex(k => k.id === item.dataset.id); // Mencari posisi komentar berdasarkan id
        if (indeks === -1) return; // Jika tidak ditemukan, berhenti

        if (e.target.closest(".comment-like")) { // Jika yang diklik tombol suka
            const k = daftar[indeks]; // Mengambil komentarnya
            k.disukai = !k.disukai; // Membalik status suka
            k.suka += k.disukai ? 1 : -1; // Menambah atau mengurangi jumlah suka
        } else if (e.target.closest(".comment-delete")) { // Jika yang diklik tombol hapus
            daftar.splice(indeks, 1); // Menghapus komentar dari daftar
            perbaruiJumlahKomentar(postKomentarAktif); // Memperbarui angka komentar
        } else { // Jika yang diklik bagian lain
            return; // Tidak ada yang dilakukan
        } // Menutup if-else
        simpanKomentar(); // Menyimpan perubahan
        tampilkanKomentar(); // Menggambar ulang daftar
    }); // Menutup pendengar klik daftar
} // Menutup fungsi siapkanKomentar

/* ================================================== */
/* BAGIAN 9C: MEMULIHKAN INTERAKSI DAN LOMPAT KE VIDEO */
/* ================================================== */

function pulihkanInteraksi() { // Menampilkan kembali Like, Simpan, dan Ikuti milik pengguna yang masuk
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Mengambil pengguna yang masuk
    if (!pengguna) return; // Jika belum masuk, tidak ada yang dipulihkan
    const data = ambilInteraksi(pengguna); // Mengambil interaksi tersimpan

    document.querySelectorAll(".video-post").forEach(post => { // Memeriksa setiap video
        if (data.suka.includes(post.id)) { // Jika video ini pernah disukai
            const tombol = post.querySelector(".like-button"); // Mengambil tombol Like
            tombol.classList.add("liked"); // Menandai sudah disukai (warna merah muda)
            ubahAngka(tombol.querySelector(".action-count"), 1); // Menambah satu agar angka sesuai dengan Like pengguna
        } // Menutup if suka
        if (data.simpan.includes(post.id)) { // Jika video ini pernah disimpan
            const tombol = post.querySelector(".save-button"); // Mengambil tombol Simpan
            tombol.classList.add("saved"); // Menandai sudah disimpan
            ubahAngka(tombol.querySelector(".action-count"), 1); // Menambah satu agar angka sesuai
        } // Menutup if simpan
        const tombolIkut = post.querySelector(".follow-button"); // Mengambil tombol Ikuti
        if (tombolIkut && data.ikut.includes(post.querySelector(".creator-row strong").textContent)) { // Jika tombol ada (video milik sendiri tidak punya) dan kreatornya sudah diikuti
            tombolIkut.classList.add("following"); // Mengubah warna tombol
            tombolIkut.textContent = terjemah("mengikuti"); // Mengubah tulisan tombol
        } // Menutup if ikut
    }); // Menutup perulangan
} // Menutup fungsi pulihkanInteraksi

function bukaDariHash() { // Jika alamat berisi #video-2, langsung menggulir ke video tersebut
    const id = location.hash.replace("#", ""); // Mengambil teks setelah tanda #
    if (!/^video-u?\d+$/.test(id)) return; // Hanya menerima video-angka atau video-uAngka (video unggahan); mencegah isi hash sembarang
    const post = document.getElementById(id); // Mencari video dengan id tersebut
    if (post) post.scrollIntoView({ block: "start" }); // Menggulir langsung (tanpa animasi) ke video itu
} // Menutup fungsi bukaDariHash

/* ================================================== */
/* BAGIAN 9E: TAB SARAN DAN MENGIKUTI */
/* ================================================== */

let modeBeranda = "saran"; // Tab yang sedang aktif: saran (semua video) atau mengikuti (kreator yang diikuti)
let pesanKosong = null; // Elemen tulisan saat tidak ada video yang tampil

function terapkanFilter() { // Menentukan video mana yang tampil berdasarkan kata pencarian DAN tab aktif
    const kolom = document.getElementById("searchVideo"); // Mengambil kolom pencarian
    const kata = kolom ? kolom.value.trim().toLowerCase() : ""; // Kata pencarian; huruf kecil agar tidak peka huruf besar
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Mengambil pengguna yang masuk
    const diikuti = pengguna ? ambilInteraksi(pengguna).ikut : []; // Daftar kreator yang diikuti; kosong jika belum masuk
    let tampil = 0; // Menghitung video yang tampil

    document.querySelectorAll(".video-post").forEach(post => { // Memeriksa setiap video
        const teks = post.querySelector(".video-description").textContent.toLowerCase(); // Teks kreator dan deskripsi
        const kreator = post.querySelector(".creator-row strong").textContent; // Nama kreator video ini
        const cocokCari = kata === "" || teks.includes(kata); // Cocok jika tidak ada kata atau teks memuat kata
        const cocokTab = modeBeranda === "saran" || diikuti.includes(kreator); // Tab Saran menampilkan semua; tab Mengikuti hanya kreator yang diikuti
        post.hidden = !(cocokCari && cocokTab); // Sembunyikan jika salah satu syarat tidak terpenuhi
        if (!post.hidden) tampil++; // Menghitung yang tampil
    }); // Menutup perulangan

    hentikanVideoLain(null); // Menjeda semua video; video yang disembunyikan (display none) tetap bersuara jika tidak dijeda
    postinganAktif = null; // Mengosongkan video aktif agar dipilih ulang oleh pengamat
    wadahVideo.scrollTo({ top: 0 }); // Kembali ke atas

    if (pesanKosong) { // Jika elemen pesan sudah dibuat
        pesanKosong.hidden = tampil > 0; // Pesan tampil hanya jika tidak ada video
        pesanKosong.textContent = terjemah(modeBeranda === "mengikuti" && kata === "" ? "belumIkut" : "tidakCocok"); // Pesan sesuai penyebab kosong
    } // Menutup if pesanKosong
} // Menutup fungsi terapkanFilter

function pindahTab(mode) { // Berpindah antara tab Saran dan Mengikuti
    modeBeranda = mode; // Mencatat tab aktif
    document.querySelectorAll(".sidebar-navigation .nav-link").forEach(link => { // Memperbarui tanda menu aktif
        link.classList.toggle("active", link.dataset.tab === mode); // Hanya menu dengan data-tab yang cocok yang aktif
    }); // Menutup perulangan
    terapkanFilter(); // Menerapkan filter baru
} // Menutup fungsi pindahTab

function siapkanMenuBeranda() { // Memasang klik pada menu Saran dan Mengikuti
    const menuSaran = document.querySelector('.sidebar-navigation .nav-link[href="homepage.html"]'); // Mengambil menu Saran
    const menuIkut = document.querySelector('.sidebar-navigation .nav-link[href="#mengikuti"]'); // Mengambil menu Mengikuti
    if (!menuSaran || !menuIkut) return; // Berhenti jika menu tidak ada

    menuSaran.dataset.tab = "saran"; // Penanda tab agar pindahTab bisa menandai menu aktif
    menuIkut.dataset.tab = "mengikuti"; // Penanda tab untuk Mengikuti

    pesanKosong = document.createElement("div"); // Membuat tempat pesan saat video kosong
    pesanKosong.className = "feed-empty"; // Class untuk CSS
    pesanKosong.hidden = true; // Tersembunyi sampai dibutuhkan
    document.querySelector(".main-content").appendChild(pesanKosong); // Menaruhnya di atas area video

    menuSaran.addEventListener("click", (e) => { // Klik menu Saran
        e.preventDefault(); // Mencegah memuat ulang halaman
        pindahTab("saran"); // Menampilkan semua video
    }); // Menutup pendengar Saran

    menuIkut.addEventListener("click", (e) => { // Klik menu Mengikuti
        e.preventDefault(); // Mencegah lompat ke #mengikuti
        if (!wajibLogin(terjemah("loginMengikuti"))) return; // Tab ini butuh login karena daftar ikut tersimpan per akun
        pindahTab("mengikuti"); // Menampilkan video kreator yang diikuti
    }); // Menutup pendengar Mengikuti
} // Menutup fungsi siapkanMenuBeranda

/* ================================================== */
/* BAGIAN 9D: VIDEO UNGGAHAN PENGGUNA */
/* ================================================== */

function buatPostUnggahan(v, pengguna) { // Membuat satu postingan dari video yang diunggah; strukturnya sama dengan postingan di HTML
    const post = document.createElement("article"); // Membuat elemen postingan
    post.className = "video-post"; // Class yang sama agar CSS dan JS lain berlaku
    post.id = "video-u" + v.id; // Id berawalan u agar tidak bentrok dengan video-1 sampai video-4
    post.dataset.unggahan = "1"; // Penanda bahwa ini video unggahan

    post.innerHTML = [ // Kerangka HTML tanpa data pengguna; data pengguna dimasukkan terpisah lewat textContent agar aman
        '<div class="video-stage">', // Area tampil video
        '<video class="feed-video" muted loop playsinline preload="metadata"></video>', // Video; sumbernya dipasang di bawah
        '<div class="video-description">', // Info kreator
        '<div class="creator-row">', // Baris kreator
        '<img src="../assets/logo.png" alt="Foto kreator">', // Foto sementara
        '<strong></strong>', // Nama kreator; diisi di bawah
        '<button class="follow-button" type="button"></button>', // Tombol Ikuti; tulisannya diisi di bawah sesuai bahasa
        '</div>', // Menutup baris kreator
        '<p class="video-caption"></p>', // Deskripsi; diisi di bawah
        '<p class="video-music"><i class="fa-solid fa-music"></i> <span></span></p>', // Info audio; teks diisi di bawah
        '</div></div>', // Menutup video-description dan video-stage
        '<div class="video-actions">', // Tombol kanan
        '<button class="video-navigation previous-video" type="button" onclick="scrollVideo(-1)" aria-label="Video sebelumnya"><i class="fa-solid fa-chevron-up"></i></button>', // Panah atas
        '<button class="video-navigation next-video" type="button" onclick="scrollVideo(1)" aria-label="Video berikutnya"><i class="fa-solid fa-chevron-down"></i></button>', // Panah bawah
        '<button class="action-button like-button" type="button" onclick="toggleLike(this)" aria-label="Sukai video"><i class="fa-solid fa-heart"></i><span class="action-count">0</span></button>', // Like, mulai dari 0
        '<button class="action-button comment-button" type="button" onclick="openComment(this)" aria-label="Komentar video"><i class="fa-solid fa-comment-dots"></i><span class="action-count">0</span></button>', // Komentar, mulai dari 0
        '<button class="action-button save-button" type="button" onclick="toggleSave(this)" aria-label="Simpan video"><i class="fa-solid fa-bookmark"></i><span class="action-count">0</span></button>', // Simpan, mulai dari 0
        '<button class="action-button share-button" type="button" onclick="shareVideo(this)" aria-label="Bagikan video"><i class="fa-solid fa-share"></i><span class="action-count">0</span></button>', // Bagikan, mulai dari 0
        '</div>', // Menutup video-actions
        '<div class="video-player-controls">', // Bar kontrol bawah
        '<div class="progress-container"><input class="video-progress" type="range" min="0" max="100" step="0.1" value="0" aria-label="Progres video"></div>', // Penggeser progres
        '<div class="player-bottom"><div class="player-left">', // Baris bawah dan kelompok kiri
        '<button class="player-button play-button" type="button" onclick="togglePlay(this)" aria-label="Putar atau jeda video"><i class="fa-solid fa-play"></i></button>', // Tombol play
        '<span class="video-time">00:00 / 00:00</span>', // Waktu
        '</div><div class="player-right">', // Menutup kiri, membuka kelompok kanan
        '<button class="player-button speed-button" type="button" onclick="changeSpeed(this)">1.0x</button>', // Kecepatan
        '<button class="player-button caption-button" type="button" aria-label="Subtitle">CC</button>', // Subtitle
        '<button class="player-button sound-button" type="button" onclick="toggleSuara(this)" aria-label="Aktifkan atau matikan suara"><i class="fa-solid fa-volume-xmark"></i></button>', // Suara
        '<button class="player-button more-button" type="button" aria-label="Pengaturan lainnya"><i class="fa-solid fa-ellipsis"></i></button>', // Tiga titik
        '</div></div></div>' // Menutup kanan, player-bottom, dan video-player-controls
    ].join(""); // Menggabungkan semua potongan menjadi satu teks HTML

    post.querySelector(".feed-video").src = URL.createObjectURL(v.blob); // Membuat alamat sementara dari berkas yang tersimpan di browser
    post.querySelector(".creator-row strong").textContent = "@" + v.pemilik; // Nama kreator; textContent aman dari penyisipan kode
    post.querySelector(".video-caption").textContent = v.caption || ""; // Deskripsi; kosong jika tidak diisi
    post.querySelector(".video-music span").textContent = "Suara asli - " + v.pemilik; // Info audio
    if (v.pemilik === pengguna) { // Video milik pengguna yang sedang masuk
        post.querySelector(".follow-button").remove(); // Pengguna tidak perlu mengikuti dirinya sendiri
    } else { // Video milik orang lain
        post.querySelector(".follow-button").textContent = terjemah("ikuti"); // Tulisan tombol sesuai bahasa aktif
    } // Menutup if-else
    return post; // Mengembalikan postingan yang sudah jadi
} // Menutup fungsi buatPostUnggahan

async function muatVideoUnggahan() { // Menaruh video unggahan di bagian paling atas beranda
    if (!wadahVideo || typeof ambilSemuaVideo !== "function") return; // Berhenti jika bukan beranda atau penyimpanan tidak dimuat
    const daftar = await ambilSemuaVideo(); // Mengambil semua video unggahan (terbaru di depan)
    const pengguna = typeof penggunaAktif === "function" ? penggunaAktif() : null; // Mengambil pengguna yang masuk
    const post = daftar.filter(v => v.blob).map(v => buatPostUnggahan(v, pengguna)); // Membuat postingan; data tanpa berkas dilewati
    wadahVideo.prepend(...post); // prepend menaruh semuanya di awal dengan urutan tetap
} // Menutup fungsi muatVideoUnggahan

function siapkanMenuUnggah() { // Menu Unggah hanya bisa dibuka kalau pengguna sudah punya akun dan masuk
    const menuUnggah = document.querySelector('.sidebar-navigation .nav-link[href="upload.html"]'); // Mengambil menu Unggah
    if (!menuUnggah) return; // Berhenti jika menu tidak ada
    menuUnggah.addEventListener("click", (e) => { // Klik menu Unggah
        if (!wajibLogin(terjemah("loginUnggah"))) e.preventDefault(); // Belum masuk: tampilkan pesan dan batalkan perpindahan halaman; sudah masuk: lanjut ke halaman unggah
    }); // Menutup pendengar klik
} // Menutup fungsi siapkanMenuUnggah

/* ================================================== */
/* BAGIAN 10: MENJALANKAN SEMUANYA */
/* ================================================== */

async function mulaiHalaman() { // Urutan menjalankan beranda; async karena video unggahan dibaca dari browser
    await muatVideoUnggahan(); // Pertama masukkan video unggahan; harus sebelum langkah lain agar ikut terdaftar
    daftarkanVideo(); // Mendaftarkan semua video (bawaan dan unggahan) ke pengamat
    aktifkanFiturTambahan(); // Mengaktifkan fitur tambahan
    siapkanMenuBeranda(); // Mengaktifkan tab Saran dan Mengikuti
    siapkanMenuUnggah(); // Mengaktifkan penjagaan menu Unggah (wajib login)
    new MutationObserver(daftarkanVideo).observe(wadahVideo, { childList: true }); // Jika nanti ada video baru ditambahkan lewat JS, otomatis terdaftar
    siapkanKomentar(); // Mengaktifkan fitur komentar
    pulihkanInteraksi(); // Memulihkan Like, Simpan, dan Ikuti pengguna
    bukaDariHash(); // Menggulir ke video tertentu bila alamat memintanya
} // Menutup fungsi mulaiHalaman

if (wadahVideo) mulaiHalaman(); // Hanya jalan jika halaman memiliki daftar video