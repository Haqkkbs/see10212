import React, { useState } from 'react';
import { Lightbulb, Eye, RotateCcw, Layers } from 'lucide-react';
import { DMM_BLOCKS, PDF_FIGURES } from '../../data/courseData';
import { PdfFigure } from '../PdfFigure';

interface CaseStudy {
  id: string;
  title: string;
  section: string;
  figureKey: keyof typeof PDF_FIGURES;
  problem: string;
  hint: string;
  steps: Array<{ label: string; detail: string; formula?: string }>;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-1',
    title: 'Kajian Kes 1: Kepekaan Meter Volt & Rintangan Dalaman',
    section: 'Seksyen 1.6.2 & 1.6.3',
    figureKey: 'analogMeter',
    problem:
      'Sebuah multimeter analog (seperti spesifikasi 20,000 Ω/V DC pada rajah) mempunyai arus pesongan skala penuh Ifsd = 50 μA. Kirakan kepekaan meter (S) serta jumlah rintangan dalaman meter volt (Rv) apabila julat 10 V dipilih, dan jelaskan kepentingannya.',
    hint: 'Tukarkan 50 μA kepada unit Ampere (50 × 10⁻⁶ A) sebelum mengira S = 1 / Ifsd, kemudian darabkan S dengan julat voltan 10 V.',
    steps: [
      {
        label: 'Langkah 1: Kenal pasti parameter diberi',
        detail: 'Arus pesongan skala penuh Ifsd = 50 μA = 50 × 10⁻⁶ A, dan Julat Voltan Vrange = 10 V.',
      },
      {
        label: 'Langkah 2: Kira Kepekaan Meter (S)',
        detail: 'Kepekaan ialah songsangan arus pesongan skala penuh:',
        formula: 'S = 1 / (50 × 10⁻⁶ A) = 20,000 Ω/V = 20 kΩ/V',
      },
      {
        label: 'Langkah 3: Kira Jumlah Rintangan Meter Volt (Rv)',
        detail: 'Darabkan nilai kepekaan dengan julat voltan yang dipilih (10 V):',
        formula: 'Rv = S × Vrange = 20 kΩ/V × 10 V = 200 kΩ',
      },
      {
        label: 'Langkah 4: Kesimpulan & Kepentingan (Kesan Pembebanan)',
        detail:
          'Rintangan dalaman 200 kΩ yang tinggi menarik arus amat minimum daripada litar, sekali gus mengurangkan kesan pembebanan (loading effect) dan memberikan bacaan voltan yang lebih tepat.',
      },
    ],
  },
  {
    id: 'case-2',
    title: 'Kajian Kes 2: Membaca Skala Multimeter Analog (Ω & DCmA)',
    section: 'Seksyen 1.7.2 & 1.7.3',
    figureKey: 'analogMeter',
    problem:
      'Seorang pelajar menjalankan dua pengukuran menggunakan multimeter analog: (a) Mengukur perintang pada julat Ω ×100 dan jarum berhenti pada tanda 50 di skala atas; (b) Mengukur arus AT pada julat 5 mA dan jarum berhenti pada 44 di atas skala 0–50. Tentukan kedua-dua nilai bacaan sebenar.',
    hint: 'Bagi skala rintangan (Ω), darab terus nilai skala dengan pekali julat. Bagi skala DCV/DCmA, gunakan rumus (Bacaan Skala / Maks Skala) × Julat.',
    steps: [
      {
        label: 'Langkah 1: Pengiraan Rintangan (Bahagian a)',
        detail:
          'Skala Ω dibaca dari kanan ke kiri. Darabkan nilai yang ditunjuk jarum (50) dengan pekali julat (×100):',
        formula: 'R = 50 × 100 = 5,000 Ω = 5 kΩ',
      },
      {
        label: 'Langkah 2: Rumus Bacaan Skala Arus AT (Bahagian b)',
        detail: 'Gunakan persamaan standard untuk bacaan linear DCV dan DCmA:',
        formula: 'Nilai Sebenar = (Bacaan Skala / Nilai Maksimum Skala) × Julat Dipilih',
      },
      {
        label: 'Langkah 3: Masukkan Nilai & Dapatkan Arus Sebenar',
        detail: 'Bacaan skala = 44, Maksimum skala = 50, Julat = 5 mA:',
        formula: 'I = (44 / 50) × 5 mA = 4.4 mA',
      },
      {
        label: 'Langkah 4: Pengesahan Anti-Paralaks',
        detail:
          'Pastikan mata memandang tepat 90° berserenjang di atas jarum sehingga bayang jarum pada cermin skala tidak kelihatan agar bebas ralat paralaks.',
      },
    ],
  },
  {
    id: 'case-3',
    title: 'Kajian Kes 3: Analisis Ralat Mutlak, Relatif & Ketepatan',
    section: 'Seksyen 1.11.2',
    figureKey: 'ketepatanPersis',
    problem:
      'Nilai sebenar voltan merintangi perintang ialah 50 V (Yn), manakala bacaan meter volt menunjukkan 49 V (Xn). Kirakan ralat mutlak (e), ralat relatif, peratus ralat (%Error), dan peratus ketepatan (%A).',
    hint: 'Mulakan dengan beza magnitud e = |Yn − Xn|, kemudian bahagikan dengan nilai sebenar Yn = 50 V.',
    steps: [
      {
        label: 'Langkah 1: Kira Ralat Mutlak (e)',
        detail: 'Perbezaan magnitud antara nilai sebenar (50 V) dengan nilai yang diukur (49 V):',
        formula: 'e = |Yn − Xn| = |50 − 49| = 1 V',
      },
      {
        label: 'Langkah 2: Kira Ralat Relatif',
        detail: 'Nisbah antara ralat mutlak dengan nilai sebenar Yn:',
        formula: 'Ralat Relatif = 1 / 50 = 0.02',
      },
      {
        label: 'Langkah 3: Kira Peratus Ralat (%Error)',
        detail: 'Darabkan nilai ralat relatif dengan 100%:',
        formula: '%Error = 0.02 × 100% = 2%',
      },
      {
        label: 'Langkah 4: Kira Peratus Ketepatan (%A)',
        detail: 'Tolakkan peratus ralat daripada 100%:',
        formula: '%A = 100% − 2% = 98%',
      },
    ],
  },
];

