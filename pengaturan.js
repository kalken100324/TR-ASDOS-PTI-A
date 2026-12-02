/* ================================================== */
/* BAGIAN 1: KAMUS BAHASA */
/* Alasan: semua tulisan antarmuka disimpan di satu tempat agar mudah ditambah atau diganti. */
/* ================================================== */

const kamus = { // Kamus dua bahasa; kunci sama, isinya berbeda
    id: { // Bahasa Indonesia
        cari: "Cari video...", navSaran: "Saran", navMengikuti: "Mengikuti", navProfil: "Profil", navLainnya: "Lainnya", navUnggah: "Unggah", // Teks sidebar
        logMasuk: "Log masuk", keluar: "Keluar", masukSebagai: "Masuk sebagai @", // Teks login
        perusahaan: "Perusahaan", program: "Program", kebijakan: "Ketentuan dan Kebijakan", // Teks footer
        ikuti: "Ikuti", mengikuti: "Mengikuti", // Tombol Ikuti
        komentar: "Komentar", tambahKomentar: "Tambahkan komentar...", belumKomentar: "Belum ada komentar. Jadilah yang pertama!", hapus: "Hapus", // Teks komentar
        baruSaja: "Baru saja", menitLalu: "{n} menit lalu", jamLalu: "{n} jam lalu", hariLalu: "{n} hari lalu", // Waktu komentar; {n} diganti angka
        pengaturan: "Pengaturan", modeGelap: "Mode gelap", "mode biru": "Mode Biru", bahasaJudul: "Bahasa", // Teks menu Lainnya
        loginSuka: "Log masuk dulu untuk menyukai video.", loginSimpan: "Log masuk dulu untuk menyimpan video.", loginIkut: "Log masuk dulu untuk mengikuti kreator.", loginKomentar: "Log masuk dulu untuk berkomentar.", loginUnggah: "Log masuk dulu untuk mengunggah video.", // Pesan wajib login
        videoDisimpan: "Video disimpan", videoDihapus: "Video dihapus dari simpanan", tautanDisalin: "Tautan video disalin", // Pesan konfirmasi
        klikPutar: "Klik video untuk memutar", videoGagal: "video tidak bisa dimuat. Cek folder/nama file atau format videonya.", // Pesan video
        loginMengikuti: "Log masuk dulu untuk melihat video dari kreator yang kamu ikuti.", belumIkut: "Kamu belum mengikuti siapa pun. Ikuti kreator di tab Saran agar videonya muncul di sini.", tidakCocok: "Tidak ada video yang cocok." // Pesan tab Mengikuti dan pencarian
    }, // Menutup bahasa Indonesia
    en: { // Bahasa Inggris
        cari: "Search videos...", navSaran: "For You", navMengikuti: "Following", navProfil: "Profile", navLainnya: "More", navUnggah: "Upload", // Teks sidebar
        logMasuk: "Log in", keluar: "Log out", masukSebagai: "Signed in as @", // Teks login
        perusahaan: "Company", program: "Programs", kebijakan: "Terms and Policies", // Teks footer
        ikuti: "Follow", mengikuti: "Following", // Tombol Ikuti
        komentar: "Comments", tambahKomentar: "Add a comment...", belumKomentar: "No comments yet. Be the first!", hapus: "Delete", // Teks komentar
        baruSaja: "Just now", menitLalu: "{n} min ago", jamLalu: "{n} hr ago", hariLalu: "{n} days ago", // Waktu komentar
        pengaturan: "Settings", modeGelap: "Dark mode", "mode biru": "Blue Mode", bahasaJudul: "Language", // Teks menu Lainnya
        loginSuka: "Log in to like videos.", loginSimpan: "Log in to save videos.", loginIkut: "Log in to follow creators.", loginKomentar: "Log in to comment.", loginUnggah: "Log in to upload videos.", // Pesan wajib login
        videoDisimpan: "Video saved", videoDihapus: "Video removed from saved", tautanDisalin: "Video link copied", // Pesan konfirmasi
        klikPutar: "Click the video to play", videoGagal: "video could not be loaded. Check the folder, file name, or video format.", // Pesan video
        loginMengikuti: "Log in to see videos from creators you follow.", belumIkut: "You are not following anyone yet. Follow creators in For You and their videos will show up here.", tidakCocok: "No matching videos." // Pesan tab Mengikuti dan pencarian
    } // Menutup bahasa Inggris
}; // Menutup kamus

