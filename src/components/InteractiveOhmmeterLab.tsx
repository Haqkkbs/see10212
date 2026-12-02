import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Zap, AlertTriangle, Link2, Unlink2 } from 'lucide-react';
import { useAnalogNeedle } from '../hooks/useAnalogNeedle';

interface InteractiveOhmmeterLabProps {
  mode: 'ohm-series' | 'ohm-shunt';
}

type SeriesRange = 'OFF' | 'x1' | 'x10' | 'x100' | 'x1k';

interface StatementScenario {
  id: string;
  label: string;
  badge: string;
  statement: string;
  range: SeriesRange;
  rx: number | 'open'; // ohms or 'open'
  batteryLow?: boolean;
  r2Adjust?: number; // 0..100
  highlightPart: 'R1' | 'R2' | 'Rm' | 'Rx' | 'S';
}

const SERIES_RANGE_META: Record<
  SeriesRange,
  { label: string; mult: number; angle: number; midOhms: number }
> = {
  OFF: { label: 'OFF', mult: 0, angle: -70, midOhms: 0 },
  x1: { label: '×1', mult: 1, angle: -35, midOhms: 20 },
  x10: { label: '×10', mult: 10, angle: 0, midOhms: 200 },
  x100: { label: '×100', mult: 100, angle: 35, midOhms: 2000 },
  x1k: { label: '×1k', mult: 1000, angle: 70, midOhms: 20000 },
};

const SERIES_SCENARIOS: StatementScenario[] = [
  {
    id: 's-off',
    label: 'Suis Julat di OFF (Sebelum Ukur)',
    badge: 'OFF',
    statement:
      'Sebelum pengukuran dibuat, suis pemilih julat berada pada kedudukan OFF dan bekalan litar dimatikan. Tiada arus mengalir (Im = 0 mA) dan jarum berehat tepat pada sifar mekanikal di kiri.',
    range: 'OFF',
    rx: 'open',
    batteryLow: false,
    r2Adjust: 50,
    highlightPart: 'Rm',
  },
  {
    id: 's-range',
    label: 'Putar Julat ke Ω ×100 (Prob Terbuka)',
    badge: '∞ Ω Kiri',
    statement:
      'Suis julat diputar ke Ω ×100. Selagi prob merah dan hitam tidak disentuh (Rx = ∞ Ω), litar terbuka — tiada arus mengalir dan jarum kekal di paling kiri (∞ Ω).',
    range: 'x100',
    rx: 'open',
    batteryLow: false,
    r2Adjust: 50,
    highlightPart: 'Rx',
  },
  {
    id: 's-short',
    label: 'Pintaskan Prob (Rx = 0 Ω)',
    badge: 'Jarum → 0 Ω',
    statement:
      'Apabila kedua-dua prob disentuhkan (dipintaskan, Rx = 0 Ω), arus maksimum Ifsd (1.00 mA) mengalir dan jarum terus bergerak pantas ke hujung kanan pada 0 Ω! R1 melindungi gegelung daripada arus berlebihan.',
    range: 'x100',
    rx: 0,
    batteryLow: false,
    r2Adjust: 50,
    highlightPart: 'R1',
  },
  {
    id: 's-zero-adj',
    label: 'Bateri Susut → Laras R2 (0 Ω ADJ)',
    badge: 'Laras 0 Ω',
    statement:
      'Jika bateri dalaman susut (2.4 V), jarum gagal sampai tepat ke 0 Ω walaupun prob dipintaskan. Pusing tombol R2 (0 Ω ADJ) ke kanan untuk membawa jarum tepat ke 0 Ω.',
    range: 'x100',
    rx: 0,
    batteryLow: true,
    r2Adjust: 28,
    highlightPart: 'R2',
  },
  {
    id: 's-measure',
    label: 'Ukur Perintang Rx = 2 kΩ (×100)',
    badge: '20 × 100 = 2kΩ',
    statement:
      'Prob disentuhkan pada kaki perintang Rx = 2 kΩ. Arus turun kepada separuh (0.50 mA) dan jarum bergerak ke senggatan 20 di tengah skala (20 × 100 = 2,000 Ω).',
    range: 'x100',
    rx: 2000,
    batteryLow: false,
    r2Adjust: 50,
    highlightPart: 'Rx',
  },
];

const SHUNT_SCENARIOS: StatementScenario[] = [
  {
    id: 'p-off',
    label: 'Suis S pada OFF (Sebelum Ukur)',
    badge: 'Suis OFF',
    statement:
      'Sebelum digunakan, Suis S pada Meter Ohm Pirau WAJIB berada di OFF supaya bateri dalaman terputus dan tidak cepat habis. Jarum berehat di paling kiri (0 Ω).',
    range: 'OFF',
    rx: 'open',
    highlightPart: 'S',
  },
  {
    id: 'p-on-open',
    label: 'Hidupkan Suis S (Prob Terbuka = ∞ Ω)',
    badge: 'Jarum → ∞ Ω',
    statement:
      'Apabila Suis S dihidupkan (ON) dengan prob terbuka (Rx = ∞ Ω), tiada laluan pirau — semua arus mengalir melalui gegelung Rm (1.00 mA) dan jarum bergerak penuh ke kanan (∞ Ω)!',
    range: 'x1',
    rx: 'open',
    highlightPart: 'R2',
  },
  {
    id: 'p-short',
    label: 'Pintaskan Prob (Rx = 0 Ω)',
    badge: 'Jarum → 0 Ω',
    statement:
      'Apabila prob dipintaskan (Rx = 0 Ω), semua arus dipintas melalui Rx. Arus ke gegelung Rm jatuh ke 0 mA dan jarum kembali pantas ke paling kiri (0 Ω)!',
    range: 'x1',
    rx: 0,
    highlightPart: 'Rx',
  },
  {
    id: 'p-low',
    label: 'Ukur Rintangan Rendah (Rx = 15 Ω)',
    badge: '15 Ω (Rendah)',
    statement:
      'Meter Ohm Pirau direka khusus untuk rintangan rendah. Dengan Rx = 15 Ω selari Rm (50 Ω), arus terbahagi (Im = 0.23 mA) dan jarum bergerak tepat ke senggatan 15 Ω.',
    range: 'x1',
    rx: 15,
    highlightPart: 'R1',
  },
  {
    id: 'p-mid',
    label: 'Ukur Perintang Rx = 50 Ω (Rx = Rm)',
    badge: 'Separuh Skala',
    statement:
      'Apabila Rx = 50 Ω (sama dengan rintangan gegelung Rm), arus terbahagi sama rata (0.50 mA setiap cabang) dan jarum berhenti di tengah skala pada 50 Ω.',
    range: 'x1',
    rx: 50,
    highlightPart: 'Rm',
  },
];

