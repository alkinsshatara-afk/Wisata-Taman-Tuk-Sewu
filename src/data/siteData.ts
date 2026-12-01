/**
 * DATA TERPUSAT WEBSITE RESMI TAMAN TUK SEWU (SUMBANG, BANYUMAS)
 * ============================================================================
 * Seluruh informasi wahana, fasilitas, harga tiket resmi, jam buka, sejarah,
 * alamat lengkap, tautan Google Maps, WhatsApp, Instagram, dan TikTok dikelola
 * dalam satu file ini agar mudah diperbarui oleh pengelola.
 *
 * Catatan Foto: Gambar di `/src/assets/images/` masih berupa visual ilustrasi.
 * Ganti path `imageSrc` dengan dokumentasi foto asli Taman Tuk Sewu bila tersedia.
 */

export interface TicketTier {
  id: string;
  category: string;
  ageOrCriteria: string;
  priceIdr: number;
  formattedPrice: string;
  unit: string;
  statusLabel: string;
  notes: string;
  accent: 'ocean' | 'turquoise' | 'sun';
}

export interface OperatingHourItem {
  id: string;
  dayLabel: string;
  hoursLabel: string;
  statusLabel: string;
  notes: string;
}

export interface AttractionItem {
  id: string;
  indexNumber: string;
  name: string;
  zoneType: 'water' | 'playground' | 'program';
  zoneLabel: string;
  summary: string;
  highlights: {
    label: string;
    value: string;
  }[];
  imageSrc: string | null; // Visual ilustrasi — ganti dengan foto asli Taman Tuk Sewu
  imageAlt: string;
  isPlaceholderImage: boolean;
  accent: 'ocean' | 'turquoise' | 'emerald' | 'coral';
}

