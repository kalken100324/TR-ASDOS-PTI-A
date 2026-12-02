/* ================================================== */
/* BAGIAN 1: DATA DAN PENGGUNA */
/* ================================================== */

const kunciProfil = "toktok_profil"; // Nama penyimpanan nama tampilan dan bio
const kunciKomentarSimpan = "toktok_komentar"; // Nama penyimpanan komentar; sama dengan yang dipakai fitur komentar di beranda
const daftarVideo = [ // Daftar video; harus sama dengan video di homepage.html
    { id: "video-1", nomor: 1, kreator: "@Apa ini" }, // Video pertama
    { id: "video-2", nomor: 2, kreator: "@Damm" }, // Video kedua
    { id: "video-3", nomor: 3, kreator: "@Adios" }, // Video ketiga
    { id: "video-4", nomor: 4, kreator: "@Tratau" }, // Video keempat
    { id: "video-5", nomor: 5, kreator: "@Hidup" }, // Video kelima
    { id: "video-6", nomor: 6, kreator: "@MBG" }, // Video keenam
    { id: "video-7", nomor: 7, kreator: "@Timur" }, // Video ketujuh
    { id: "video-8", nomor: 8, kreator: "@Try" }, // Video kedelapan
    { id: "video-9", nomor: 9, kreator: "@Foe" }, // Video kesembilan
    { id: "video-10", nomor: 10, kreator: "@fufufafa" } // Video kesepuluh
]; // Menutup daftar video
const penggunaProfil = penggunaAktif(); // Mengambil pengguna yang masuk (fungsi dari auth.js)
let tabAktif = "video"; // Menyimpan tab yang sedang dibuka; awalnya Video saya

/* ================================================== */
/* BAGIAN 2: FUNGSI DATA */
/* ================================================== */

function ambilProfil() { // Mengambil nama tampilan dan bio pengguna
    const semua = bacaJSON(kunciProfil, {}); // Mengambil data semua pengguna
    return semua[penggunaProfil] || { nama: "", bio: "" }; // Mengembalikan data pengguna ini, atau kosong jika belum diisi
} // Menutup fungsi ambilProfil

function simpanProfil(data) { // Menyimpan nama tampilan dan bio
    const semua = bacaJSON(kunciProfil, {}); // Mengambil data semua pengguna
    semua[penggunaProfil] = data; // Memperbarui data pengguna ini
    tulisJSON(kunciProfil, semua); // Menyimpan ke browser
} // Menutup fungsi simpanProfil

function komentarSaya() { // Mengumpulkan semua komentar milik pengguna dari semua video
    const semua = bacaJSON(kunciKomentarSimpan, {}); // Mengambil komentar semua video
    const hasil = []; // Wadah hasil
    Object.keys(semua).forEach(idVideo => { // Memeriksa setiap video
        semua[idVideo].forEach(k => { // Memeriksa setiap komentar pada video itu
            if (k.milikSaya && k.nama === "@" + penggunaProfil) hasil.push({ idVideo, teks: k.teks, waktu: k.waktu }); // Mengambil hanya komentar milik pengguna ini
        }); // Menutup perulangan komentar
    }); // Menutup perulangan video
    return hasil.sort((a, b) => b.waktu - a.waktu); // Mengurutkan dari yang terbaru
} // Menutup fungsi komentarSaya

async function semuaVideo() { // Menggabungkan video unggahan dan video bawaan
    const unggahan = typeof ambilSemuaVideo === "function" ? await ambilSemuaVideo() : []; // Mengambil video unggahan; kosong jika penyimpanan tidak dimuat
    const diubah = unggahan.filter(v => v.blob).map(v => ({ // Menyamakan bentuk data dengan video bawaan
        id: "video-u" + v.id, // Id sama seperti di beranda
        kreator: "@" + v.pemilik, // Nama kreator
        pemilik: v.pemilik, // Pemilik asli, dipakai untuk menyaring tab Video saya
        idDB: v.id, // Id di database, dipakai untuk menghapus
        blob: v.blob // Berkas video
    })); // Menutup map
    return diubah.concat(daftarVideo); // Video unggahan di depan, lalu video bawaan
} // Menutup fungsi semuaVideo

