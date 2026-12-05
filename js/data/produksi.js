const tahapanProduksi = [
  {
    id: "1",
    nomor: "01",
    judul: "Proses Penyortiran",
    gambar: "../assets/images/tahapan/Praktik-Pengalengan.jpg",
    alt: "Proses penyortiran ikan sarden",
    deskripsiKartu:
      "Ikan Sarden segar dipilih berdasarkan ukuran dan kualitasnya.",
    deskripsi: [
      "Ikan lemuru segar diterima dari nelayan dan langsung dipilih berdasarkan ukuran, kesegaran, dan kondisi fisik. Proses ini memastikan konsistensi kualitas produk akhir.",
      "Ikan yang lolos seleksi dicuci bersih dan disiapkan untuk tahap pengalengan.",
    ],
    judulKriteria: "Kriteria Seleksi",
    kriteria: [
      "Ukuran ikan: 12–15 cm",
      "Kesegaran: Mata jernih, insang merah",
      "Kondisi fisik: Tidak rusak atau cacat",
      "Bau: Segar khas ikan laut",
    ],
  },
  {
    id: "2",
    nomor: "02",
    judul: "Pengisian Kaleng",
    gambar: "../assets/images/tahapan/Pengisian Kaleng.jpg",
    alt: "Proses pengisian kaleng",
    deskripsiKartu: "Ikan dimasukkan ke dalam kaleng food grade secara manual",
    deskripsi: [
      "Ikan dimasukkan ke dalam kaleng baja food-grade secara manual oleh mahasiswa. Kapasitas disesuaikan dengan standar berat bersih 425 gram.",
      "Setiap kaleng diperiksa untuk memastikan tidak ada kebocoran sebelum tahap selanjutnya.",
    ],
    judulKriteria: "Spesifikasi Kaleng",
    kriteria: [
      "Material: Baja food-grade",
      "Ukuran: 425 gram",
      "Lapisan dalam: Food-safe coating",
      "Standar: SNI 3223:2022",
    ],
  },
  {
    id: "3",
    nomor: "03",
    judul: "Pemberian Saus",
    gambar: "../assets/images/tahapan/pemberian saus.jpg",
    alt: "Proses pengisian kaleng",
    deskripsiKartu:
      "Saus tomat, saus cabai, atau larutan garam ditambahkan sesuai jenis produk",
    deskripsi: [
      "Saus tomat, saus cabai, atau larutan garam ditambahkan sesuai jenis produk. Semua saus dibuat dari bahan alami tanpa pengawet.",
      "Resep khas ini merupakan hasil riset mahasiswa Politeknik Negeri Jember.",
    ],
    judulKriteria: "Komposisi Saus",
    kriteria: [
      "Saus Tomat: Tomat segar, rempah alami",
      "Saus Cabai: Cabai merah, bawang, rempah",
      "Asin: Larutan garam food-grade",
      "Tanpa pengawet buatan",
    ],
  },
  {
    id: "4",
    nomor: "04",
    judul: "Sterilisasi (Retorting)",
    gambar: "https://tefa-canning-polije.vercel.app/proseskrusial.jpg",
    alt: "Proses sterilisasi dengan mesin retort",
    deskripsiKartu:
      "Kaleng dipanaskan dalam mesin retort untuk membunuh mikroorganisme berbahaya.",
    deskripsi: [
      "Kaleng dimasukkan ke mesin retort dan dipanaskan pada suhu 115–121°C selama 60–90 menit. Proses ini membunuh semua mikroorganisme berbahaya termasuk Clostridium botulinum.",
      "Produk menjadi aman, awet, dan siap dipasarkan tanpa perlu pendinginan.",
    ],
    judulKriteria: "Parameter Sterilisasi",
    kriteria: [
      "Suhu: 115–121°C",
      "Waktu: 60–90 menit",
      "Tekanan: 1.2–1.5 bar",
      "Standar: Sterilisasi komersial",
    ],
  },
];

if (typeof window !== "undefined") {
  window.tahapanProduksi = tahapanProduksi;
}
