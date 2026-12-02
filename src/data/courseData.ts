import { FigureAsset, GlossaryItem, HotspotItem, ModuleMeta } from '../types';

export const COURSE_MODULES: ModuleMeta[] = [
  {
    id: 'mod-01',
    number: '01',
    title: 'Pengenalan & Binaan Asas GBMK',
    shortTitle: 'Pengenalan & GBMK',
    subtitle: 'Konsep asas meter AT, hasil pembelajaran, binaan GBMK, dan glosari',
    sections: 'Seksyen 1.1 – 1.1.1 A',
    pages: [
      'Gambaran Keseluruhan',
      'Hasil Pembelajaran',
      'Prinsip Analog Elektrik',
      'Rajah Titik Panas GBMK',
      'Galeri Gambar Rujukan',
      'Glosari Mini',
    ],
  },
  {
    id: 'mod-02',
    number: '02',
    title: 'Prinsip Operasi & Simulator',
    shortTitle: 'Prinsip & Simulator',
    subtitle: 'Tiga daya kilas utama dan simulator masa nyata lengkung pemampan',
    sections: 'Seksyen 1.1.1 B – 1.1.2',
    pages: [
      'Tiga Daya Kilas Utama',
      'Simulator Masa Nyata GBMK',
      'Lengkung Pemampan (1.1.2)',
    ],
  },
  {
    id: 'mod-03',
    number: '03',
    title: 'Kalkulator & Perbandingan Jenis',
    shortTitle: 'Kalkulator & Jenis',
    subtitle: 'Rumus Rs, Rsh, kepekaan meter, serta perbandingan Meter Volt, Arus & Ohm',
    sections: 'Seksyen 1.2 – 1.4',
    pages: [
      'Kalkulator Formula',
      'Jadual Perbandingan Meter',
      'Pemeriksa Litar & R1/R2/Rm',
    ],
  },
  {
    id: 'mod-04',
    number: '04',
    title: 'Simulasi Proses Pengukuran',
    shortTitle: 'Simulasi Berlangkah',
    subtitle: 'Langkah penentukuran, kaedah ukuran Multimeter Analog & Digital, dan keselamatan',
    sections: 'Seksyen 1.5 – 1.7 & 1.10',
    pages: [
      'Simulasi Berlangkah',
      '8 Bahagian Multimeter Analog',
      'Langkah Keselamatan',
    ],
  },
  {
    id: 'mod-05',
    number: '05',
    title: 'Spesifikasi, Blok DMM & Kajian Kes',
    shortTitle: 'Spesifikasi & Kes',
    subtitle: 'Gambarajah blok DMM, ciri pengukuran, konsep ralat, dan latihan berperingkat',
    sections: 'Seksyen 1.6.2, 1.8.1 & 1.11',
    pages: [
      'Gambarajah Blok DMM',
      'Ciri Pengukuran & Ralat',
      'Kajian Kes Berperingkat',
    ],
  },
  {
    id: 'mod-06',
    number: '06',
    title: 'Aplikasi & Analisis Pro/Kontra',
    shortTitle: 'Aplikasi & Pro/Kontra',
    subtitle: 'Katalog aplikasi pengukuran, pro/kontra DMM, dan perbandingan Analog vs Digital',
    sections: 'Seksyen 1.3.2, 1.8.2 & 1.9',
    pages: [
      'Katalog Aplikasi',
      'Pro / Kontra DMM & Rujukan',
      'Analog vs Digital (9 Aspek)',
    ],
  },
  {
    id: 'mod-07',
    number: '07',
    title: 'Peta Minda Interaktif',
    shortTitle: 'Peta Minda',
    subtitle: 'Visualisasi pokok keseluruhan subtopik 1.1 hingga 1.11 dengan pautan terus',
    sections: 'Keseluruhan Topik 1',
    pages: ['Peta Minda Pokok Topik 1'],
  },
  {
    id: 'mod-08',
    number: '08',
    title: 'Kuiz Formatif & Padanan',
    shortTitle: 'Kuiz & Padanan',
    subtitle: '15 soalan aneka pilihan (MCQ) dan 3 set kuiz padanan istilah',
    sections: 'Penilaian Kendiri',
    pages: ['Kuiz MCQ & Padanan'],
  },
];

