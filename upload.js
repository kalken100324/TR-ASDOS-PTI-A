/* ================================================== */
/* BAGIAN 1: DATA DAN ELEMEN */
/* ================================================== */

const batasUkuran = 50 * 1024 * 1024; // Batas ukuran video 50 MB (dalam byte); agar penyimpanan browser tidak cepat penuh
const jenisBoleh = ["video/mp4", "video/webm"]; // Jenis video yang didukung browser untuk diputar
const penggunaUnggah = penggunaAktif(); // Mengambil pengguna yang masuk (fungsi dari auth.js)
let berkasDipilih = null; // Menyimpan video yang dipilih; null jika belum ada
let urlPratinjau = null; // Menyimpan alamat sementara pratinjau agar bisa dibersihkan

/* ================================================== */
/* BAGIAN 2: FUNGSI BANTUAN */
/* ================================================== */

function formatUkuran(byte) { // Mengubah byte menjadi tulisan yang mudah dibaca
    return (byte / (1024 * 1024)).toFixed(1) + " MB"; // Bagi dengan 1024 dua kali untuk mendapat MB, satu angka desimal
} // Menutup fungsi formatUkuran

function resetBerkas() { // Mengosongkan pilihan video
    if (urlPratinjau) URL.revokeObjectURL(urlPratinjau); // Melepas memori alamat sementara; tanpa ini memori tidak dibebaskan
    urlPratinjau = null; // Menghapus catatan alamat
    berkasDipilih = null; // Menghapus catatan berkas
    document.getElementById("berkasVideo").value = ""; // Mengosongkan pemilih berkas agar bisa memilih berkas yang sama lagi
    document.getElementById("previewVideo").removeAttribute("src"); // Menghapus sumber pratinjau
    document.getElementById("previewBox").hidden = true; // Menyembunyikan pratinjau
    document.getElementById("dropArea").hidden = false; // Menampilkan lagi kotak pilih video
} // Menutup fungsi resetBerkas

function pilihBerkas(berkas) { // Memeriksa dan menampilkan video yang dipilih
    tampilkanError(""); // Menghapus pesan lama
    if (!berkas) return; // Berhenti jika tidak ada berkas
    if (!jenisBoleh.includes(berkas.type)) return tampilkanError("Format harus MP4 atau WebM."); // Menolak jenis lain
    if (berkas.size > batasUkuran) return tampilkanError("Ukuran video " + formatUkuran(berkas.size) + ", melebihi batas 50 MB."); // Menolak berkas terlalu besar

    if (urlPratinjau) URL.revokeObjectURL(urlPratinjau); // Melepas alamat pratinjau lama jika ada
    berkasDipilih = berkas; // Mencatat berkas terpilih
    urlPratinjau = URL.createObjectURL(berkas); // Membuat alamat sementara agar video bisa diputar tanpa diunggah ke server
    document.getElementById("previewVideo").src = urlPratinjau; // Memasang pratinjau
    document.getElementById("infoBerkas").textContent = berkas.name + " · " + formatUkuran(berkas.size); // Menampilkan nama dan ukuran; textContent aman dari penyisipan kode
    document.getElementById("previewBox").hidden = false; // Menampilkan pratinjau
    document.getElementById("dropArea").hidden = true; // Menyembunyikan kotak pilih video
} // Menutup fungsi pilihBerkas

/* ================================================== */
/* BAGIAN 3: MENGUNGGAH VIDEO */
/* ================================================== */

async function kirimVideo(e) { // Dijalankan saat form dikirim
    e.preventDefault(); // Mencegah halaman dimuat ulang oleh browser
    tampilkanError(""); // Menghapus pesan lama
    if (!berkasDipilih) return tampilkanError("Pilih video terlebih dahulu."); // Video wajib ada

    const tombol = document.getElementById("btnUnggah"); // Mengambil tombol kirim
    tombol.disabled = true; // Menonaktifkan tombol agar tidak terkirim dua kali
    tombol.textContent = "Mengunggah..."; // Memberi tahu pengguna bahwa proses berjalan

    const id = Date.now(); // Id unik dari waktu sekarang
    try { // try-catch untuk menangani kegagalan penyimpanan
        await simpanVideo({ // Menyimpan ke IndexedDB; await menunggu sampai selesai
            id: id, // Kunci unik
            pemilik: penggunaUnggah, // Pengguna yang mengunggah
            caption: document.getElementById("caption").value.trim(), // Deskripsi tanpa spasi pinggir
            waktu: id, // Waktu unggah; sama dengan id agar urutan terbaru mudah dihitung
            tipe: berkasDipilih.type, // Jenis video
            blob: berkasDipilih // Berkas video itu sendiri
        }); // Menutup objek video
        location.href = "homepage.html#video-u" + id; // Pindah ke beranda dan langsung menggulir ke video yang baru diunggah
    } catch (err) { // Jika gagal menyimpan
        console.error("Gagal menyimpan video:", err); // Menulis detail di Console untuk pencarian masalah
        tampilkanError("Video gagal disimpan. Penyimpanan browser mungkin penuh atau diblokir."); // Pesan untuk pengguna
        tombol.disabled = false; // Mengaktifkan lagi tombol
        tombol.textContent = "Unggah"; // Mengembalikan tulisan tombol
    } // Menutup try-catch
} // Menutup fungsi kirimVideo

/* ================================================== */
/* BAGIAN 4: MEMASANG KEJADIAN */
/* ================================================== */

function mulaiUnggah() { // Memasang semua pendengar kejadian
    const input = document.getElementById("berkasVideo"); // Mengambil pemilih berkas
    const area = document.getElementById("dropArea"); // Mengambil kotak pilih/tarik

    input.addEventListener("change", () => pilihBerkas(input.files[0])); // Saat pengguna memilih berkas lewat dialog
    document.getElementById("btnGanti").addEventListener("click", () => { resetBerkas(); input.click(); }); // Ganti video: kosongkan lalu buka dialog lagi

    ["dragenter", "dragover"].forEach(k => area.addEventListener(k, (e) => { // Saat berkas diseret di atas kotak
        e.preventDefault(); // Wajib agar browser mengizinkan berkas dilepas di sini
        area.classList.add("seret"); // Memberi warna penanda
    })); // Menutup pendengar seret
    area.addEventListener("dragleave", () => area.classList.remove("seret")); // Saat berkas keluar dari kotak, hapus penanda
    area.addEventListener("drop", (e) => { // Saat berkas dilepas
        e.preventDefault(); // Mencegah browser membuka berkas itu di tab
        area.classList.remove("seret"); // Menghapus penanda
        pilihBerkas(e.dataTransfer.files[0]); // Memeriksa berkas pertama yang dilepas
    }); // Menutup pendengar drop

    const caption = document.getElementById("caption"); // Mengambil kolom deskripsi
    caption.addEventListener("input", () => { // Setiap pengguna mengetik
        document.getElementById("hitungCaption").textContent = caption.value.length; // Memperbarui penghitung huruf
    }); // Menutup pendengar input

    document.getElementById("formUnggah").addEventListener("submit", kirimVideo); // Memasang proses kirim pada form
} // Menutup fungsi mulaiUnggah

/* ================================================== */
/* BAGIAN 5: MENJALANKAN HALAMAN */
/* ================================================== */

if (!penggunaUnggah) { // Jika belum masuk
    location.replace("login.html"); // Alihkan ke login; unggah hanya untuk pengguna yang masuk
} else { // Jika sudah masuk
    mulaiUnggah(); // Mengaktifkan halaman
} // Menutup if-else