interface Module05CaseStudiesProps {
  pageIndex: number;
}

export const Module05CaseStudies: React.FC<Module05CaseStudiesProps> = ({ pageIndex }) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string>(DMM_BLOCKS[4].id);
  const [activeCaseId, setActiveCaseId] = useState<string>(CASE_STUDIES[0].id);
  const [showHint, setShowHint] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);

  const selectedBlock = DMM_BLOCKS.find((b) => b.id === selectedBlockId) ?? DMM_BLOCKS[0];
  const activeCase = CASE_STUDIES.find((c) => c.id === activeCaseId) ?? CASE_STUDIES[0];

  const switchCase = (id: string) => {
    setActiveCaseId(id);
    setShowHint(false);
    setRevealedCount(0);
  };

  if (pageIndex === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
              Seksyen 1.8.1 · Seni Bina Dalaman DMM (Galangan Masukan ≈ 10 MΩ)
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Gambarajah Blok Multimeter Digital Interaktif</span>
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Pilih mana-mana blok di bawah untuk menyemak fungsinya
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <PdfFigure {...PDF_FIGURES.blokDmm} />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {DMM_BLOCKS.map((blk) => {
                const active = blk.id === selectedBlockId;
                return (
                  <button
                    key={blk.id}
                    type="button"
                    onClick={() => setSelectedBlockId(blk.id)}
                    className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 dark:border-indigo-400'
                        : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {blk.title}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {blk.group}
                      </span>
                    </div>
                    {active && (
                      <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {blk.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Blok aktif: {selectedBlock.title} · {selectedBlock.subtitle}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (pageIndex === 1) {
    return (
      <section className="space-y-4">
        <div>
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
            Seksyen 1.11.1 &amp; 1.11.2 · Parameter Kualiti &amp; Klasifikasi Ralat
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            4 Ciri Pengukuran &amp; Jenis-Jenis Ralat
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">a · Accuracy</p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ketepatan</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tahap <strong>kehampiran</strong> sesuatu nilai bacaan yang diukur dengan <strong>nilai sebenar</strong> (<em>true value</em>). Semakin kecil beza, semakin tinggi ketepatan.
            </p>
          </article>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400">b · Precision</p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Persis / Kejituan</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tahap <strong>konsistensi atau keseragaman</strong> bacaan apabila pengukuran sama diulang. Bacaan persis tidak semestinya tepat jika berlaku ralat sifar.
            </p>
          </article>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
            <p className="text-xs font-mono text-amber-700 dark:text-amber-400">c · Resolution</p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resolusi</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Perubahan <strong>nilai terkecil</strong> yang dapat dikesan dan dipaparkan. Cth: pembaris mm = <span className="font-mono">1 mm</span>; DMM 3½ digit julat <span className="font-mono">20 V</span> = <span className="font-mono">0.01 V</span>.
            </p>
          </article>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-2">
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              d · Significant Figures
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Angka Bererti</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Digit bermakna menunjukkan kejituan: <span className="font-mono">205</span> (3 a.b.),{' '}
              <span className="font-mono">0.025</span> (2 a.b. — sifar depan tidak bererti),{' '}
              <span className="font-mono">2.50</span> (3 a.b. — sifar belakang perpuluhan bererti).
            </p>
          </article>
        </div>

        {/* Systematic, Random, Gross Errors */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
          <p className="text-xs font-mono text-amber-700 dark:text-amber-400 mb-1">
            Seksyen 1.11.2 · Klasifikasi Ralat Pengukuran
          </p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
            Ralat Sistematik, Ralat Rawak &amp; Ralat Kasar
          </h3>
          <div className="grid md:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                1. Ralat Instrumen (Sistematik)
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Kerosakan mekanikal alat, spring lemah, bateri lemah, atau penentukuran sifar yang tidak tepat (<em>zero error</em>).
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                2. Ralat Persekitaran (Sistematik)
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Faktor luaran seperti perubahan suhu, kelembapan, tekanan, atau gangguan medan magnet/elektrostatik luar.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                3. Ralat Pemerhatian (Sistematik)
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Kesilapan pengendali seperti <strong>ralat paralaks</strong> apabila kedudukan mata tidak tepat 90° di atas jarum penunjuk.
              </p>
            </div>
          </div>
          <p className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300">
            <strong>Nota Tambahan:</strong> Selain ralat sistematik (berlaku konsisten dan boleh ditentukur), terdapat juga{' '}
            <strong>Ralat Rawak (Random Error)</strong> yang tidak menentu puncanya dan{' '}
            <strong>Ralat Kasar (Gross Error)</strong> akibat kecuaian manusia seperti salah catat angka atau salah pilih julat.
          </p>
        </div>
      </section>
    );
  }

  return (
    <div className="h-full flex flex-col justify-center">
      {/* Progressive Case Study Workshop */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
              Latihan Kajian Kes Berperingkat
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Penyelesaian Masalah Sebenar daripada Nota
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CASE_STUDIES.map((cs, idx) => (
              <button
                key={cs.id}
                type="button"
                onClick={() => switchCase(cs.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  cs.id === activeCaseId
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                }`}
              >
                Kes 0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <PdfFigure {...PDF_FIGURES[activeCase.figureKey]} />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
                {activeCase.section}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeCase.title}
              </h3>
              <p className="mt-2.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeCase.problem}
              </p>
            </div>

            {/* Action Buttons: Hint + Reveal Step + Reset */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border border-amber-400/80 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors whitespace-nowrap shrink-0"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{showHint ? 'Sembunyi Petunjuk' : 'Petunjuk (Hint)'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setRevealedCount((c) => Math.min(activeCase.steps.length, c + 1))
                }
                disabled={revealedCount >= activeCase.steps.length}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
              >
                <Eye className="w-4 h-4" />
                <span>
                  {revealedCount === 0
                    ? 'Dedah Langkah 1'
                    : revealedCount < activeCase.steps.length
                    ? `Dedah Langkah ${revealedCount + 1}`
                    : 'Semua Langkah Didedahkan'}
                </span>
              </button>

              {revealedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRevealedCount(0);
                    setShowHint(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tutup Semula</span>
                </button>
              )}
            </div>

            {showHint && (
              <div className="p-4 rounded-xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-800 text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                <strong>Petunjuk:</strong> {activeCase.hint}
              </div>
            )}

            {/* Revealed Steps */}
            <div className="space-y-3">
              {revealedCount === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 italic py-4">
                  Cuba selesaikan secara kendiri dahulu, kemudian klik &ldquo;Dedah Langkah 1&rdquo; untuk menyemak jalan kerja satu demi satu.
                </p>
              ) : (
                activeCase.steps.slice(0, revealedCount).map((st, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
                  >
                    <p className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                      {st.label}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {st.detail}
                    </p>
                    {st.formula && (
                      <p className="font-mono text-sm font-semibold text-teal-800 dark:text-teal-300 pt-1 tabular-nums">
                        {st.formula}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
