/* ================================================== */
/* BAGIAN 1: PENYIMPANAN DATA AKUN */
/* ================================================== */

const kunciPengguna = "toktok_pengguna"; // Nama penyimpanan daftar akun di browser
const kunciSesi = "toktok_sesi"; // Nama penyimpanan akun yang sedang masuk

function bacaJSON(kunci, cadangan) { // Membaca data dari browser; cadangan dipakai jika kosong atau gagal
    try { // try-catch agar website tidak error jika penyimpanan diblokir atau data rusak
        const teks = localStorage.getItem(kunci); // Mengambil teks tersimpan
        return teks ? JSON.parse(teks) : cadangan; // Mengubah JSON menjadi data; jika kosong pakai cadangan
    } catch (e) { // Jika gagal
        return cadangan; // Pakai nilai cadangan agar halaman tetap jalan
    } // Menutup try-catch
} // Menutup fungsi bacaJSON

function tulisJSON(kunci, nilai) { // Menyimpan data ke browser
    try { // Melindungi dari penyimpanan yang diblokir
        localStorage.setItem(kunci, JSON.stringify(nilai)); // localStorage hanya bisa menyimpan teks, jadi data diubah ke JSON
        return true; // Memberi tahu bahwa penyimpanan berhasil
    } catch (e) { // Jika gagal
        return false; // Memberi tahu bahwa penyimpanan gagal
    } // Menutup try-catch
} // Menutup fungsi tulisJSON

function penggunaAktif() { // Mengambil nama pengguna yang sedang masuk
    return bacaJSON(kunciSesi, null); // null artinya belum ada yang masuk
} // Menutup fungsi penggunaAktif

function keluarAkun() { // Mengeluarkan pengguna dari akun
    try { localStorage.removeItem(kunciSesi); } catch (e) {} // Menghapus sesi; error diabaikan karena tujuannya sekadar keluar
    location.reload(); // Memuat ulang halaman agar tampilan kembali ke kondisi belum masuk
} // Menutup fungsi keluarAkun

/* ================================================== */
/* BAGIAN 2: PENGAMANAN KATA SANDI */
/* ================================================== */

function buatGaram() { // Membuat teks acak (garam) untuk tiap akun
    return Math.random().toString(36).slice(2) + Date.now().toString(36); // Garam membuat dua sandi yang sama menghasilkan hash berbeda
} // Menutup fungsi buatGaram

async function hashSandi(sandi, garam) { // Mengubah sandi menjadi hash; sandi asli tidak boleh disimpan
    const teks = garam + sandi; // Menggabungkan garam dan sandi
    if (window.crypto && window.crypto.subtle) { // Memeriksa apakah browser mendukung enkripsi bawaan
        const data = new TextEncoder().encode(teks); // Mengubah teks menjadi byte
        const hasil = await window.crypto.subtle.digest("SHA-256", data); // Menghitung hash SHA-256; await karena prosesnya asinkron
        return Array.from(new Uint8Array(hasil)).map(b => b.toString(16).padStart(2, "0")).join(""); // Mengubah byte menjadi teks heksadesimal
    } // Menutup if crypto
    return "cadangan:" + btoa(unescape(encodeURIComponent(teks))); // Cadangan jika browser tidak mendukung; kurang aman, hanya untuk simulasi
} // Menutup fungsi hashSandi

/* ================================================== */
/* BAGIAN 3: FUNGSI BANTUAN FORM */
/* ================================================== */

function tampilkanError(pesan) { // Menampilkan pesan kesalahan di bawah form
    const elemen = document.getElementById("pesanError"); // Mengambil tempat pesan
    if (elemen) elemen.textContent = pesan; // Mengisi pesan; string kosong berarti menghapus pesan
} // Menutup fungsi tampilkanError

function pasangTombolMata() { // Memasang tombol lihat/sembunyikan kata sandi
    document.querySelectorAll(".toggle-sandi").forEach(tombol => { // Mengulang semua tombol mata
        tombol.addEventListener("click", () => { // Saat tombol diklik
            const kolom = tombol.parentElement.querySelector("input"); // Mengambil kolom sandi di sebelahnya
            const tersembunyi = kolom.type === "password"; // Memeriksa apakah sandi sedang tersembunyi
            kolom.type = tersembunyi ? "text" : "password"; // Membalik tampilan sandi
            tombol.querySelector("i").className = tersembunyi ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"; // Mengganti ikon sesuai kondisi
        }); // Menutup pendengar klik
    }); // Menutup perulangan
} // Menutup fungsi pasangTombolMata