export const LEARNING_OUTCOMES: string[] = [
  'Menerangkan konsep asas meter Arus Terus (AT).',
  'Menunjukkan kaedah pengukuran nilai voltan dan arus menggunakan meter volt AT dan meter arus AT.',
  'Menyatakan fungsi dan jenis-jenis meter ohm.',
  'Menjelaskan jenis litar meter ohm serta fungsi perintang di dalamnya.',
  'Menerangkan konsep asas, bahagian, dan operasi multimeter analog.',
  'Menunjukkan kaedah pengukuran nilai rintangan, arus, dan voltan menggunakan multimeter analog.',
  'Menjelaskan fungsi multimeter digital serta perbezaannya dengan multimeter analog.',
  'Menunjukkan kaedah pengukuran nilai rintangan, arus, dan voltan menggunakan multimeter digital.',
  'Menyatakan ciri-ciri pengukuran dan konsep ralat dalam pengukuran.',
];

export const ANALOG_PRINCIPLES = [
  {
    name: 'Gegelung Bergerak Magnet Kekal (GBMK)',
    en: "PMMC / D'Arsonval",
    note: 'Mekanisme paling meluas dalam meter analog AT (meter volt, meter arus, meter ohm, dan multimeter analog). Boleh mengukur AU apabila disambung melalui penerus (rectifier).',
    primary: true,
  },
  {
    name: 'Besi Bergerak',
    en: 'Moving Iron',
    note: 'Prinsip pengukuran analog berasaskan tarikan atau tolakan teras besi lembut dalam medan magnet gegelung.',
    primary: false,
  },
  {
    name: 'Elektrodinamometer',
    en: 'Electrodynamometer',
    note: 'Menggunakan interaksi medan magnet antara gegelung tetap dan gegelung bergerak.',
    primary: false,
  },
  {
    name: 'Wayar Panas',
    en: 'Hot Wire',
    note: 'Menggunakan kesan pengembangan haba dawai apabila arus elektrik mengalir melaluinya.',
    primary: false,
  },
  {
    name: 'Termokopel',
    en: 'Thermocouple',
    note: 'Menghasilkan voltan AT berkadar dengan perbezaan suhu daripada pemanasan arus.',
    primary: false,
  },
  {
    name: 'Aruhan',
    en: 'Induction',
    note: 'Menggunakan daya kilas daripada interaksi fluks magnet aruhan arus ulang alik.',
    primary: false,
  },
  {
    name: 'Elektrostatik',
    en: 'Electrostatic',
    note: 'Beroperasi berasaskan daya tarikan atau tolakan elektrostatik antara plat bercas.',
    primary: false,
  },
];

export const GBMK_HOTSPOTS: HotspotItem[] = [
  {
    id: 'magnet',
    number: 1,
    title: 'Magnet Kekal',
    en: 'Permanent Magnet',
    description:
      'Berbentuk ladam kuda dengan kutub Utara (N) dan Selatan (S) untuk menghasilkan medan magnet kekal yang seragam.',
    x: 19,
    y: 52,
  },
  {
    id: 'coil',
    number: 2,
    title: 'Gegelung Bergerak',
    en: 'Moving Coil',
    description:
      'Gegelung dawai kuprum halus yang dililit pada rangka aluminium ringan dan boleh berputar bebas pada paksi.',
    x: 56,
    y: 52,
  },
  {
    id: 'core',
    number: 3,
    title: 'Teras Besi Lembut',
    en: 'Soft-Iron Core',
    description:
      'Terletak di tengah-tengah gegelung untuk menumpukan fluks magnet supaya medan magnet sentiasa seragam (jejari).',
    x: 47,
    y: 52,
  },
  {
    id: 'spring',
    number: 4,
    title: 'Spring Kawalan',
    en: 'Control Springs / Hairsprings',
    description:
      'Dua spring pilin di bahagian atas dan bawah gegelung yang bertindak sebagai pengalir arus ke gegelung serta memberikan daya kawalan (Tc).',
    x: 47,
    y: 30,
  },
  {
    id: 'pointer',
    number: 5,
    title: 'Penunjuk dan Skala',
    en: 'Pointer & Scale',
    description:
      'Jarum penunjuk yang ringan disambungkan ke gegelung untuk menunjukkan bacaan pada papan skala.',
    x: 68,
    y: 18,
  },
];