function formatTanggal(waktu) { // Mengubah waktu menjadi tanggal bahasa Indonesia
    return new Date(waktu).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); // Contoh hasil: 29 November 2026
} // Menutup fungsi formatTanggal

/* ================================================== */
/* BAGIAN 3: MENAMPILKAN PROFIL */
/* ================================================== */

async function tampilkanProfil() { // Mengisi kepala profil dan statistik
    const profil = ambilProfil(); // Mengambil nama tampilan dan bio
    const interaksi = ambilInteraksi(penggunaProfil); // Mengambil like, simpan, dan ikuti
    const akun = bacaJSON(kunciPengguna, []).find(p => p.username === penggunaProfil); // Mencari data akun untuk tanggal bergabung
    const videoSaya = (await semuaVideo()).filter(v => v.idDB && v.pemilik === penggunaProfil); // Menghitung video yang diunggah pengguna ini

    document.getElementById("profileAvatar").textContent = penggunaProfil.charAt(0).toUpperCase(); // Huruf pertama username sebagai inisial
    document.getElementById("profileUsername").textContent = "@" + penggunaProfil; // Menampilkan username
    document.getElementById("profileNama").textContent = profil.nama; // Menampilkan nama tampilan; textContent aman dari penyisipan kode
    document.getElementById("profileBio").textContent = profil.bio || "Belum ada bio."; // Menampilkan bio atau tulisan pengganti
    document.getElementById("profileJoin").textContent = akun ? "Bergabung sejak " + formatTanggal(akun.dibuat) : ""; // Menampilkan tanggal bergabung jika akun ditemukan
    document.getElementById("statVideo").textContent = videoSaya.length; // Jumlah video unggahan
    document.getElementById("statIkut").textContent = interaksi.ikut.length; // Jumlah kreator diikuti
    document.getElementById("statSuka").textContent = interaksi.suka.length; // Jumlah video disukai
    document.getElementById("statKomentar").textContent = komentarSaya().length; // Jumlah komentar pengguna
} // Menutup fungsi tampilkanProfil

function buatKosong(pesan) { // Membuat tulisan pengganti saat isi kosong
    const p = document.createElement("p"); // Membuat paragraf
    p.className = "empty-state"; // Class untuk CSS
    p.textContent = pesan; // Mengisi pesan
    return p; // Mengembalikan elemen
} // Menutup fungsi buatKosong