/* ================================================== */
/* BAGIAN 4: PROSES DAFTAR */
/* ================================================== */

async function prosesDaftar(e) { // Dijalankan saat form daftar dikirim
    e.preventDefault(); // Mencegah halaman dimuat ulang oleh browser
    tampilkanError(""); // Menghapus pesan lama

    const username = document.getElementById("username").value.trim().toLowerCase(); // Mengambil username; huruf kecil agar tidak ada akun kembar beda huruf besar
    const email = document.getElementById("email").value.trim().toLowerCase(); // Mengambil email dengan alasan yang sama
    const sandi = document.getElementById("sandi").value; // Mengambil sandi apa adanya; spasi bisa jadi bagian sandi
    const ulangi = document.getElementById("ulangiSandi").value; // Mengambil ulangan sandi

    if (!/^[a-z0-9._]{3,20}$/.test(username)) return tampilkanError("Username 3-20 karakter: huruf kecil, angka, titik, atau garis bawah."); // Memeriksa format username
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return tampilkanError("Format email tidak valid."); // Memeriksa format email sederhana
    if (sandi.length < 6) return tampilkanError("Kata sandi minimal 6 karakter."); // Memeriksa panjang sandi
    if (sandi !== ulangi) return tampilkanError("Ulangi kata sandi tidak sama."); // Memeriksa kesamaan sandi

    const daftar = bacaJSON(kunciPengguna, []); // Mengambil daftar akun yang sudah ada
    if (daftar.some(p => p.username === username)) return tampilkanError("Username sudah dipakai."); // Mencegah username kembar
    if (daftar.some(p => p.email === email)) return tampilkanError("Email sudah terdaftar."); // Mencegah email kembar

    const garam = buatGaram(); // Membuat garam untuk akun baru
    const hash = await hashSandi(sandi, garam); // Mengamankan sandi
    daftar.push({ username, email, garam, hash, dibuat: Date.now() }); // Menambah akun baru; sandi asli tidak ikut disimpan
    if (!tulisJSON(kunciPengguna, daftar)) return tampilkanError("Akun gagal disimpan. Pastikan penyimpanan browser tidak diblokir."); // Menyimpan; beri tahu jika gagal

    location.href = "login.html?daftar=berhasil"; // Pindah ke halaman login; parameter dipakai untuk menampilkan pesan sukses
} // Menutup fungsi prosesDaftar

/* ================================================== */
/* BAGIAN 5: PROSES LOGIN */
/* ================================================== */

async function prosesLogin(e) { // Dijalankan saat form login dikirim
    e.preventDefault(); // Mencegah halaman dimuat ulang
    tampilkanError(""); // Menghapus pesan lama

    const identitas = document.getElementById("identitas").value.trim().toLowerCase(); // Mengambil username atau email
    const sandi = document.getElementById("sandi").value; // Mengambil sandi
    if (!identitas || !sandi) return tampilkanError("Isi username/email dan kata sandi."); // Memeriksa isian kosong

    const daftar = bacaJSON(kunciPengguna, []); // Mengambil daftar akun
    const akun = daftar.find(p => p.username === identitas || p.email === identitas); // Mencari akun berdasarkan username atau email
    const hash = akun ? await hashSandi(sandi, akun.garam) : null; // Menghitung hash dengan garam akun; null jika akun tidak ada
    if (!akun || hash !== akun.hash) return tampilkanError("Username/email atau kata sandi salah."); // Satu pesan untuk dua kemungkinan agar tidak membocorkan akun mana yang ada

    tulisJSON(kunciSesi, akun.username); // Menyimpan sesi: pengguna ini sedang masuk
    location.href = "homepage.html"; // Menuju beranda
} // Menutup fungsi prosesLogin

/* ================================================== */
/* BAGIAN 6: TAMPILAN BERANDA SAAT SUDAH LOGIN */
/* ================================================== */

