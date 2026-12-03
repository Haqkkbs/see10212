import React, { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAnalogNeedle } from '../hooks/useAnalogNeedle';

type RangeCategory = 'DCV' | 'ACV' | 'OHM' | 'DCmA';
type LinearScaleMax = 10 | 50 | 250;

interface MultimeterRangeOption {
  id: string;
  category: RangeCategory;
  shortLabel: string;
  dropdownLabel: string;
  rangeValue: number;
  unit: string;
  defaultScale: LinearScaleMax;
  angle: number; // degrees, 0 = 12 o'clock, clockwise positive
}

const MULTIMETER_RANGES: MultimeterRangeOption[] = [
  // DCV (Top-Left sector, 6 stops, step 17°)
  { id: 'dcv-0.25', category: 'DCV', shortLabel: '0.25', dropdownLabel: 'DCV 0.25 V (Skala 0–250)', rangeValue: 0.25, unit: 'V', defaultScale: 250, angle: -96 },
  { id: 'dcv-2.5', category: 'DCV', shortLabel: '2.5', dropdownLabel: 'DCV 2.5 V (Skala 0–250)', rangeValue: 2.5, unit: 'V', defaultScale: 250, angle: -79 },
  { id: 'dcv-10', category: 'DCV', shortLabel: '10', dropdownLabel: 'DCV 10 V (Skala 0–10)', rangeValue: 10, unit: 'V', defaultScale: 10, angle: -62 },
  { id: 'dcv-50', category: 'DCV', shortLabel: '50', dropdownLabel: 'DCV 50 V (Skala 0–50)', rangeValue: 50, unit: 'V', defaultScale: 50, angle: -45 },
  { id: 'dcv-250', category: 'DCV', shortLabel: '250', dropdownLabel: 'DCV 250 V (Skala 0–250)', rangeValue: 250, unit: 'V', defaultScale: 250, angle: -28 },
  { id: 'dcv-1000', category: 'DCV', shortLabel: '1000', dropdownLabel: 'DCV 1000 V (Skala 0–10)', rangeValue: 1000, unit: 'V', defaultScale: 10, angle: -11 },

  // ACV (Top-Right sector, 4 stops, step 17°)
  { id: 'acv-1000', category: 'ACV', shortLabel: '1000', dropdownLabel: 'ACV 1000 V~ (Skala 0–10)', rangeValue: 1000, unit: 'V~', defaultScale: 10, angle: 11 },
  { id: 'acv-250', category: 'ACV', shortLabel: '250', dropdownLabel: 'ACV 250 V~ (Skala 0–250)', rangeValue: 250, unit: 'V~', defaultScale: 250, angle: 28 },
  { id: 'acv-50', category: 'ACV', shortLabel: '50', dropdownLabel: 'ACV 50 V~ (Skala 0–50)', rangeValue: 50, unit: 'V~', defaultScale: 50, angle: 45 },
  { id: 'acv-10', category: 'ACV', shortLabel: '10', dropdownLabel: 'ACV 10 V~ (Skala 0–10)', rangeValue: 10, unit: 'V~', defaultScale: 10, angle: 62 },

  // OHM (Bottom-Right sector, 5 stops, step 17°)
  { id: 'ohm-10k', category: 'OHM', shortLabel: '×10k', dropdownLabel: 'Ω ×10k (Skala Ohm)', rangeValue: 10000, unit: 'Ω', defaultScale: 50, angle: 84 },
  { id: 'ohm-1k', category: 'OHM', shortLabel: '×1k', dropdownLabel: 'Ω ×1k (Skala Ohm)', rangeValue: 1000, unit: 'Ω', defaultScale: 50, angle: 101 },
  { id: 'ohm-100', category: 'OHM', shortLabel: '×100', dropdownLabel: 'Ω ×100 (Skala Ohm)', rangeValue: 100, unit: 'Ω', defaultScale: 50, angle: 118 },
  { id: 'ohm-10', category: 'OHM', shortLabel: '×10', dropdownLabel: 'Ω ×10 (Skala Ohm)', rangeValue: 10, unit: 'Ω', defaultScale: 50, angle: 135 },
  { id: 'ohm-1', category: 'OHM', shortLabel: '×1', dropdownLabel: 'Ω ×1 (Skala Ohm)', rangeValue: 1, unit: 'Ω', defaultScale: 50, angle: 152 },

  // DCmA (Bottom-Left sector, 5 stops, step 17°)
  { id: 'dcma-250', category: 'DCmA', shortLabel: '250m', dropdownLabel: 'DCmA 250 mA (Skala 0–250)', rangeValue: 250, unit: 'mA', defaultScale: 250, angle: 174 },
  { id: 'dcma-25', category: 'DCmA', shortLabel: '25m', dropdownLabel: 'DCmA 25 mA (Skala 0–250)', rangeValue: 25, unit: 'mA', defaultScale: 250, angle: 191 },
  { id: 'dcma-5', category: 'DCmA', shortLabel: '5m', dropdownLabel: 'DCmA 5 mA (Skala 0–50 · Nota)', rangeValue: 5, unit: 'mA', defaultScale: 50, angle: 208 },
  { id: 'dcma-2.5', category: 'DCmA', shortLabel: '2.5m', dropdownLabel: 'DCmA 2.5 mA (Skala 0–250)', rangeValue: 2.5, unit: 'mA', defaultScale: 250, angle: 225 },
  { id: 'dcma-50u', category: 'DCmA', shortLabel: '50μ', dropdownLabel: 'DCmA 50 μA (Skala 0–50)', rangeValue: 50, unit: 'μA', defaultScale: 50, angle: 242 },
];