function buatKartuVideo(v, bisaHapus) { // Membuat kartu pratinjau satu video
    const bungkus = document.createElement("div"); // Pembungkus agar tombol hapus tidak berada di dalam tautan
    bungkus.className = "video-item"; // Class untuk CSS

    const kartu = document.createElement("a"); // Kartu berupa tautan agar bisa diklik
    kartu.className = "video-card"; // Class untuk CSS
    kartu.href = "homepage.html#" + v.id; // Tautan ke beranda yang langsung menggulir ke video ini

    const video = document.createElement("video"); // Membuat elemen video pratinjau
    video.muted = true; // Tanpa suara agar boleh diputar saat hover
    video.loop = true; // Berulang saat hover
    video.playsInline = true; // Tidak fullscreen di HP
    video.preload = "metadata"; // Hanya memuat info awal agar hemat data
    if (v.blob) { // Video unggahan: sumber dari berkas tersimpan
        video.src = URL.createObjectURL(v.blob) + "#t=0.1"; // Alamat sementara; #t=0.1 menampilkan gambar pada detik 0,1 sebagai sampul
    } else { // Video bawaan: sumber dari folder
        ["vidio", "video"].forEach(folder => { // Dua folder cadangan, sama seperti di beranda
            const sumber = document.createElement("source"); // Membuat sumber video
            sumber.src = "../" + folder + "/v" + v.nomor + ".mp4#t=0.1"; // #t=0.1 untuk sampul
            sumber.type = "video/mp4"; // Jenis berkas
            video.appendChild(sumber); // Memasukkan sumber ke video
        }); // Menutup perulangan folder
    } // Menutup if-else sumber
    kartu.addEventListener("mouseenter", () => video.play().catch(() => {})); // Memutar pratinjau saat kursor masuk
    kartu.addEventListener("mouseleave", () => { video.pause(); video.currentTime = 0.1; }); // Menghentikan dan kembali ke sampul saat kursor keluar
    kartu.appendChild(video); // Memasukkan video ke kartu

    const info = document.createElement("div"); // Membuat tulisan di bawah kartu
    info.className = "video-card-info"; // Class untuk CSS
    info.textContent = v.kreator; // Menampilkan nama kreator
    kartu.appendChild(info); // Memasukkan tulisan ke kartu
    bungkus.appendChild(kartu); // Memasukkan kartu ke pembungkus

    if (bisaHapus) { // Tombol hapus hanya untuk video milik pengguna
        const hapus = document.createElement("button"); // Membuat tombol hapus
        hapus.className = "card-delete"; // Class untuk CSS
        hapus.type = "button"; // Mencegah perilaku submit
        hapus.setAttribute("aria-label", "Hapus video"); // Label untuk pembaca layar
        hapus.innerHTML = '<i class="fa-solid fa-trash"></i>'; // Ikon tempat sampah (teks tetap, bukan data pengguna)
        hapus.addEventListener("click", async () => { // Saat tombol ditekan
            if (!confirm("Hapus video ini? Tindakan ini tidak bisa dibatalkan.")) return; // Meminta konfirmasi; batal jika pengguna menolak
            await hapusVideo(v.idDB); // Menghapus dari penyimpanan
            await tampilkanProfil(); // Memperbarui angka statistik
            await tampilkanTab(tabAktif); // Memperbarui isi tab
        }); // Menutup pendengar klik
        bungkus.appendChild(hapus); // Memasukkan tombol ke pembungkus
    } // Menutup if bisaHapus

    return bungkus; // Mengembalikan pembungkus
} // Menutup fungsi buatKartuVideo

async function tampilkanTab(nama) { // Menampilkan isi tab yang dipilih
    tabAktif = nama; // Mencatat tab aktif
    document.querySelectorAll(".tab-button").forEach(t => t.classList.toggle("active", t.dataset.tab === nama)); // Menandai hanya tab yang dipilih
    const isi = document.getElementById("isiTab"); // Mengambil tempat isi

    if (nama === "komentar") { // Tab komentar
        isi.textContent = ""; // Mengosongkan isi lama
        const daftar = komentarSaya(); // Mengambil komentar pengguna
        if (daftar.length === 0) { isi.appendChild(buatKosong("Kamu belum menulis komentar.")); return; } // Pesan kosong lalu berhenti
        daftar.forEach(k => { // Membuat satu baris per komentar
            const baris = document.createElement("a"); // Baris berupa tautan ke video
            baris.className = "comment-row"; // Class untuk CSS
            baris.href = "homepage.html#" + k.idVideo; // Tautan ke video tempat komentar ditulis
            const teks = document.createElement("p"); // Isi komentar
            teks.textContent = k.teks; // textContent agar aman dari penyisipan kode
            const ket = document.createElement("small"); // Keterangan
            ket.textContent = "Di " + (k.idVideo.indexOf("video-u") === 0 ? "video unggahan" : k.idVideo.replace("video-", "video ")) + " · " + formatTanggal(k.waktu); // Contoh: Di video 2 · 29 November 2026
            baris.appendChild(teks); // Memasukkan isi
            baris.appendChild(ket); // Memasukkan keterangan
            isi.appendChild(baris); // Memasukkan baris ke halaman
        }); // Menutup perulangan komentar
        return; // Selesai untuk tab komentar
    } // Menutup if komentar

    const semua = await semuaVideo(); // Mengambil semua video (menunggu pembacaan penyimpanan)
    let pilihan; // Video yang akan ditampilkan
    let pesanKosong; // Pesan jika kosong
    if (nama === "video") { // Tab Video saya
        pilihan = semua.filter(v => v.idDB && v.pemilik === penggunaProfil); // Hanya video yang diunggah pengguna ini
        pesanKosong = "Kamu belum mengunggah video. Pilih menu Unggah di beranda."; // Pesan kosong
    } else { // Tab Disukai atau Disimpan
        const idDipilih = ambilInteraksi(penggunaProfil)[nama]; // Mengambil id video untuk tab ini
        pilihan = semua.filter(v => idDipilih.includes(v.id)); // Menyaring video yang cocok
        pesanKosong = nama === "suka" ? "Belum ada video yang kamu sukai." : "Belum ada video yang kamu simpan."; // Pesan sesuai tab
    } // Menutup if-else tab

    if (tabAktif !== nama) return; // Jika pengguna sudah pindah tab selama menunggu, jangan menimpa tampilan tab lain
    isi.textContent = ""; // Mengosongkan isi lama
    if (pilihan.length === 0) { isi.appendChild(buatKosong(pesanKosong)); return; } // Pesan kosong lalu berhenti
    const kisi = document.createElement("div"); // Membuat kisi kartu
    kisi.className = "video-grid"; // Class untuk CSS
    pilihan.forEach(v => kisi.appendChild(buatKartuVideo(v, nama === "video"))); // Membuat kartu; tombol hapus hanya di tab Video saya
    isi.appendChild(kisi); // Memasukkan kisi ke halaman
} // Menutup fungsi tampilkanTab

