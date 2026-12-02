import { MatchingSet, McqQuestion } from '../types';

export const MCQ_QUESTIONS: McqQuestion[] = [
  {
    id: 1,
    question:
      'Apakah mekanisme analog yang paling meluas digunakan dalam meter volt AT, meter arus AT, meter ohm, dan multimeter analog?',
    options: [
      'Gegelung Bergerak Magnet Kekal (GBMK / PMMC)',
      'Instrumen Aruhan (Induction)',
      'Instrumen Elektrostatik',
      'Instrumen Wayar Panas (Hot Wire)',
    ],
    correctIndex: 0,
    explanation:
      'Gegelung Bergerak Magnet Kekal (GBMK / PMMC / D’Arsonval) ialah mekanisme paling meluas dalam meter analog AT, dan turut boleh mengukur AU melalui litar penerus.',
    section: 'Seksyen 1.1',
  },
  {
    id: 2,
    question:
      'Bagaimanakah Daya Kilas Redaman (Damping Torque) dihasilkan dalam instrumen GBMK?',
    options: [
      'Melalui dua spring pilin pada bahagian atas dan bawah gegelung',
      'Melalui arus pusar (eddy current) yang teraruh pada rangka aluminium gegelung',
      'Melalui perintang pengganda yang disambung secara bersiri',
      'Melalui geseran mekanikal pada skru pelaras sifar',
    ],
    correctIndex: 1,
    explanation:
      'Daya kilas redaman terhasil daripada arus pusar (eddy current) yang teraruh pada bekas/rangka aluminium apabila gegelung bergerak memotong medan magnet bagi menghalang ayunan jarum.',
    section: 'Seksyen 1.1.1 B',
  },
  {
    id: 3,
    question:
      'Dalam lengkung pemampan (damping curve), keadaan redaman manakah yang dianggap paling ideal untuk instrumen analog?',
    options: [
      'Redaman Berlebihan (Over Damping)',
      'Redaman Kurang (Under Damping)',
      'Redaman Kritikal (Critical Damping)',
      'Redaman Sifar (Zero Damping)',
    ],
    correctIndex: 2,
    explanation:
      'Redaman Kritikal (Critical Damping) ialah keadaan ideal kerana jarum bergerak pantas dan terus berhenti pada nilai sebenar tanpa sebarang ayunan dalam masa paling singkat.',
    section: 'Seksyen 1.1.2',
  },
  {
    id: 4,
    question:
      'Apakah fungsi Perintang Pengganda (Multiplier Resistor, Rs) dalam binaan Meter Volt AT?',
    options: [
      'Memintas sebahagian besar arus beban secara selari',
      'Mengehadkan arus masuk ke gegelung meter dan meluaskan julat voltan',
      'Menentukur kedudukan jarum kepada 0 Ω apabila bateri lemah',
      'Menukarkan isyarat voltan analog kepada kod binari digital',
    ],
    correctIndex: 1,
    explanation:
      'Perintang Pengganda (Rs) disambung secara bersiri dengan gegelung meter (Rm) bagi mengehadkan arus supaya tidak melebihi Ifsd serta memperluaskan julat voltan meter.',
    section: 'Seksyen 1.2 A',
  },
  {
    id: 5,
    question:
      'Mengapakah Meter Arus AT (DC Ammeter) DILARANG sama sekali disambung secara selari dengan sumber bekalan?',
    options: [
      'Kerana rintangan dalamannya terlalu tinggi sehingga menyekat arus',
      'Kerana rintangan dalamannya sangat rendah sehingga menyebabkan litar pintas dan merosakkan meter',
      'Kerana meter arus hanya beroperasi untuk arus ulang alik',
      'Kerana ia akan menghasilkan ralat paralaks pada papan skala',
    ],
    correctIndex: 1,
    explanation:
      'Meter arus AT mempunyai rintangan dalaman yang sangat rendah (disebabkan perintang pirau Rsh). Sambungan selari dengan sumber akan menyebabkan litar pintas yang merosakkan meter serta komponen litar.',
    section: 'Seksyen 1.2 B',
  },
  {
    id: 6,
    question:
      'Antara berikut, manakah formula yang tepat bagi mengira nilai Perintang Pirau (Rsh) bagi Meter Arus AT julat tunggal?',
    options: [
      'Rsh = (V / Im) − Rm',
      'Rsh = (Im × Rm) / (I − Im)',
      'Rsh = (I − Im) / (Im × Rm)',
      'Rsh = 1 / Ifsd',
    ],
    correctIndex: 1,
    explanation:
      'Bagi Meter Arus AT julat tunggal, Rsh = (Im × Rm) / (I − Im), di mana I ialah jumlah arus julat maksimum, Im ialah arus skala penuh meter, dan Rm ialah rintangan gegelung.',
    section: 'Seksyen 1.2 B',
  },
  {
    id: 7,
    question:
      'Dalam Litar Meter Ohm Jenis Siri (Series Ohmmeter), di manakah kedudukan tanda 0 Ω dan ∞ Ω pada papan skalanya?',
    options: [
      '0 Ω di sebelah kiri dan ∞ Ω di sebelah kanan',
      '0 Ω di tengah-tengah skala dan ∞ Ω di kedua-dua hujung',
      '0 Ω di sebelah kanan dan ∞ Ω di sebelah kiri',
      'Kedudukan 0 Ω berubah mengikut voltan sumber litar',
    ],
    correctIndex: 2,
    explanation:
      'Dalam Meter Ohm Jenis Siri, apabila prob dipintaskan (Rx = 0 Ω), arus maksimum mengalir lalu jarum terpesong penuh ke kanan (0 Ω). Apabila prob terbuka (Rx = ∞ Ω), tiada arus dan jarum kekal di kiri (∞ Ω).',
    section: 'Seksyen 1.4.1 A',
  },
  {
    id: 8,
    question:
      'Mengapakah Meter Ohm Jenis Pirau (Shunt Ohmmeter) wajib dilengkapi Suis S pada litarnya?',
    options: [
      'Untuk menukar julat bacaan daripada Ω ke kΩ',
      'Untuk memutuskan sambungan bateri apabila tidak digunakan supaya bateri tidak cepat habis',
      'Untuk melindungi meter daripada voltan tinggi AC',
      'Untuk mengaktifkan cermin anti-paralaks',
    ],
    correctIndex: 1,
    explanation:
      'Dalam Meter Ohm Jenis Pirau, arus bateri sentiasa mengalir melalui meter apabila prob terbuka; oleh itu Suis S wajib ada untuk memutuskan bateri apabila tidak digunakan.',
    section: 'Seksyen 1.4.1 B',
  },
  {
    id: 9,
    question:
      'Apakah fungsi Rintangan Pelarasan Sifar (R2 / Zero Adjust Resistance) dalam litar meter ohm?',
    options: [
      'Menentukur jarum tepat ke kedudukan 0 Ω bagi mengimbangi penyusutan voltan bateri dalaman',
      'Meningkatkan galangan masukan meter kepada 10 MΩ',
      'Menghasilkan arus pusar bagi meredam ayunan jarum',
      'Menghalang prob daripada tersentuh punca negatif',
    ],
    correctIndex: 0,
    explanation:
      'R2 ialah perintang boleh laras (tombol 0 Ω ADJ) untuk menentukur jarum tepat ke 0 Ω sebelum pengukuran rintangan bagi mengimbangi penyusutan voltan bateri dalaman.',
    section: 'Seksyen 1.4.2',
  },
  {
    id: 10,
    question:
      'Sebuah multimeter analog mempunyai arus pesongan skala penuh Ifsd = 50 μA. Berapakah nilai kepekaan meter (S) dan jumlah rintangan dalaman (Rv) pada julat 10 V?',
    options: [
      'S = 2 kΩ/V, Rv = 20 kΩ',
      'S = 20 kΩ/V, Rv = 200 kΩ',
      'S = 50 kΩ/V, Rv = 500 kΩ',
      'S = 10 kΩ/V, Rv = 100 kΩ',
    ],
    correctIndex: 1,
    explanation:
      'S = 1 / (50 × 10⁻⁶ A) = 20,000 Ω/V (20 kΩ/V). Pada julat 10 V, jumlah rintangan dalaman Rv = 20 kΩ/V × 10 V = 200 kΩ.',
    section: 'Seksyen 1.6.2',
  },
  {
    id: 11,
    question:
      'Semasa mengukur arus AT pada julat 5 mA dengan multimeter analog, jarum berhenti pada senggatan 44 di atas skala 0–50. Berapakah nilai bacaan sebenar?',
    options: ['0.44 mA', '4.4 mA', '44 mA', '2.2 mA'],
    correctIndex: 1,
    explanation:
      'Menggunakan formula Bacaan Sebenar = (Bacaan Skala / Maks Skala) × Julat = (44 / 50) × 5 mA = 4.4 mA.',
    section: 'Seksyen 1.7.2 & 1.7.3',
  },
  {
    id: 12,
    question:
      'Dalam Gambarajah Blok Multimeter Digital (DMM), blok manakah yang menukarkan isyarat voltan analog berterusan kepada data digital (kod binari)?',
    options: [
      'Pengecil (Attenuator)',
      'Penerus (Rectifier)',
      'Penukar Analog ke Digital (ADC)',
      'Sumber Arus Tetap (Constant Current Source)',
    ],
    correctIndex: 2,
    explanation:
      'Penukar Analog ke Digital (ADC) ialah nadi utama DMM yang menukarkan isyarat voltan analog berterusan kepada kod binari digital sebelum diproses oleh unit logik/mikropengawal.',
    section: 'Seksyen 1.8.1',
  },
  {
    id: 13,
    question:
      'Manakah antara pernyataan berikut TEPAT menggambarkan perbezaan antara Multimeter Analog dan Multimeter Digital (DMM)?',
    options: [
      'Multimeter Digital tidak memerlukan bateri untuk mengukur voltan dan arus',
      'Multimeter Analog mempunyai ralat paralaks, manakala Multimeter Digital tiada ralat paralaks',
      'Multimeter Analog mempunyai galangan masukan malar 10 MΩ pada semua julat',
      'Multimeter Digital memerlukan pelarasan sifar ohm secara manual setiap kali menukar julat',
    ],
    correctIndex: 1,
    explanation:
      'Multimeter Analog terdedah kepada ralat paralaks (perlu pandang tepat 90° dengan cermin skala), manakala DMM memaparkan digit LCD yang bebas daripada ralat paralaks.',
    section: 'Seksyen 1.9.1',
  },
  {
    id: 14,
    question:
      'Berapakah bilangan angka bererti (significant figures) bagi nilai ukuran 0.025 dan 2.50 mengikut peraturan asas dalam nota?',
    options: [
      '0.025 = 4 a.b. dan 2.50 = 2 a.b.',
      '0.025 = 2 a.b. dan 2.50 = 3 a.b.',
      '0.025 = 3 a.b. dan 2.50 = 2 a.b.',
      '0.025 = 2 a.b. dan 2.50 = 2 a.b.',
    ],
    correctIndex: 1,
    explanation:
      'Sifar di hadapan bukan angka bererti (0.025 = 2 a.b.), manakala sifar di belakang titik perpuluhan selepas digit bukan sifar adalah bererti (2.50 = 3 a.b.).',
    section: 'Seksyen 1.11.1',
  },
  {
    id: 15,
    question:
      'Nilai sebenar voltan merintangi perintang ialah 50 V manakala bacaan meter volt ialah 49 V. Berapakah Peratus Ralat (%Error) dan Peratus Ketepatan (%A)?',
    options: [
      'Peratus Ralat = 1%, Peratus Ketepatan = 99%',
      'Peratus Ralat = 2%, Peratus Ketepatan = 98%',
      'Peratus Ralat = 0.02%, Peratus Ketepatan = 99.98%',
      'Peratus Ralat = 4%, Peratus Ketepatan = 96%',
    ],
    correctIndex: 1,
    explanation:
      'Ralat Mutlak e = |50 − 49| = 1 V; Ralat Relatif = 1 / 50 = 0.02; Peratus Ralat = 0.02 × 100% = 2%; Peratus Ketepatan = 100% − 2% = 98%.',
    section: 'Seksyen 1.11.2',
  },
];