export const PDF_FIGURES: Record<string, FigureAsset> = {
  gbmk: {
    id: 'gbmk',
    src: '/assets/pdf-images/gbmk-binaan-asas.jpg',
    alt: 'Keratan binaan asas mekanisme Gegelung Bergerak Magnet Kekal (GBMK)',
    caption: 'Binaan Asas Mekanisme Gegelung Bergerak Magnet Kekal (GBMK / PMMC)',
    reference: 'Seksyen 1.1.1 A',
  },
  damping: {
    id: 'damping',
    src: '/assets/pdf-images/lengkung-pemampan.svg',
    alt: 'Rajah Lengkung Pemampan menunjukkan Redaman Kritikal, Berlebihan dan Kurang',
    caption: 'Lengkung Pemampan (Damping Curve) Instrumen Analog Elektrik',
    reference: 'Seksyen 1.1.2',
  },
  sambungan: {
    id: 'sambungan',
    src: '/assets/pdf-images/sambungan-meter-at.jpg',
    alt: 'Susunan makmal sambungan Meter Volt AT secara selari dan Meter Arus AT secara sesiri',
    caption: 'Sambungan Meter Volt AT (Selari) dan Meter Arus AT (Sesiri) dalam Litar',
    reference: 'Seksyen 1.2',
  },
  ohmSiri: {
    id: 'ohmSiri',
    src: '/assets/pdf-images/litar-ohm-siri.svg',
    alt: 'Skematik Litar Meter Ohm Jenis Siri dengan R1, R2, Meter Rm dan Rx',
    caption: 'Litar Meter Ohm Jenis Siri (Series Ohmmeter) — Skala 0 Ω di Kanan',
    reference: 'Seksyen 1.4.1 A',
  },
  ohmPirau: {
    id: 'ohmPirau',
    src: '/assets/pdf-images/litar-ohm-pirau.svg',
    alt: 'Skematik Litar Meter Ohm Jenis Pirau dengan Suis S, R1, R2, Meter Rm dan Rx selari',
    caption: 'Litar Meter Ohm Jenis Pirau (Shunt Ohmmeter) — Skala 0 Ω di Kiri',
    reference: 'Seksyen 1.4.1 B',
  },
  analogMeter: {
    id: 'analogMeter',
    src: '/assets/pdf-images/multimeter-analog.jpg',
    alt: 'Multimeter Analog dengan papan skala cermin, tombol pelaras sifar ohm dan prob penguji',
    caption: 'Multimeter Analog (20,000 Ω/V DC) dengan Skala Cermin Anti-Paralaks',
    reference: 'Seksyen 1.5 & 1.6.2',
  },
  digitalMeter: {
    id: 'digitalMeter',
    src: '/assets/pdf-images/multimeter-digital.jpg',
    alt: 'Multimeter Digital (DMM) dengan paparan LCD, suis pemilih dan terminal COM, VΩmA, 10A',
    caption: 'Multimeter Digital (DMM) Berketepatan Tinggi dengan Kadaran CAT III 600V',
    reference: 'Seksyen 1.8 & 1.10',
  },
  blokDmm: {
    id: 'blokDmm',
    src: '/assets/pdf-images/gambarajah-blok-dmm.svg',
    alt: 'Gambarajah Blok Multimeter Digital daripada Input Prob ke Pengecil, Penerus, Pirau, Sumber Arus Tetap, ADC, Unit Logik hingga LCD',
    caption: 'Gambarajah Blok Lengkap Multimeter Digital (DMM)',
    reference: 'Seksyen 1.8.1',
  },
  ketepatanPersis: {
    id: 'ketepatanPersis',
    src: '/assets/pdf-images/ketepatan-persis.jpg',
    alt: 'Ilustrasi konsep perbezaan antara Ketepatan (Accuracy) dan Persis (Precision)',
    caption: 'Konsep Ketepatan (Accuracy) lawan Persis / Kejituan (Precision)',
    reference: 'Seksyen 1.11.1',
  },
};

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'GBMK (PMMC / D’Arsonval)',
    en: 'Permanent Magnet Moving Coil',
    definition:
      'Mekanisme meter analog paling meluas yang menggunakan interaksi antara arus dalam gegelung bergerak dengan medan magnet kekal.',
    section: '1.1',
  },
  {
    term: 'Daya Kilas Pesongan (Td)',
    en: 'Deflecting Torque',
    definition:
      'Daya kilas elektromagnet yang berkadar terus dengan arus (Td ∝ I) untuk menggerakkan jarum penunjuk dari sifar.',
    section: '1.1.1 B',
  },
  {
    term: 'Daya Kilas Kawalan (Tc)',
    en: 'Controlling Torque',
    definition:
      'Daya kilas menentang oleh dua spring pilin; jarum berhenti apabila Td = Tc dan kembali ke sifar apabila bekalan diputuskan.',
    section: '1.1.1 B',
  },
  {
    term: 'Daya Kilas Redaman',
    en: 'Damping Torque',
    definition:
      'Dihasilkan oleh arus pusar (eddy current) pada rangka aluminium untuk menghalang ayunan jarum supaya cepat stabil.',
    section: '1.1.1 B',
  },
  {
    term: 'Perintang Pengganda (Rs)',
    en: 'Multiplier Resistor',
    definition:
      'Perintang bernilai tinggi yang disambung bersiri dengan gegelung meter volt AT untuk mengehadkan arus dan meluaskan julat voltan.',
    section: '1.2 A',
  },
  {
    term: 'Perintang Pirau (Rsh)',
    en: 'Shunt Resistor',
    definition:
      'Perintang bernilai sangat rendah yang disambung selari dengan gegelung meter arus AT untuk memintas sebahagian besar arus beban.',
    section: '1.2 B',
  },
  {
    term: 'Kepekaan Meter (S)',
    en: 'Meter Sensitivity',
    definition:
      'Jumlah rintangan dalaman meter bagi setiap satu volt julat yang dipilih (S = 1 / Ifsd, unit Ω/V).',
    section: '1.6.2',
  },
  {
    term: 'Kesan Pembebanan',
    en: 'Loading Effect',
    definition:
      'Keadaan apabila meter volt yang disambung selari menarik sedikit arus daripada litar dan menurunkan bacaan voltan sebenar.',
    section: '1.6.3',
  },
  {
    term: 'Ralat Paralaks',
    en: 'Parallax Error',
    definition:
      'Ralat pemerhatian apabila mata tidak memandang tepat 90° berserenjang di atas jarum penunjuk pada skala analog.',
    section: '1.7.2 & 1.11.2',
  },
  {
    term: 'ADC',
    en: 'Analog-to-Digital Converter',
    definition:
      'Nadi utama Multimeter Digital yang menukarkan isyarat voltan analog berterusan kepada data digital (kod binari).',
    section: '1.8.1',
  },
  {
    term: 'Resolusi',
    en: 'Resolution',
    definition:
      'Perubahan nilai terkecil pada kuantiti yang diukur yang dapat dikesan dan dipaparkan oleh instrumen pengukuran.',
    section: '1.11.1',
  },
  {
    term: 'Ralat Mutlak (e) & Relatif',
    en: 'Absolute & Relative Error',
    definition:
      'Ralat mutlak ialah |Yn − Xn| manakala ralat relatif ialah nisbah ralat mutlak kepada nilai sebenar (|Yn − Xn| / Yn).',
    section: '1.11.2',
  },
];