const CATEGORY_STYLE: Record<
  RangeCategory,
  { color: string; stroke: string; badgeText: string; name: string }
> = {
  DCV: { color: '#38BDF8', stroke: '#4F46E5', badgeText: 'DCV', name: 'Voltan AT' },
  ACV: { color: '#F87171', stroke: '#DC2626', badgeText: 'ACV', name: 'Voltan AU' },
  OHM: { color: '#FBBF24', stroke: '#D97706', badgeText: 'Ω', name: 'Rintangan' },
  DCmA: { color: '#2DD4BF', stroke: '#0D9488', badgeText: 'DCmA', name: 'Arus AT' },
};

const OHM_TICKS: Array<{ label: string; value: number | 'inf' }> = [
  { label: '∞', value: 'inf' },
  { label: '200', value: 200 },
  { label: '100', value: 100 },
  { label: '50', value: 50 },
  { label: '20', value: 20 },
  { label: '10', value: 10 },
  { label: '5', value: 5 },
  { label: '2', value: 2 },
  { label: '0', value: 0 },
];

const OHM_MID = 20;

const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

const describeArc = (cx: number, cy: number, r: number, startDeg: number, endDeg: number) => {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
};

const formatResistance = (ohms: number) => {
  if (!Number.isFinite(ohms)) return '∞ Ω';
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2)} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2)} kΩ`;
  return `${ohms.toFixed(1)} Ω`;
};

export const AnalogScaleSelector: React.FC = () => {
  // Default to the exact textbook preset (Section 1.7.3): 44 / 50 × 5 mA = 4.40 mA
  const [selectedRangeId, setSelectedRangeId] = useState<string>('dcma-5');
  const [knobAngle, setKnobAngle] = useState<number>(208);
  const [scaleMax, setScaleMax] = useState<LinearScaleMax>(50);
  const [scaleRead, setScaleRead] = useState<number>(44);
  const [ohmScaleRead, setOhmScaleRead] = useState<number>(20);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);

  const selectedRange = useMemo(
    () => MULTIMETER_RANGES.find((r) => r.id === selectedRangeId) ?? MULTIMETER_RANGES[17],
    [selectedRangeId]
  );

  const isOhmMode = selectedRange.category === 'OHM';
  const activeStyle = CATEGORY_STYLE[selectedRange.category];

  const handleSelectRange = (nextId: string) => {
    const next = MULTIMETER_RANGES.find((r) => r.id === nextId);
    if (!next) return;

    // Shortest-path rotation so the physical rotary dial never spins 340° awkwardly
    setKnobAngle((prev) => {
      const delta = ((next.angle - prev + 540) % 360) - 180;
      return prev + delta;
    });

    if (next.category !== 'OHM') {
      const currentFrac = scaleMax > 0 ? Math.max(0, Math.min(1, scaleRead / scaleMax)) : 0.5;
      const nextScale = next.defaultScale;
      const nextRead = Math.round(currentFrac * nextScale * 2) / 2;
      setScaleMax(nextScale);
      setScaleRead(nextRead);
    }

    setSelectedRangeId(next.id);
    setShowAnswer(false);
  };

  const handleScaleMaxChange = (nextScale: LinearScaleMax) => {
    const frac = scaleMax > 0 ? Math.max(0, Math.min(1, scaleRead / scaleMax)) : 0.5;
    setScaleMax(nextScale);
    setScaleRead(Math.round(frac * nextScale * 2) / 2);
    setShowAnswer(false);
  };

  const handlePresetNote = () => {
    const target = MULTIMETER_RANGES.find((r) => r.id === 'dcma-5')!;
    setKnobAngle((prev) => {
      const delta = ((target.angle - prev + 540) % 360) - 180;
      return prev + delta;
    });
    setSelectedRangeId('dcma-5');
    setScaleMax(50);
    setScaleRead(44);
    setShowAnswer(false);
  };

  // Compute needle deflection fraction (0 = left, 1 = right)
  const targetFraction = isOhmMode
    ? OHM_MID / (OHM_MID + Math.max(0, ohmScaleRead))
    : scaleMax > 0
    ? Math.max(0, Math.min(1, scaleRead / scaleMax))
    : 0;

  const targetNeedleDeg = -46 + targetFraction * 92;
  const smoothNeedleDeg = useAnalogNeedle(targetNeedleDeg, { wn: 14, zeta: 0.72 });

  // Actual reading calculation
  const actualLinear = scaleMax > 0 ? (scaleRead / scaleMax) * selectedRange.rangeValue : 0;
  const actualOhm = ohmScaleRead * selectedRange.rangeValue;

  const formattedReading = isOhmMode
    ? formatResistance(actualOhm)
    : `${actualLinear.toFixed(selectedRange.rangeValue < 1 ? 3 : 2)} ${selectedRange.unit}`;

  // Grouped ranges for standard <select> dropdown
  const groupedRanges: Array<{ key: RangeCategory; label: string; items: MultimeterRangeOption[] }> = [
    { key: 'DCV', label: 'DCV — Voltan Arus Terus (V)', items: MULTIMETER_RANGES.filter((r) => r.category === 'DCV') },
    { key: 'DCmA', label: 'DCmA — Arus Terus (mA / μA)', items: MULTIMETER_RANGES.filter((r) => r.category === 'DCmA') },
    { key: 'ACV', label: 'ACV — Voltan Arus Ulang-Alik (V~)', items: MULTIMETER_RANGES.filter((r) => r.category === 'ACV') },
    { key: 'OHM', label: 'Ω — Rintangan (Ohm)', items: MULTIMETER_RANGES.filter((r) => r.category === 'OHM') },
  ];

  // Meter arc geometry
  const mCx = 160;
  const mCy = 152;
  const ohmR = 128;
  const scale250R = 104;
  const scale50R = 86;
  const scale10R = 68;

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-2.5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
            Bacaan Skala &amp; Pemilih Multimeter Analog (1.7.2)
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pilih julat daripada senarai atau klik terus pada tombol pemilih multimeter.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePresetNote}
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
        >
          Preset: 44/50 × 5 mA
        </button>
      </div>

      {/* Main Two-Column Instrument Deck: Left = Analog Scale + Slider, Right = Dropdown + Rotary Selector Dial */}
      <div className="grid md:grid-cols-12 gap-3 items-center">
        {/* Left: Multi-Scale Analog Meter Face + Slider */}
        <div className="md:col-span-7 flex flex-col gap-2">
          <div className="rounded-xl bg-slate-900 p-1.5 border border-slate-700 shadow-inner">
            <svg viewBox="0 0 320 156" className="w-full h-auto select-none">
              <defs>
                <linearGradient id="meterPaperBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF8" />
                  <stop offset="100%" stopColor="#F1F5F9" />
                </linearGradient>
                <linearGradient id="mirrorStrip" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#CBD5E1" />
                  <stop offset="50%" stopColor="#F8FAFC" />
                  <stop offset="100%" stopColor="#94A3B8" />
                </linearGradient>
              </defs>

              {/* Meter window */}
              <rect x="6" y="6" width="308" height="144" rx="10" fill="url(#meterPaperBg)" stroke="#475569" strokeWidth="1.5" />

              {/* Anti-parallax mirror band */}
              <path
                d={describeArc(mCx, mCy, 116, -46, 46)}
                fill="none"
                stroke="url(#mirrorStrip)"
                strokeWidth="7"
                opacity="0.7"
              />

              {/* 1. OHM SCALE ARC (Top, Non-linear: ∞ left -> 0 right) */}
              <path
                d={describeArc(mCx, mCy, ohmR, -46, 46)}
                fill="none"
                stroke={isOhmMode ? '#D97706' : '#94A3B8'}
                strokeWidth={isOhmMode ? 2.4 : 1.1}
                opacity={isOhmMode ? 1 : 0.45}
              />
              {OHM_TICKS.map((tick) => {
                const frac = tick.value === 'inf' ? 0 : OHM_MID / (OHM_MID + tick.value);
                const deg = -46 + frac * 92;
                const p1 = polarToCartesian(mCx, mCy, ohmR - 3, deg);
                const p2 = polarToCartesian(mCx, mCy, ohmR + 4, deg);
                const pt = polarToCartesian(mCx, mCy, ohmR + 12, deg);
                return (
                  <g key={tick.label} opacity={isOhmMode ? 1 : 0.42}>
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={isOhmMode ? '#B45309' : '#64748B'}
                      strokeWidth={isOhmMode ? 1.5 : 1}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 2.5}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontFamily="monospace"
                      fontWeight={isOhmMode ? '800' : '600'}
                      fill={isOhmMode ? '#92400E' : '#64748B'}
                    >
                      {tick.label}
                    </text>
                  </g>
                );
              })}
              <text
                x="266"
                y="42"
                fontSize="8.5"
                fontFamily="monospace"
                fontWeight="800"
                fill={isOhmMode ? '#D97706' : '#94A3B8'}
              >
                Ω
              </text>

              {/* 2. LINEAR SCALE 0–250 */}
              {(() => {
                const active = !isOhmMode && scaleMax === 250;
                const strokeCol = active ? activeStyle.stroke : '#94A3B8';
                return (
                  <g opacity={active ? 1 : 0.35}>
                    <path
                      d={describeArc(mCx, mCy, scale250R, -46, 46)}
                      fill="none"
                      stroke={strokeCol}
                      strokeWidth={active ? 2.4 : 1}
                    />
                    {[0, 50, 100, 150, 200, 250].map((val) => {
                      const deg = -46 + (val / 250) * 92;
                      const p1 = polarToCartesian(mCx, mCy, scale250R - 3, deg);
                      const p2 = polarToCartesian(mCx, mCy, scale250R + 3, deg);
                      const pt = polarToCartesian(mCx, mCy, scale250R + 9.5, deg);
                      return (
                        <g key={val}>
                          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeCol} strokeWidth={active ? 1.4 : 0.9} />
                          <text x={pt.x} y={pt.y + 2.5} textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight={active ? '800' : '600'} fill={active ? '#0F172A' : '#64748B'}>
                            {val}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}

              {/* 3. LINEAR SCALE 0–50 */}
              {(() => {
                const active = !isOhmMode && scaleMax === 50;
                const strokeCol = active ? activeStyle.stroke : '#94A3B8';
                return (
                  <g opacity={active ? 1 : 0.35}>
                    <path
                      d={describeArc(mCx, mCy, scale50R, -46, 46)}
                      fill="none"
                      stroke={strokeCol}
                      strokeWidth={active ? 2.4 : 1}
                    />
                    {[0, 10, 20, 30, 40, 50].map((val) => {
                      const deg = -46 + (val / 50) * 92;
                      const p1 = polarToCartesian(mCx, mCy, scale50R - 3, deg);
                      const p2 = polarToCartesian(mCx, mCy, scale50R + 3, deg);
                      const pt = polarToCartesian(mCx, mCy, scale50R + 9.5, deg);
                      return (
                        <g key={val}>
                          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeCol} strokeWidth={active ? 1.4 : 0.9} />
                          <text x={pt.x} y={pt.y + 2.5} textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight={active ? '800' : '600'} fill={active ? '#0F172A' : '#64748B'}>
                            {val}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}

              {/* 4. LINEAR SCALE 0–10 */}
              {(() => {
                const active = !isOhmMode && scaleMax === 10;
                const strokeCol = active ? activeStyle.stroke : '#94A3B8';
                return (
                  <g opacity={active ? 1 : 0.35}>
                    <path
                      d={describeArc(mCx, mCy, scale10R, -46, 46)}
                      fill="none"
                      stroke={strokeCol}
                      strokeWidth={active ? 2.4 : 1}
                    />
                    {[0, 2, 4, 6, 8, 10].map((val) => {
                      const deg = -46 + (val / 10) * 92;
                      const p1 = polarToCartesian(mCx, mCy, scale10R - 3, deg);
                      const p2 = polarToCartesian(mCx, mCy, scale10R + 3, deg);
                      const pt = polarToCartesian(mCx, mCy, scale10R + 9.5, deg);
                      return (
                        <g key={val}>
                          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeCol} strokeWidth={active ? 1.4 : 0.9} />
                          <text x={pt.x} y={pt.y + 2.5} textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight={active ? '800' : '600'} fill={active ? '#0F172A' : '#64748B'}>
                            {val}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()}

              {/* Scale Mode Label */}
              <text x="20" y="138" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#475569">
                {selectedRange.category} · {selectedRange.shortLabel}
              </text>
              <text x="300" y="138" textAnchor="end" fontSize="8" fontFamily="monospace" fontWeight="700" fill={activeStyle.stroke}>
                {isOhmMode ? 'Skala Ω' : `Skala 0–${scaleMax}`}
              </text>

              {/* Physics-driven Knife-Edge Red Needle */}
              <g transform={`rotate(${smoothNeedleDeg}, ${mCx}, ${mCy})`}>
                <line x1={mCx} y1={mCy} x2={mCx} y2={mCy - 131} stroke="#DC2626" strokeWidth="2.1" strokeLinecap="round" />
                <polygon points={`${mCx - 2},${mCy - 122} ${mCx},${mCy - 134} ${mCx + 2},${mCy - 122}`} fill="#DC2626" />
              </g>

              {/* Pivot Jewel Cap */}
              <circle cx={mCx} cy={mCy} r="10" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <circle cx={mCx} cy={mCy} r="4" fill="#94A3B8" />
            </svg>
          </div>

          {/* Needle Position Slider + Direct Numeric Input */}
          <div className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-8">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <label className="font-medium text-slate-600 dark:text-slate-300">
                  {isOhmMode ? 'Laras Jarum Skala Ω' : `Laras Jarum (0 – ${scaleMax})`}
                </label>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  {isOhmMode ? `${ohmScaleRead} Ω` : `${scaleRead} / ${scaleMax}`}
                </span>
              </div>
              {isOhmMode ? (
                <input
                  type="range"
                  min={0.04}
                  max={1}
                  step={0.01}
                  value={targetFraction}
                  onChange={(e) => {
                    const f = Number(e.target.value);
                    const nextOhm = f >= 0.995 ? 0 : Math.round(((OHM_MID * (1 - f)) / f) * 10) / 10;
                    setOhmScaleRead(Math.max(0, Math.min(500, nextOhm)));
                    setShowAnswer(false);
                  }}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              ) : (
                <input
                  type="range"
                  min={0}
                  max={scaleMax}
                  step={scaleMax === 10 ? 0.2 : scaleMax === 50 ? 0.5 : 1}
                  value={scaleRead}
                  onChange={(e) => {
                    setScaleRead(Number(e.target.value));
                    setShowAnswer(false);
                  }}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              )}
            </div>

            <div className="col-span-4">
              <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                {isOhmMode ? 'Skala Ω' : 'Bacaan'}
              </label>
              <input
                type="number"
                min={0}
                max={isOhmMode ? 500 : scaleMax}
                step={isOhmMode ? 1 : scaleMax === 10 ? 0.5 : 1}
                value={isOhmMode ? ohmScaleRead : scaleRead}
                onChange={(e) => {
                  const v = Math.max(0, Number(e.target.value));
                  if (isOhmMode) setOhmScaleRead(v);
                  else setScaleRead(Math.min(scaleMax, v));
                  setShowAnswer(false);
                }}
                className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs tabular-nums"
              />
            </div>
          </div>

          {/* Standard Dropdown Lists (Range + Scale Row) */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7">
              <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                Julat Standard Multimeter
              </label>
              <select
                value={selectedRangeId}
                onChange={(e) => handleSelectRange(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {groupedRanges.map((group) => (
                  <optgroup key={group.key} label={group.label}>
                    {group.items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.dropdownLabel}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="col-span-5">
              <label className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                Barisan Skala Maks
              </label>
              {isOhmMode ? (
                <div className="px-2 py-1.5 rounded-lg border border-amber-300/70 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-xs font-mono font-semibold text-amber-800 dark:text-amber-300 truncate">
                  Skala Ω (∞←0)
                </div>
              ) : (
                <select
                  value={scaleMax}
                  onChange={(e) => handleScaleMaxChange(Number(e.target.value) as LinearScaleMax)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={10}>0 – 10</option>
                  <option value={50}>0 – 50</option>
                  <option value={250}>0 – 250</option>
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Right: Authentic Clickable Analog Multimeter Rotary Selector Dial */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="w-full max-w-[238px] rounded-2xl bg-slate-900 border-2 border-slate-700 p-1.5 shadow-md">
            <svg viewBox="0 0 280 280" className="w-full h-auto select-none">
              <defs>
                <radialGradient id="dialBezelBg" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0B1120" />
                </radialGradient>
                <radialGradient id="knobBodyGrad" cx="38%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="55%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </radialGradient>
                <linearGradient id="knobBarGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#64748B" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
              </defs>

              {/* Outer Faceplate Circle */}
              <circle cx="140" cy="140" r="134" fill="url(#dialBezelBg)" stroke="#334155" strokeWidth="2.5" />

              {/* 4 Color-Coded Sector Arcs (Just like Sanwa YX-360TRF) */}
              {/* DCV Sector (-96° to -11°) */}
              <path d={describeArc(140, 140, 86, -98, -9)} fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
              {/* ACV Sector (+11° to +62°) */}
              <path d={describeArc(140, 140, 86, 9, 64)} fill="none" stroke="#F87171" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
              {/* OHM Sector (+84° to +152°) */}
              <path d={describeArc(140, 140, 86, 82, 154)} fill="none" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
              {/* DCmA Sector (+174° to +242°) */}
              <path d={describeArc(140, 140, 86, 172, 244)} fill="none" stroke="#2DD4BF" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />

              {/* Outer Quadrant Silkscreen Labels */}
              <text x="26" y="34" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#38BDF8">
                DCV
              </text>
              <text x="254" y="34" textAnchor="end" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#F87171">
                ACV
              </text>
              <text x="256" y="258" textAnchor="end" fontSize="12" fontFamily="monospace" fontWeight="800" fill="#FBBF24">
                Ω
              </text>
              <text x="20" y="258" fontSize="10.5" fontFamily="monospace" fontWeight="800" fill="#2DD4BF">
                DCmA
              </text>

              {/* 20 Clickable Detent Stops & Printed Range Labels */}
              {MULTIMETER_RANGES.map((opt) => {
                const isSelected = opt.id === selectedRangeId;
                const catColor = CATEGORY_STYLE[opt.category].color;
                const dotPos = polarToCartesian(140, 140, 76, opt.angle);
                const labelPos = polarToCartesian(140, 140, 111, opt.angle);
                const tickIn = polarToCartesian(140, 140, 82, opt.angle);
                const tickOut = polarToCartesian(140, 140, 91, opt.angle);

                return (
                  <g
                    key={opt.id}
                    onClick={() => handleSelectRange(opt.id)}
                    className="cursor-pointer group"
                    role="button"
                    aria-label={`Pilih julat ${opt.dropdownLabel}`}
                  >
                    {/* Generous invisible hit area for effortless clicking */}
                    <circle cx={labelPos.x} cy={labelPos.y} r="15" fill="transparent" />
                    <circle cx={dotPos.x} cy={dotPos.y} r="9" fill="transparent" />

                    {/* Tick mark across sector band */}
                    <line
                      x1={tickIn.x}
                      y1={tickIn.y}
                      x2={tickOut.x}
                      y2={tickOut.y}
                      stroke={isSelected ? '#FFFFFF' : catColor}
                      strokeWidth={isSelected ? 2.6 : 1.4}
                    />

                    {/* Detent dot */}
                    <circle
                      cx={dotPos.x}
                      cy={dotPos.y}
                      r={isSelected ? 4 : 2.3}
                      fill={isSelected ? '#FFFFFF' : '#64748B'}
                      stroke={isSelected ? catColor : 'none'}
                      strokeWidth={isSelected ? 1.8 : 0}
                    />

                    {/* Active glow halo behind label */}
                    {isSelected && (
                      <circle
                        cx={labelPos.x}
                        cy={labelPos.y}
                        r="14.5"
                        fill={catColor}
                        opacity="0.22"
                        stroke={catColor}
                        strokeWidth="1.2"
                      />
                    )}

                    {/* Range Text */}
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 3.5}
                      textAnchor="middle"
                      fontSize={isSelected ? '10.5' : '9.2'}
                      fontFamily="monospace"
                      fontWeight={isSelected ? '800' : '700'}
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                    >
                      {opt.shortLabel}
                    </text>
                  </g>
                );
              })}

              {/* Recessed Well for Rotary Knob */}
              <circle cx="140" cy="140" r="62" fill="#0F172A" stroke="#475569" strokeWidth="2" />
              <circle cx="140" cy="140" r="56" fill="url(#knobBodyGrad)" stroke="#64748B" strokeWidth="1.2" />

              {/* Rotating Physical Selector Knob */}
              <g
                style={{
                  transform: `rotate(${knobAngle}deg)`,
                  transformOrigin: '140px 140px',
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Knurled finger-grip bar across knob */}
                <rect
                  x="128"
                  y="88"
                  width="24"
                  height="104"
                  rx="10"
                  fill="url(#knobBarGrad)"
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                />
                {/* Grip grooves */}
                <line x1="133" y1="126" x2="147" y2="126" stroke="#0F172A" strokeWidth="1.5" opacity="0.6" />
                <line x1="133" y1="140" x2="147" y2="140" stroke="#0F172A" strokeWidth="1.5" opacity="0.6" />
                <line x1="133" y1="154" x2="147" y2="154" stroke="#0F172A" strokeWidth="1.5" opacity="0.6" />
                {/* High-Contrast Pointer Arrow Tip (pointing at active range) */}
                <polygon points="140,80 132,96 148,96" fill={activeStyle.color} stroke="#FFFFFF" strokeWidth="1.2" />
                <line x1="140" y1="96" x2="140" y2="112" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
                {/* Tail indicator dot */}
                <circle cx="140" cy="178" r="3" fill="#475569" />
              </g>

              {/* Center Cap Label */}
              <circle cx="140" cy="140" r="14" fill="#0F172A" stroke="#475569" strokeWidth="1.2" />
              <text x="140" y="143" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="800" fill={activeStyle.color}>
                {activeStyle.badgeText}
              </text>
            </svg>
          </div>
          <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 text-center">
            Klik mana-mana julat di keliling tombol
          </p>
        </div>
      </div>

      {/* Click-to-Reveal Formula & Calculated Reading Footer */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
        {showAnswer ? (
          <>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                {isOhmMode
                  ? `R = ${ohmScaleRead} × (${selectedRange.shortLabel}) =`
                  : `(${scaleRead} / ${scaleMax}) × ${selectedRange.rangeValue} ${selectedRange.unit} =`}
              </span>
              <span className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                {formattedReading}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAnswer(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors whitespace-nowrap shrink-0"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Sembunyi</span>
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Cuba kira bacaan sebenar dahulu, kemudian semak jawapan.
            </span>
            <button
              type="button"
              onClick={() => setShowAnswer(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Tunjuk Jawapan</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
