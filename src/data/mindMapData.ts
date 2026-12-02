import { MindMapNodeData } from '../types';

export const MIND_MAP_TREE: MindMapNodeData = {
  id: 'root',
  label: 'Topik 1: Meter Arus Terus (AT)',
  section: 'SEE10212 · Alat Pengukuran',
  summary:
    'Merangkumi keseluruhan konsep meter AT (GBMK), meter volt, meter arus, meter ohm, multimeter analog & digital, serta ciri dan ralat pengukuran.',
  keyPoints: [
    '9 Hasil Pembelajaran daripada konsep asas hingga pengiraan ralat',
    'Mekanisme asas analog: Gegelung Bergerak Magnet Kekal (GBMK)',
    'Pengukuran voltan (selari), arus (sesiri), dan rintangan (kuasa dimatikan)',
    'Perbandingan Multimeter Analog vs Multimeter Digital (DMM)',
  ],
  moduleId: 'mod-01',
  accent: 'indigo',
  children: [
    {
      id: 'b-1-1',
      label: '1.1 Konsep Asas & GBMK',
      section: 'Seksyen 1.1 – 1.1.2',
      summary:
        'Pembinaan asas mekanisme Gegelung Bergerak Magnet Kekal (GBMK), 3 daya kilas operasi, dan lengkung pemampan.',
      keyPoints: [
        '5 komponen utama: Magnet Kekal, Gegelung Bergerak, Teras Besi Lembut, Spring Kawalan, Penunjuk & Skala',
        '3 daya kilas: Pesongan (Td ∝ I), Kawalan (Tc oleh spring), dan Redaman (arus pusar)',
        'Lengkung pemampan: Kritikal (ideal), Berlebihan (perlahan), Kurang (berayun)',
      ],
      moduleId: 'mod-01',
      accent: 'indigo',
      children: [
        {
          id: 'b-1-1-a',
          label: 'Binaan 5 Komponen GBMK',
          section: 'Seksyen 1.1.1 A',
          summary: 'Magnet ladam kuda, gegelung kuprum pada rangka aluminium, teras besi lembut, dua spring pilin, dan jarum.',
          keyPoints: [
            'Teras besi lembut menumpukan fluks jejari yang seragam',
            'Dua spring pilin mengalirkan arus dan memberi daya kawalan',
          ],
          moduleId: 'mod-01',
          accent: 'indigo',
        },
        {
          id: 'b-1-1-b',
          label: '3 Daya Kilas & Lengkung Pemampan',
          section: 'Seksyen 1.1.1 B – 1.1.2',
          summary: 'Jarum berhenti apabila Td = Tc; redaman arus pusar menghalang ayunan.',
          keyPoints: [
            'Redaman Kritikal: berhenti pantas tanpa ayunan (terbaik)',
            'Redaman Berlebihan: bergerak sangat perlahan',
            'Redaman Kurang: berayun melepasi nilai sebenar',
          ],
          moduleId: 'mod-02',
          accent: 'teal',
        },
      ],
    },
    {
      id: 'b-1-2',
      label: '1.2 Meter Volt & Arus AT',
      section: 'Seksyen 1.2',
      summary:
        'Kaedah sambungan dan peluasan julat Meter Volt AT (Perintang Pengganda Rs) dan Meter Arus AT (Perintang Pirau Rsh).',
      keyPoints: [
        'Meter Volt AT disambung SELARI; Rs bersiri dengan Rm: Rs = (V / Im) − Rm',
        'Meter Arus AT disambung SESIRI; Rsh selari dengan Rm: Rsh = (Im × Rm) / (I − Im)',
        'Jangan sambung meter arus secara selari kerana boleh menyebabkan litar pintas',
      ],
      moduleId: 'mod-03',
      accent: 'teal',
      children: [
        {
          id: 'b-1-2-v',
          label: 'Meter Volt AT (Selari · Rs)',
          section: 'Seksyen 1.2 A',
          summary: 'Perintang Pengganda (Rs) bernilai tinggi disambung bersiri untuk hadkan arus dan luaskan julat voltan.',
          keyPoints: [
            'Julat tunggal: Rs = (V / Im) − Rm',
            'Dua julat: R2 = (V2 / Im) − Rm; R1 = (V1 / Im) − Rm − R2',
          ],
          moduleId: 'mod-03',
          accent: 'teal',
        },
        {
          id: 'b-1-2-a',
          label: 'Meter Arus AT (Sesiri · Rsh)',
          section: 'Seksyen 1.2 B',
          summary: 'Perintang Pirau (Rsh) bernilai sangat rendah disambung selari sebagai pembahagi arus.',
          keyPoints: [
            'Formula: Rsh = (Im × Rm) / (I − Im)',
            'Litar mesti dibuka terlebih dahulu untuk menyisipkan meter secara sesiri',
          ],
          moduleId: 'mod-03',
          accent: 'teal',
        },
      ],
    },
    {
      id: 'b-1-3',
      label: '1.3 – 1.4 Meter Ohm & Litar',
      section: 'Seksyen 1.3 – 1.4',
      summary:
        'Fungsi meter ohm, jenis analog/digital, litar jenis siri vs pirau, dan fungsi R1, R2 serta Rm.',
      keyPoints: [
        'Bekalan kuasa litar MESTI dimatikan sebelum mengukur rintangan',
        'Meter Ohm Siri: rintangan sederhana–tinggi, 0 Ω di kanan, ∞ di kiri',
        'Meter Ohm Pirau: rintangan sangat rendah, wajib ada Suis S, 0 Ω di kiri',
        'R1 had arus, R2 pelaras sifar (0 Ω ADJ), Rm rintangan dalaman gegelung',
      ],
      moduleId: 'mod-03',
      accent: 'amber',
      children: [
        {
          id: 'b-1-4-s',
          label: 'Litar Siri vs Pirau',
          section: 'Seksyen 1.4.1',
          summary: 'Perbezaan sambungan Rx, arah papan skala, dan keperluan Suis S pada litar pirau.',
          keyPoints: [
            'Siri: Rx bersiri dengan bateri; skala terbalik (∞ kiri → 0 Ω kanan)',
            'Pirau: Rx selari dengan Rm; skala normal (0 Ω kiri → ∞ kanan)',
          ],
          moduleId: 'mod-03',
          accent: 'amber',
        },
        {
          id: 'b-1-4-r',
          label: 'Fungsi R1, R2 & Rm',
          section: 'Seksyen 1.4.2',
          summary: 'Tiga perintang teras yang melindungi dan menentukur litar meter ohm.',
          keyPoints: [
            'R1: Rintangan arus terhad',
            'R2: Rintangan pelarasan sifar (imbangi bateri lemah)',
            'Rm: Rintangan dalaman gegelung GBMK',
          ],
          moduleId: 'mod-03',
          accent: 'amber',
        },
      ],
    },
    {
      id: 'b-1-5',
      label: '1.5 – 1.7 Multimeter Analog',
      section: 'Seksyen 1.5 – 1.7',
      summary:
        '8 bahagian utama multimeter analog, kepekaan meter (Ω/V), keselamatan, dan kaedah bacaan skala.',
      keyPoints: [
        'Kepekaan S = 1 / Ifsd; Rv = S × Vrange (cth: 50 μA → 20 kΩ/V)',
        'Kepekaan tinggi mengurangkan kesan pembebanan (loading effect)',
        'Penentukuran 0 Ω ADJ wajib diulang setiap kali menukar julat Ω',
        'Pandang tepat 90° berserenjang jarum untuk elak ralat paralaks',
      ],
      moduleId: 'mod-04',
      accent: 'indigo',
      children: [
        {
          id: 'b-1-6-s',
          label: 'Kepekaan & Kesan Pembebanan',
          section: 'Seksyen 1.6.2 – 1.6.3',
          summary: 'Meter berkepekaan tinggi (cth: 20 kΩ/V) mempunyai rintangan dalaman tinggi dan bacaan lebih tepat.',
          keyPoints: [
            'Contoh: Ifsd = 50 μA → S = 20 kΩ/V; pada julat 10 V, Rv = 200 kΩ',
            'Formula skala: (Bacaan Skala / Maks Skala) × Julat',
          ],
          moduleId: 'mod-05',
          accent: 'indigo',
        },
        {
          id: 'b-1-7-m',
          label: 'Prosedur & Keselamatan Analog',
          section: 'Seksyen 1.6.4 & 1.7',
          summary: 'Langkah penentukuran 0 Ω ADJ, pengukuran Ω/DCV/ACV/DCmA, dan penyimpanan pada OFF / ACV tertinggi.',
          keyPoints: [
            'Mulakan dengan julat tertinggi jika nilai tidak diketahui',
            'Jaga kekutuban AT (+ merah, − hitam)',
          ],
          moduleId: 'mod-04',
          accent: 'indigo',
        },
      ],
    },
    {
      id: 'b-1-8',
      label: '1.8 – 1.10 Multimeter Digital (DMM)',
      section: 'Seksyen 1.8 – 1.10',
      summary:
        'Gambarajah blok DMM, kelebihan/kelemahan, perbandingan 9 aspek Analog vs DMM, dan kaedah pengukuran selamat.',
      keyPoints: [
        'Blok utama: Pengecil, Penerus, Pirau I-ke-V, Sumber Arus Tetap → ADC → Unit Logik → LCD',
        'Galangan masukan tinggi (≈ 10 MΩ), tiada ralat paralaks, kekutuban automatik',
        'Port keselamatan: Hitam di COM; Merah di VΩmA atau 10A/20A (had 10–15 saat)',
      ],
      moduleId: 'mod-06',
      accent: 'teal',
      children: [
        {
          id: 'b-1-8-blk',
          label: 'Gambarajah Blok DMM',
          section: 'Seksyen 1.8.1',
          summary: 'Laluan isyarat daripada prob input melalui penyuaian isyarat dan ADC ke paparan LCD.',
          keyPoints: [
            'ADC menukarkan voltan analog kepada data digital binari',
            'Mikropengawal mengawal auto-ranging dan tanda negatif (−)',
          ],
          moduleId: 'mod-05',
          accent: 'teal',
        },
        {
          id: 'b-1-9-cmp',
          label: 'Analog vs Digital (9 Aspek)',
          section: 'Seksyen 1.8.2 – 1.9.1',
          summary: 'Perbandingan lengkap paparan, bateri, galangan, ralat paralaks, dan pengesanan trend isyarat.',
          keyPoints: [
            'Analog lebih baik mengesan trend isyarat berubah-ubah',
            'Digital lebih tepat, tiada ralat paralaks, dan auto-zero',
          ],
          moduleId: 'mod-06',
          accent: 'teal',
        },
      ],
    },
    {
      id: 'b-1-11',
      label: '1.11 Ciri & Ralat Pengukuran',
      section: 'Seksyen 1.11',
      summary:
        'Ketepatan, Persis, Resolusi, Angka Bererti, Ralat Sistematik/Rawak/Kasar, serta pengiraan Ralat Mutlak & Relatif.',
      keyPoints: [
        'Ketepatan (kehampiran nilai sebenar) ≠ Persis (keseragaman ulangan)',
        'Angka Bererti: 205 (3 a.b.), 0.025 (2 a.b.), 2.50 (3 a.b.)',
        'Ralat Sistematik: Instrumen, Persekitaran, Pemerhatian (Paralaks)',
        'e = |Yn − Xn|; %Error = (e / Yn) × 100%; %A = 100% − %Error',
      ],
      moduleId: 'mod-05',
      accent: 'amber',
    },
  ],
};