/* ================================================== */
/* BAGIAN 2: PENGATURAN TERSIMPAN */
/* ================================================== */

const kunciBahasa = "toktok_bahasa"; // Nama penyimpanan pilihan bahasa
const kunciTema = "toktok_tema"; // Nama penyimpanan pilihan tema

function bacaTeks(kunci) { // Membaca satu teks dari browser
    try { return localStorage.getItem(kunci); } catch (e) { return null; } // try-catch agar tidak error jika penyimpanan diblokir
} // Menutup fungsi bacaTeks

function tulisTeks(kunci, nilai) { // Menyimpan satu teks ke browser
    try { localStorage.setItem(kunci, nilai); } catch (e) {} // Error diabaikan; pengaturan tetap berlaku selama halaman terbuka
} // Menutup fungsi tulisTeks

let bahasaAktif = bacaTeks(kunciBahasa) === "en" ? "en" : "id"; // Bahasa aktif; selain en dianggap Indonesia (bawaan)
let temaTerang = bacaTeks(kunciTema) === "terang"; // true jika tema terang; bawaan gelap seperti TikTok

function terjemah(kunci, angka) { // Mengambil tulisan sesuai bahasa aktif; dipanggil juga oleh landing.js dan auth.js
    let teks = (kamus[bahasaAktif] && kamus[bahasaAktif][kunci]) || kamus.id[kunci] || kunci; // Cari di bahasa aktif, lalu Indonesia, terakhir tampilkan kuncinya agar masalah mudah terlihat
    if (angka !== undefined) teks = teks.replace("{n}", angka); // Mengganti {n} dengan angka bila diberikan
    return teks; // Mengembalikan tulisan
} // Menutup fungsi terjemah

/* ================================================== */
/* BAGIAN 3: MENERAPKAN TEMA DAN BAHASA */
/* ================================================== */

function terapkanTema() { // Memasang atau melepas class tema terang
    document.documentElement.classList.toggle("tema-terang", temaTerang); // CSS tema terang aktif jika class ada
    const saklar = document.getElementById("switchTema"); // Mengambil saklar Mode gelap
    if (saklar) saklar.setAttribute("aria-checked", String(!temaTerang)); // Saklar menyala jika mode gelap aktif; aria-checked dipakai CSS dan pembaca layar
} // Menutup fungsi terapkanTema

function terapkanBahasa() { // Menerjemahkan semua teks yang punya penanda data-i18n
    document.documentElement.lang = bahasaAktif; // Memberi tahu browser bahasa halaman
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = terjemah(el.dataset.i18n); }); // Mengganti isi teks
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = terjemah(el.dataset.i18nPlaceholder); }); // Mengganti teks petunjuk kolom
    const nama = document.getElementById("namaBahasa"); // Mengambil tulisan bahasa di baris menu
    if (nama) nama.textContent = bahasaAktif === "en" ? "English" : "Bahasa Indonesia"; // Menampilkan nama bahasa aktif
    document.querySelectorAll(".bahasa-opsi").forEach(o => o.classList.toggle("dipilih", o.dataset.bahasa === bahasaAktif)); // Menandai pilihan yang aktif dengan tanda centang
} // Menutup fungsi terapkanBahasa

/* ================================================== */
/* BAGIAN 4: PANEL MENU LAINNYA */
/* ================================================== */

function tampilkanLihat(nama) { // Berpindah antara tampilan utama dan daftar bahasa
    const bahasa = nama === "bahasa"; // true jika tampilan daftar bahasa
    document.getElementById("viewUtama").hidden = bahasa; // Sembunyikan tampilan utama saat memilih bahasa
    document.getElementById("viewBahasa").hidden = !bahasa; // Tampilkan daftar bahasa saat dibutuhkan
    document.getElementById("moreBack").hidden = !bahasa; // Tombol kembali hanya muncul di daftar bahasa
    const judul = document.getElementById("moreTitle"); // Mengambil judul panel
    judul.dataset.i18n = bahasa ? "bahasaJudul" : "navLainnya"; // Mengganti kunci terjemahan judul
    judul.textContent = terjemah(judul.dataset.i18n); // Menampilkan judul sesuai kunci baru
} // Menutup fungsi tampilkanLihat

