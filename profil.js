/* ================================================== */
/* BAGIAN 1: DATA DAN PENGGUNA */
/* ================================================== */

const kunciProfil = "toktok_profil"; // Nama penyimpanan nama tampilan dan bio
const daftarVideo = [ // Daftar video bawaan; harus sama dengan video di homepage.html
    { id: "video-1", nomor: 1, kreator: "@Apa ini" },
    { id: "video-2", nomor: 2, kreator: "@Damm" },
    { id: "video-3", nomor: 3, kreator: "@Adios" },
    { id: "video-4", nomor: 4, kreator: "@Tratau" },
    { id: "video-5", nomor: 5, kreator: "@Hidup" },
    { id: "video-6", nomor: 6, kreator: "@MBG" },
    { id: "video-7", nomor: 7, kreator: "@Timur" },
    { id: "video-8", nomor: 8, kreator: "@Try" },
    { id: "video-9", nomor: 9, kreator: "@Foe" },
    { id: "video-10", nomor: 10, kreator: "@fufufafa" }
];
const penggunaProfil = penggunaAktif(); // Pengguna yang masuk (fungsi dari auth.js)
let tabAktif = "video"; // Tab yang sedang dibuka; awalnya Video saya

/* ================================================== */
/* BAGIAN 2: FUNGSI DATA */
/* ================================================== */

function ambilProfil() { // Mengambil nama tampilan dan bio pengguna
    const semua = bacaJSON(kunciProfil, {}); // Data semua pengguna
    return semua[penggunaProfil] || { nama: "", bio: "" }; // Data pengguna ini, atau kosong jika belum diisi
}

function simpanProfil(data) { // Menyimpan nama tampilan dan bio
    const semua = bacaJSON(kunciProfil, {});
    semua[penggunaProfil] = data;
    tulisJSON(kunciProfil, semua);
}

async function semuaVideo() { // Menggabungkan video unggahan dan video bawaan
    const unggahan = typeof ambilSemuaVideo === "function" ? await ambilSemuaVideo() : []; // Dari store.js; kosong jika tidak dimuat
    const diubah = unggahan.filter(v => v.blob).map(v => ({ // Menyamakan bentuk data dengan video bawaan
        id: "video-u" + v.id, // Id sama seperti di beranda
        kreator: "@" + v.pemilik,
        pemilik: v.pemilik, // Dipakai menyaring tab Video saya
        idDB: v.id, // Id di database, dipakai untuk menghapus
        blob: v.blob // Berkas video
    }));
    return diubah.concat(daftarVideo); // Video unggahan di depan, lalu video bawaan
}