export const ANALOG_MULTIMETER_PARTS = [
  {
    no: 1,
    part: 'Jarum Penunjuk (Pointer)',
    function: 'Bergerak merentasi papan skala untuk menunjukkan nilai bacaan.',
  },
  {
    no: 2,
    part: 'Skru Pelaras Sifar Mekanikal',
    function: 'Melaraskan kedudukan awal jarum tepat pada garisan sifar (0) di sebelah kiri sebelum meter digunakan.',
  },
  {
    no: 3,
    part: 'Tombol Pelaras Sifar Ohm (0 Ω ADJ)',
    function: 'Menentukur jarum tepat ke angka 0 Ω (sebelah kanan) sebelum mengukur rintangan.',
  },
  {
    no: 4,
    part: 'Papan Skala (Scale)',
    function: 'Memaparkan senggatan nilai untuk Rintangan (Ω), Voltan AT (DCV), Voltan AU (ACV), dan Arus AT (DCmA). Biasanya dilengkapi cermin anti-paralaks.',
  },
  {
    no: 5,
    part: 'Suis Pemilih Julat (Range Selector)',
    function: 'Memilih jenis kuantiti pengukuran dan julat sukatan yang dikehendaki (cth: DCV, ACV, DCmA, Ω x1, x10, x1k).',
  },
  {
    no: 6,
    part: 'Terminal Masukan Positif (+ / VΩmA)',
    function: 'Tempat sambungan prob merah (positif).',
  },
  {
    no: 7,
    part: 'Terminal Masukan Negatif (− / COM)',
    function: 'Tempat sambungan prob hitam (negatif/sepunya).',
  },
  {
    no: 8,
    part: 'Prob Penguji (Test Probes)',
    function: 'Wayar penguji merah (+) dan hitam (−) untuk menyentuh titik ujian pada litar atau komponen.',
  },
];