const PART_INFO: Record<
  'R1' | 'R2' | 'Rm' | 'Rx' | 'S',
  { title: string; detail: string }
> = {
  R1: {
    title: 'R1 — Rintangan Arus Terhad (Seksyen 1.4.2 a)',
    detail:
      'Disambung bersiri untuk mengehadkan arus maksimum ke gegelung meter (terutama ketika prob dipintaskan pada 0 Ω) supaya gegelung tidak terbakar.',
  },
  R2: {
    title: 'R2 — Rintangan Pelarasan Sifar / 0 Ω ADJ (Seksyen 1.4.2 b)',
    detail:
      'Perintang boleh laras untuk menentukur jarum tepat ke tanda 0 Ω sebelum pengukuran, bagi mengimbangi penyusutan voltan bateri dalaman.',
  },
  Rm: {
    title: 'Rm — Rintangan Gegelung Meter GBMK (Seksyen 1.4.2 c)',
    detail:
      'Rintangan dalaman dawai gegelung mekanisme GBMK; diambil kira bersama R1 dan R2 bagi menentukan arus pesongan skala penuh (Ifsd).',
  },
  Rx: {
    title: 'Rx — Perintang Tidak Diketahui (Komponen Diuji)',
    detail:
      'Disambung pada prob merah & hitam tanpa kekutuban. Pastikan bekalan kuasa litar DIMATIKAN sebelum mengukur.',
  },
  S: {
    title: 'Suis S — Suis Pemutus Bateri (Khusus Meter Pirau)',
    detail:
      'Wajib dimatikan apabila meter tidak digunakan agar bateri tidak terus mengalirkan arus melalui gegelung Rm.',
  },
};