function formatTanggal(waktu) { // Waktu menjadi tanggal bahasa Indonesia
    return new Date(waktu).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

/* ================================================== */
/* BAGIAN 3: MENAMPILKAN PROFIL */
/* ================================================== */

async function tampilkanProfil() { // Mengisi kepala profil dan statistik
    const profil = ambilProfil();
    const interaksi = ambilInteraksi(penggunaProfil); // Like, simpan, dan ikuti
    const akun = bacaJSON(kunciPengguna, []).find(p => p.username === penggunaProfil); // Untuk tanggal bergabung
    const videoSaya = (await semuaVideo()).filter(v => v.idDB && v.pemilik === penggunaProfil);

    document.getElementById("profileAvatar").textContent = penggunaProfil.charAt(0).toUpperCase(); // Inisial
    document.getElementById("profileUsername").textContent = "@" + penggunaProfil;
    document.getElementById("profileNama").textContent = profil.nama; // textContent aman dari penyisipan kode
    document.getElementById("profileBio").textContent = profil.bio || "Belum ada bio.";
    document.getElementById("profileJoin").textContent = akun ? "Bergabung sejak " + formatTanggal(akun.dibuat) : "";
    document.getElementById("statVideo").textContent = videoSaya.length;
    document.getElementById("statIkut").textContent = interaksi.ikut.length;
}

function buatKosong(pesan) { // Tulisan pengganti saat isi kosong
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = pesan;
    return p;
}

function buatKartuVideo(v, bisaHapus) { // Kartu pratinjau satu video
    const bungkus = document.createElement("div"); // Pembungkus agar tombol hapus tidak berada di dalam tautan
    bungkus.className = "video-item";

    const kartu = document.createElement("a"); // Kartu berupa tautan agar bisa diklik
    kartu.className = "video-card";
    kartu.href = "homepage.html#" + v.id; // Ke beranda, langsung menggulir ke video ini

    const video = document.createElement("video"); // Pratinjau video
    video.muted = true; // Tanpa suara agar boleh diputar saat hover
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata"; // Hemat data
    if (v.blob) { // Video unggahan: sumber dari berkas tersimpan
        video.src = URL.createObjectURL(v.blob) + "#t=0.1"; // #t=0.1 menampilkan gambar detik 0,1 sebagai sampul
    } else { // Video bawaan: sumber dari folder video
        const sumber = document.createElement("source");
        sumber.src = "../video/v" + v.nomor + ".mp4#t=0.1";
        sumber.type = "video/mp4";
        video.appendChild(sumber);
    }
    kartu.addEventListener("mouseenter", () => video.play().catch(() => {})); // Putar pratinjau saat kursor masuk
    kartu.addEventListener("mouseleave", () => { video.pause(); video.currentTime = 0.1; }); // Kembali ke sampul saat kursor keluar
    kartu.appendChild(video);

    const info = document.createElement("div"); // Tulisan di bawah kartu
    info.className = "video-card-info";
    info.textContent = v.kreator;
    kartu.appendChild(info);
    bungkus.appendChild(kartu);

    if (bisaHapus) { // Tombol hapus hanya untuk video milik pengguna
        const hapus = document.createElement("button");
        hapus.className = "card-delete";
        hapus.type = "button";
        hapus.setAttribute("aria-label", "Hapus video");
        hapus.innerHTML = '<i class="fa-solid fa-trash"></i>'; // Teks tetap, bukan data pengguna
        hapus.addEventListener("click", async () => {
            if (!confirm("Hapus video ini? Tindakan ini tidak bisa dibatalkan.")) return;
            await hapusVideo(v.idDB); // Fungsi dari store.js
            await tampilkanProfil(); // Memperbarui angka statistik
            await tampilkanTab(tabAktif); // Memperbarui isi tab
        });
        bungkus.appendChild(hapus);
    }

    return bungkus;
}

async function tampilkanTab(nama) { // Menampilkan isi tab: "video" (Video saya) atau "simpan" (Disimpan)
    tabAktif = nama;
    document.querySelectorAll(".tab-button").forEach(t => t.classList.toggle("active", t.dataset.tab === nama));
    const isi = document.getElementById("isiTab");

    const semua = await semuaVideo(); // Menunggu pembacaan penyimpanan
    let pilihan; // Video yang akan ditampilkan
    let pesanKosong; // Pesan jika kosong
    if (nama === "video") { // Tab Video saya
        pilihan = semua.filter(v => v.idDB && v.pemilik === penggunaProfil); // Hanya video yang diunggah pengguna ini
        pesanKosong = "Kamu belum mengunggah video. Pilih menu Unggah di beranda.";
    } else { // Tab Disimpan
        const idDisimpan = ambilInteraksi(penggunaProfil).simpan; // Id video yang disimpan
        pilihan = semua.filter(v => idDisimpan.includes(v.id));
        pesanKosong = "Belum ada video yang kamu simpan.";
    }

    if (tabAktif !== nama) return; // Jika pengguna sudah pindah tab selama menunggu, jangan menimpa tampilan tab lain
    isi.textContent = "";
    if (pilihan.length === 0) { isi.appendChild(buatKosong(pesanKosong)); return; }
    const kisi = document.createElement("div");
    kisi.className = "video-grid";
    pilihan.forEach(v => kisi.appendChild(buatKartuVideo(v, nama === "video"))); // Tombol hapus hanya di tab Video saya
    isi.appendChild(kisi);
}

/* ================================================== */
/* BAGIAN 4: EDIT PROFIL DAN TOMBOL */
/* ================================================== */

function pasangTombol() { // Memasang semua pendengar kejadian
    const form = document.getElementById("formEdit");

    document.getElementById("btnEdit").addEventListener("click", () => { // Tombol Edit profil
        const profil = ambilProfil();
        document.getElementById("inputNama").value = profil.nama;
        document.getElementById("inputBio").value = profil.bio;
        form.hidden = false;
        document.getElementById("inputNama").focus();
    });

    document.getElementById("btnBatal").addEventListener("click", () => { form.hidden = true; });

    form.addEventListener("submit", (e) => { // Saat form disimpan
        e.preventDefault(); // Mencegah halaman dimuat ulang
        simpanProfil({
            nama: document.getElementById("inputNama").value.trim(),
            bio: document.getElementById("inputBio").value.trim()
        });
        form.hidden = true;
        tampilkanProfil();
    });

    document.getElementById("btnKeluar").addEventListener("click", keluarAkun); // Fungsi dari auth.js

    document.querySelectorAll(".tab-button").forEach(tombol => {
        tombol.addEventListener("click", () => tampilkanTab(tombol.dataset.tab));
    });
}

/* ================================================== */
/* BAGIAN 5: MENJALANKAN HALAMAN */
/* ================================================== */

if (!penggunaProfil) { // Belum masuk
    location.replace("login.html"); // replace agar tombol kembali tidak memutar
} else {
    tampilkanProfil();
    tampilkanTab(tabAktif);
    pasangTombol();
}