function terapkanStatusLogin() { // Mengubah sidebar beranda sesuai status login
    const pengguna = penggunaAktif(); // Mengecek siapa yang masuk
    const tombolLogin = document.querySelector(".sidebar-login .login-button"); // Mengambil tombol Log masuk
    if (!pengguna || !tombolLogin) return; // Jika belum masuk atau elemen tidak ada, tidak ada yang diubah

    const label = document.createElement("p"); // Membuat tulisan nama pengguna
    label.className = "sidebar-user"; // Class untuk CSS
    label.textContent = (typeof terjemah === "function" ? terjemah("masukSebagai") : "Masuk sebagai @") + pengguna; // textContent agar aman dari penyisipan kode
    tombolLogin.parentElement.insertBefore(label, tombolLogin); // Menaruh nama tepat di atas tombol

    tombolLogin.textContent = typeof terjemah === "function" ? terjemah("keluar") : "Keluar"; // Mengubah tulisan tombol; terjemah hanya ada di beranda, halaman lain memakai Indonesia
    tombolLogin.removeAttribute("data-i18n"); // Menghapus penanda terjemahan karena tulisan tombol sekarang diatur kode ini
    tombolLogin.classList.add("keluar"); // Class untuk warna tombol keluar
    tombolLogin.href = "#"; // Tidak lagi menuju halaman login
    tombolLogin.addEventListener("click", (e) => { // Saat tombol diklik
        e.preventDefault(); // Mencegah lompat ke #
        keluarAkun(); // Keluar dari akun
    }); // Menutup pendengar klik

    const menuProfil = document.querySelector('.nav-link[href="login.html"]'); // Mengambil menu Profil
    if (menuProfil) menuProfil.href = "profile.html"; // Setelah masuk, menu Profil menuju halaman profil, bukan login
} // Menutup fungsi terapkanStatusLogin

/* ================================================== */
/* BAGIAN 7: MENJALANKAN SESUAI HALAMAN */
/* ================================================== */

const formLogin = document.getElementById("formLogin"); // Mengambil form login (null jika bukan halaman login)
const formDaftar = document.getElementById("formDaftar"); // Mengambil form daftar (null jika bukan halaman daftar)

if (formLogin || formDaftar) { // Hanya jalan di halaman login atau daftar
    if (penggunaAktif()) location.replace("homepage.html"); // Jika sudah masuk, langsung ke beranda; replace agar tombol kembali tidak memutar
    pasangTombolMata(); // Mengaktifkan tombol mata
} // Menutup if halaman auth

if (formLogin) { // Khusus halaman login
    formLogin.addEventListener("submit", prosesLogin); // Memasang proses login pada form
    if (new URLSearchParams(location.search).get("daftar") === "berhasil") { // Memeriksa apakah baru selesai mendaftar
        const info = document.getElementById("pesanInfo"); // Mengambil tempat pesan sukses
        if (info) info.textContent = "Akun berhasil dibuat. Silakan log masuk."; // Menampilkan pesan sukses
    } // Menutup if daftar berhasil
} // Menutup if formLogin

if (formDaftar) formDaftar.addEventListener("submit", prosesDaftar); // Khusus halaman daftar: memasang proses daftar

terapkanStatusLogin(); // Di beranda: menyesuaikan sidebar; di halaman lain tidak melakukan apa-apa

/* ================================================== */
/* BAGIAN 8: DATA INTERAKSI (LIKE, SIMPAN, IKUTI) */
/* ================================================== */

const kunciInteraksi = "toktok_interaksi"; // Nama penyimpanan interaksi; ditaruh di auth.js agar beranda dan profil memakai data yang sama

function ambilInteraksi(pengguna) { // Mengambil daftar interaksi milik satu pengguna
    const semua = bacaJSON(kunciInteraksi, {}); // Mengambil data semua pengguna
    const data = semua[pengguna] || {}; // Mengambil data pengguna ini; kosong jika belum ada
    return { // Mengembalikan tiga daftar yang pasti ada
        suka: data.suka || [], // Id video yang disukai
        simpan: data.simpan || [], // Id video yang disimpan
        ikut: data.ikut || [] // Nama kreator yang diikuti
    }; // Menutup objek hasil
} // Menutup fungsi ambilInteraksi

function ubahInteraksi(pengguna, jenis, nilai, aktif) { // Menambah atau menghapus satu interaksi
    const semua = bacaJSON(kunciInteraksi, {}); // Mengambil data semua pengguna
    const data = ambilInteraksi(pengguna); // Mengambil data pengguna ini
    const daftar = data[jenis]; // Mengambil daftar sesuai jenis (suka, simpan, atau ikut)
    const indeks = daftar.indexOf(nilai); // Mencari apakah nilai sudah ada
    if (aktif && indeks === -1) daftar.push(nilai); // Jika diaktifkan dan belum ada, tambahkan
    if (!aktif && indeks !== -1) daftar.splice(indeks, 1); // Jika dimatikan dan ada, hapus
    semua[pengguna] = data; // Memasukkan kembali data pengguna ini
    tulisJSON(kunciInteraksi, semua); // Menyimpan ke browser
} // Menutup fungsi ubahInteraksi