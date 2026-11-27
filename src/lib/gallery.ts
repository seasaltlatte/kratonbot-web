// Galeri pewarnaan foto arsip. Setiap item berisi foto arsip berlisensi jelas yang bisa diwarnai
// otomatis di browser (lihat src/components/PewarnaanFoto.tsx).

export type ArchivePhoto = {
  src: string;
  width: number;
  height: number;
  caption: string;
  author: string;
  year: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  institution?: string;
};

export type JenisFoto = "arsitektur" | "potret" | "aktivitas";

export type GalleryItem = {
  id: string;
  title: string;
  site: "kasunanan" | "mangkunegaran";
  jenis?: JenisFoto; // menentukan palet pewarnaan kontekstual (potret studio, arsitektur, atau aktivitas)
  archive: ArchivePhoto;
  cards: string[]; // awalan judul kartu pengetahuan yang menjadi dasar
  fotoModern?: true; // foto masa kini yang sudah berwarna: dipakai di linimasa, tidak tampil di galeri pewarnaan
};

export const GALLERY: GalleryItem[] = [
  {
    id: "sangga-buwana",
    title: "Panggung Sangga Buwana sebelum terbakar",
    site: "kasunanan",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/d/d5/COLLECTIE_TROPENMUSEUM_De_tweede_poort_van_de_kraton_van_de_Susuhunan_van_Solo_met_daarachter_de_toren_Panggung_Songgo_Buwono_Soerakarta_TMnr_60001432.jpg",
      width: 1000,
      height: 669,
      caption: "Gerbang kedua keraton Susuhunan Solo, dengan menara Panggung Sangga Buwana di belakangnya.",
      author: "Fotografer tidak diketahui",
      year: "antara 1910 dan 1930",
      institution: "Wereldmuseum Amsterdam (Tropenmuseum)",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_tweede_poort_van_de_kraton_van_de_Susuhunan_van_Solo_met_daarachter_de_toren_Panggung_Songgo_Buwono_Soerakarta_TMnr_60001432.jpg",
    },
    cards: ["Panggung Sangga Buwana - menara", "Panggung Sangga Buwana dan kisah"],
  },
  {
    id: "pendhapa-mangkunegaran",
    title: "Pendhapa Ageng Pura Mangkunegaran sekitar 1880",
    site: "mangkunegaran",
    archive: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Pendopo_of_the_Palace_of_the_Mangkoenagoro_of_Surakarta_WDL2898.jpg/1280px-Pendopo_of_the_Palace_of_the_Mangkoenagoro_of_Surakarta_WDL2898.jpg",
      width: 1280,
      height: 682,
      caption: "Pendapa istana Mangkunegaran di Surakarta.",
      author: "James Page",
      year: "sekitar 1880",
      institution: "KITLV, melalui World Digital Library",
      license: "Domain publik",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Pendopo_of_the_Palace_of_the_Mangkoenagoro_of_Surakarta_WDL2898.jpg",
    },
    cards: ["Pendhapa Ageng Pura Mangkunegaran", "Asal-usul bangunan"],
  },
  {
    id: "kasunanan-1890",
    title: "Keraton Kasunanan tampak depan, 1890",
    site: "kasunanan",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/1/1c/COLLECTIE_TROPENMUSEUM_Vooraanzicht_van_de_kraton_in_Soerakarta._TMnr_60002335.jpg",
      width: 1000,
      height: 740,
      caption: "Tampak depan keraton di Surakarta.",
      author: "Fotografer tidak diketahui",
      year: "1890",
      institution: "Wereldmuseum Amsterdam (Tropenmuseum)",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Vooraanzicht_van_de_kraton_in_Soerakarta._TMnr_60002335.jpg",
    },
    cards: ["Tata ruang kompleks", "Keraton Kasunanan Surakarta Hadiningrat - gambaran umum"],
  },
  {
    id: "kartasura",
    title: "Keraton Kartasura sebelum Geger Pacinan",
    fotoModern: true,
    site: "kasunanan",
    archive: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Kartasura_Fortress%2C_Kartasura%2C_Central_Java_2015-07-31_01.jpg/1280px-Kartasura_Fortress%2C_Kartasura%2C_Central_Java_2015-07-31_01.jpg",
      width: 1280,
      height: 1478,
      caption: "Sisa tembok benteng Keraton Kartasura, kondisi tahun 2015.",
      author: "Crisco 1492",
      year: "2015",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Kartasura_Fortress,_Kartasura,_Central_Java_2015-07-31_01.jpg",
    },
    cards: ["Situs Keraton Kartasura", "Geger Pacinan"],
  },
  {
    id: "giyanti",
    title: "Situs Perjanjian Giyanti 1755",
    fotoModern: true,
    site: "kasunanan",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/7/78/Location_of_Treaty_of_Giyanti.jpg",
      width: 1600,
      height: 1200,
      caption: "Situs prasasti penandatanganan Perjanjian Giyanti 1755 di Jantiharjo, Karanganyar.",
      author: "Crisco 1492",
      year: "2015",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Location_of_Treaty_of_Giyanti.jpg",
    },
    cards: ["Perjanjian Giyanti"],
  },
  {
    id: "colomadu",
    title: "Pabrik Gula Colomadu masa Mangkunegaran",
    site: "mangkunegaran",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/5/53/COLLECTIE_TROPENMUSEUM_De_Colomadu_suikerfabriek_in_Malangjiwan_in_de_omgeving_van_Soerakarta_TMnr_60005243.jpg",
      width: 700,
      height: 542,
      caption: "Pabrik gula Colomadu di Malangjiwan, Surakarta, dibangun oleh Mangkunegara IV tahun 1861.",
      author: "Fotografer tidak diketahui",
      year: "sekitar 1910–1930",
      institution: "Wereldmuseum Amsterdam (Tropenmuseum)",
      license: "CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_De_Colomadu_suikerfabriek_in_Malangjiwan_in_de_omgeving_van_Soerakarta_TMnr_60005243.jpg",
    },
    cards: ["Mangkunegara IV"],
  },
  {
    id: "pakubuwono-xii",
    title: "Susuhunan Pakubuwono XII pada masa revolusi kemerdekaan",
    site: "kasunanan",
    jenis: "potret",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/b/ba/COLLECTIE_TROPENMUSEUM_Pakoe_Boewono_XII_de_Susuhunan_van_Solo_in_de_kraton_TMnr_60052129.jpg",
      width: 480,
      height: 700,
      caption: "Susuhunan Pakubuwono XII memimpin Kasunanan Surakarta pada masa awal kemerdekaan RI.",
      author: "Fotografer tidak diketahui",
      year: "sekitar 1948",
      institution: "Wereldmuseum Amsterdam (Tropenmuseum)",
      license: "CC BY-SA 3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Pakoe_Boewono_XII_de_Susuhunan_van_Solo_in_de_kraton_TMnr_60052129.jpg",
    },
    cards: ["Status Kasunanan"],
  },
  {
    id: "makam-kotagede",
    title: "Gapura Makam Raja-Raja Mataram di Kotagede, sekitar 1930",
    site: "kasunanan",
    archive: {
      src: "/arsip/makam-kotagede.jpg",
      width: 1024,
      height: 682,
      caption: "Jalan perkampungan menuju gapura paduraksa Makam Raja-Raja Mataram Islam di Kotagede (Pasarean Mataram), Yogyakarta.",
      author: "Fotografer tidak diketahui (Koleksi J.W. Bijleveld)",
      year: "sekitar 1930-an",
      institution: "Universitas Leiden (KITLV, Album A296)",
      license: "Domain publik",
      sourceUrl: "https://digitalcollections.universiteitleiden.nl/view/item/804021",
    },
    cards: ["Makam Raja-Raja Mataram di Kotagede", "Berdirinya Mataram Islam di Kotagede"],
  },
  {
    id: "legiun-mangkunegaran",
    title: "Latihan Anggar Bayonet Pasukan Legiun Mangkunegaran",
    site: "mangkunegaran",
    jenis: "aktivitas",
    archive: {
      src: "/arsip/legiun-mangkunegaran.jpg",
      width: 850,
      height: 566,
      caption: "Prajurit infanteri Legiun Mangkunegaran mengenakan masker pelindung saat latihan duel anggar senapan (bayonet) di depan barak militer Surakarta.",
      author: "Fotografer tidak diketahui (Dokumentasi H.F. Aukes)",
      year: "sekitar 1910–1930",
      institution: "Wereldmuseum Amsterdam / Koleksi KITLV",
      license: "Domain publik",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Het_Legioen_van_Mangkoe_Nagoro.jpg",
    },
    cards: ["Pamedan dan Legiun Mangkunegaran", "Pura Mangkunegaran - gambaran umum"],
  },
  {
    id: "pakubuwono-x",
    title: "Sri Susuhunan Pakubuwana X dengan Tanda Kehormatan",
    site: "kasunanan",
    jenis: "potret",
    archive: {
      src: "/arsip/pakubuwono-x.jpg",
      width: 634,
      height: 1024,
      caption: "Potret resmi Sri Susuhunan Pakubuwana X mengenakan kuluk kanigara, beskap berhiaskan bintang ordo kehormatan internasional, serta kain batik parang rusak barong.",
      author: "Fotografer studio istana (Koleksi Tropenmuseum / KITLV)",
      year: "sekitar 1920–1930",
      institution: "Wereldmuseum Amsterdam / Koleksi KITLV",
      license: "Domain publik",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Pakubuwono_X.jpg",
    },
    cards: ["Keraton Kasunanan Surakarta Hadiningrat - gambaran umum", "Museum Keraton Kasunanan dan koleksinya"],
  },
  {
    id: "mangkunegara-vii",
    title: "KGPAA Mangkunegara VII dan Gusti Kanjeng Ratu Timur",
    site: "mangkunegaran",
    jenis: "potret",
    archive: {
      src: "/arsip/mangkunegara-vii-ratu-timur.jpg",
      width: 451,
      height: 700,
      caption: "Potret studio resmi KGPAA Mangkunegara VII bersama permaisurinya, Gusti Kanjeng Ratu Timur (putri Sri Sultan Hamengkubuwono VII dari Yogyakarta).",
      author: "Fotografer studio istana (Koleksi Tropenmuseum)",
      year: "sekitar 1920–1930",
      institution: "Wereldmuseum Amsterdam / Koleksi KITLV",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:COLLECTIE_TROPENMUSEUM_Studioportret_van_Mangkoe_Negoro_VII_en_zijn_echtgenote_Ratu_Timur_TMnr_60024352.jpg",
    },
    cards: [
      "Penerima Bintang Budaya Parama Dharma: KGPAA Mangkunegara VII",
      "Pura Mangkunegaran - gambaran umum dan status cagar budaya",
    ],
  },
  {
    id: "pracima-tuin",
    title: "Pracima Tuin Pura Mangkunegaran",
    fotoModern: true,
    site: "mangkunegaran",
    archive: {
      src: "https://upload.wikimedia.org/wikipedia/commons/b/b9/Pracima_Tuin%2C_Pura_Mangkunegaran.jpg",
      width: 4032,
      height: 3024,
      caption: "Taman Pracima Tuin di Pura Mangkunegaran yang direvitalisasi di era Mangkunegara X.",
      author: "Gombang",
      year: "2023",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Pracima_Tuin,_Pura_Mangkunegaran.jpg",
    },
    cards: ["Pracima Tuin"],
  },
];

// Foto lama (hitam-putih) yang ditampilkan di Galeri pewarnaan.
export const GALERI_PEWARNAAN = GALLERY.filter((g) => !g.fotoModern);
