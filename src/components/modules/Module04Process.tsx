import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  ANALOG_MULTIMETER_PARTS,
  ANALOG_SAFETY_RULES,
  DMM_SAFETY_RULES,
  PDF_FIGURES,
} from '../../data/courseData';
import { PdfFigure } from '../PdfFigure';
import { useAnalogNeedle } from '../../hooks/useAnalogNeedle';

/** Realistic handheld multimeter probe head (needle tip at origin (0,0), handle extends along +X) */
const TestProbeHead: React.FC<{
  tipX: number;
  tipY: number;
  angle: number;
  variant: 'red' | 'black';
}> = ({ tipX, tipY, angle, variant }) => {
  const bodyFill = variant === 'red' ? '#DC2626' : '#1E293B';
  const bodyStroke = variant === 'red' ? '#991B1B' : '#0F172A';
  const gripStroke = variant === 'red' ? '#FCA5A5' : '#64748B';

  return (
    <g
      style={{
        transform: `translate(${tipX}px, ${tipY}px) rotate(${angle}deg)`,
        transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Stainless-steel tapered metallic probe needle tip */}
      <polygon
        points="0,0 14,-2.2 14,2.2"
        fill="#E2E8F0"
        stroke="#475569"
        strokeWidth="0.9"
      />
      {/* Insulated nose cone */}
      <polygon
        points="13,-2.5 22,-4.5 22,4.5 13,2.5"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="0.9"
      />
      {/* Finger-guard safety flange */}
      <rect
        x="21"
        y="-7"
        width="4"
        height="14"
        rx="1.8"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="1"
      />
      {/* Ergonomic insulated handle */}
      <rect
        x="25"
        y="-5"
        width="30"
        height="10"
        rx="3.5"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="1"
      />
      {/* Grip ridges */}
      <line x1="31" y1="-3" x2="31" y2="3" stroke={gripStroke} strokeWidth="1.2" opacity="0.7" />
      <line x1="36" y1="-3" x2="36" y2="3" stroke={gripStroke} strokeWidth="1.2" opacity="0.7" />
      <line x1="41" y1="-3" x2="41" y2="3" stroke={gripStroke} strokeWidth="1.2" opacity="0.7" />
      {/* Strain-relief boot at rear */}
      <rect x="54" y="-3" width="7" height="6" rx="1.5" fill="#334155" />
    </g>
  );
};

/** Authentic 4-band axial carbon-film resistor centered at (cx, cy), vertical orientation */
const AxialResistorVertical: React.FC<{
  cx: number;
  cy: number;
  label: string;
}> = ({ cx, cy, label }) => (
  <g transform={`translate(${cx}, ${cy})`}>
    {/* Top & Bottom axial silver metal wire leads */}
    <line x1="0" y1="-44" x2="0" y2="-23" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="0" y1="23" x2="0" y2="44" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
    {/* Solder pad / leg contact nodes */}
    <circle cx="0" cy="-42" r="3.5" fill="#64748B" stroke="#E2E8F0" strokeWidth="1" />
    <circle cx="0" cy="42" r="3.5" fill="#64748B" stroke="#E2E8F0" strokeWidth="1" />

    {/* Classic peanut/dumbbell shaped ceramic beige body */}
    <path
      d="M -11 -22 C -11 -26, 11 -26, 11 -22 L 11 -13 C 8 -10, 8 10, 11 13 L 11 22 C 11 26, -11 26, -11 22 L -11 13 C -8 10, -8 -10, -11 -13 Z"
      fill="#F3D59B"
      stroke="#B45309"
      strokeWidth="1.6"
    />
    {/* Subtle 3D specular highlight on left side of ceramic body */}
    <path
      d="M -6 -20 L -6 20"
      stroke="#FEF3C7"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.8"
    />

    {/* Real 4-Band Color Code: Green (5) - Black (0) - Red (×100) - Gold (±5%) = 5 kΩ */}
    <rect x="-10.2" y="-17.5" width="20.4" height="4.2" rx="1" fill="#16A34A" />
    <rect x="-8.6" y="-8.5" width="17.2" height="4.2" rx="1" fill="#0F172A" />
    <rect x="-8.6" y="1.5" width="17.2" height="4.2" rx="1" fill="#DC2626" />
    <rect x="-10.2" y="13.5" width="20.4" height="3.8" rx="1" fill="#D97706" />

    {/* Value label beside resistor */}
    <text
      x="18"
      y="4"
      fontSize="10"
      fontFamily="monospace"
      fontWeight="800"
      fill="#3730A3"
    >
      {label}
    </text>
  </g>
);

type ProcedureId = 'ohm-analog' | 'voltage' | 'current';

interface ProcessStep {
  stepNo: number;
  title: string;
  instruction: string;
  dialLabel: string;
  dialAngle: number;
  needleTarget: number;
  powerState: 'MATI' | 'HIDUP';
  connectionType: 'TIADA' | 'PINTAS PROB' | 'SENTUH KOMPONEN' | 'SELARI' | 'SESIRI';
  ports: string;
  readout: string;
  safetyNote: string;
}

const PROCEDURES: Record<
  ProcedureId,
  {
    title: string;
    section: string;
    steps: ProcessStep[];
  }
> = {
  'ohm-analog': {
    title: 'Penentukuran Sifar Ohm (0 Ω ADJ) & Ukur Rintangan',
    section: 'Seksyen 1.7.1 & 1.7.3',
    steps: [
      {
        stepNo: 1,
        title: 'Pasang Prob & Matikan Bekalan Litar',
        instruction:
          'Pasangkan prob merah pada terminal (+) dan prob hitam pada terminal COM (−). Pastikan bekalan kuasa litar DIMATIKAN dan suis pemilih julat berada pada OFF. Perhatikan jarum sedikit tersasar dari garisan 0.',
        dialLabel: 'OFF',
        dialAngle: -65,
        needleTarget: 0.09,
        powerState: 'MATI',
        connectionType: 'TIADA',
        ports: 'Merah: + (VΩmA) · Hitam: COM',
        readout: 'OFF · Jarum Tersasar',
        safetyNote: 'Dilarang mengukur rintangan pada litar hidup kerana bateri dalaman meter boleh rosak.',
      },
      {
        stepNo: 2,
        title: 'Semak & Laras Sifar Mekanikal',
        instruction:
          'Gunakan pemutar skru mata rata pada skru pelaras sifar mekanikal di pangkal jarum dan pusing perlahan sehingga jarum tepat di garisan 0 sebelah kiri.',
        dialLabel: 'OFF',
        dialAngle: -65,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'TIADA',
        ports: 'Skru Sifar Mekanikal',
        readout: '0 Mekanikal Tepat',
        safetyNote: 'Sifar mekanikal mengelakkan ralat sifar pada semua julat.',
      },
      {
        stepNo: 3,
        title: 'Pilih Julat Pekali Rintangan (Ω)',
        instruction:
          'Putar suis pemilih julat daripada OFF ke julat rintangan yang sesuai (contohnya Ω ×100). Prob masih terbuka jadi jarum kekal di kiri (∞ Ω).',
        dialLabel: 'Ω ×100',
        dialAngle: 20,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'TIADA',
        ports: 'Merah: + · Hitam: COM',
        readout: 'Julat Ω ×100 · Prob Terbuka',
        safetyNote: 'Langkah penentukuran sifar wajib diulang setiap kali julat pekali Ω ditukar.',
      },
      {
        stepNo: 4,
        title: 'Pintaskan Kedua-dua Prob & Putar 0 Ω ADJ',
        instruction:
          'Sentuhkan kedua-dua hujung prob merah dan hitam bersama. Jarum terpesong penuh ke kanan — putarkan tombol 0 Ω ADJ supaya jarum tepat pada angka 0 Ω.',
        dialLabel: 'Ω ×100',
        dialAngle: 20,
        needleTarget: 1.0,
        powerState: 'MATI',
        connectionType: 'PINTAS PROB',
        ports: 'Prob Merah ↔ Hitam',
        readout: '0 Ω (Kanan Tepat)',
        safetyNote: 'Pelarasan R2 mengimbangi penyusutan voltan bateri dalaman.',
      },
      {
        stepNo: 5,
        title: 'Sentuh Kaki Perintang & Kira Bacaan',
        instruction:
          'Sentuhkan kedua-dua prob pada kaki perintang (tiada kekutuban). Baca skala Ω paling atas (kanan ke kiri) dan darab dengan pekali julat: 50 × 100 = 5,000 Ω (5 kΩ).',
        dialLabel: 'Ω ×100',
        dialAngle: 20,
        needleTarget: 0.38,
        powerState: 'MATI',
        connectionType: 'SENTUH KOMPONEN',
        ports: 'Merah & Hitam pada Rx',
        readout: '50 × 100 = 5 kΩ',
        safetyNote: 'Elakkan jari menyentuh kedua-dua hujung logam prob bagi rintangan tinggi.',
      },
    ],
  },
  voltage: {
    title: 'Pengukuran Voltan AT (DCV) & Voltan AU (ACV)',
    section: 'Seksyen 1.7.2, 1.7.3 & 1.10.2',
    steps: [
      {
        stepNo: 1,
        title: 'Sambung Prob pada Terminal Betul',
        instruction:
          'Masukkan prob hitam ke port COM (−) dan prob merah ke port + / VΩmA dengan suis pemilih masih di OFF. Semak penebat prob dan kadaran CAT.',
        dialLabel: 'OFF',
        dialAngle: -65,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'TIADA',
        ports: 'Merah: VΩmA · Hitam: COM',
        readout: 'OFF · 0.0 V',
        safetyNote: 'Pastikan suis pemilih tidak berada pada julat Ω atau Arus sebelum menyentuh litar bervoltan.',
      },
      {
        stepNo: 2,
        title: 'Pilih Julat DCV / ACV Lebih Tinggi daripada Anggaran',
        instruction:
          'Putar suis pemilih dari OFF ke DCV 10V (atau ACV 250V untuk soket 240V). Jika nilai tidak diketahui, sentiasa mulakan dengan julat tertinggi.',
        dialLabel: 'DCV 10V',
        dialAngle: -20,
        needleTarget: 0,
        powerState: 'HIDUP',
        connectionType: 'TIADA',
        ports: 'Merah: VΩmA · Hitam: COM',
        readout: 'Julat 10V Dipilih',
        safetyNote: 'Jangan putar suis pemilih semasa prob masih bersentuhan dengan litar hidup.',
      },
      {
        stepNo: 3,
        title: 'Sambung Secara SELARI Merintangi Beban',
        instruction:
          'Hidupkan litar dan sentuhkan prob secara SELARI merintangi beban (merah ke +, hitam ke − bagi DCV). Jarum bergerak ke 6.2 V pada skala 0–10.',
        dialLabel: 'DCV 10V',
        dialAngle: -20,
        needleTarget: 0.62,
        powerState: 'HIDUP',
        connectionType: 'SELARI',
        ports: 'Selari merintangi beban',
        readout: '6.2 V (Skala 0–10)',
        safetyNote: 'Bagi meter analog, kekutuban terbalik akan menghentak jarum ke kiri; DMM akan memaparkan tanda negatif (−).',
      },
      {
        stepNo: 4,
        title: 'Baca Skala 90° Berserenjang (Elak Paralaks)',
        instruction:
          'Bagi multimeter analog, pandang tepat 90° berserenjang di atas jarum sehingga bayang jarum pada cermin tidak kelihatan. Bagi DMM, baca nilai terus pada skrin LCD.',
        dialLabel: 'DCV 10V',
        dialAngle: -20,
        needleTarget: 0.62,
        powerState: 'HIDUP',
        connectionType: 'SELARI',
        ports: 'Bacaan Stabil',
        readout: '6.2 V DC',
        safetyNote: 'Setelah selesai, tanggalkan prob dan letakkan suis ke OFF (atau ACV tertinggi pada analog).',
      },
    ],
  },
  current: {
    title: 'Pengukuran Arus AT (DCmA / 10A) Secara Sesiri',
    section: 'Seksyen 1.2 B, 1.7.3 & 1.10.2',
    steps: [
      {
        stepNo: 1,
        title: 'Matikan Bekalan & Semak Fius Port Arus',
        instruction:
          'MATIKAN bekalan kuasa litar dan pastikan suis di OFF. Semak fius perlindungan dalaman dan pilih port merah VΩmA (mA) atau 10A untuk arus besar.',
        dialLabel: 'OFF',
        dialAngle: -65,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'TIADA',
        ports: 'Hitam: COM · Merah: mA / 10A',
        readout: 'OFF · Litar Selamat',
        safetyNote: 'Jangan sekali-kali menyambung meter arus secara selari dengan punca bekalan!',
      },
      {
        stepNo: 2,
        title: 'Putuskan Laluan Litar',
        instruction:
          'Buka atau putuskan satu sambungan pada laluan litar supaya meter arus dapat disisipkan secara SESIRI dengan beban, kemudian pilih julat DCmA 5mA.',
        dialLabel: 'DCmA 5mA',
        dialAngle: 60,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'SESIRI',
        ports: 'Laluan Litar Dibuka',
        readout: '0.0 mA',
        safetyNote: 'Arus yang mengalir melalui beban mesti melalui meter sepenuhnya.',
      },
      {
        stepNo: 3,
        title: 'Sisipkan Meter Secara SESIRI Mengikut Kekutuban',
        instruction:
          'Sambungkan prob merah ke arah punca (+) dan hitam ke arah punca (−) pada bukaan litar sebelum menghidupkan bekalan kuasa.',
        dialLabel: 'DCmA 5mA',
        dialAngle: 60,
        needleTarget: 0,
        powerState: 'MATI',
        connectionType: 'SESIRI',
        ports: 'Disisip Sesiri Beban',
        readout: 'Sedia Hidupkan Kuasa',
        safetyNote: 'Pastikan sambungan kukuh sebelum menghidupkan bekalan.',
      },
      {
        stepNo: 4,
        title: 'Hidupkan Bekalan & Rekod Bacaan',
        instruction:
          'Hidupkan bekalan kuasa litar dan lihat jarum bergerak ke 44 di skala 0–50 → (44/50) × 5 mA = 4.4 mA. Matikan kuasa semula sebelum menanggalkan meter.',
        dialLabel: 'DCmA 5mA',
        dialAngle: 60,
        needleTarget: 0.88,
        powerState: 'HIDUP',
        connectionType: 'SESIRI',
        ports: 'Arus Mengalir',
        readout: '4.4 mA',
        safetyNote: 'Bagi julat 10A DMM, hadkan tempoh pengukuran arus tinggi kepada maksimum 10–15 saat.',
      },
    ],
  },
};

interface Module04ProcessProps {
  pageIndex: number;
}

export const Module04Process: React.FC<Module04ProcessProps> = ({ pageIndex }) => {
  const [procedureId, setProcedureId] = useState<ProcedureId>('ohm-analog');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [safetyTab, setSafetyTab] = useState<'analog' | 'dmm'>('analog');
  // Mechanical zero-adjust screwdriver animation state (Step 2 of ohm-analog)
  const [mechZeroOffset, setMechZeroOffset] = useState<number>(0); // -0.04..0.12
  const [mechAnimProgress, setMechAnimProgress] = useState<number>(1); // 0..1
  const [mechReplayKey, setMechReplayKey] = useState<number>(0);

  // 0 Ω ADJ rotary knob calibration animation state (Step 4 of ohm-analog)
  const [zeroOhmDeflection, setZeroOhmDeflection] = useState<number>(1.0); // 0.78..1.04
  const [zeroOhmAnimProgress, setZeroOhmAnimProgress] = useState<number>(1); // 0..1
  const [zeroOhmReplayKey, setZeroOhmReplayKey] = useState<number>(0);

  const activeProc = PROCEDURES[procedureId];
  const currentStep = activeProc.steps[stepIdx] ?? activeProc.steps[0];
  const isMechZeroStep = procedureId === 'ohm-analog' && stepIdx === 1;
  const isZeroOhmAdjStep = procedureId === 'ohm-analog' && stepIdx === 3;

  // Run smooth screwdriver-turning-screw animation whenever entering Step 2
  useEffect(() => {
    if (!isMechZeroStep || pageIndex !== 0) {
      setMechZeroOffset(0);
      setMechAnimProgress(1);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = 2200; // ms

    setMechZeroOffset(0.09);
    setMechAnimProgress(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      setMechAnimProgress(p);

      // Phase 1 (0..0.28): screwdriver approaches screw (needle still off-zero at +0.09)
      // Phase 2 (0.28..0.88): screwdriver twists & smoothly aligns needle from +0.09 -> 0.00
      if (p < 0.28) {
        setMechZeroOffset(0.09);
      } else if (p < 0.88) {
        const t = (p - 0.28) / 0.6;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setMechZeroOffset(0.09 * (1 - eased));
      } else {
        setMechZeroOffset(0);
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isMechZeroStep, pageIndex, mechReplayKey]);

  // Run smooth 0 Ω ADJ knob rotation animation whenever entering Step 4 (PINTAS PROB)
  useEffect(() => {
    if (!isZeroOhmAdjStep || pageIndex !== 0) {
      setZeroOhmDeflection(1.0);
      setZeroOhmAnimProgress(1);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = 2600; // ms

    // First needle sweeps when probes short, stopping slightly short (0.83) due to battery voltage
    setZeroOhmDeflection(0.83);
    setZeroOhmAnimProgress(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / duration);
      setZeroOhmAnimProgress(p);

      // Phase 1 (0..0.38): probes touch, needle sweeps to ~0.83 (belum tepat 0 Ω)
      // Phase 2 (0.38..0.90): 0 Ω ADJ knob turns clockwise, needle glides to exact 1.00 (0 Ω)
      if (p < 0.38) {
        setZeroOhmDeflection(0.83);
      } else if (p < 0.9) {
        const t = (p - 0.38) / 0.52;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setZeroOhmDeflection(0.83 + 0.17 * eased);
      } else {
        setZeroOhmDeflection(1.0);
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isZeroOhmAdjStep, pageIndex, zeroOhmReplayKey]);

  const effectiveNeedleTarget = isMechZeroStep
    ? mechZeroOffset
    : isZeroOhmAdjStep
    ? zeroOhmDeflection
    : currentStep.needleTarget;

  const animatedNeedle = useAnalogNeedle(effectiveNeedleTarget, {
    wn: 10.5,
    zeta: 0.68,
    active: pageIndex === 0,
  });
  const needleAngle = -52 + animatedNeedle * 104;
  // Screw slot angle responds directly to mechanical zero offset
  const screwSlotAngle = isMechZeroStep ? (mechZeroOffset / 0.09) * 55 - 15 : -15;
  const mechZeroAligned = isMechZeroStep && Math.abs(mechZeroOffset) < 0.006;
  // 0 Ω ADJ knob rotation angle responds directly to zeroOhmDeflection
  const zeroOhmKnobAngle = isZeroOhmAdjStep ? (zeroOhmDeflection - 0.83) * 560 - 30 : 0;
  const zeroOhmAligned = isZeroOhmAdjStep && Math.abs(zeroOhmDeflection - 1.0) < 0.015;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= activeProc.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeProc.steps.length]);

  const handleSelectProcedure = (id: ProcedureId) => {
    setProcedureId(id);
    setStepIdx(0);
    setIsPlaying(false);
  };

  if (pageIndex === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        {/* Procedure Selector */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'ohm-analog', label: '1. Penentukuran 0 Ω & Rintangan' },
              { id: 'voltage', label: '2. Voltan AT / AU (Selari)' },
              { id: 'current', label: '3. Arus AT (Sesiri)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectProcedure(item.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                procedureId === item.id
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Player Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
              {activeProc.section} · Langkah {currentStep.stepNo} daripada {activeProc.steps.length}
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {activeProc.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={stepIdx === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <SkipBack className="w-4 h-4" />
              <span>Sebelum</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIdx >= activeProc.steps.length - 1) setStepIdx(0);
                setIsPlaying((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Jeda' : 'Mula Auto'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(activeProc.steps.length - 1, p + 1));
              }}
              disabled={stepIdx >= activeProc.steps.length - 1}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <span>Seterusnya</span>
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              aria-label="Set Semula"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Set Semula</span>
            </button>
          </div>
        </div>

        {/* Synchronized Stage + Step Details */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Visual Bench SVG */}
          <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono mb-3">
              <span
                className={`font-bold ${
                  currentStep.powerState === 'HIDUP' ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                BEKALAN LITAR: {currentStep.powerState}
              </span>
              <span className="text-slate-600">SUIS JULAT: {currentStep.dialLabel}</span>
            </div>

            <svg viewBox="0 0 560 290" className="w-full h-auto select-none">
              {/* Left: Authentic Analog Multimeter Body */}
              <rect
                x="16"
                y="14"
                width="224"
                height="262"
                rx="16"
                fill="#1E293B"
                stroke="#0F172A"
                strokeWidth="3"
              />

              {/* Analog Scale Window */}
              <rect x="28" y="24" width="200" height="114" rx="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />

              {/* Top Green Ω Arc (∞ to 0) */}
              <path
                d="M 46 116 A 84 84 0 0 1 210 116"
                fill="none"
                stroke="#059669"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Anti-parallax mirror arc */}
              <path
                d="M 59 116 A 71 71 0 0 1 197 116"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="6"
                opacity="0.7"
              />
              {/* Lower Linear DCV / DCmA Arc */}
              <path
                d="M 70 116 A 60 60 0 0 1 186 116"
                fill="none"
                stroke="#334155"
                strokeWidth="1.5"
              />

              {/* Ω Scale Ticks (∞, 200, 50, 20, 10, 0) */}
              {[
                { label: '∞', d: 0 },
                { label: '200', d: 0.14 },
                { label: '50', d: 0.38 },
                { label: '20', d: 0.56 },
                { label: '10', d: 0.72 },
                { label: '0', d: 1.0 },
              ].map((t) => {
                const deg = -52 + t.d * 104;
                const rad = ((deg - 90) * Math.PI) / 180;
                const cx = 128;
                const cy = 124;
                return (
                  <g key={`m4-ohm-${t.label}`}>
                    <line
                      x1={cx + Math.cos(rad) * 78}
                      y1={cy + Math.sin(rad) * 78}
                      x2={cx + Math.cos(rad) * 86}
                      y2={cy + Math.sin(rad) * 86}
                      stroke={t.label === '0' ? '#059669' : '#0F172A'}
                      strokeWidth="1.6"
                    />
                    <text
                      x={cx + Math.cos(rad) * 95}
                      y={cy + Math.sin(rad) * 95 + 3}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontFamily="monospace"
                      fontWeight="800"
                      fill={t.label === '0' ? '#059669' : t.label === '∞' ? '#DC2626' : '#0F172A'}
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })}

              {/* Linear 0 - 10 - 20 - 30 - 40 - 50 Ticks */}
              {[0, 10, 20, 30, 40, 50].map((v) => {
                const deg = -52 + (v / 50) * 104;
                const rad = ((deg - 90) * Math.PI) / 180;
                const cx = 128;
                const cy = 124;
                return (
                  <text
                    key={`m4-lin-${v}`}
                    x={cx + Math.cos(rad) * 51}
                    y={cy + Math.sin(rad) * 51 + 2.5}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontFamily="monospace"
                    fill="#475569"
                  >
                    {v}
                  </text>
                );
              })}

              <text x="40" y="42" fontSize="10" fontWeight="800" fill="#059669" fontFamily="monospace">
                Ω
              </text>
              <text x="128" y="96" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
                {currentStep.readout}
              </text>

              {/* Real-Time Physics Animated Analog Needle */}
              <g transform={`rotate(${needleAngle} 128 124)`}>
                <line
                  x1="128"
                  y1="124"
                  x2="128"
                  y2="38"
                  stroke="#DC2626"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </g>

              {/* Mechanical Zero-Adjust Slotted Screw (at Needle Pivot) */}
              {isMechZeroStep && (
                <circle
                  cx="128"
                  cy="124"
                  r="13"
                  fill="none"
                  stroke={mechZeroAligned ? '#10B981' : '#F59E0B'}
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
              )}
              <circle
                cx="128"
                cy="124"
                r="7.5"
                fill={isMechZeroStep ? '#334155' : '#0F172A'}
                stroke={isMechZeroStep ? '#F59E0B' : '#94A3B8'}
                strokeWidth="1.8"
              />
              {/* Rotating Flathead Screw Slot */}
              <g transform={`rotate(${screwSlotAngle} 128 124)`}>
                <line
                  x1="122.5"
                  y1="124"
                  x2="133.5"
                  y2="124"
                  stroke="#E2E8F0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>

              {/* Step 2 Animated Flathead Screwdriver Adjusting Mechanical Zero */}
              {isMechZeroStep && (
                <g
                  style={{
                    transform: `translate(${
                      mechAnimProgress < 0.28
                        ? (1 - mechAnimProgress / 0.28) * 34
                        : mechAnimProgress > 0.9
                        ? ((mechAnimProgress - 0.9) / 0.1) * 10
                        : 0
                    }px, ${
                      mechAnimProgress < 0.28
                        ? (1 - mechAnimProgress / 0.28) * 26
                        : mechAnimProgress > 0.9
                        ? ((mechAnimProgress - 0.9) / 0.1) * 8
                        : 0
                    }px)`,
                  }}
                >
                  {/* Curved rotation arrow around screw while twisting */}
                  {mechAnimProgress >= 0.26 && mechAnimProgress <= 0.92 && (
                    <path
                      d="M 114 114 A 18 18 0 0 1 138 109"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Flathead Screwdriver angled into the pivot screw */}
                  <g transform={`translate(128, 124) rotate(${36 + (screwSlotAngle + 15) * 0.22})`}>
                    {/* Flat metallic tip seated in screw slot */}
                    <polygon points="0,-2 11,-3.5 11,3.5 0,2" fill="#94A3B8" stroke="#475569" strokeWidth="0.8" />
                    {/* Steel shaft */}
                    <rect x="10" y="-2.2" width="38" height="4.4" rx="1" fill="#CBD5E1" stroke="#475569" strokeWidth="0.9" />
                    {/* Collar */}
                    <rect x="47" y="-5.5" width="7" height="11" rx="2" fill="#1E293B" />
                    {/* Ergonomic Amber/Indigo Handle */}
                    <rect x="53" y="-8" width="44" height="16" rx="6" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
                    {/* Grip stripes on handle */}
                    <line x1="60" y1="-3" x2="90" y2="-3" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
                    <line x1="60" y1="3" x2="90" y2="3" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />
                  </g>

                  {/* Callout badge */}
                  <rect
                    x="148"
                    y="98"
                    width="74"
                    height="17"
                    rx="4"
                    fill={mechZeroAligned ? '#059669' : '#D97706'}
                  />
                  <text
                    x="185"
                    y="109.5"
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {mechZeroAligned ? '0 TEPAT ✓' : 'LARAS SKRU'}
                  </text>
                </g>
              )}

              {/* Labeled Rotary Range Selector Dial */}
              <text x="64" y="162" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill={currentStep.dialLabel === 'OFF' ? '#F87171' : '#94A3B8'}>
                OFF
              </text>
              <text x="106" y="152" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill={currentStep.dialLabel.startsWith('DCV') ? '#38BDF8' : '#94A3B8'}>
                DCV
              </text>
              <text x="152" y="152" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill={currentStep.dialLabel.startsWith('Ω') ? '#34D399' : '#94A3B8'}>
                Ω×100
              </text>
              <text x="192" y="164" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill={currentStep.dialLabel.startsWith('DCmA') ? '#FBBF24' : '#94A3B8'}>
                DCmA
              </text>

              <circle cx="128" cy="192" r="28" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
              <g
                style={{
                  transform: `rotate(${currentStep.dialAngle}deg)`,
                  transformOrigin: '128px 192px',
                  transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line
                  x1="128"
                  y1="192"
                  x2="128"
                  y2="167"
                  stroke="#F59E0B"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="128" cy="192" r="5" fill="#CBD5E1" />

              {/* 0 Ω ADJ Rotary Knob on right side (with live highlight + twist animation on Step 4) */}
              {isZeroOhmAdjStep && (
                <>
                  <circle
                    cx="204"
                    cy="204"
                    r="20"
                    fill="none"
                    stroke={zeroOhmAligned ? '#10B981' : '#F59E0B'}
                    strokeWidth="2.2"
                    strokeDasharray="4 3"
                  />
                  {/* Curved clockwise turning arrow above 0 Ω ADJ knob */}
                  {zeroOhmAnimProgress >= 0.34 && zeroOhmAnimProgress <= 0.96 && (
                    <path
                      d="M 190 185 A 22 22 0 0 1 218 185"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}
                  <rect
                    x="156"
                    y="163"
                    width="78"
                    height="16"
                    rx="4"
                    fill={zeroOhmAligned ? '#059669' : '#D97706'}
                  />
                  <text
                    x="195"
                    y="174"
                    textAnchor="middle"
                    fontSize="7.5"
                    fontFamily="monospace"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {zeroOhmAligned ? '0 Ω TEPAT ✓' : 'PUTAR 0Ω ADJ'}
                  </text>
                </>
              )}
              <circle
                cx="204"
                cy="204"
                r="14"
                fill="#0F172A"
                stroke={isZeroOhmAdjStep ? (zeroOhmAligned ? '#10B981' : '#F59E0B') : '#64748B'}
                strokeWidth={isZeroOhmAdjStep ? '2.5' : '2'}
              />
              {/* Knurled edge notches on 0 Ω ADJ knob */}
              <g transform={`rotate(${zeroOhmKnobAngle} 204 204)`}>
                <circle cx="204" cy="204" r="9.5" fill="#1E293B" stroke="#475569" strokeWidth="1" />
                <line
                  x1="204"
                  y1="204"
                  x2="204"
                  y2="192"
                  stroke="#F59E0B"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <circle cx="204" cy="194" r="1.8" fill="#FDE68A" />
              </g>
              <text
                x="204"
                y="228"
                textAnchor="middle"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="700"
                fill={isZeroOhmAdjStep ? '#FDE68A' : '#CBD5E1'}
              >
                0Ω ADJ
              </text>

              {/* Terminals */}
              <circle cx="76" cy="248" r="8" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="152" cy="248" r="8" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
              <text x="76" y="266" textAnchor="middle" fontSize="9" fill="#FCA5A5" fontFamily="monospace">
                + / VΩmA
              </text>
              <text x="152" y="266" textAnchor="middle" fontSize="9" fill="#CBD5E1" fontFamily="monospace">
                COM (−)
              </text>

              {/* Right: Circuit Under Test */}
              <rect
                x="306"
                y="34"
                width="238"
                height="214"
                rx="14"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="2"
              />
              <text
                x="425"
                y="57"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#334155"
              >
                LITAR / KOMPONEN DIUJI
              </text>

              {/* Power Source Box */}
              <rect
                x="324"
                y="92"
                width="64"
                height="72"
                rx="8"
                fill={currentStep.powerState === 'HIDUP' ? '#D1FAE5' : '#FFE4E6'}
                stroke={currentStep.powerState === 'HIDUP' ? '#059669' : '#E11D48'}
                strokeWidth="2"
              />
              <text
                x="356"
                y="123"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={currentStep.powerState === 'HIDUP' ? '#065F46' : '#9F1239'}
              >
                BEKALAN
              </text>
              <text
                x="356"
                y="142"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="12"
                fontWeight="700"
                fill={currentStep.powerState === 'HIDUP' ? '#059669' : '#E11D48'}
              >
                {currentStep.powerState}
              </text>

              {/* Circuit Rails connecting Power Source to Real Axial Resistor */}
              <line
                x1="388"
                y1="86"
                x2={procedureId === 'ohm-analog' ? '434' : '468'}
                y2="86"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeDasharray={currentStep.connectionType === 'SESIRI' ? '5 4' : undefined}
              />
              <line x1="388" y1="170" x2="468" y2="170" stroke="#0F172A" strokeWidth="2.2" />
              <line x1="388" y1="86" x2="388" y2="92" stroke="#0F172A" strokeWidth="2.2" />
              <line x1="388" y1="164" x2="388" y2="170" stroke="#0F172A" strokeWidth="2.2" />
              {procedureId === 'ohm-analog' && (
                <text x="415" y="79" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#E11D48" fontWeight="700">
                  Kaki dibuka
                </text>
              )}

              {/* Authentic 4-Band Axial Carbon-Film Resistor (5 kΩ: Hijau-Hitam-Merah-Emas) */}
              <AxialResistorVertical
                cx={468}
                cy={128}
                label={procedureId === 'ohm-analog' ? '5 kΩ' : 'Beban'}
              />

              {/* Flexible Insulated Cables from Meter Sockets to Handheld Probe Tails */}
              {(() => {
                // Compute probe tip position & angle for each connection state
                const redProbe =
                  currentStep.connectionType === 'PINTAS PROB'
                    ? { tipX: 274, tipY: 138, angle: 138, tailX: 230, tailY: 178 }
                    : currentStep.connectionType === 'SELARI' ||
                      currentStep.connectionType === 'SENTUH KOMPONEN'
                    ? { tipX: 465, tipY: 86, angle: 162, tailX: 407, tailY: 105 }
                    : currentStep.connectionType === 'SESIRI'
                    ? { tipX: 406, tipY: 86, angle: 135, tailX: 363, tailY: 129 }
                    : { tipX: 262, tipY: 192, angle: 125, tailX: 227, tailY: 242 };

                const blackProbe =
                  currentStep.connectionType === 'PINTAS PROB'
                    ? { tipX: 274, tipY: 138, angle: 58, tailX: 306, tailY: 190 }
                    : currentStep.connectionType === 'SELARI' ||
                      currentStep.connectionType === 'SENTUH KOMPONEN'
                    ? { tipX: 465, tipY: 170, angle: 158, tailX: 408, tailY: 193 }
                    : currentStep.connectionType === 'SESIRI'
                    ? { tipX: 438, tipY: 86, angle: 112, tailX: 415, tailY: 143 }
                    : { tipX: 294, tipY: 196, angle: 85, tailX: 299, tailY: 257 };

                return (
                  <>
                    {/* Red Cable */}
                    <path
                      d={`M 76 248 C 110 286, 195 280, ${redProbe.tailX} ${redProbe.tailY}`}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    {/* Black Cable */}
                    <path
                      d={`M 152 248 C 195 286, 260 284, ${blackProbe.tailX} ${blackProbe.tailY}`}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />

                    {/* Real Handheld Test Probe Heads (Red + & Black -) */}
                    <TestProbeHead
                      tipX={redProbe.tipX}
                      tipY={redProbe.tipY}
                      angle={redProbe.angle}
                      variant="red"
                    />
                    <TestProbeHead
                      tipX={blackProbe.tipX}
                      tipY={blackProbe.tipY}
                      angle={blackProbe.angle}
                      variant="black"
                    />

                    {/* Contact glow when probe tips are shorted together */}
                    {currentStep.connectionType === 'PINTAS PROB' && (
                      <>
                        <circle cx="274" cy="138" r="11" fill="#F59E0B" opacity="0.32" />
                        <circle cx="274" cy="138" r="4.5" fill="#F59E0B" />
                        <text
                          x="274"
                          y="118"
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="800"
                          fill="#B45309"
                        >
                          Prob Dipintaskan!
                        </text>
                      </>
                    )}
                  </>
                );
              })()}

              {/* Connection Mode Label */}
              <rect x="330" y="204" width="190" height="30" rx="8" fill="#E0E7FF" />
              <text x="425" y="223" textAnchor="middle" fontFamily="monospace" fontSize="11.5" fontWeight="700" fill="#3730A3">
                SAMBUNGAN: {currentStep.connectionType}
              </text>
            </svg>

            {isMechZeroStep && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[180px]">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="font-bold text-amber-900">
                      Pusing Skru Sifar Mekanikal (Manual)
                    </span>
                    <span
                      className={`font-bold ${
                        mechZeroAligned ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {mechZeroAligned
                        ? 'Tepat pada 0 ✓'
                        : mechZeroOffset > 0
                        ? `Tersasar +${Math.round(mechZeroOffset * 100)}%`
                        : `Tersasar ${Math.round(mechZeroOffset * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-4}
                    max={12}
                    step={0.5}
                    value={Number((mechZeroOffset * 100).toFixed(1))}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setMechAnimProgress(0.6);
                      setMechZeroOffset(Number(e.target.value) / 100);
                    }}
                    className="w-full accent-amber-600 cursor-pointer"
                    aria-label="Laras skru sifar mekanikal"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setMechReplayKey((k) => k + 1)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Ulang Animasi Skru
                </button>
              </div>
            )}

            {isZeroOhmAdjStep && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-teal-50 border border-teal-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[180px]">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="font-bold text-teal-900">
                      Putar Tombol 0 Ω ADJ (R2) Secara Manual
                    </span>
                    <span
                      className={`font-bold ${
                        zeroOhmAligned ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {zeroOhmAligned
                        ? 'Jarum Tepat pada 0 Ω ✓'
                        : zeroOhmDeflection < 1
                        ? 'Kurang dari 0 Ω (putar kanan)'
                        : 'Melebihi 0 Ω (putar kiri)'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={78}
                    max={104}
                    step={0.5}
                    value={Number((zeroOhmDeflection * 100).toFixed(1))}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setZeroOhmAnimProgress(0.65);
                      setZeroOhmDeflection(Number(e.target.value) / 100);
                    }}
                    className="w-full accent-teal-600 cursor-pointer"
                    aria-label="Putar tombol 0 Ohm ADJ"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setZeroOhmReplayKey((k) => k + 1)}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Ulang Animasi 0 Ω ADJ
                </button>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap justify-between gap-2 text-xs text-slate-600 font-mono">
              <span>{currentStep.ports}</span>
              <span className="text-indigo-700 font-semibold">
                Bacaan:{' '}
                {isMechZeroStep
                  ? mechZeroAligned
                    ? '0 Mekanikal Tepat ✓'
                    : 'Sedang Melaras Skru...'
                  : isZeroOhmAdjStep
                  ? zeroOhmAligned
                    ? '0 Ω (Kanan Tepat ✓)'
                    : 'Memutar 0 Ω ADJ...'
                  : currentStep.readout}
              </span>
            </div>
          </div>

          {/* Step Details + Clickable Timeline */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-900 space-y-3">
              <p className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                LANGKAH 0{currentStep.stepNo}
              </p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {currentStep.title}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {currentStep.instruction}
              </p>
              <div className="pt-3 border-t border-indigo-200/70 dark:border-indigo-800 text-xs text-amber-900 dark:text-amber-300 leading-relaxed">
                <strong>Nota Keselamatan:</strong> {currentStep.safetyNote}
              </div>
            </div>

            <div className="space-y-1.5">
              {activeProc.steps.map((st, idx) => (
                <button
                  key={st.stepNo}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-3 ${
                    idx === stepIdx
                      ? 'bg-slate-900 dark:bg-indigo-600 text-white font-semibold'
                      : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono text-xs opacity-75">0{st.stepNo}</span>
                  <span className="truncate">{st.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (pageIndex === 1) {
    return (
      <section className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-4">
          <PdfFigure {...PDF_FIGURES.analogMeter} imageClassName="max-h-[195px] w-full object-contain" />
          <PdfFigure {...PDF_FIGURES.digitalMeter} imageClassName="max-h-[195px] w-full object-contain" />
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
            Seksyen 1.5.1 · Binaan Multimeter Analog
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">
            8 Bahagian &amp; Fungsi Multimeter Analog
          </h2>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {ANALOG_MULTIMETER_PARTS.map((item) => (
              <div key={item.no} className="py-2.5 flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 w-6 shrink-0 tabular-nums">
                  0{item.no}
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                    {item.part}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {item.function}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="h-full flex flex-col justify-center">
      {/* Safety Rules Switcher (Analog 1.6.4 vs Digital 1.10.1) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="text-xs font-mono text-amber-700 dark:text-amber-400">
                Seksyen 1.6.4 &amp; 1.10.1
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Langkah Keselamatan &amp; Berjaga-jaga
              </h2>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSafetyTab('analog')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                safetyTab === 'analog'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Multimeter Analog (1.6.4)
            </button>
            <button
              type="button"
              onClick={() => setSafetyTab('dmm')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                safetyTab === 'dmm'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Multimeter Digital (1.10.1)
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(safetyTab === 'analog' ? ANALOG_SAFETY_RULES : DMM_SAFETY_RULES).map((rule, idx) => (
            <div
              key={rule.title}
              className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70"
            >
              <p className="font-mono text-xs text-amber-700 dark:text-amber-400 mb-1">
                Peraturan 0{idx + 1}
              </p>
              <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-1.5">
                {rule.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {rule.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
