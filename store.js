/* ================================================== */
/* PENYIMPANAN VIDEO UNGGAHAN (IndexedDB) */
/* Alasan: localStorage hanya sekitar 5 MB, sedangkan video bisa puluhan MB. */
/* IndexedDB bisa menyimpan file (Blob) dengan kapasitas jauh lebih besar. */
/* ================================================== */

const namaDB = "toktok_db"; // Nama database di browser
const namaToko = "video_unggahan"; // Nama "tabel" tempat video disimpan

function bukaDB() { // Membuka database; dibuat otomatis jika belum ada
    return new Promise((selesai, gagal) => { // Promise karena IndexedDB bekerja dengan callback, bukan await
        const permintaan = indexedDB.open(namaDB, 1); // Membuka database versi 1
        permintaan.onupgradeneeded = () => { // Berjalan hanya saat database baru dibuat
            permintaan.result.createObjectStore(namaToko, { keyPath: "id" }); // Membuat tempat penyimpanan; id dipakai sebagai kunci unik
        }; // Menutup onupgradeneeded
        permintaan.onsuccess = () => selesai(permintaan.result); // Jika berhasil, kembalikan database
        permintaan.onerror = () => gagal(permintaan.error); // Jika gagal, teruskan errornya
    }); // Menutup Promise
} // Menutup fungsi bukaDB

async function simpanVideo(video) { // Menyimpan satu video; video = {id, pemilik, caption, waktu, tipe, blob}
    const db = await bukaDB(); // Membuka database
    return new Promise((selesai, gagal) => { // Membungkus transaksi dalam Promise
        const transaksi = db.transaction(namaToko, "readwrite"); // Transaksi tulis; semua atau tidak sama sekali
        transaksi.objectStore(namaToko).put(video); // Menyimpan video; put menimpa jika id sama
        transaksi.oncomplete = () => { db.close(); selesai(); }; // Berhasil: tutup database lalu selesai
        transaksi.onerror = () => { db.close(); gagal(transaksi.error); }; // Gagal: tutup database lalu teruskan error
        transaksi.onabort = () => { db.close(); gagal(transaksi.error); }; // Dibatalkan (misalnya penyimpanan penuh): perlakukan sebagai gagal
    }); // Menutup Promise
} // Menutup fungsi simpanVideo

async function ambilSemuaVideo() { // Mengambil semua video unggahan, yang terbaru di depan
    try { // try-catch agar beranda tetap jalan walau IndexedDB tidak tersedia
        const db = await bukaDB(); // Membuka database
        const daftar = await new Promise((selesai, gagal) => { // Menunggu hasil pembacaan
            const permintaan = db.transaction(namaToko, "readonly").objectStore(namaToko).getAll(); // Mengambil semua isi
            permintaan.onsuccess = () => selesai(permintaan.result); // Berhasil: kembalikan daftar
            permintaan.onerror = () => gagal(permintaan.error); // Gagal: teruskan error
        }); // Menutup Promise
        db.close(); // Menutup database
        return daftar.sort((a, b) => b.waktu - a.waktu); // Mengurutkan dari yang terbaru
    } catch (e) { // Jika terjadi masalah apa pun
        console.warn("Video unggahan tidak bisa dibaca:", e); // Cukup beri peringatan di Console
        return []; // Kembalikan daftar kosong agar halaman tetap normal
    } // Menutup try-catch
} // Menutup fungsi ambilSemuaVideo

async function hapusVideo(id) { // Menghapus satu video berdasarkan id
    const db = await bukaDB(); // Membuka database
    return new Promise((selesai, gagal) => { // Membungkus transaksi dalam Promise
        const transaksi = db.transaction(namaToko, "readwrite"); // Transaksi tulis
        transaksi.objectStore(namaToko).delete(id); // Menghapus video
        transaksi.oncomplete = () => { db.close(); selesai(); }; // Berhasil
        transaksi.onerror = () => { db.close(); gagal(transaksi.error); }; // Gagal
    }); // Menutup Promise
} // Menutup fungsi hapusVideo