function bukaPanel() { // Membuka panel Lainnya
    const panel = document.getElementById("morePanel"); // Mengambil panel
    tampilkanLihat("utama"); // Selalu mulai dari tampilan utama
    panel.classList.add("terbuka"); // Memunculkan panel (animasi diatur CSS)
    panel.setAttribute("aria-hidden", "false"); // Memberi tahu pembaca layar bahwa panel terlihat
} // Menutup fungsi bukaPanel

function tutupPanel() { // Menutup panel Lainnya
    const panel = document.getElementById("morePanel"); // Mengambil panel
    panel.classList.remove("terbuka"); // Menyembunyikan panel
    panel.setAttribute("aria-hidden", "true"); // Memberi tahu pembaca layar bahwa panel tersembunyi
} // Menutup fungsi tutupPanel

function ubahBahasa(kode) { // Mengganti bahasa
    if (kode === bahasaAktif) { tampilkanLihat("utama"); return; } // Jika sama, cukup kembali ke tampilan utama
    tulisTeks(kunciBahasa, kode); // Menyimpan pilihan
    location.reload(); // Memuat ulang halaman agar semua teks (termasuk yang dibuat JavaScript) memakai bahasa baru
} // Menutup fungsi ubahBahasa

function siapkanPengaturan() { // Memasang semua pendengar kejadian
    const panel = document.getElementById("morePanel"); // Mengambil panel
    const menu = document.querySelector('.nav-link[href="#lainnya"]'); // Mengambil menu Lainnya di sidebar
    if (!panel || !menu) return; // Berhenti jika halaman tidak punya panel (halaman lain)

    menu.addEventListener("click", (e) => { // Klik menu Lainnya
        e.preventDefault(); // Mencegah lompat ke #lainnya
        if (panel.classList.contains("terbuka")) tutupPanel(); else bukaPanel(); // Klik kedua menutup panel
    }); // Menutup pendengar menu

    document.getElementById("moreClose").addEventListener("click", tutupPanel); // Tombol X menutup panel
    document.getElementById("moreBack").addEventListener("click", () => tampilkanLihat("utama")); // Tombol kembali ke tampilan utama
    document.getElementById("rowBahasa").addEventListener("click", () => tampilkanLihat("bahasa")); // Baris Bahasa membuka daftar bahasa

    document.getElementById("switchTema").addEventListener("click", () => { // Saklar Mode gelap
        temaTerang = !temaTerang; // Membalik pilihan tema
        tulisTeks(kunciTema, temaTerang ? "terang" : "gelap"); // Menyimpan pilihan
        terapkanTema(); // Menerapkan seketika tanpa memuat ulang
    }); // Menutup pendengar saklar

    document.querySelectorAll(".bahasa-opsi").forEach(o => { // Setiap pilihan bahasa
        o.addEventListener("click", () => ubahBahasa(o.dataset.bahasa)); // Klik mengganti bahasa
    }); // Menutup perulangan

    document.addEventListener("keydown", (e) => { // Tombol keyboard
        if (e.key === "Escape" && panel.classList.contains("terbuka")) tutupPanel(); // Esc menutup panel
    }); // Menutup pendengar keyboard

    document.addEventListener("click", (e) => { // Klik di mana saja
        if (!panel.classList.contains("terbuka")) return; // Abaikan jika panel tertutup
        if (panel.contains(e.target) || menu.contains(e.target)) return; // Klik di dalam panel atau pada menu tidak menutup
        tutupPanel(); // Klik di luar menutup panel
    }); // Menutup pendengar klik luar
} // Menutup fungsi siapkanPengaturan

/* ================================================== */
/* BAGIAN 5: MENJALANKAN */
/* ================================================== */

terapkanTema(); // Menerapkan tema tersimpan
terapkanBahasa(); // Menerjemahkan teks halaman
siapkanPengaturan(); // Mengaktifkan panel Lainnya