export const ANALOG_SAFETY_RULES = [
  {
    title: 'Periksa Jarum & Fius',
    detail: 'Pastikan jarum berada pada sifar mekanikal dan prob tidak rosak atau terkopek penebatnya sebelum digunakan.',
  },
  {
    title: 'Mulakan dengan Julat Tertinggi',
    detail: 'Jika nilai voltan atau arus tidak diketahui, sentiasa pilih julat paling tinggi dahulu, kemudian turunkan julat secara berperingkat.',
  },
  {
    title: 'Pastikan Kekutuban Betul (AT/DC)',
    detail: 'Sambungkan prob merah ke punca (+) dan hitam ke punca (−) bagi mengelakkan jarum terhentak ke kiri dan membengkok.',
  },
  {
    title: 'Dilarang Mengukur Rintangan pada Litar Hidup',
    detail: 'Pastikan bekalan kuasa litar dimatikan dan kapasitor telah dinyahcas sebelum mengukur Ω supaya arus litar tidak merosakkan meter.',
  },
  {
    title: 'Jangan Ukur Arus Secara Selari',
    detail: 'Pengukuran arus sentiasa disambung secara sesiri dengan beban kerana rintangan dalaman meter arus sangat rendah.',
  },
  {
    title: 'Penyimpanan Selamat',
    detail: 'Letakkan suis pemilih pada kedudukan OFF (atau julat ACV tertinggi jika tiada OFF) bagi mengelakkan bateri habis sekiranya prob tersentuh pada julat Ohm.',
  },
];

export const DMM_SAFETY_RULES = [
  {
    title: 'Periksa Kadaran Keselamatan (CAT Rating) & Fizikal',
    detail: 'Pastikan penebat prob tidak koyak, skrin jelas, dan multimeter mempunyai kadaran CAT yang sesuai (cth: CAT II / CAT III 600V).',
  },
  {
    title: 'Gunakan Terminal (Port) yang Betul',
    detail: 'Prob Hitam sentiasa pada COM. Prob Merah pada VΩmA untuk voltan, rintangan, dan arus kecil; atau port 10A / 20A untuk arus besar.',
  },
  {
    title: 'Semak Fius Perlindungan',
    detail: 'Pastikan fius dalaman port arus tidak putus sebelum menjalankan pengukuran arus.',
  },
  {
    title: 'Matikan Bekalan Sebelum Ukur Rintangan / Keterusan',
    detail: 'Jangan sentuhkan prob pada litar bervoltan semasa suis berada pada mod Ω atau Diod.',
  },
  {
    title: 'Tanggalkan Prob Sebelum Menukar Julat',
    detail: 'Elakkan memutar suis pemilih julat semasa prob masih bersentuhan dengan litar hidup.',
  },
  {
    title: 'Berhati-hati dengan Had Arus',
    detail: 'Jangan biarkan pengukuran arus tinggi melebihi had masa yang ditetapkan (cth: maksimum 10–15 saat untuk julat 10A).',
  },
];