export const InteractiveOhmmeterLab: React.FC<InteractiveOhmmeterLabProps> = ({ mode }) => {
  const isSeries = mode === 'ohm-series';
  const scenarios = isSeries ? SERIES_SCENARIOS : SHUNT_SCENARIOS;

  // ALWAYS start at OFF before measuring!
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(scenarios[0].id);
  const [range, setRange] = useState<SeriesRange>('OFF');
  const [rxVal, setRxVal] = useState<number | 'open'>('open');
  const [batteryLow, setBatteryLow] = useState<boolean>(false);
  const [r2Adjust, setR2Adjust] = useState<number>(50);
  const [activePart, setActivePart] = useState<'R1' | 'R2' | 'Rm' | 'Rx' | 'S'>(
    scenarios[0].highlightPart
  );
  const [isAutoDemo, setIsAutoDemo] = useState<boolean>(false);
  const [flowTick, setFlowTick] = useState<number>(0);

  // Reset to OFF whenever user switches between Series and Shunt
  useEffect(() => {
    const first = isSeries ? SERIES_SCENARIOS[0] : SHUNT_SCENARIOS[0];
    setSelectedScenarioId(first.id);
    setRange(first.range);
    setRxVal(first.rx);
    setBatteryLow(Boolean(first.batteryLow));
    setR2Adjust(first.r2Adjust ?? 50);
    setActivePart(first.highlightPart);
    setIsAutoDemo(false);
  }, [isSeries]);

  const applyScenario = (scen: StatementScenario) => {
    setSelectedScenarioId(scen.id);
    setRange(scen.range);
    setRxVal(scen.rx);
    setBatteryLow(Boolean(scen.batteryLow));
    setR2Adjust(scen.r2Adjust ?? 50);
    setActivePart(scen.highlightPart);
  };

  // Auto-play demo sequence so users can watch OFF -> Select Range -> Short Probes -> Measure
  useEffect(() => {
    if (!isAutoDemo) return;
    const timer = window.setInterval(() => {
      setSelectedScenarioId((currId) => {
        const idx = scenarios.findIndex((s) => s.id === currId);
        const nextIdx = idx + 1;
        if (nextIdx >= scenarios.length) {
          setIsAutoDemo(false);
          return currId;
        }
        const next = scenarios[nextIdx];
        setRange(next.range);
        setRxVal(next.rx);
        setBatteryLow(Boolean(next.batteryLow));
        setR2Adjust(next.r2Adjust ?? 50);
        setActivePart(next.highlightPart);
        return next.id;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isAutoDemo, scenarios]);

  // Physics model (target deflection 0..1)
  const isPoweredOn = range !== 'OFF';
  let targetDeflection = 0;
  let meterCurrentMa = 0;
  let rxCurrentMa = 0;

  if (isSeries) {
    if (!isPoweredOn || rxVal === 'open') {
      targetDeflection = 0;
      meterCurrentMa = 0;
      rxCurrentMa = 0;
    } else {
      const midOhms = SERIES_RANGE_META[range].midOhms; // 20 * multiplier (matches standard analog Ω scale!)
      const voltageRatio = batteryLow ? 0.8 : 1.0;
      const r2Gain = 0.75 + (r2Adjust / 100) * 0.5; // at 50 -> 1.00; at 100 -> 1.25 (compensates 0.8)
      const fullScale = Math.min(1.03, voltageRatio * r2Gain);
      targetDeflection = Math.min(1.03, fullScale * (midOhms / (midOhms + rxVal)));
      meterCurrentMa = targetDeflection;
      rxCurrentMa = targetDeflection;
    }
  } else {
    if (!isPoweredOn) {
      targetDeflection = 0;
      meterCurrentMa = 0;
      rxCurrentMa = 0;
    } else if (rxVal === 'open') {
      targetDeflection = 1.0;
      meterCurrentMa = 1.0;
      rxCurrentMa = 0;
    } else if (rxVal === 0) {
      targetDeflection = 0;
      meterCurrentMa = 0;
      rxCurrentMa = 1.0;
    } else {
      const Req = 50;
      targetDeflection = rxVal / (rxVal + Req);
      meterCurrentMa = targetDeflection;
      rxCurrentMa = 1 - targetDeflection;
    }
  }

  // Real-time spring-damper needle physics (just like the Redaman simulator in Module 02!)
  const animatedDeflection = useAnalogNeedle(targetDeflection, { wn: 11, zeta: 0.68 });
  const needleAngle = -54 + animatedDeflection * 108;

  // Animated probe position (0 = open apart, 1 = shorted together, 2 = touching Rx)
  const probeStateTarget = rxVal === 'open' ? 0 : rxVal === 0 ? 1 : 2;
  const circuitHasCurrent = isSeries
    ? isPoweredOn && rxVal !== 'open' && meterCurrentMa > 0.01
    : isPoweredOn && (meterCurrentMa > 0.01 || rxCurrentMa > 0.01);

  // Subtle marching-ants current flow animation when current is flowing
  useEffect(() => {
    if (!circuitHasCurrent) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setFlowTick((prev) => (prev + dt * 28) % 24);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [circuitHasCurrent]);

  // Format Rx nicely
  const formatRx = (val: number | 'open') => {
    if (val === 'open') return '∞ Ω';
    if (val === 0) return '0 Ω';
    if (val >= 1000) {
      const k = val / 1000;
      return `${Number.isInteger(k) ? k : k.toFixed(1)} kΩ`;
    }
    return `${val} Ω`;
  };

  // Authentic analog Ω scale ticks (half-scale = 20 for Series, 50 for Shunt)
  const ohmScaleTicks = isSeries
    ? [
        { label: '∞', d: 0 },
        { label: '200', d: 20 / 220 },
        { label: '100', d: 20 / 120 },
        { label: '50', d: 20 / 70 },
        { label: '30', d: 20 / 50 },
        { label: '20', d: 0.5 },
        { label: '10', d: 20 / 30 },
        { label: '5', d: 20 / 25 },
        { label: '2', d: 20 / 22 },
        { label: '0 Ω', d: 1.0 },
      ]
    : [
        { label: '0 Ω', d: 0 },
        { label: '5', d: 5 / 55 },
        { label: '15', d: 15 / 65 },
        { label: '30', d: 30 / 80 },
        { label: '50', d: 0.5 },
        { label: '100', d: 100 / 150 },
        { label: '250', d: 250 / 300 },
        { label: '∞', d: 1.0 },
      ];

  // Secondary linear scale (0 - 10 - 20 - 30 - 40 - 50) for authentic analog multimeter look
  const linearTicks = [0, 10, 20, 30, 40, 50];

  const activeScenario = scenarios.find((s) => s.id === selectedScenarioId);
  const needsZeroCalibration =
    isSeries && isPoweredOn && batteryLow && rxVal === 0 && Math.abs(targetDeflection - 1) > 0.025;
  const zeroCalibratedOk =
    isSeries && isPoweredOn && batteryLow && rxVal === 0 && Math.abs(targetDeflection - 1) <= 0.025;

  // Slider mapping
  const maxSliderOhms = isSeries
    ? Math.max(SERIES_RANGE_META[range].midOhms * 6, 10000)
    : 250;

  const sliderValue =
    rxVal === 'open' ? 100 : Math.min(99, Math.round((rxVal / maxSliderOhms) * 99));

  const handleSliderChange = (raw: number) => {
    setIsAutoDemo(false);
    setSelectedScenarioId('custom');
    if (raw >= 100) {
      setRxVal('open');
    } else if (raw <= 0) {
      setRxVal(0);
    } else {
      const step = isSeries ? Math.max(10, Math.round(maxSliderOhms / 100)) : 5;
      const ohms = Math.round(((raw / 99) * maxSliderOhms) / step) * step;
      setRxVal(ohms);
    }
  };

  const toggleShortProbes = () => {
    setIsAutoDemo(false);
    setSelectedScenarioId('custom');
    if (!isPoweredOn) {
      // Automatically switch dial from OFF to working range so the user immediately sees the sweep!
      setRange(isSeries ? 'x100' : 'x1');
    }
    setRxVal((curr) => (curr === 0 ? 'open' : 0));
    setActivePart('R1');
  };

  // Scale reading explanation
  const dialAngle = isSeries
    ? SERIES_RANGE_META[range].angle
    : range === 'OFF'
    ? -45
    : 45;

  const dynamicStatement = (() => {
    if (zeroCalibratedOk) {
      return 'Berjaya ditentukur! Pelarasan tombol R2 (0 Ω ADJ) telah mengimbangi susutan bateri 2.4 V dan menggerakkan jarum tepat ke tanda 0 Ω.';
    }
    if (activeScenario) return activeScenario.statement;
    if (!isPoweredOn) {
      return 'Suis julat masih di kedudukan OFF. Putar suis julat (cth: Ω ×100) dahulu sebelum memintaskan prob atau mengukur rintangan.';
    }
    if (isSeries) {
      if (rxVal === 'open')
        return `Julat Ω ${SERIES_RANGE_META[range].label} aktif, prob terbuka (Rx = ∞ Ω): Tiada arus mengalir (Im = 0 mA), jarum di hujung kiri.`;
      if (rxVal === 0)
        return `Prob dipintaskan (Rx = 0 Ω) pada julat Ω ${SERIES_RANGE_META[range].label}: Arus maksimum (${meterCurrentMa.toFixed(
          2
        )} mA) menggerakkan jarum penuh ke kanan pada 0 Ω!`;
      const scaleReading = rxVal / SERIES_RANGE_META[range].mult;
      return `Ujian manual Rx = ${formatRx(rxVal)} pada julat Ω ${
        SERIES_RANGE_META[range].label
      }: Jarum menunjuk sekitar ${scaleReading.toFixed(1)} × ${
        SERIES_RANGE_META[range].mult
      } = ${formatRx(rxVal)} (Im = ${meterCurrentMa.toFixed(2)} mA).`;
    } else {
      if (rxVal === 'open')
        return 'Suis S ON & prob terbuka (Rx = ∞ Ω): Semua arus (1.00 mA) melalui Rm dan jarum bergerak penuh ke kanan (∞ Ω).';
      if (rxVal === 0)
        return 'Suis S ON & prob dipintaskan (Rx = 0 Ω): Arus dipintas melalui Rx (Im = 0 mA), jarum kembali ke paling kiri (0 Ω).';
      return `Ujian manual Rx = ${formatRx(
        rxVal
      )}: Arus terbahagi selari — Im = ${meterCurrentMa.toFixed(
        2
      )} mA melalui Rm dan ${rxCurrentMa.toFixed(2)} mA melalui Rx.`;
    }
  })();

  return (
    <div className="grid lg:grid-cols-12 gap-4 items-stretch">
      {/* LEFT 7 COLS: Authentic Analog Multimeter + Animated Probes + Live Schematic */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="rounded-2xl bg-slate-900 border border-slate-700 p-3.5 shadow-sm text-white">
          {/* Top Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800 text-[11px] font-mono">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPoweredOn ? 'bg-emerald-400' : 'bg-rose-500'
                }`}
              />
              <span className="font-bold text-slate-200">
                JULAT: {isSeries ? (range === 'OFF' ? 'OFF' : `Ω ${SERIES_RANGE_META[range].label}`) : range === 'OFF' ? 'OFF (Suis S)' : 'ON (Pirau)'}
              </span>
            </div>
            <div className="flex items-center gap-3 tabular-nums">
              <span className="text-teal-300">Im = {meterCurrentMa.toFixed(2)} mA</span>
              <span className="text-amber-300">Rx = {formatRx(rxVal)}</span>
            </div>
          </div>

          {/* Main Visual Stage: Large Analog Scale (Left) + Rotary Dial & Probes/Circuit (Right) */}
          <div className="grid sm:grid-cols-12 gap-3 items-center">
            {/* AUTHENTIC ANALOG MULTIMETER FACE */}
            <div className="sm:col-span-7 rounded-xl bg-[#FAFBFE] text-slate-900 p-2.5 border-2 border-slate-600 shadow-inner">
              <svg viewBox="0 0 320 190" className="w-full h-auto select-none">
                {/* Scale plate background */}
                <rect x="4" y="4" width="312" height="182" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />

                {/* Top Green Ohm Arc */}
                <path
                  d="M 32 146 A 128 128 0 0 1 288 146"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* Anti-parallax mirror band */}
                <path
                  d="M 52 146 A 108 108 0 0 1 268 146"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="8"
                  opacity="0.7"
                />
                <path
                  d="M 52 146 A 108 108 0 0 1 268 146"
                  fill="none"
                  stroke="#F8FAFC"
                  strokeWidth="2.5"
                  strokeDasharray="12 10"
                />

                {/* Secondary Linear Scale Arc (DCV/DCmA reference) */}
                <path
                  d="M 68 146 A 92 92 0 0 1 252 146"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.6"
                />

                {/* Fine sub-ticks along Ohm Arc */}
                {Array.from({ length: 21 }).map((_, idx) => {
                  const d = idx / 20;
                  const deg = -54 + d * 108;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const cx = 160;
                  const cy = 158;
                  return (
                    <line
                      key={`sub-${idx}`}
                      x1={cx + Math.cos(rad) * 123}
                      y1={cy + Math.sin(rad) * 123}
                      x2={cx + Math.cos(rad) * 128}
                      y2={cy + Math.sin(rad) * 128}
                      stroke="#94A3B8"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Nonlinear Ohm Scale Major Ticks */}
                {ohmScaleTicks.map((tick) => {
                  const deg = -54 + tick.d * 108;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const cx = 160;
                  const cy = 158;
                  const x1 = cx + Math.cos(rad) * 119;
                  const y1 = cy + Math.sin(rad) * 119;
                  const x2 = cx + Math.cos(rad) * 132;
                  const y2 = cy + Math.sin(rad) * 132;
                  const lx = cx + Math.cos(rad) * 144;
                  const ly = cy + Math.sin(rad) * 144;

                  return (
                    <g key={tick.label}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={tick.label === '0 Ω' ? '#059669' : '#0F172A'}
                        strokeWidth={tick.label === '0 Ω' || tick.label === '∞' ? '2.4' : '1.6'}
                      />
                      <text
                        x={lx}
                        y={ly + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="800"
                        fill={
                          tick.label === '0 Ω'
                            ? '#059669'
                            : tick.label === '∞'
                            ? '#DC2626'
                            : '#0F172A'
                        }
                      >
                        {tick.label}
                      </text>
                    </g>
                  );
                })}

                {/* Secondary Linear Scale Ticks (0 - 50) */}
                {linearTicks.map((val) => {
                  const d = val / 50;
                  const deg = -54 + d * 108;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const cx = 160;
                  const cy = 158;
                  const x1 = cx + Math.cos(rad) * 86;
                  const y1 = cy + Math.sin(rad) * 86;
                  const x2 = cx + Math.cos(rad) * 93;
                  const y2 = cy + Math.sin(rad) * 93;
                  const lx = cx + Math.cos(rad) * 77;
                  const ly = cy + Math.sin(rad) * 77;
                  return (
                    <g key={`lin-${val}`}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth="1.2" />
                      <text
                        x={lx}
                        y={ly + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="monospace"
                        fill="#64748B"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Dial markings */}
                <text x="48" y="42" fontSize="11" fontWeight="800" fill="#059669" fontFamily="monospace">
                  Ω
                </text>
                <text x="160" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                  SKALA ANALOG (GBMK)
                </text>
                <text x="160" y="126" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#64748B">
                  {isSeries ? '20kΩ/V · SKALA TERBALIK' : 'METER PIRAU · SKALA NORMAL'}
                </text>

                {/* Real-time rAF Physics Needle + subtle mirror reflection */}
                <g transform={`rotate(${needleAngle} 160 158)`}>
                  {/* Subtle shadow on mirror */}
                  <line
                    x1="162"
                    y1="158"
                    x2="162"
                    y2="34"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                    opacity="0.35"
                  />
                  {/* Real Red Analog Needle */}
                  <line
                    x1="160"
                    y1="158"
                    x2="160"
                    y2="29"
                    stroke="#DC2626"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {/* Counterweight tail */}
                  <line
                    x1="160"
                    y1="158"
                    x2="160"
                    y2="173"
                    stroke="#0F172A"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </g>

                {/* Mechanical Zero Screw / Pivot */}
                <circle cx="160" cy="158" r="9" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="155" y1="158" x2="165" y2="158" stroke="#CBD5E1" strokeWidth="1.5" />
              </svg>

              {/* Rotary Selector Dial + 0 Ω ADJ Strip right beneath the analog scale */}
              <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {/* Visual Rotary Range Knob */}
                  <svg viewBox="0 0 56 56" className="w-11 h-11 shrink-0">
                    <circle cx="28" cy="28" r="24" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                    <g
                      style={{
                        transform: `rotate(${dialAngle}deg)`,
                        transformOrigin: '28px 28px',
                        transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <rect x="25" y="7" width="6" height="22" rx="3" fill="#F59E0B" />
                    </g>
                    <circle cx="28" cy="28" r="5" fill="#94A3B8" />
                  </svg>
                  <div>
                    <p className="text-[10px] font-mono text-slate-500">SUIS PEMILIH JULAT</p>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {(isSeries
                        ? (['OFF', 'x1', 'x10', 'x100', 'x1k'] as SeriesRange[])
                        : (['OFF', 'x1'] as SeriesRange[])
                      ).map((r) => {
                        const active = range === r;
                        const label = isSeries
                          ? r === 'OFF'
                            ? 'OFF'
                            : SERIES_RANGE_META[r].label
                          : r === 'OFF'
                          ? 'OFF'
                          : 'ON';
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              setIsAutoDemo(false);
                              setSelectedScenarioId('custom');
                              setRange(r);
                              if (!isSeries) setActivePart('S');
                            }}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-colors ${
                              active
                                ? r === 'OFF'
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-indigo-600 text-white'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {/* Live Rotating 0 Ω ADJ Knob (Series Mode) */}
                  {isSeries && (
                    <div className="flex flex-col items-center shrink-0 pl-1 border-l border-slate-200">
                      <svg viewBox="0 0 42 42" className="w-9 h-9">
                        {needsZeroCalibration && (
                          <circle
                            cx="21"
                            cy="21"
                            r="19"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth="2"
                            strokeDasharray="3 2"
                          />
                        )}
                        <circle
                          cx="21"
                          cy="21"
                          r="15"
                          fill="#0F172A"
                          stroke={
                            zeroCalibratedOk
                              ? '#10B981'
                              : needsZeroCalibration
                              ? '#F59E0B'
                              : '#64748B'
                          }
                          strokeWidth="2"
                        />
                        <g
                          style={{
                            transform: `rotate(${(r2Adjust - 50) * 2.6}deg)`,
                            transformOrigin: '21px 21px',
                            transition: 'transform 160ms ease-out',
                          }}
                        >
                          <line
                            x1="21"
                            y1="21"
                            x2="21"
                            y2="8"
                            stroke="#F59E0B"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </g>
                        <circle cx="21" cy="21" r="3.5" fill="#CBD5E1" />
                      </svg>
                      <span className="text-[8.5px] font-mono font-bold text-slate-600 leading-none">
                        0Ω ADJ
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Short / Unshort Probes Button */}
                <button
                  type="button"
                  onClick={toggleShortProbes}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                    rxVal === 0 && isPoweredOn
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                  }`}
                >
                  {rxVal === 0 && isPoweredOn ? (
                    <>
                      <Unlink2 className="w-3.5 h-3.5" />
                      <span>Buka Prob</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Pintaskan Prob</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* RIGHT PANEL INSIDE STAGE: Live Probes + Animated Circuit Schematic */}
            <div className="sm:col-span-5 rounded-xl bg-white text-slate-900 p-2.5 border border-slate-600 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="font-bold text-slate-600">LITAR &amp; PROB PENGUJI</span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    circuitHasCurrent ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  {circuitHasCurrent ? 'Mengalir' : '0 mA'}
                </span>
              </div>

              {/* Animated Probe Contact + Live Circuit SVG */}
              <svg viewBox="0 0 240 200" className="w-full h-auto select-none">
                {/* Circuit Top Half */}
                <path
                  d="M 24 44 L 24 22 L 216 22 L 216 112 L 24 112 L 24 90"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="3"
                />
                {circuitHasCurrent && (
                  <path
                    d="M 24 44 L 24 22 L 216 22 L 216 112 L 24 112 L 24 90"
                    fill="none"
                    stroke={isSeries ? '#4F46E5' : '#0D9488'}
                    strokeWidth="2.8"
                    strokeDasharray="6 6"
                    strokeDashoffset={-flowTick}
                  />
                )}

                {/* Battery E */}
                <line x1="12" y1="62" x2="36" y2="62" stroke="#0F172A" strokeWidth="3" />
                <line x1="17" y1="71" x2="31" y2="71" stroke="#0F172A" strokeWidth="2" />
                <line x1="24" y1="44" x2="24" y2="62" stroke="#0F172A" strokeWidth="2" />
                <line x1="24" y1="71" x2="24" y2="90" stroke="#0F172A" strokeWidth="2" />
                <text x="6" y="59" fontSize="9" fontWeight="700" fill="#DC2626">
                  +
                </text>
                <text x="6" y="84" fontSize="9" fontFamily="monospace" fontWeight="700" fill={batteryLow ? '#D97706' : '#0F172A'}>
                  E
                </text>

                {/* Switch S (visible ON/OFF for both, representing range OFF/ON) */}
                <g
                  onClick={() => {
                    setIsAutoDemo(false);
                    setSelectedScenarioId('custom');
                    setRange((r) => (r === 'OFF' ? (isSeries ? 'x100' : 'x1') : 'OFF'));
                    setActivePart('S');
                  }}
                  className="cursor-pointer"
                >
                  <rect x="40" y="10" width="32" height="24" fill="#FFFFFF" />
                  <circle cx="44" cy="22" r="3" fill="#0F172A" />
                  <circle cx="68" cy="22" r="3" fill="#0F172A" />
                  <line
                    x1="44"
                    y1="22"
                    x2={isPoweredOn ? '68' : '64'}
                    y2={isPoweredOn ? '22' : '9'}
                    stroke={isPoweredOn ? '#059669' : '#DC2626'}
                    strokeWidth="2.6"
                  />
                  <text
                    x="56"
                    y="40"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill={isPoweredOn ? '#059669' : '#DC2626'}
                  >
                    {isPoweredOn ? 'ON' : 'OFF'}
                  </text>
                </g>

                {/* R1 */}
                <g onClick={() => setActivePart('R1')} className="cursor-pointer">
                  <rect
                    x="80"
                    y="11"
                    width="34"
                    height="22"
                    rx="4"
                    fill={activePart === 'R1' ? '#4F46E5' : '#EEF2FF'}
                    stroke="#4F46E5"
                    strokeWidth="1.8"
                  />
                  <text
                    x="97"
                    y="25"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="10"
                    fontWeight="700"
                    fill={activePart === 'R1' ? '#FFFFFF' : '#3730A3'}
                  >
                    R1
                  </text>
                </g>

                {/* R2 */}
                <g onClick={() => setActivePart('R2')} className="cursor-pointer">
                  <rect
                    x="122"
                    y="11"
                    width="34"
                    height="22"
                    rx="4"
                    fill={activePart === 'R2' ? '#D97706' : '#FEF3C7'}
                    stroke="#D97706"
                    strokeWidth="1.8"
                  />
                  <text
                    x="139"
                    y="25"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="10"
                    fontWeight="700"
                    fill={activePart === 'R2' ? '#FFFFFF' : '#92400E'}
                  >
                    R2
                  </text>
                </g>

                {/* Rm */}
                <g onClick={() => setActivePart('Rm')} className="cursor-pointer">
                  <circle
                    cx="186"
                    cy="22"
                    r="15"
                    fill={activePart === 'Rm' ? '#0D9488' : '#F0FDFA'}
                    stroke="#0D9488"
                    strokeWidth="2"
                  />
                  <text
                    x="186"
                    y="26"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="10"
                    fontWeight="700"
                    fill={activePart === 'Rm' ? '#FFFFFF' : '#115E59'}
                  >
                    Rm
                  </text>
                </g>

                {/* Bottom Test Bench: Realistic Handheld Red & Black Probes + Authentic Axial Resistor */}
                <rect x="34" y="96" width="172" height="32" fill="#FFFFFF" />
                <circle cx="48" cy="112" r="4.5" fill="#DC2626" />
                <circle cx="192" cy="112" r="4.5" fill="#0F172A" />

                {/* Authentic Horizontal 4-Band Axial Carbon-Film Resistor (when measuring Rx) */}
                {probeStateTarget === 2 && (
                  <g
                    transform="translate(120, 158)"
                    onClick={() => setActivePart('Rx')}
                    className="cursor-pointer"
                  >
                    {/* Left & Right silver axial metal leads */}
                    <line x1="-42" y1="0" x2="-22" y2="0" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                    <line x1="22" y1="0" x2="42" y2="0" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="-38" cy="0" r="3" fill="#64748B" />
                    <circle cx="38" cy="0" r="3" fill="#64748B" />
                    {/* Ceramic dumbbell resistor body */}
                    <path
                      d="M -22 -10 C -26 -10, -26 10, -22 10 L -12 10 C -9 7.5, 9 7.5, 12 10 L 22 10 C 26 10, 26 -10, 22 -10 L 12 -10 C 9 -7.5, -9 -7.5, -12 -10 Z"
                      fill="#F3D59B"
                      stroke="#B45309"
                      strokeWidth="1.5"
                    />
                    {/* Top specular highlight */}
                    <line x1="-19" y1="-5.5" x2="19" y2="-5.5" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
                    {/* 4-Band color code */}
                    <rect x="-17" y="-9.2" width="3.8" height="18.4" rx="0.8" fill="#DC2626" />
                    <rect x="-8" y="-7.8" width="3.8" height="15.6" rx="0.8" fill="#0F172A" />
                    <rect x="2" y="-7.8" width="3.8" height="15.6" rx="0.8" fill="#DC2626" />
                    <rect x="13" y="-9.2" width="3.4" height="18.4" rx="0.8" fill="#D97706" />

                    <text
                      x="0"
                      y="27"
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontSize="9.5"
                      fontWeight="800"
                      fill="#3730A3"
                    >
                      Rx = {formatRx(rxVal)} ({isSeries ? 'Siri' : 'Selari Rm'})
                    </text>
                  </g>
                )}

                {/* Flexible Cables from Sockets to Real Probe Handles */}
                <path
                  d={
                    probeStateTarget === 1
                      ? 'M 48 112 C 42 146, 56 164, 72 158'
                      : probeStateTarget === 2
                      ? 'M 48 112 C 34 140, 34 156, 36 158'
                      : 'M 48 112 C 34 140, 32 156, 36 160'
                  }
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d={
                    probeStateTarget === 1
                      ? 'M 192 112 C 198 146, 184 164, 168 158'
                      : probeStateTarget === 2
                      ? 'M 192 112 C 206 140, 206 156, 204 158'
                      : 'M 192 112 C 206 140, 208 156, 204 160'
                  }
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {/* Red Handheld Probe Head (tip points right toward center) */}
                <g
                  style={{
                    transform: `translate(${
                      probeStateTarget === 1 ? 119 : probeStateTarget === 2 ? 82 : 84
                    }px, ${probeStateTarget === 1 ? 156 : 158}px)`,
                    transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Stainless-steel probe tip */}
                  <polygon points="0,0 -13,-2 -13,2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
                  {/* Red nose + finger guard + handle */}
                  <polygon points="-12,-2.2 -19,-4.2 -19,4.2 -12,2.2" fill="#DC2626" stroke="#991B1B" strokeWidth="0.8" />
                  <rect x="-22" y="-6.5" width="3.5" height="13" rx="1.4" fill="#DC2626" stroke="#991B1B" strokeWidth="0.8" />
                  <rect x="-46" y="-4.5" width="24" height="9" rx="3" fill="#DC2626" stroke="#991B1B" strokeWidth="0.8" />
                  <line x1="-29" y1="-2.5" x2="-29" y2="2.5" stroke="#FCA5A5" strokeWidth="1" />
                  <line x1="-35" y1="-2.5" x2="-35" y2="2.5" stroke="#FCA5A5" strokeWidth="1" />
                  <rect x="-51" y="-2.5" width="5" height="5" rx="1" fill="#334155" />
                </g>

                {/* Black Handheld Probe Head (tip points left toward center) */}
                <g
                  style={{
                    transform: `translate(${
                      probeStateTarget === 1 ? 121 : probeStateTarget === 2 ? 158 : 156
                    }px, ${probeStateTarget === 1 ? 156 : 158}px)`,
                    transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Stainless-steel probe tip */}
                  <polygon points="0,0 13,-2 13,2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
                  {/* Black nose + finger guard + handle */}
                  <polygon points="12,-2.2 19,-4.2 19,4.2 12,2.2" fill="#1E293B" stroke="#0F172A" strokeWidth="0.8" />
                  <rect x="18.5" y="-6.5" width="3.5" height="13" rx="1.4" fill="#1E293B" stroke="#0F172A" strokeWidth="0.8" />
                  <rect x="22" y="-4.5" width="24" height="9" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="0.8" />
                  <line x1="29" y1="-2.5" x2="29" y2="2.5" stroke="#64748B" strokeWidth="1" />
                  <line x1="35" y1="-2.5" x2="35" y2="2.5" stroke="#64748B" strokeWidth="1" />
                  <rect x="46" y="-2.5" width="5" height="5" rx="1" fill="#334155" />
                </g>

                {/* Contact visual state */}
                {probeStateTarget === 1 && (
                  <g>
                    <circle
                      cx="120"
                      cy="156"
                      r={isPoweredOn ? '10' : '6'}
                      fill="#F59E0B"
                      opacity={isPoweredOn ? '0.35' : '0.2'}
                    />
                    <circle cx="120" cy="156" r="4" fill="#F59E0B" />
                    <text
                      x="120"
                      y="186"
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontSize="9.5"
                      fontWeight="800"
                      fill="#059669"
                    >
                      PROB DIPINTASKAN (0 Ω)
                    </text>
                  </g>
                )}

                {probeStateTarget === 0 && (
                  <g>
                    <text
                      x="120"
                      y="162"
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#DC2626"
                    >
                      TERBUKA (∞ Ω)
                    </text>
                    <text
                      x="120"
                      y="186"
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontSize="8.5"
                      fill="#64748B"
                    >
                      {isPoweredOn ? 'Klik "Pintaskan Prob"' : 'Julat masih OFF'}
                    </text>
                  </g>
                )}

                <text x="120" y="76" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#64748B">
                  {isSeries ? 'Susunan Siri: E → R1 → R2 → Rm → Rx' : 'Susunan Pirau: Rx selari Rm'}
                </text>
              </svg>

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                <span>Klik R1 / R2 / Rm pada litar</span>
                <span className="font-bold text-indigo-700">{activePart}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Feedback Statement */}
        <div
          className={`rounded-xl p-3 border text-xs sm:text-sm leading-relaxed ${
            zeroCalibratedOk
              ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200'
              : needsZeroCalibration
              ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
              : 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-200/80 dark:border-indigo-900 text-slate-800 dark:text-slate-100'
          }`}
        >
          <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-0.5">
            Tindak Balas Jarum &amp; Litar
          </p>
          <p>{dynamicStatement}</p>
        </div>

        {/* Manual Controls Strip */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 p-3 grid sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <label htmlFor="ohm-rx-slider" className="font-semibold text-slate-700 dark:text-slate-200">
                Uji Nilai Rx (Manual)
              </label>
              <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                {formatRx(rxVal)}
              </span>
            </div>
            <input
              id="ohm-rx-slider"
              type="range"
              min={0}
              max={100}
              value={sliderValue}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>0 Ω (Pintas)</span>
              <span>Sederhana</span>
              <span>∞ Ω (Terbuka)</span>
            </div>
          </div>

          {isSeries ? (
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="ohm-r2-slider" className="font-semibold text-slate-700 dark:text-slate-200">
                  Tombol R2 (0 Ω ADJ)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoDemo(false);
                    setBatteryLow((b) => !b);
                    setActivePart('R2');
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
                    batteryLow
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 text-amber-800 dark:text-amber-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {batteryLow ? 'Bateri 2.4V' : 'Bateri 3.0V'}
                </button>
              </div>
              <input
                id="ohm-r2-slider"
                type="range"
                min={0}
                max={100}
                value={r2Adjust}
                onChange={(e) => {
                  setIsAutoDemo(false);
                  setR2Adjust(Number(e.target.value));
                  setActivePart('R2');
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>Kurang</span>
                <span>Laras tepat 0 Ω</span>
                <span>Maks</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Suis Bateri Dalaman (S)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mesti OFF apabila tidak mengukur.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAutoDemo(false);
                  setSelectedScenarioId('custom');
                  setRange((r) => (r === 'OFF' ? 'x1' : 'OFF'));
                  setActivePart('S');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isPoweredOn
                    ? 'bg-teal-600 hover:bg-teal-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {isPoweredOn ? 'Suis S: ON' : 'Suis S: OFF'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT 5 COLS: Sequential Statement Triggers + R1/R2/Rm Explainer */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-3">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">
              Urutan Penyataan (Klik / Main Auto)
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!isAutoDemo) {
                    applyScenario(scenarios[0]);
                    setIsAutoDemo(true);
                  } else {
                    setIsAutoDemo(false);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                {isAutoDemo ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isAutoDemo ? 'Jeda' : 'Main Auto'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAutoDemo(false);
                  applyScenario(scenarios[0]);
                }}
                className="p-1 rounded-lg text-slate-500 hover:text-indigo-600 dark:text-slate-400"
                title="Set semula ke OFF"
                aria-label="Set semula ke OFF"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {scenarios.map((scen, idx) => {
              const active = selectedScenarioId === scen.id;
              return (
                <button
                  key={scen.id}
                  type="button"
                  onClick={() => {
                    setIsAutoDemo(false);
                    applyScenario(scen);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold shrink-0 ${
                        active ? 'text-indigo-200' : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {scen.label}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono shrink-0 ${
                      active ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {scen.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Highlighted Component Details (R1 / R2 / Rm / Rx / S) */}
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['R1', 'R2', 'Rm', ...(isSeries ? ['Rx'] : ['Rx', 'S'])] as Array<
              'R1' | 'R2' | 'Rm' | 'Rx' | 'S'
            >).map((part) => (
              <button
                key={part}
                type="button"
                onClick={() => setActivePart(part)}
                className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold transition-colors ${
                  activePart === part
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {part}
              </button>
            ))}
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {PART_INFO[activePart].title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              {PART_INFO[activePart].detail}
            </p>
          </div>
        </div>

        {/* Safety Note */}
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-800 px-3 py-2 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Amaran (Seksyen 1.3):</strong> Matikan bekalan kuasa litar sebelum ukur Ω dan pulangkan julat ke <strong>OFF</strong> selepas selesai.
          </span>
        </div>
      </div>
    </div>
  );
};