export const MATCHING_SETS: MatchingSet[] = [
  {
    id: 'set-1',
    title: 'Set 1: Binaan GBMK & Daya Kilas',
    subtitle: 'Padankan komponen atau daya kilas GBMK dengan fungsi tepat daripada Seksyen 1.1.',
    pairs: [
      {
        id: 's1-1',
        left: 'Teras Besi Lembut (Soft-Iron Core)',
        right: 'Menumpukan fluks magnet supaya medan magnet sentiasa seragam (jejari)',
      },
      {
        id: 's1-2',
        left: 'Spring Kawalan (Control Springs)',
        right: 'Mengalirkan arus ke gegelung dan membekalkan daya kilas kawalan (Tc)',
      },
      {
        id: 's1-3',
        left: 'Daya Kilas Pesongan (Td)',
        right: 'Berkadar terus dengan arus (Td ∝ I) untuk menggerakkan jarum dari sifar',
      },
      {
        id: 's1-4',
        left: 'Daya Kilas Redaman (Arus Pusar)',
        right: 'Menghalang ayunan pada rangka aluminium supaya jarum cepat stabil',
      },
      {
        id: 's1-5',
        left: 'Redaman Kritikal (Critical Damping)',
        right: 'Jarum bergerak pantas dan terus berhenti pada nilai sebenar tanpa ayunan',
      },
    ],
  },
  {
    id: 'set-2',
    title: 'Set 2: Perintang Meter & Blok DMM',
    subtitle: 'Padankan perintang litar meter atau blok DMM dengan peranannya (Seksyen 1.2, 1.4 & 1.8).',
    pairs: [
      {
        id: 's2-1',
        left: 'Perintang Pengganda (Rs)',
        right: 'Disambung bersiri dengan gegelung meter volt untuk meluaskan julat voltan',
      },
      {
        id: 's2-2',
        left: 'Perintang Pirau (Rsh)',
        right: 'Disambung selari dengan gegelung meter arus untuk memintas arus besar',
      },
      {
        id: 's2-3',
        left: 'Rintangan Arus Terhad (R1)',
        right: 'Mengehadkan arus maksimum ke meter ohm ketika prob dipintaskan pada 0 Ω',
      },
      {
        id: 's2-4',
        left: 'Pengecil (Attenuator) dalam DMM',
        right: 'Mengecilkan voltan masukan tinggi ke julat selamat bagi ADC',
      },
      {
        id: 's2-5',
        left: 'Sumber Arus Tetap dalam DMM',
        right: 'Membekalkan arus malar kecil supaya kejatuhan voltan berkadar dengan Rx',
      },
    ],
  },
  {
    id: 'set-3',
    title: 'Set 3: Ciri Pengukuran & Konsep Ralat',
    subtitle: 'Padankan istilah pengukuran dan jenis ralat dengan definisinya (Seksyen 1.6 & 1.11).',
    pairs: [
      {
        id: 's3-1',
        left: 'Ketepatan (Accuracy)',
        right: 'Tahap kehampiran nilai bacaan yang diukur dengan nilai sebenar',
      },
      {
        id: 's3-2',
        left: 'Persis / Kejituan (Precision)',
        right: 'Tahap konsistensi atau keseragaman bacaan apabila pengukuran diulang',
      },
      {
        id: 's3-3',
        left: 'Resolusi (Resolution)',
        right: 'Perubahan nilai terkecil pada kuantiti yang dapat dikesan dan dipaparkan',
      },
      {
        id: 's3-4',
        left: 'Ralat Pemerhatian (Paralaks)',
        right: 'Kesilapan pengendali kerana mata tidak memandang 90° berserenjang jarum',
      },
      {
        id: 's3-5',
        left: 'Kesan Pembebanan (Loading Effect)',
        right: 'Penurunan bacaan voltan sebenar akibat meter volt menarik arus daripada litar',
      },
    ],
  },
];