export const DMM_BLOCKS = [
  {
    id: 'attenuator',
    group: 'Penyuaian Isyarat',
    title: 'Pengecil (Attenuator)',
    subtitle: 'Penukar Julat Voltan',
    description:
      'Mengecilkan voltan masukan yang tinggi ke julat selamat (cth: 0–200 mV atau 0–2 V) untuk diproses oleh ADC.',
  },
  {
    id: 'rectifier',
    group: 'Penyuaian Isyarat',
    title: 'Penerus (Rectifier)',
    subtitle: 'Isyarat AU (AC) ke AT (DC)',
    description:
      'Menukarkan isyarat Arus Ulang Alik (AC) kepada isyarat Arus Terus (DC) sebelum dihantar ke ADC.',
  },
  {
    id: 'shunt',
    group: 'Penyuaian Isyarat',
    title: 'Perintang Pirau / Penukar I-ke-V',
    subtitle: 'Pengukuran Arus',
    description:
      'Menukarkan arus yang diukur kepada voltan berkadar (V = I × Rshunt) supaya dapat dibaca oleh ADC.',
  },
  {
    id: 'current-source',
    group: 'Penyuaian Isyarat',
    title: 'Sumber Arus Tetap (Constant Current)',
    subtitle: 'Pengukuran Rintangan (Ω)',
    description:
      'Membekalkan arus malar yang kecil ke perintang yang diukur supaya kejatuhan voltan (V = I × Rx) berkadar terus dengan nilai rintangan Rx.',
  },
  {
    id: 'adc',
    group: 'Pemprosesan Teras',
    title: 'Penukar Analog ke Digital (ADC)',
    subtitle: 'Nadi Utama DMM',
    description:
      'Merupakan nadi utama DMM. Ia menukarkan isyarat voltan analog berterusan kepada data digital dalam bentuk kod binari.',
  },
  {
    id: 'logic',
    group: 'Pemprosesan Teras',
    title: 'Unit Logik / Mikropengawal & Penyahkod',
    subtitle: 'Kawalan & Decoder',
    description:
      'Memproses isyarat binari dari ADC, mengawal kedudukan titik perpuluhan (auto-ranging), tanda kekutuban (−), dan memacu segmen paparan.',
  },
  {
    id: 'lcd',
    group: 'Keluaran',
    title: 'Paparan Digital (Skrin LCD)',
    subtitle: 'Bacaan Berangka Terus',
    description:
      'Memaparkan bacaan nilai ukuran secara terus dalam bentuk digit angka berserta unit dan simbol tanpa ralat paralaks.',
  },
];