/* ================================================== */
/* BAGIAN 4: EDIT PROFIL DAN TOMBOL */
/* ================================================== */

function pasangTombol() { // Memasang semua pendengar kejadian
    const form = document.getElementById("formEdit"); // Mengambil form edit

    document.getElementById("btnEdit").addEventListener("click", () => { // Tombol Edit profil
        const profil = ambilProfil(); // Mengambil data saat ini
        document.getElementById("inputNama").value = profil.nama; // Mengisi kolom nama dengan nilai saat ini
        document.getElementById("inputBio").value = profil.bio; // Mengisi kolom bio dengan nilai saat ini
        form.hidden = false; // Menampilkan form
        document.getElementById("inputNama").focus(); // Memfokuskan kolom pertama
    }); // Menutup pendengar Edit

    document.getElementById("btnBatal").addEventListener("click", () => { form.hidden = true; }); // Tombol Batal menyembunyikan form

    form.addEventListener("submit", (e) => { // Saat form disimpan
        e.preventDefault(); // Mencegah halaman dimuat ulang
        simpanProfil({ // Menyimpan data baru
            nama: document.getElementById("inputNama").value.trim(), // Nama tanpa spasi pinggir
            bio: document.getElementById("inputBio").value.trim() // Bio tanpa spasi pinggir
        }); // Menutup objek data
        form.hidden = true; // Menyembunyikan form
        tampilkanProfil(); // Memperbarui tampilan profil
    }); // Menutup pendengar submit

    document.getElementById("btnKeluar").addEventListener("click", keluarAkun); // Tombol Keluar memakai fungsi dari auth.js

    document.querySelectorAll(".tab-button").forEach(tombol => { // Memasang klik pada setiap tab
        tombol.addEventListener("click", () => tampilkanTab(tombol.dataset.tab)); // Klik menampilkan isi tab
    }); // Menutup perulangan tab
} // Menutup fungsi pasangTombol

/* ================================================== */
/* BAGIAN 5: MENJALANKAN HALAMAN */
/* ================================================== */

if (!penggunaProfil) { // Jika belum masuk
    location.replace("login.html"); // Alihkan ke halaman login; replace agar tombol kembali tidak memutar
} else { // Jika sudah masuk
    tampilkanProfil(); // Mengisi kepala profil
    tampilkanTab(tabAktif); // Menampilkan tab awal
    pasangTombol(); // Mengaktifkan tombol
} // Menutup if-else