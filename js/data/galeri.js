const galeri = [
  {
    id: "1",
    gambar:
      "../../assets/images/galleri/Tefa-Canning-Raih-Sertifikat-SNI-Sarden-dan-Makerel-Kaleng.jpg",
    alt: "Tefa Canning Polije Raih Sertifikat SNI Sarden dan Makerel Kaleng",
    judul: "Tefa Canning Polije Raih Sertifikat SNI Sarden dan Makerel Kaleng",
    deskripsi:
      "Bukti komitmen mutu TEFA Fish Canning Politeknik Negeri Jember yang berhasil meraih sertifikasi Standar Nasional Indonesia (SNI) untuk produk sarden kaleng berkualitas tinggi.",
    tanggal: "Januari 2026",
  },
  {
    id: "2",
    gambar: "../../assets/images/galleri/audit-sni.jpg",
    alt: "AUDIT SNI UNTUK PRODUK SARDEN KALENG DI TEFA CANNING",
    judul: "AUDIT SNI UNTUK PRODUK SARDEN KALENG DI TEFA CANNING",
    deskripsi:
      "Untuk memastikan kualitas produk sesuai standar nasional, dilakukan audit Standar Nasional Indonesia (SNI) pada Selasa (06/05) di Tefa Canning. Audit ini merupakan bagian dari rangkaian menuju sertifikasi Badan POM, mulai dari PMR tahap satu hingga tahap tiga.",
    tanggal: "Februari 2026",
  },
  {
    id: "3",
    gambar: "../../assets/images/galleri/surimi.png",
    alt: "mengembangkan produk surimi (lumatan daging ikan beku) yang inovatif dan berkualitas tinggi.",
    judul:
      "Mengembangkan produk surimi (lumatan daging ikan beku) yang inovatif dan berkualitas tinggi.",
    deskripsi:
      "Dosen dan tim peneliti dari Politeknik Negeri Jember (Polije) berhasil mengembangkan produk surimi (lumatan daging ikan beku) yang inovatif dan berkualitas tinggi. Inisiatif ini merupakan bagian dari upaya Polije untuk meningkatkan nilai tambah produk perikanan dan mendukung sektor industri pengolahan hasil laut.",
    tanggal: "Januari 2026",
  },
  {
    id: "4",
    gambar: "../../assets/images/galleri/teknologi-retort.jpg",
    alt: "implementasikan teknologi retort terbaru",
    judul: "Implementasikan teknologi retort terbaru",
    deskripsi:
      "Proses hot-filling saus tomat alami pada suhu terkontrol guna menghasilkan ruang hampa (headspace) optimal sebelum kaleng ditutup rapat pada mesin seamer.",
    tanggal: "Februari 2026",
  },
  {
    id: "5",
    gambar: "../../assets/images/galleri/Pengisian Kaleng.jpg",
    alt: "Proses pengisian kaleng",
    judul: "Proses Pengisian Kaleng",
    deskripsi:
      "Dokumentasi proses pengisian kaleng dalam rangkaian produksi ikan kaleng TEFA Fish Canning POLIJE.",
  },
];

// Pasang ke window agar dapat diakses secara global di semua halaman
if (typeof window !== "undefined") {
  window.galeri = galeri;
}

// Kompatibilitas jika dipanggil dari environment node/module
if (typeof module !== "undefined" && module.exports) {
  module.exports = galeri;
}