export const ANALOG_VS_DIGITAL_TABLE = [
  {
    aspect: 'Jenis Paparan',
    analog: 'Jarum penunjuk mekanikal bergerak di atas papan skala.',
    digital: 'Angka berdigit terus pada skrin paparan LCD.',
    category: 'Paparan & Bacaan',
  },
  {
    aspect: 'Prinsip Dalaman',
    analog: 'Mekanisme elektromekanikal (GBMK / PMMC).',
    digital: 'Litar elektronik bersepadu (ADC & Mikropengawal).',
    category: 'Binaan',
  },
  {
    aspect: 'Ketepatan Bacaan',
    analog: 'Sederhana (bergantung kepada kemahiran pengguna membaca skala).',
    digital: 'Tinggi dan jitu (ralat pembacaan manusia minimum).',
    category: 'Paparan & Bacaan',
  },
  {
    aspect: 'Ralat Paralaks',
    analog: 'Ada (perlu melihat tepat 90° berserenjang dengan cermin skala).',
    digital: 'Tiada.',
    category: 'Paparan & Bacaan',
  },
  {
    aspect: 'Keperluan Bateri',
    analog: 'Hanya diperlukan untuk pengukuran rintangan (Ω) sahaja (ukur V dan I tidak perlukan bateri).',
    digital: 'Wajib mempunyai bateri untuk menghidupkan litar dan paparan bagi semua jenis pengukuran.',
    category: 'Operasi',
  },
  {
    aspect: 'Galangan Masukan (Rintangan Dalaman)',
    analog: 'Sederhana (bergantung pada kepekaan Ω/V dan julat yang dipilih).',
    digital: 'Sangat tinggi dan malar (lazimnya 10 MΩ pada semua julat voltan).',
    category: 'Binaan',
  },
  {
    aspect: 'Kekutuban (Pengukuran AT)',
    analog: 'Sensitif; jika prob terbalik, jarum terpesong ke arah bertentangan (boleh rosak).',
    digital: 'Automatik; jika prob terbalik, paparan hanya menunjukkan tanda negatif (−).',
    category: 'Operasi',
  },
  {
    aspect: 'Mengesan Perubahan Isyarat',
    analog: 'Lebih baik untuk melihat trend turun-naik isyarat secara visual (pergerakan jarum).',
    digital: 'Kurang sesuai jika isyarat berubah terlalu laju (nombor melompat-lompat).',
    category: 'Operasi',
  },
  {
    aspect: 'Pelarasan Sifar Ohm',
    analog: 'Perlu dilakukan secara manual setiap kali menukar julat Ω.',
    digital: 'Automatik (tidak perlu tombol pelaras sifar).',
    category: 'Operasi',
  },
];

export const DMM_PROS = [
  {
    title: 'Ketepatan & Resolusi Tinggi',
    detail: 'Bacaan terus dalam angka tanpa perlu mengira senggatan skala.',
  },
  {
    title: 'Tiada Ralat Paralaks',
    detail: 'Paparan LCD boleh dibaca tepat dari pelbagai sudut penglihatan.',
  },
  {
    title: 'Galangan Masukan Tinggi (≈ 10 MΩ)',
    detail: 'Kesan pembebanan (loading effect) amat rendah pada litar yang diuji.',
  },
  {
    title: 'Perlindungan Kekutuban Automatik',
    detail: 'Memaparkan tanda negatif (−) jika prob terbalik tanpa merosakkan meter.',
  },
  {
    title: 'Ciri Tambahan Serba Guna',
    detail: 'Dilengkapi fungsi Auto-Range, Data Hold, ujian diod, pembaz keterusan (continuity buzzer), dan kapasitans.',
  },
];

export const DMM_CONS = [
  {
    title: 'Bergantung Sepenuhnya kepada Bateri',
    detail: 'Tidak boleh berfungsi langsung (termasuk untuk mengukur V dan I) jika bateri lemah atau habis.',
  },
  {
    title: 'Sukar Mengesan Isyarat Berubah-ubah',
    detail: 'Angka digital akan berkelip dan berubah terlalu pantas apabila mengukur voltan yang tidak stabil.',
  },
  {
    title: 'Harga Lebih Mahal',
    detail: 'Terutamanya bagi model True-RMS dan instrumen berketepatan tinggi.',
  },
  {
    title: 'Sensitif kepada Persekitaran Melampau',
    detail: 'Skrin LCD boleh rosak atau sukar dibaca pada suhu terlalu panas/sejuk atau gangguan hingar elektrik (EMI) tinggi.',
  },
];