export interface FacilityItem {
  id: string;
  indexNumber: string;
  name: string;
  category: string;
  description: string;
  statusLabel: string;
  detailInfo: string;
  imageSrc: string | null; // Visual ilustrasi — ganti dengan foto asli Taman Tuk Sewu
  imageAlt: string;
  isPlaceholderImage: boolean;
  accent: 'ocean' | 'turquoise' | 'emerald' | 'amber';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'pool' | 'playground' | 'facilities' | 'pending';
  categoryLabel: string;
  caption: string;
  imageSrc: string | null; // Visual ilustrasi — ganti dengan foto asli Taman Tuk Sewu
  imageAlt: string;
  isPlaceholderVisual: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteData {
  brand: {
    shortName: string;
    fullName: string;
    locationShort: string;
    tagline: string;
    heroHeadline: string;
    heroSubheadline: string;
    introTitle: string;
    introSummary: string;
  };
  about: {
    profileTitle: string;
    profileText: string;
    originTitle: string;
    originText: string;
    historyTitle: string;
    historyText: string;
    conceptTitle: string;
    conceptText: string;
    imageSrc: string;
    imageAlt: string;
  };
  paymentPolicy: {
    methodTitle: string;
    methodSummary: string;
    onlineBookingNotice: string;
    steps: {
      stepNumber: string;
      title: string;
      detail: string;
      accent: 'ocean' | 'turquoise' | 'emerald';
    }[];
  };
  tickets: TicketTier[];
  operatingHours: OperatingHourItem[];
  attractions: AttractionItem[];
  facilities: FacilityItem[];
  safetyGuidelines: {
    generalRules: string[];
    waterNote: string;
  };
  gallery: GalleryItem[];
  videoSection: {
    title: string;
    description: string;
    statusLabel: string;
    embedUrl: string | null;
  };
  contact: {
    address: string;
    plusCode: string;
    regionNote: string;
    mapsDirectUrl: string;
    whatsappDisplay: string;
    whatsappUrl: string;
    instagramHandle: string;
    instagramUrl: string;
    tiktokHandle: string;
    tiktokUrl: string;
  };
  faqs: FaqItem[];
}

export const siteData: SiteData = {
  brand: {
    shortName: 'Taman Tuk Sewu',
    fullName: 'Taman Tuk Sewu — Kolam Renang Mata Air & Area Bermain Anak',
    locationShort: 'Sumbang, Banyumas',
    tagline: 'Wisata Pemandian Alam Mata Air & Taman Bermain Keluarga',
    heroHeadline: 'Segarnya mata air pegunungan tanpa kaporit di Taman Tuk Sewu.',
    heroSubheadline:
      'Nikmati kolam renang mata air alami, wahana ember tumpah, area bermain anak, dan fasilitas keluarga di Desa Susukan, Sumbang, Banyumas. Pembelian tiket langsung secara tunai di loket.',
    introTitle: 'Mengenal Taman Tuk Sewu Sumbang, Banyumas',
    introSummary:
      'Taman Tuk Sewu adalah destinasi wisata pemandian alam dan kolam renang keluarga yang memanfaatkan kejernihan mata air pegunungan tanpa kaporit. Dikembangkan secara modern sejak sekitar tahun 2023 di Desa Susukan, Kecamatan Sumbang, tempat ini menghadirkan kesegaran alam sekaligus ruang bermain yang nyaman untuk segala usia.',
  },

  about: {
    profileTitle: 'Profil Destinasi Wisata',
    profileText:
      'Taman Tuk Sewu adalah destinasi wisata pemandian alam dan kolam renang yang berlokasi di Desa Susukan, Kecamatan Sumbang, Kabupaten Banyumas, Jawa Tengah. Tempat ini dirancang ramah untuk keluarga, anak-anak, maupun pengunjung muda.',
    originTitle: 'Asal-Usul Nama "Tuk Sewu"',
    originText:
      'Dalam bahasa Jawa, kata "Tuk" berarti mata air dan "Sewu" berarti seribu. Penamaan ini merujuk pada banyaknya titik sumber mata air alami yang keluar langsung dari tanah di kawasan tersebut.',
    historyTitle: 'Sejarah Pengembangan',
    historyText:
      'Awalnya lokasi ini merupakan kawasan mata air alami yang dimanfaatkan oleh warga setempat untuk kebutuhan air sehari-hari. Sekitar tahun 2023, kawasan ini mulai ditata dan dikembangkan secara modern menjadi destinasi wisata keluarga bernama Taman Tuk Sewu dengan memanfaatkan kejernihan air alaminya yang langsung berasal dari pegunungan tanpa kaporit.',
    conceptTitle: 'Konsep Wisata Keluarga',
    conceptText:
      'Memadukan kesegaran pemandian mata air alami bebas kaporit dengan wahana ember tumpah, area bermain anak, program les renang, serta fasilitas penunjang lengkap untuk rekreasi maupun acara bersama.',
    // Visual ilustrasi — ganti dengan foto resmi Taman Tuk Sewu
    imageSrc: '/src/assets/images/tuksewu_garden_seating_1796103200609.jpg',
    imageAlt: 'Ilustrasi suasana teduh di area tepi kolam Taman Tuk Sewu',
  },

  paymentPolicy: {
    methodTitle: 'Pembelian Tiket Tunai di Loket (Onsite Cash)',
    methodSummary:
      'Seluruh tiket masuk dibeli langsung secara fisik di loket pintu masuk Taman Tuk Sewu menggunakan uang tunai (Rupiah).',
    onlineBookingNotice:
      'Website ini berfungsi sebagai pusat informasi resmi. Tidak ada pemesanan tiket online, pembayaran digital, ataupun keranjang belanja.',
    steps: [
      {
        stepNumber: '01',
        title: 'Datang Sesuai Jam Buka',
        detail: 'Taman Tuk Sewu buka setiap hari umumnya pukul 07.00 – 17.00 WIB.',
        accent: 'ocean',
      },
      {
        stepNumber: '02',
        title: 'Bayar Tunai di Loket',
        detail:
          'Beli tiket masuk langsung di loket kasir lokasi (Rp 15.000 untuk usia 10 tahun ke atas, Rp 10.000 untuk usia di bawah / 10 tahun ke bawah).',
        accent: 'turquoise',
      },
      {
        stepNumber: '03',
        title: 'Nikmati Kolam & Wahana',
        detail:
          'Langsung masuk menikmati kesegaran kolam renang mata air tanpa kaporit, ember tumpah, dan area bermain anak.',
        accent: 'emerald',
      },
    ],
  },

  tickets: [
    {
      id: 'tiket-10-keatas',
      category: 'Tiket Usia 10 Tahun ke Atas',
      ageOrCriteria: 'Pengunjung dewasa dan anak usia 10 tahun ke atas',
      priceIdr: 15000,
      formattedPrice: 'Rp 15.000',
      unit: 'per orang',
      statusLabel: 'Tarif Resmi · Tunai di Loket',
      notes: 'Berlaku setiap hari saat jam operasional. Pembayaran tunai langsung di loket masuk.',
      accent: 'ocean',
    },
    {
      id: 'tiket-10-kebawah',
      category: 'Tiket Usia 10 Tahun ke Bawah',
      ageOrCriteria: 'Anak-anak usia 10 tahun ke bawah',
      priceIdr: 10000,
      formattedPrice: 'Rp 10.000',
      unit: 'per anak',
      statusLabel: 'Tarif Resmi · Tunai di Loket',
      notes: 'Pendampingan orang tua atau wali tetap diwajibkan di area kolam dan bermain.',
      accent: 'turquoise',
    },
  ],

  operatingHours: [
    {
      id: 'jam-buka-harian',
      dayLabel: 'Jam Buka Harian (Setiap Hari)',
      hoursLabel: '07.00 – 17.00 WIB',
      statusLabel: 'Jadwal Resmi',
      notes: 'Umumnya buka setiap hari pukul 07.00–17.00 WIB. Untuk konfirmasi agenda acara khusus di aula, hubungi WhatsApp resmi.',
    },
  ],

  attractions: [
    {
      id: 'kolam-mata-air',
      indexNumber: '01',
      name: 'Kolam Renang Mata Air Alami',
      zoneType: 'water',
      zoneLabel: 'Wahana Utama · Air Pegunungan',
      summary:
        'Kolam renang yang dialiri kejernihan mata air alami langsung dari pegunungan tanpa kaporit, memberikan sensasi segar, nyaman di kulit, dan ramah untuk seluruh anggota keluarga.',
      highlights: [
        { label: 'Sumber Air', value: 'Mata air alami pegunungan tanpa kaporit' },
        { label: 'Keunggulan', value: 'Air jernih, segar, dan alami' },
        { label: 'Akses Masuk', value: 'Termasuk tiket masuk reguler' },
      ],
      // Visual ilustrasi — ganti dengan foto resmi kolam mata air Taman Tuk Sewu
      imageSrc: '/src/assets/images/tuksewu_hero_pool_1796103200134.jpg',
      imageAlt: 'Ilustrasi kolam renang mata air Taman Tuk Sewu yang jernih',
      isPlaceholderImage: true,
      accent: 'ocean',
    },
    {
      id: 'ember-tumpah',
      indexNumber: '02',
      name: 'Wahana Ember Tumpah',
      zoneType: 'water',
      zoneLabel: 'Wahana Air Favorit Anak',
      summary:
        'Wahana bermain air seru dengan ember tumpah yang menjadi daya tarik favorit anak-anak dan keluarga saat bermain air di Taman Tuk Sewu.',
      highlights: [
        { label: 'Tipe Wahana', value: 'Permainan air keluarga & anak' },
        { label: 'Suasana', value: 'Ceria dan menyegarkan untuk anak' },
        { label: 'Pengawasan', value: 'Dalam pengawasan orang tua/wali' },
      ],
      // Visual ilustrasi — ganti dengan foto resmi wahana ember tumpah Taman Tuk Sewu
      imageSrc: '/src/assets/images/tuksewu_kids_splash_1796103200851.jpg',
      imageAlt: 'Ilustrasi wahana bermain air anak dan ember tumpah di Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'turquoise',
    },
    {
      id: 'area-bermain-anak',
      indexNumber: '03',
      name: 'Area Bermain Anak (Playground)',
      zoneType: 'playground',
      zoneLabel: 'Area Bermain Darat',
      summary:
        'Ruang bermain anak terbuka yang melengkapi aktivitas berenang agar si kecil tetap aktif, ceria, dan nyaman menikmati waktu liburan bersama keluarga.',
      highlights: [
        { label: 'Peruntukan', value: 'Anak-anak & rekreasi keluarga' },
        { label: 'Konsep', value: 'Area bermain terbuka bernuansa alami' },
        { label: 'Lokasi', value: 'Terintegrasi dalam kawasan Taman Tuk Sewu' },
      ],
      // Visual ilustrasi — ganti dengan foto resmi area bermain anak Taman Tuk Sewu
      imageSrc: '/src/assets/images/tuksewu_playground_1796103199987.jpg',
      imageAlt: 'Ilustrasi area bermain anak Taman Tuk Sewu yang penuh warna',
      isPlaceholderImage: true,
      accent: 'coral',
    },
    {
      id: 'les-renang',
      indexNumber: '04',
      name: 'Program Les Renang',
      zoneType: 'program',
      zoneLabel: 'Edukasi & Pelatihan Renang',
      summary:
        'Taman Tuk Sewu juga menyediakan layanan les renang bagi pengunjung maupun anak-anak yang ingin belajar berenang di kolam air jernih tanpa kaporit.',
      highlights: [
        { label: 'Layanan', value: 'Tersedia Les Renang' },
        { label: 'Pendaftaran & Jadwal', value: 'Hubungi WhatsApp resmi 0851-0160-9200' },
        { label: 'Keunggulan Air', value: 'Nyaman untuk belajar karena bebas kaporit' },
      ],
      // Visual ilustrasi — ganti dengan foto resmi kegiatan les renang Taman Tuk Sewu
      imageSrc: '/src/assets/images/tuksewu_hero_pool_1796103200134.jpg',
      imageAlt: 'Ilustrasi aktivitas berenang di kolam mata air Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'emerald',
    },
  ],

  facilities: [
    {
      id: 'fac-kolam-mata-air',
      indexNumber: '01',
      name: 'Kolam Renang Mata Air',
      category: 'Fasilitas Utama',
      description:
        'Kolam renang dengan aliran mata air alami pegunungan tanpa bahan kaporit yang jernih dan menyegarkan.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Air alami pegunungan tanpa kaporit',
      imageSrc: '/src/assets/images/tuksewu_hero_pool_1796103200134.jpg',
      imageAlt: 'Ilustrasi kolam renang mata air Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'ocean',
    },
    {
      id: 'fac-ember-tumpah',
      indexNumber: '02',
      name: 'Ember Tumpah',
      category: 'Wahana Air',
      description:
        'Wahana air ember tumpah yang menambah keceriaan bermain air bagi anak-anak dan rombongan keluarga.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Wahana favorit anak-anak',
      imageSrc: '/src/assets/images/tuksewu_kids_splash_1796103200851.jpg',
      imageAlt: 'Ilustrasi wahana air anak Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'turquoise',
    },
    {
      id: 'fac-playground',
      indexNumber: '03',
      name: 'Area Bermain Anak',
      category: 'Wahana Darat',
      description:
        'Area bermain anak untuk aktivitas bermain di luar kolam agar anak bebas bergerak dengan nyaman.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Ramah anak & keluarga',
      imageSrc: '/src/assets/images/tuksewu_playground_1796103199987.jpg',
      imageAlt: 'Ilustrasi area bermain anak Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'amber',
    },
    {
      id: 'fac-les-renang',
      indexNumber: '04',
      name: 'Les Renang',
      category: 'Program Pelatihan',
      description:
        'Tersedia fasilitas pembelajaran les renang. Informasi jadwal dan ketentuan dapat ditanyakan langsung ke pengelola.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Info jadwal via WhatsApp 0851-0160-9200',
      imageSrc: null,
      imageAlt: 'Slot foto resmi program les renang Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'emerald',
    },
    {
      id: 'fac-toilet',
      indexNumber: '05',
      name: 'Toilet & Ruang Bilas',
      category: 'Sanitasi Pengunjung',
      description:
        'Fasilitas toilet tersedia di dalam kawasan wisata untuk menunjang kenyamanan pengunjung sebelum dan sesudah berenang.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Di area wisata Taman Tuk Sewu',
      imageSrc: null,
      imageAlt: 'Slot foto resmi fasilitas toilet Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'ocean',
    },
    {
      id: 'fac-kantin',
      indexNumber: '06',
      name: 'Kantin',
      category: 'Kuliner & Jajanan',
      description:
        'Kantin tersedia untuk memudahkan pengunjung menikmati makanan dan minuman ringan setelah beraktivitas di kolam.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Tersedia di area pengunjung',
      imageSrc: '/src/assets/images/tuksewu_garden_seating_1796103200609.jpg',
      imageAlt: 'Ilustrasi area santai dan kantin Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'amber',
    },
    {
      id: 'fac-parkir',
      indexNumber: '07',
      name: 'Area Parkir',
      category: 'Akses & Kedatangan',
      description:
        'Area parkir tersedia di lokasi untuk menampung kendaraan pengunjung yang datang bersama keluarga maupun rombongan.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Lokasi parkir di area Taman Tuk Sewu',
      imageSrc: null,
      imageAlt: 'Slot foto resmi area parkir Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'turquoise',
    },
    {
      id: 'fac-aula',
      indexNumber: '08',
      name: 'Aula Acara',
      category: 'Ruang Pertemuan & Kegiatan',
      description:
        'Tersedia aula acara yang dapat dimanfaatkan untuk kegiatan rombongan, pertemuan keluarga, atau acara komunitas.',
      statusLabel: 'Tersedia · Terkonfirmasi',
      detailInfo: 'Info pemakaian via WhatsApp resmi',
      imageSrc: null,
      imageAlt: 'Slot foto resmi aula acara Taman Tuk Sewu',
      isPlaceholderImage: true,
      accent: 'emerald',
    },
  ],

  safetyGuidelines: {
    generalRules: [
      'Orang tua atau pendamping wajib mengawasi anak-anak selama berada di kolam renang, ember tumpah, maupun area bermain.',
      'Bilas badan sebelum masuk ke kolam untuk menjaga kejernihan mata air alami bebas kaporit.',
      'Tidak berlari di tepi kolam yang basah dan selalu ikuti arahan petugas di lokasi.',
    ],
    waterNote:
      'Air kolam Taman Tuk Sewu bersumber langsung dari mata air alami pegunungan tanpa kaporit.',
  },

  gallery: [
    {
      id: 'gal-kolam',
      title: 'Kolam Renang Mata Air Alami',
      category: 'pool',
      categoryLabel: 'Kolam Mata Air',
      caption: 'Visual ilustrasi — akan diganti dengan foto asli kolam mata air Taman Tuk Sewu.',
      imageSrc: '/src/assets/images/tuksewu_hero_pool_1796103200134.jpg',
      imageAlt: 'Ilustrasi kolam renang mata air Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
    {
      id: 'gal-ember-tumpah',
      title: 'Wahana Air & Ember Tumpah',
      category: 'pool',
      categoryLabel: 'Wahana Air',
      caption: 'Visual ilustrasi — akan diganti dengan foto asli wahana ember tumpah Taman Tuk Sewu.',
      imageSrc: '/src/assets/images/tuksewu_kids_splash_1796103200851.jpg',
      imageAlt: 'Ilustrasi wahana air anak Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
    {
      id: 'gal-playground',
      title: 'Area Bermain Anak',
      category: 'playground',
      categoryLabel: 'Area Bermain',
      caption: 'Visual ilustrasi — akan diganti dengan foto asli playground Taman Tuk Sewu.',
      imageSrc: '/src/assets/images/tuksewu_playground_1796103199987.jpg',
      imageAlt: 'Ilustrasi area bermain anak Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
    {
      id: 'gal-kantin-santai',
      title: 'Area Santai & Kantin Keluarga',
      category: 'facilities',
      categoryLabel: 'Fasilitas',
      caption: 'Visual ilustrasi — akan diganti dengan foto asli area santai & kantin Taman Tuk Sewu.',
      imageSrc: '/src/assets/images/tuksewu_garden_seating_1796103200609.jpg',
      imageAlt: 'Ilustrasi area santai keluarga di Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
    {
      id: 'gal-aula-slot',
      title: 'Aula Acara & Area Parkir',
      category: 'pending',
      categoryLabel: 'Dokumentasi Menyusul',
      caption: 'Bingkai foto siap diisi dokumentasi asli Aula Acara dan Area Parkir Taman Tuk Sewu.',
      imageSrc: null,
      imageAlt: 'Slot foto asli aula acara dan area parkir Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
    {
      id: 'gal-gerbang-slot',
      title: 'Gerbang Masuk & Loket Tiket',
      category: 'pending',
      categoryLabel: 'Dokumentasi Menyusul',
      caption: 'Bingkai foto siap diisi dokumentasi asli pintu masuk dan loket tunai Taman Tuk Sewu.',
      imageSrc: null,
      imageAlt: 'Slot foto asli gerbang masuk dan loket Taman Tuk Sewu',
      isPlaceholderVisual: true,
    },
  ],

  videoSection: {
    title: 'Cuplikan Video & Reels Resmi',
    description:
      'Ikuti keseruan terbaru di Instagram @tamantuksewu_ dan TikTok @taman_tuk_sewu. Slot pemutar video di sini siap dihubungkan dengan tautan video pilihan pengelola.',
    statusLabel: 'Tautan Video Embed Menunggu Pilihan Pengelola',
    embedUrl: null,
  },

  contact: {
    address:
      'Dusun Lembuayu RT 01 RW 03, Dusun II / III, Desa Susukan, Kec. Sumbang, Kabupaten Banyumas, Jawa Tengah 53183',
    plusCode: 'J7WQ+CMP',
    regionNote: 'Waktu Indonesia Barat (WIB)',
    mapsDirectUrl: 'https://share.google/rgFXr4kVSxLtwcV3D',
    whatsappDisplay: '+62 851-0160-9200 (0851-0160-9200)',
    whatsappUrl: 'https://wa.me/6285101609200',
    instagramHandle: '@tamantuksewu_',
    instagramUrl: 'https://www.instagram.com/tamantuksewu_/',
    tiktokHandle: '@taman_tuk_sewu',
    tiktokUrl: 'https://www.tiktok.com/@taman_tuk_sewu',
  },

  faqs: [
    {
      id: 'faq-tiket-online',
      question: 'Apakah tiket Taman Tuk Sewu bisa dipesan atau dibayar secara online?',
      answer:
        'Tidak. Website ini hanya sebagai pusat informasi resmi. Pembelian tiket masuk dilakukan langsung di loket lokasi secara tunai (cash).',
    },
    {
      id: 'faq-harga-tiket',
      question: 'Berapa harga tiket masuk Taman Tuk Sewu?',
      answer:
        'Harga tiket masuk adalah Rp 15.000 untuk pengunjung usia 10 tahun ke atas dan Rp 10.000 untuk anak usia 10 tahun ke bawah.',
    },
    {
      id: 'faq-jam-buka',
      question: 'Jam berapa Taman Tuk Sewu buka?',
      answer: 'Taman Tuk Sewu umumnya buka setiap hari mulai pukul 07.00 hingga 17.00 WIB.',
    },
    {
      id: 'faq-air',
      question: 'Apakah air kolam di Taman Tuk Sewu menggunakan kaporit?',
      answer:
        'Tidak. Taman Tuk Sewu memanfaatkan sumber mata air alami pegunungan yang jernih tanpa kaporit.',
    },
    {
      id: 'faq-fasilitas',
      question: 'Fasilitas apa saja yang tersedia di Taman Tuk Sewu?',
      answer:
        'Tersedia 8 fasilitas utama: Kolam Renang Mata Air, Ember Tumpah, Area Bermain Anak, Les Renang, Toilet, Kantin, Area Parkir, dan Aula Acara.',
    },
  ],
};
