const Produk = [
  {
    id: "1",
    judul: "Sarden SIP Saus Tomat",
    gambar:
      "../../assets/images/produk/kalengsardenpolijesippengensardenpakenasitambahsambelmakanpakekerupukikanaselijemberjosjismantapbujang.png",
    alt: "Sarden SIP Saus Tomat",
    deskripsi:
      "Perpaduan ikan sarden dan saus tomat dengan cita rasa khas yang nikmat.",
    harga: "Rp 20.000",
  },
  {
    id: "2",
    judul: "Sarden SIP Asin",
    gambar:
      "../../assets/images/produk/kalengsardenpolijesippengensardenpakenasitambahsambelmakanpakekerupukikanaselijemberjosjismantapbujang.png",
    alt: "Sarden SIP Asin",
    deskripsi:
      "Olahan ikan sarden dengan cita rasa asin gurih, cocok untuk pendamping hidangan.",
    harga: "Rp 20.000",
  },
  {
    id: "3",
    judul: "Sarden SIP Saus Cabai",
    gambar:
      "../../assets/images/produk/kalengsardenpolijesippengensardenpakenasitambahsambelmakanpakekerupukikanaselijemberjosjismantapbujang.png",
    alt: "Sarden SIP Saus Cabai",
    deskripsi:
      "Ikan sarden dengan saus cabai bercita rasa pedas yang menggugah selera.",
    harga: "Rp 20.000",
  },
  {
    id: "4",
    judul: "Sarden SIP Saus Tartar",
    gambar:
      "../../assets/images/produk/kalengsardenpolijesippengensardenpakenasitambahsambelmakanpakekerupukikanaselijemberjosjismantapbujang.png",
    alt: "Sarden SIP Saus Tartar",
    deskripsi:
      "Olahan sarden dengan saus tartar yang menghasilkan rasa berbeda.",
    harga: "Rp 20.000",
  },
];

if (typeof window !== "undefined") {
  window.Produk = Produk;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Produk;
}