export const APPLICATIONS_CATALOG = [
  {
    id: 'app-1',
    title: 'Mengukur Nilai Perintang & Komponen Pasif',
    category: 'Rintangan & Keterusan',
    instrument: 'Meter Ohm / Multimeter (Ω)',
    description:
      'Mengukur nilai rintangan elektrik dalam unit Ω, kΩ, dan MΩ selepas bekalan kuasa dimatikan dan sekurang-kurangnya satu kaki perintang ditanggalkan.',
    section: '1.3.2 & 1.7.3',
  },
  {
    id: 'app-2',
    title: 'Ujian Keterusan Kabel, Fius & Laluan PCB',
    category: 'Rintangan & Keterusan',
    instrument: 'Meter Ohm / Pembaz Keterusan DMM',
    description:
      'Menguji keterusan (continuity) pengalir, kabel, fius, atau laluan litar bercetak (PCB) untuk mengesahkan tiada putus laluan.',
    section: '1.3.2 & 1.8.2',
  },
  {
    id: 'app-3',
    title: 'Mengesan Litar Terbuka (∞) & Litar Pintas (0 Ω)',
    category: 'Ujian Komponen & Kerosakan',
    instrument: 'Meter Ohm (Siri / Pirau / Digital)',
    description:
      'Mengenal pasti kerosakan komponen atau litar: bacaan ∞ atau OL menandakan litar terbuka (open circuit), manakala bacaan 0 Ω menandakan litar pintas (short circuit).',
    section: '1.3.2 & 1.10.2',
  },
  {
    id: 'app-4',
    title: 'Menguji Komponen Semikonduktor & Belitan',
    category: 'Ujian Komponen & Kerosakan',
    instrument: 'Meter Ohm / Mod Diod DMM',
    description:
      'Menguji keadaan asas diod dan transistor serta memeriksa keadaan belitan motor dan transformer.',
    section: '1.3.2',
  },
  {
    id: 'app-5',
    title: 'Pengukuran Beza Keupayaan Litar AT (DCV)',
    category: 'Voltan & Arus',
    instrument: 'Meter Volt AT / Multimeter',
    description:
      'Menyambung meter secara selari (merah ke +, hitam ke −) merintangi beban atau sumber bekalan untuk mengukur voltan AT dengan kesan pembebanan minimum.',
    section: '1.2 A & 1.7.3',
  },
  {
    id: 'app-6',
    title: 'Semakan Voltan Soket AU 240 V (ACV)',
    category: 'Voltan & Arus',
    instrument: 'Multimeter Analog (Julat 250V) / DMM (CAT III 600V)',
    description:
      'Menyambung prob secara selari pada punca Hidup (L) dan Neutral (N) menggunakan julat melebihi anggaran voltan (cth: julat 250V membaca 230 V).',
    section: '1.7.3 & 1.10.1',
  },
  {
    id: 'app-7',
    title: 'Pengukuran Arus Beban Litar (DCmA / 10A)',
    category: 'Voltan & Arus',
    instrument: 'Meter Arus AT / Multimeter (Sesiri)',
    description:
      'Memutuskan laluan litar dahulu dan menyisipkan meter secara sesiri dengan beban menggunakan port VΩmA bagi arus kecil atau port 10A/20A bagi arus besar (had 10–15 saat).',
    section: '1.2 B & 1.10.2',
  },
  {
    id: 'app-8',
    title: 'Pemantauan Trend Isyarat Berubah-ubah',
    category: 'Ujian Komponen & Kerosakan',
    instrument: 'Multimeter Analog (GBMK)',
    description:
      'Memantau isyarat voltan atau arus yang naik turun secara visual melalui pergerakan jarum analog yang lebih mudah ditafsir berbanding nombor digital yang melompat-lompat.',
    section: '1.8.2 & 1.9.1',
  },
];

export const COURSE_REFERENCES = [
  'Osman, N. A., Samat, K., & Md Nujid, M. (2023). Measurements devices. Maxunion Publication. (ISBN 978-9672605171)',
  'Andrade, J. (2023). Electrical and electronic measurements. Clanrye International. (ISBN 978-1647266462)',
  'Asadi, F., & Eguchi, K. (2021). Electronic measurements: A practical approach. Morgan & Claypool Publishers. (ISBN 978-3031008931)',
];
