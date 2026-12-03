import React, { useState } from 'react';
import { Calculator, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { PDF_FIGURES } from '../../data/courseData';
import { PdfFigure } from '../PdfFigure';
import { InteractiveOhmmeterLab } from '../InteractiveOhmmeterLab';
import { AnalogScaleSelector } from '../AnalogScaleSelector';

type CalcTab = 'voltmeter' | 'ammeter' | 'sensitivity' | 'scale-error';
type MeterInspectType = 'voltmeter' | 'ammeter' | 'ohm-series' | 'ohm-shunt';

const METER_COMPARISON = [
  {
    id: 'voltmeter',
    name: 'Meter Volt AT (DC Voltmeter)',
    group: 'Voltan & Arus',
    connection: 'SELARI (parallel) dengan beban atau sumber bekalan',
    resistor: 'Perintang Pengganda (Rs) bernilai tinggi disambung BERSIRI dengan Rm',
    formula: 'Rs = (V / Im) − Rm',
    scaleNote: 'Skala linear dari kiri ke kanan (unit: Volt, V). Jaga kekutuban + dan −.',
  },
  {
    id: 'ammeter',
    name: 'Meter Arus AT (DC Ammeter)',
    group: 'Voltan & Arus',
    connection: 'SESIRI (series) dengan beban (litar mesti diputuskan dahulu)',
    resistor: 'Perintang Pirau (Rsh) bernilai sangat rendah disambung SELARI dengan Rm',
    formula: 'Rsh = (Im × Rm) / (I − Im)',
    scaleNote: 'Amaran: Jangan sambung selari dengan sumber kerana rintangan dalaman amat rendah (litar pintas).',
  },
  {
    id: 'ohm-series',
    name: 'Meter Ohm Jenis Siri (Series Ohmmeter)',
    group: 'Meter Ohm',
    connection: 'Rx disambung BERSIRI dengan sumber bateri dalaman dan litar meter',
    resistor: 'R1 (had arus), R2 (pelaras sifar 0 Ω ADJ), dan Rm (rintangan gegelung)',
    formula: 'Rintangan sederhana hingga tinggi',
    scaleNote: 'Skala terbalik & bukan linear: 0 Ω di kanan (prob disentuh) dan ∞ Ω di kiri (prob terbuka).',
  },
  {
    id: 'ohm-shunt',
    name: 'Meter Ohm Jenis Pirau (Shunt Ohmmeter)',
    group: 'Meter Ohm',
    connection: 'Rx disambung SELARI (pirau) dengan gegelung meter (Rm)',
    resistor: 'Suis S (wajib putuskan bateri), R1 (had arus), R2 (pelaras sifar), dan Rm',
    formula: 'Rintangan sangat rendah',
    scaleNote: 'Skala normal: 0 Ω di kiri (prob dipintaskan, Im = 0) dan ∞ Ω di kanan (prob terbuka).',
  },
];

interface Module03CalculatorsProps {
  pageIndex: number;
}

export const Module03Calculators: React.FC<Module03CalculatorsProps> = ({ pageIndex }) => {
  const [calcTab, setCalcTab] = useState<CalcTab>('voltmeter');

  // Voltmeter Rs state
  const [vMode, setVMode] = useState<'single' | 'dual'>('single');
  const [vTarget, setVTarget] = useState(10); // V or V2
  const [vHigh, setVHigh] = useState(50); // V1 for dual range
  const [vImUa, setVImUa] = useState(50); // uA
  const [vRm, setVRm] = useState(1000); // Ohm

  // Ammeter Rsh state (Single, Multi-Range Parallel Shunt, & Ayrton / Universal Shunt)
  const [aMode, setAMode] = useState<'single' | 'multi' | 'ayrton'>('single');
  const [aTargetMa, setATargetMa] = useState(100); // Single range I (mA)
  const [aI1Ma, setAI1Ma] = useState(10); // Low range I1 (mA)
  const [aI2Ma, setAI2Ma] = useState(100); // Mid range I2 (mA)
  const [aI3Ma, setAI3Ma] = useState(1000); // High range I3 (mA)
  const [aActiveTap, setAActiveTap] = useState<1 | 2 | 3>(2);
  const [aImMa, setAImMa] = useState(1); // mA
  const [aRm, setARm] = useState(50); // Ohm

  // Sensitivity state (Exact example from Section 1.6.2: Ifsd = 50 uA, Range = 10 V)
  const [sIfsdUa, setSIfsdUa] = useState(50);
  const [sRangeV, setSRangeV] = useState(10);

  // Error calculation state (Exact example from Section 1.11.2)
  const [errTrue, setErrTrue] = useState(50);
  const [errMeasured, setErrMeasured] = useState(49);

  // Click-to-reveal answer visibility per calculator tab (hidden by default so students can try first)
  const [showVoltAnswer, setShowVoltAnswer] = useState(false);
  const [showAmpAnswer, setShowAmpAnswer] = useState(false);
  const [showSensAnswer, setShowSensAnswer] = useState(false);
  const [showErrAnswer, setShowErrAnswer] = useState(false);

  // Table filter & Inspector
  const [tableFilter, setTableFilter] = useState<'Semua' | 'Voltan & Arus' | 'Meter Ohm'>('Semua');
  const [inspectType, setInspectType] = useState<MeterInspectType>('ohm-series');
  const [visualMode, setVisualMode] = useState<'interactive' | 'pdf'>('interactive');

  // Voltmeter calculations
  const vImA = Math.max(vImUa, 0.1) * 1e-6;
  const rsSingle = vTarget / vImA - vRm;
  const r2Dual = vTarget / vImA - vRm;
  const r1Dual = vHigh / vImA - vRm - Math.max(0, r2Dual);

  // Ammeter calculations
  const aValid = aTargetMa > aImMa;
  const rshVal = aValid ? (aImMa * aRm) / (aTargetMa - aImMa) : 0;

  // Multi-range independent shunts (I1 < I2 < I3, all > Im)
  const aMultiValid = aI1Ma > aImMa && aI2Ma > aI1Ma && aI3Ma > aI2Ma;
  const rsh1Multi = aMultiValid ? (aImMa * aRm) / (aI1Ma - aImMa) : 0;
  const rsh2Multi = aMultiValid ? (aImMa * aRm) / (aI2Ma - aImMa) : 0;
  const rsh3Multi = aMultiValid ? (aImMa * aRm) / (aI3Ma - aImMa) : 0;

  // Ayrton / Universal Shunt (Ra + Rb + Rc = Rtotal at lowest range I1)
  const ayrtonTotal = aMultiValid ? (aImMa * aRm) / (aI1Ma - aImMa) : 0;
  const ayrtonRa = aMultiValid ? (aImMa * (aRm + ayrtonTotal)) / aI3Ma : 0;
  const ayrtonRaRb = aMultiValid ? (aImMa * (aRm + ayrtonTotal)) / aI2Ma : 0;
  const ayrtonRb = aMultiValid ? Math.max(0, ayrtonRaRb - ayrtonRa) : 0;
  const ayrtonRc = aMultiValid ? Math.max(0, ayrtonTotal - ayrtonRaRb) : 0;

  // Sensitivity calculation
  const sensitivityVal = 1 / (Math.max(sIfsdUa, 0.1) * 1e-6);
  const rvTotal = sensitivityVal * sRangeV;

  // Error calculation
  const absError = Math.abs(errTrue - errMeasured);
  const relError = errTrue !== 0 ? absError / Math.abs(errTrue) : 0;
  const pctError = relError * 100;
  const pctAccuracy = Math.max(0, 100 - pctError);

  const formatOhm = (val: number) => {
    if (!Number.isFinite(val)) return '—';
    if (val < 0) return 'Tidak sah (tingkatkan julat V)';
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} MΩ`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(2)} kΩ`;
    return `${val.toFixed(2)} Ω`;
  };

  const filteredTable =
    tableFilter === 'Semua'
      ? METER_COMPARISON
      : METER_COMPARISON.filter((row) => row.group === tableFilter);

  const inspectFigure =
    inspectType === 'ohm-series'
      ? PDF_FIGURES.ohmSiri
      : inspectType === 'ohm-shunt'
      ? PDF_FIGURES.ohmPirau
      : PDF_FIGURES.sambungan;

  if (pageIndex === 0) {
    return (
      <div className="h-full flex flex-col justify-center">
        {/* Formula Calculator Card with Live Circuit Schematics */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <Calculator className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div>
                <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 leading-none mb-0.5">
                  Modul 03 · Seksyen 1.2, 1.6.2, 1.7.2 &amp; 1.11.2
                </p>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
                  Kalkulator Formula &amp; Skematik Langsung
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {[
                { id: 'voltmeter', label: 'Meter Volt (Rs)' },
                { id: 'ammeter', label: 'Meter Arus (Rsh)' },
                { id: 'sensitivity', label: 'Kepekaan (S & Rv)' },
                { id: 'scale-error', label: 'Skala & Ralat' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCalcTab(tab.id as CalcTab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    calcTab === tab.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab 1: Voltmeter Rs + Live Series Multiplier Schematic */}
          {calcTab === 'voltmeter' && (
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setVMode('single');
                          setShowVoltAnswer(false);
                        }}
                        className={`px-3 py-1 text-xs font-semibold rounded-md ${
                          vMode === 'single'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Julat Tunggal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVMode('dual');
                          setShowVoltAnswer(false);
                        }}
                        className={`px-3 py-1 text-xs font-semibold rounded-md ${
                          vMode === 'dual'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Dua Julat (Multi-range)
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setVTarget(10);
                        setVHigh(50);
                        setVImUa(50);
                        setVRm(1000);
                        setShowVoltAnswer(false);
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Preset (50 μA, 1 kΩ)
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        {vMode === 'single' ? 'Julat Voltan V (V)' : 'Julat Rendah V2 (V)'}
                      </label>
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={vTarget}
                        onChange={(e) => {
                          setVTarget(Number(e.target.value));
                          setShowVoltAnswer(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                      />
                    </div>
                    {vMode === 'dual' && (
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Julat Tinggi V1 (V)
                        </label>
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={vHigh}
                          onChange={(e) => {
                            setVHigh(Number(e.target.value));
                            setShowVoltAnswer(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Arus Skala Penuh Im / Ifsd (μA)
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={5}
                        value={vImUa}
                        onChange={(e) => {
                          setVImUa(Number(e.target.value));
                          setShowVoltAnswer(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Rintangan Gegelung Rm (Ω)
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={50}
                        value={vRm}
                        onChange={(e) => {
                          setVRm(Number(e.target.value));
                          setShowVoltAnswer(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* Click-to-Reveal Result Box */}
                <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-900 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-300">
                    <span>FORMULA SEKSYEN 1.2 A</span>
                    <span>
                      {vMode === 'single' ? 'Rs = (V / Im) − Rm' : 'R2=(V2/Im)−Rm · R1=(V1/Im)−Rm−R2'}
                    </span>
                  </div>

                  {showVoltAnswer ? (
                    <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 space-y-2">
                      {vMode === 'single' ? (
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            Perintang Pengganda (Rs):
                          </span>
                          <span className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                            {formatOhm(rsSingle)}
                          </span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Julat Rendah (R2)</p>
                            <p className="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                              {formatOhm(r2Dual)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-600 dark:text-slate-400">Julat Tinggi (R1)</p>
                            <p className="text-lg font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                              {formatOhm(r1Dual)}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setShowVoltAnswer(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Sembunyi Jawapan</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Cuba kira {vMode === 'single' ? 'Rs' : 'R2 & R1'} dahulu sebelum menyemak jawapan.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowVoltAnswer(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tunjuk Jawapan</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* LIVE VOLTMETER CIRCUIT SCHEMATIC */}
              <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                  <span className="font-bold text-indigo-700">LITAR SKEMATIK METER VOLT AT</span>
                  <span>Nilai dikemas kini automatik</span>
                </div>

                {vMode === 'single' ? (
                  <svg viewBox="0 0 480 230" className="w-full h-auto select-none">
                    {/* Voltmeter dotted housing */}
                    <rect
                      x="92"
                      y="24"
                      width="336"
                      height="162"
                      rx="12"
                      fill="#F8FAFC"
                      stroke="#94A3B8"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                    />
                    <text x="260" y="42" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#475569">
                      DALAM METER VOLT AT (SAMBUNG SELARI DENGAN BEBAN)
                    </text>

                    {/* Top rail from + terminal -> Rs -> GBMK */}
                    <line x1="48" y1="92" x2="146" y2="92" stroke="#DC2626" strokeWidth="2.8" />
                    <line x1="238" y1="92" x2="312" y2="92" stroke="#0F172A" strokeWidth="2.5" />
                    {/* Return path from GBMK down to bottom rail -> - terminal */}
                    <path d="M 382 92 L 404 92 L 404 160 L 48 160" fill="none" stroke="#0F172A" strokeWidth="2.5" />

                    {/* Current arrow Im */}
                    <polygon points="124,87 134,92 124,97" fill="#DC2626" />
                    <text x="116" y="79" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="700" fill="#DC2626">
                      Im = {vImUa} μA
                    </text>

                    {/* Multiplier Resistor Rs (Highlighted Result) */}
                    <rect
                      x="146"
                      y="74"
                      width="92"
                      height="36"
                      rx="6"
                      fill="#EEF2FF"
                      stroke="#4F46E5"
                      strokeWidth="2.6"
                    />
                    <text x="192" y="90" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#3730A3">
                      Rs (Pengganda)
                    </text>
                    <text x="192" y="104" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#4F46E5">
                      {showVoltAnswer ? formatOhm(rsSingle) : 'Rs = ?'}
                    </text>

                    {/* GBMK Meter Circle */}
                    <circle cx="347" cy="92" r="35" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.6" />
                    <text x="347" y="87" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#115E59">
                      GBMK
                    </text>
                    <text x="347" y="102" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="700" fill="#0D9488">
                      Rm = {vRm} Ω
                    </text>

                    {/* Input Voltage terminals + / - */}
                    <circle cx="48" cy="92" r="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                    <circle cx="48" cy="160" r="6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" />
                    <text x="32" y="96" textAnchor="end" fontSize="14" fontWeight="800" fill="#DC2626">
                      +
                    </text>
                    <text x="32" y="164" textAnchor="end" fontSize="14" fontWeight="800" fill="#0F172A">
                      −
                    </text>
                    {/* Voltage Bracket V */}
                    <line x1="48" y1="104" x2="48" y2="148" stroke="#4F46E5" strokeWidth="1.6" strokeDasharray="3 3" />
                    <rect x="8" y="114" width="76" height="22" rx="5" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="1.2" />
                    <text x="46" y="129" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#3730A3">
                      V = {vTarget} V
                    </text>

                    {/* Footer formula note */}
                    <text x="240" y="212" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#475569">
                      Rs bersiri dengan Rm · Voltan beban V = Im × (Rs + Rm)
                    </text>
                  </svg>
                ) : (
                  <svg viewBox="0 0 480 230" className="w-full h-auto select-none">
                    <rect
                      x="86"
                      y="20"
                      width="368"
                      height="168"
                      rx="12"
                      fill="#F8FAFC"
                      stroke="#94A3B8"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                    />
                    <text x="270" y="38" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#475569">
                      METER VOLT DUA JULAT (MULTI-RANGE SERIES MULTIPLIER)
                    </text>

                    {/* V1 (High Range) branch -> R1 -> node -> R2 -> GBMK */}
                    <line x1="44" y1="74" x2="112" y2="74" stroke="#0D9488" strokeWidth="2.5" />
                    <circle cx="44" cy="74" r="5.5" fill="#0D9488" />
                    <text x="34" y="78" textAnchor="end" fontFamily="monospace" fontSize="10.5" fontWeight="800" fill="#0D9488">
                      V1={vHigh}V
                    </text>

                    {/* R1 Box */}
                    <rect x="112" y="57" width="84" height="34" rx="6" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.2" />
                    <text x="154" y="72" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#115E59">
                      R1
                    </text>
                    <text x="154" y="85" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#0D9488">
                      {showVoltAnswer ? formatOhm(r1Dual) : 'R1 = ?'}
                    </text>

                    {/* V2 (Low Range) tap directly before R2 */}
                    <line x1="196" y1="74" x2="232" y2="74" stroke="#0F172A" strokeWidth="2.4" />
                    <path d="M 44 120 L 214 120 L 214 74" fill="none" stroke="#4F46E5" strokeWidth="2.4" />
                    <circle cx="44" cy="120" r="5.5" fill="#4F46E5" />
                    <circle cx="214" cy="74" r="4" fill="#4F46E5" />
                    <text x="34" y="124" textAnchor="end" fontFamily="monospace" fontSize="10.5" fontWeight="800" fill="#4F46E5">
                      V2={vTarget}V
                    </text>

                    {/* R2 Box */}
                    <rect x="232" y="57" width="84" height="34" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.2" />
                    <text x="274" y="72" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#3730A3">
                      R2
                    </text>
                    <text x="274" y="85" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#4F46E5">
                      {showVoltAnswer ? formatOhm(r2Dual) : 'R2 = ?'}
                    </text>

                    {/* Link to GBMK */}
                    <line x1="316" y1="74" x2="352" y2="74" stroke="#0F172A" strokeWidth="2.4" />
                    <circle cx="386" cy="74" r="32" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.4" />
                    <text x="386" y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
                      GBMK
                    </text>
                    <text x="386" y="84" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="700" fill="#B45309">
                      {vRm} Ω
                    </text>

                    {/* Common Return Rail */}
                    <path d="M 418 74 L 438 74 L 438 164 L 44 164" fill="none" stroke="#0F172A" strokeWidth="2.5" />
                    <circle cx="44" cy="164" r="5.5" fill="#0F172A" />
                    <text x="34" y="168" textAnchor="end" fontFamily="monospace" fontSize="10.5" fontWeight="800" fill="#0F172A">
                      COM(−)
                    </text>

                    <text x="240" y="212" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#475569">
                      Im = {vImUa} μA · Julat V2 guna R2+Rm · Julat V1 guna R1+R2+Rm
                    </text>
                  </svg>
                )}

                <p className="text-[11px] text-slate-500 text-center">
                  Ubah nilai V, Im, atau Rm di sebelah kiri untuk melihat nilai perintang pada skematik bertukar terus.
                </p>
              </div>
            </div>
          )}

          {/* Tab 2: Ammeter Rsh (Single, Multi-Range Parallel, & Ayrton Shunt) + Live Schematics */}
          {calcTab === 'ammeter' && (
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                      {[
                        { id: 'single', label: 'Julat Tunggal' },
                        { id: 'multi', label: 'Pelbagai Julat' },
                        { id: 'ayrton', label: 'Pirau Ayrton' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setAMode(mode.id as 'single' | 'multi' | 'ayrton');
                            setShowAmpAnswer(false);
                          }}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                            aMode === mode.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setATargetMa(100);
                        setAI1Ma(10);
                        setAI2Ma(100);
                        setAI3Ma(1000);
                        setAImMa(1);
                        setARm(50);
                        setShowAmpAnswer(false);
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      Preset (1 mA, 50 Ω)
                    </button>
                  </div>

                  {aMode === 'single' ? (
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Arus Maks I (mA)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={aTargetMa}
                          onChange={(e) => {
                            setATargetMa(Number(e.target.value));
                            setShowAmpAnswer(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Arus Meter Im (mA)
                        </label>
                        <input
                          type="number"
                          min={0.1}
                          step={0.1}
                          value={aImMa}
                          onChange={(e) => {
                            setAImMa(Number(e.target.value));
                            setShowAmpAnswer(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                          Gegelung Rm (Ω)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={aRm}
                          onChange={(e) => {
                            setARm(Number(e.target.value));
                            setShowAmpAnswer(false);
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            Julat I1 (mA)
                          </label>
                          <input
                            type="number"
                            min={2}
                            value={aI1Ma}
                            onChange={(e) => {
                              setAI1Ma(Number(e.target.value));
                              setShowAmpAnswer(false);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            Julat I2 (mA)
                          </label>
                          <input
                            type="number"
                            min={5}
                            value={aI2Ma}
                            onChange={(e) => {
                              setAI2Ma(Number(e.target.value));
                              setShowAmpAnswer(false);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            Julat I3 (mA)
                          </label>
                          <input
                            type="number"
                            min={10}
                            value={aI3Ma}
                            onChange={(e) => {
                              setAI3Ma(Number(e.target.value));
                              setShowAmpAnswer(false);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            Arus Skala Penuh Im (mA)
                          </label>
                          <input
                            type="number"
                            min={0.1}
                            step={0.1}
                            value={aImMa}
                            onChange={(e) => {
                              setAImMa(Number(e.target.value));
                              setShowAmpAnswer(false);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                            Rintangan Gegelung Rm (Ω)
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={aRm}
                            onChange={(e) => {
                              setARm(Number(e.target.value));
                              setShowAmpAnswer(false);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {aMode === 'single'
                        ? 'Perintang Pirau (Rsh) bernilai amat rendah untuk memintas arus lebihan (Ish = I − Im).'
                        : aMode === 'multi'
                        ? 'Suis jenis make-before-break digunakan supaya gegelung meter sentiasa dilindungi perintang pirau.'
                        : 'Pirau Ayrton menyambung Ra, Rb & Rc secara bersiri merentasi gegelung — selamat daripada litar terbuka semasa tukar julat.'}
                    </span>
                  </p>
                </div>

                {/* Click-to-Reveal Result Box */}
                <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/35 border border-teal-200/80 dark:border-teal-900 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-mono text-teal-700 dark:text-teal-300">
                    <span>FORMULA SEKSYEN 1.2 B</span>
                    <span>
                      {aMode === 'single'
                        ? 'Rsh = (Im × Rm) / (I − Im)'
                        : aMode === 'multi'
                        ? 'Rsh(n) = (Im × Rm) / (In − Im)'
                        : 'Rtot = Ra+Rb+Rc · Ra = Im(Rm+Rtot)/I3'}
                    </span>
                  </div>
                  {showAmpAnswer ? (
                    <div className="pt-2 border-t border-teal-200/70 dark:border-teal-800 space-y-2">
                      {aMode === 'single' ? (
                        aValid ? (
                          <div className="flex items-baseline justify-between gap-2">
                            <div>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                Perintang Pirau (Rsh):
                              </p>
                              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                Arus pirau Ish = {(aTargetMa - aImMa).toFixed(2)} mA
                              </p>
                            </div>
                            <span className="text-2xl font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                              {rshVal.toFixed(4)} Ω
                            </span>
                          </div>
                        ) : (
                          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                            Nilai I mestilah lebih besar daripada Im.
                          </p>
                        )
                      ) : aMultiValid ? (
                        aMode === 'multi' ? (
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Rsh1 ({aI1Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                                {rsh1Multi.toFixed(3)} Ω
                              </p>
                            </div>
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Rsh2 ({aI2Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                                {rsh2Multi.toFixed(4)} Ω
                              </p>
                            </div>
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Rsh3 ({aI3Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-amber-700 dark:text-amber-300 tabular-nums">
                                {rsh3Multi.toFixed(4)} Ω
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Ra (Julat {aI3Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-amber-700 dark:text-amber-300 tabular-nums">
                                {ayrtonRa.toFixed(4)} Ω
                              </p>
                            </div>
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Rb (Julat {aI2Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                                {ayrtonRb.toFixed(4)} Ω
                              </p>
                            </div>
                            <div className="rounded-lg bg-white/80 dark:bg-slate-900/60 p-2 border border-teal-200/70 dark:border-teal-800">
                              <p className="text-[10px] font-mono text-slate-500">Rc (Julat {aI1Ma} mA)</p>
                              <p className="text-sm font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                                {ayrtonRc.toFixed(4)} Ω
                              </p>
                            </div>
                          </div>
                        )
                      ) : (
                        <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                          Pastikan urutan julat sah: Im &lt; I1 &lt; I2 &lt; I3.
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setShowAmpAnswer(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Sembunyi Jawapan</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-teal-200/70 dark:border-teal-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Cuba kira {aMode === 'single' ? 'Rsh & Ish' : aMode === 'multi' ? 'Rsh1, Rsh2 & Rsh3' : 'Ra, Rb & Rc'} dahulu sebelum menyemak jawapan.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAmpAnswer(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tunjuk Jawapan</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* LIVE AMMETER SCHEMATIC (Single / Multi-Range Parallel / Ayrton Universal Shunt) */}
              <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                  <span className="font-bold text-teal-700">
                    {aMode === 'single'
                      ? 'LITAR SKEMATIK METER ARUS AT (JULAT TUNGGAL)'
                      : aMode === 'multi'
                      ? 'METER ARUS PELBAGAI JULAT (PIRAU BERASINGAN)'
                      : 'METER ARUS PELBAGAI JULAT (PIRAU AYRTON)'}
                  </span>
                  <span>Sambungan Sesiri</span>
                </div>

                {aMode === 'single' && (
                  <svg viewBox="0 0 480 230" className="w-full h-auto select-none">
                    <rect x="104" y="22" width="272" height="172" rx="12" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="6 4" />
                    <text x="240" y="38" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#475569">
                      PEMBAHAGIAN ARUS DALAM METER ARUS AT
                    </text>

                    <line x1="28" y1="112" x2="132" y2="112" stroke="#4F46E5" strokeWidth="3" />
                    <line x1="348" y1="112" x2="452" y2="112" stroke="#4F46E5" strokeWidth="3" />
                    <polygon points="88,106 100,112 88,118" fill="#4F46E5" />
                    <polygon points="402,106 414,112 402,118" fill="#4F46E5" />
                    <circle cx="132" cy="112" r="4.5" fill="#0F172A" />
                    <circle cx="348" cy="112" r="4.5" fill="#0F172A" />

                    <text x="64" y="96" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#4F46E5">
                      I = {aTargetMa} mA
                    </text>
                    <text x="416" y="96" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#4F46E5">
                      I = {aTargetMa} mA
                    </text>

                    <path d="M 132 112 L 132 74 L 204 74" fill="none" stroke="#0D9488" strokeWidth="2.4" />
                    <path d="M 276 74 L 348 74 L 348 112" fill="none" stroke="#0D9488" strokeWidth="2.4" />
                    <polygon points="168,69 178,74 168,79" fill="#0D9488" />
                    <text x="168" y="62" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="700" fill="#0D9488">
                      Im = {aImMa} mA
                    </text>
                    <circle cx="240" cy="74" r="32" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.5" />
                    <text x="240" y="70" textAnchor="middle" fontSize="11" fontWeight="800" fill="#115E59">
                      GBMK
                    </text>
                    <text x="240" y="84" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="700" fill="#0D9488">
                      Rm = {aRm} Ω
                    </text>

                    <path d="M 132 112 L 132 156 L 182 156" fill="none" stroke="#D97706" strokeWidth="2.8" />
                    <path d="M 298 156 L 348 156 L 348 112" fill="none" stroke="#D97706" strokeWidth="2.8" />
                    <polygon points="154,151 164,156 154,161" fill="#D97706" />
                    <rect x="182" y="138" width="116" height="36" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
                    <text x="240" y="153" textAnchor="middle" fontFamily="monospace" fontSize="10.5" fontWeight="800" fill="#92400E">
                      Rsh = {showAmpAnswer ? (aValid ? `${rshVal.toFixed(4)} Ω` : '—') : '?'}
                    </text>
                    <text x="240" y="167" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="700" fill="#B45309">
                      Ish = {showAmpAnswer ? (aValid ? `${(aTargetMa - aImMa).toFixed(2)} mA` : 'Tidak sah') : '?'}
                    </text>

                    <text x="240" y="214" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#475569">
                      Kejatuhan voltan cabang sama: Im × Rm = Ish × Rsh
                    </text>
                  </svg>
                )}

                {aMode === 'multi' && (
                  <svg viewBox="0 0 480 236" className="w-full h-auto select-none">
                    <rect x="82" y="14" width="350" height="190" rx="12" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="6 4" />
                    <text x="257" y="30" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#475569">
                      KLIK SUIS JULAT (I1 / I2 / I3) UNTUK UJI LALUAN PIRAU
                    </text>

                    {/* Common + input to rotary selector pivot */}
                    <line x1="22" y1="118" x2="108" y2="118" stroke="#4F46E5" strokeWidth="2.8" />
                    <text x="48" y="106" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#4F46E5">
                      +{aActiveTap === 1 ? aI1Ma : aActiveTap === 2 ? aI2Ma : aI3Ma}mA
                    </text>
                    <circle cx="108" cy="118" r="5" fill="#4F46E5" />

                    {/* Rotary Switch Arm connecting to Tap 1 (y=76), Tap 2 (y=124), or Tap 3 (y=172) */}
                    <line
                      x1="108"
                      y1="118"
                      x2="162"
                      y2={aActiveTap === 1 ? 76 : aActiveTap === 2 ? 124 : 172}
                      stroke="#4F46E5"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />

                    {/* Three Parallel Shunt Branches (Clickable) */}
                    {[
                      { tap: 1 as const, y: 76, iVal: aI1Ma, label: 'Rsh1', val: rsh1Multi, col: '#0D9488' },
                      { tap: 2 as const, y: 124, iVal: aI2Ma, label: 'Rsh2', val: rsh2Multi, col: '#4F46E5' },
                      { tap: 3 as const, y: 172, iVal: aI3Ma, label: 'Rsh3', val: rsh3Multi, col: '#D97706' },
                    ].map((branch) => {
                      const active = aActiveTap === branch.tap;
                      return (
                        <g
                          key={branch.tap}
                          onClick={() => setAActiveTap(branch.tap)}
                          className="cursor-pointer"
                        >
                          <line x1="162" y1={branch.y} x2="206" y2={branch.y} stroke={active ? branch.col : '#CBD5E1'} strokeWidth={active ? 2.6 : 1.6} />
                          <line x1="306" y1={branch.y} x2="342" y2={branch.y} stroke={active ? branch.col : '#CBD5E1'} strokeWidth={active ? 2.6 : 1.6} />
                          <circle cx="162" cy={branch.y} r={active ? 5.5 : 4} fill={active ? branch.col : '#FFFFFF'} stroke={branch.col} strokeWidth="2" />
                          <text x="150" y={branch.y - 8} textAnchor="end" fontFamily="monospace" fontSize="9.5" fontWeight="800" fill={active ? branch.col : '#64748B'}>
                            I{branch.tap}={branch.iVal}mA
                          </text>
                          <rect
                            x="206"
                            y={branch.y - 15}
                            width="100"
                            height="30"
                            rx="6"
                            fill={active ? '#FFFFFF' : '#F1F5F9'}
                            stroke={active ? branch.col : '#94A3B8'}
                            strokeWidth={active ? 2.4 : 1.4}
                          />
                          <text x="256" y={branch.y + 4} textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill={active ? branch.col : '#64748B'}>
                            {branch.label} = {showAmpAnswer ? (aMultiValid ? `${branch.val.toFixed(branch.tap === 1 ? 2 : 3)}Ω` : '—') : '?'}
                          </text>
                        </g>
                      );
                    })}

                    {/* Common bus to GBMK (parallel across active shunt) */}
                    <path d="M 342 76 L 342 172" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                    <path d="M 108 118 L 108 46 L 392 46 L 392 86" fill="none" stroke="#0D9488" strokeWidth="2.2" />
                    <path d="M 392 150 L 392 184 L 342 184 L 342 172" fill="none" stroke="#0D9488" strokeWidth="2.2" />
                    <line x1="342" y1="124" x2="462" y2="124" stroke="#0F172A" strokeWidth="2.6" />
                    <circle cx="342" cy="124" r="4" fill="#0F172A" />
                    <text x="454" y="114" textAnchor="end" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#0F172A">COM(−)</text>

                    {/* GBMK Circle */}
                    <circle cx="392" cy="118" r="28" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.4" />
                    <text x="392" y="114" textAnchor="middle" fontSize="10" fontWeight="800" fill="#115E59">GBMK</text>
                    <text x="392" y="127" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="#0D9488">
                      {aImMa}mA · {aRm}Ω
                    </text>

                    <text x="240" y="222" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">
                      Setiap julat menggunakan perintang pirau selari berasingan (Rsh1 &gt; Rsh2 &gt; Rsh3)
                    </text>
                  </svg>
                )}

                {aMode === 'ayrton' && (
                  <svg viewBox="0 0 480 236" className="w-full h-auto select-none">
                    <rect x="64" y="14" width="382" height="190" rx="12" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="6 4" />
                    <text x="255" y="30" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#475569">
                      PIRAU AYRTON / UNIVERSAL (KLIK TAP I1 / I2 / I3)
                    </text>

                    {/* Top Branch: GBMK permanently connected across full Ra + Rb + Rc */}
                    <path d="M 94 140 L 94 68 L 218 68" fill="none" stroke="#0D9488" strokeWidth="2.4" />
                    <path d="M 282 68 L 414 68 L 414 140" fill="none" stroke="#0D9488" strokeWidth="2.4" />
                    <circle cx="250" cy="68" r="28" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.5" />
                    <text x="250" y="64" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#115E59">GBMK</text>
                    <text x="250" y="77" textAnchor="middle" fontFamily="monospace" fontSize="8.5" fontWeight="700" fill="#0D9488">
                      {aImMa}mA · {aRm}Ω
                    </text>

                    {/* Bottom Series Shunt Chain: COM(-) left -> Ra -> tap I3 -> Rb -> tap I2 -> Rc -> tap I1 */}
                    <line x1="22" y1="140" x2="108" y2="140" stroke="#0F172A" strokeWidth="2.8" />
                    <text x="42" y="130" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#0F172A">COM(−)</text>
                    <circle cx="94" cy="140" r="4.5" fill="#0F172A" />

                    {/* Ra Box */}
                    <rect x="108" y="123" width="84" height="34" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
                    <text x="150" y="137" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="800" fill="#92400E">Ra</text>
                    <text x="150" y="150" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="800" fill="#B45309">
                      {showAmpAnswer ? (aMultiValid ? `${ayrtonRa.toFixed(3)}Ω` : '—') : '?'}
                    </text>

                    <line x1="192" y1="140" x2="212" y2="140" stroke="#0F172A" strokeWidth="2.4" />

                    {/* Rb Box */}
                    <rect x="212" y="123" width="84" height="34" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.2" />
                    <text x="254" y="137" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="800" fill="#3730A3">Rb</text>
                    <text x="254" y="150" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="800" fill="#4F46E5">
                      {showAmpAnswer ? (aMultiValid ? `${ayrtonRb.toFixed(3)}Ω` : '—') : '?'}
                    </text>

                    <line x1="296" y1="140" x2="316" y2="140" stroke="#0F172A" strokeWidth="2.4" />

                    {/* Rc Box */}
                    <rect x="316" y="123" width="84" height="34" rx="6" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.2" />
                    <text x="358" y="137" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="800" fill="#115E59">Rc</text>
                    <text x="358" y="150" textAnchor="middle" fontFamily="monospace" fontSize="9" fontWeight="800" fill="#0D9488">
                      {showAmpAnswer ? (aMultiValid ? `${ayrtonRc.toFixed(3)}Ω` : '—') : '?'}
                    </text>

                    <line x1="400" y1="140" x2="414" y2="140" stroke="#0F172A" strokeWidth="2.4" />

                    {/* Three Clickable Range Taps below Ra, Rb, Rc */}
                    {[
                      { tap: 3 as const, x: 202, iVal: aI3Ma, col: '#D97706', desc: 'I3' },
                      { tap: 2 as const, x: 306, iVal: aI2Ma, col: '#4F46E5', desc: 'I2' },
                      { tap: 1 as const, x: 414, iVal: aI1Ma, col: '#0D9488', desc: 'I1' },
                    ].map((t) => {
                      const active = aActiveTap === t.tap;
                      return (
                        <g key={t.tap} onClick={() => setAActiveTap(t.tap)} className="cursor-pointer">
                          <line x1={t.x} y1="140" x2={t.x} y2="178" stroke={active ? t.col : '#94A3B8'} strokeWidth={active ? 2.8 : 1.6} />
                          <circle cx={t.x} cy="140" r="4" fill={active ? t.col : '#0F172A'} />
                          <circle cx={t.x} cy="178" r={active ? 6 : 4.5} fill={active ? t.col : '#FFFFFF'} stroke={t.col} strokeWidth="2" />
                          <text x={t.x} y="196" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fontWeight="800" fill={active ? t.col : '#475569'}>
                            +{t.desc} ({t.iVal}mA)
                          </text>
                        </g>
                      );
                    })}

                    <text x="240" y="222" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">
                      {aActiveTap === 1
                        ? 'Tap I1: (Ra+Rb+Rc) selari dengan Rm'
                        : aActiveTap === 2
                        ? 'Tap I2: (Ra+Rb) selari dengan (Rc+Rm)'
                        : 'Tap I3: Ra selari dengan (Rb+Rc+Rm)'}
                    </text>
                  </svg>
                )}

                <p className="text-[11px] text-slate-500 text-center">
                  {aMode === 'single'
                    ? showAmpAnswer
                      ? `Sebahagian besar arus beban (${aValid ? `${(((aTargetMa - aImMa) / aTargetMa) * 100).toFixed(1)}%` : '0%'}) dipintas melalui Rsh.`
                      : "Klik 'Tunjuk Jawapan' untuk memaparkan nilai Rsh dan arus pirau Ish pada skematik."
                    : showAmpAnswer
                    ? 'Nilai semua perintang pirau kini dipaparkan pada litar skematik.'
                    : "Klik 'Tunjuk Jawapan' untuk memaparkan nilai setiap perintang pirau pada skematik."}
                </p>
              </div>
            </div>
          )}

          {/* Tab 3: Sensitivity S & Rv + Live Equivalent Loading Circuit Schematic */}
          {calcTab === 'sensitivity' && (
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Kira kepekaan meter (Ω/V) &amp; rintangan dalaman meter volt (Rv).
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSIfsdUa(50);
                        setSRangeV(10);
                        setShowSensAnswer(false);
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                    >
                      Preset Nota (50 μA · 10 V)
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Arus Skala Penuh Ifsd (μA)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={sIfsdUa}
                        onChange={(e) => {
                          setSIfsdUa(Number(e.target.value));
                          setShowSensAnswer(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                        Julat Voltan Vrange (V)
                      </label>
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={sRangeV}
                        onChange={(e) => {
                          setSRangeV(Number(e.target.value));
                          setShowSensAnswer(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* Click-to-Reveal Result Box */}
                <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-900 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono text-indigo-700 dark:text-indigo-300">
                    <span>FORMULA SEKSYEN 1.6.2</span>
                    <span>S = 1 / Ifsd · Rv = S × Vrange</span>
                  </div>
                  {showSensAnswer ? (
                    <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 space-y-2">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Kepekaan (S)</p>
                          <p className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                            {(sensitivityVal / 1000).toFixed(1)} kΩ/V
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Rintangan Dalaman (Rv)</p>
                          <p className="text-xl font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                            {formatOhm(rvTotal)}
                          </p>
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setShowSensAnswer(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Sembunyi Jawapan</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Cuba kira S dan Rv dahulu sebelum menyemak jawapan.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSensAnswer(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tunjuk Jawapan</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* LIVE EQUIVALENT LOADING EFFECT SCHEMATIC */}
              <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1">
                  <span className="font-bold text-indigo-700">LITAR SETARA RINTANGAN DALAMAN (Rv)</span>
                  <span>Kesan Pembebanan (1.6.3)</span>
                </div>

                <svg viewBox="0 0 480 230" className="w-full h-auto select-none">
                  {/* Left: Circuit Under Test (Source + R_beban) */}
                  <rect x="24" y="34" width="186" height="156" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.6" />
                  <text x="117" y="52" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#475569">
                    LITAR DIUJI
                  </text>
                  {/* Circuit Rails */}
                  <path d="M 64 92 L 64 74 L 288 74" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                  <path d="M 64 134 L 64 166 L 288 166" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                  {/* Battery */}
                  <line x1="48" y1="108" x2="80" y2="108" stroke="#0F172A" strokeWidth="3" />
                  <line x1="55" y1="118" x2="73" y2="118" stroke="#0F172A" strokeWidth="2" />
                  <line x1="64" y1="92" x2="64" y2="108" stroke="#0F172A" strokeWidth="2" />
                  <line x1="64" y1="118" x2="64" y2="134" stroke="#0F172A" strokeWidth="2" />
                  {/* Load Resistor R_beban */}
                  <line x1="158" y1="74" x2="158" y2="92" stroke="#0F172A" strokeWidth="2.2" />
                  <line x1="158" y1="148" x2="158" y2="166" stroke="#0F172A" strokeWidth="2.2" />
                  <rect x="132" y="92" width="52" height="56" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                  <text x="158" y="117" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#92400E">
                    Beban
                  </text>
                  <text x="158" y="132" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fill="#B45309">
                    (RL)
                  </text>

                  {/* Right: Voltmeter Equivalent Resistance Box */}
                  <rect x="248" y="34" width="208" height="156" rx="10" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="352" y="52" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="800" fill="#3730A3">
                    METER VOLT (JULAT {sRangeV} V)
                  </text>

                  {/* Parallel Voltmeter Branch */}
                  <line x1="288" y1="74" x2="352" y2="74" stroke="#4F46E5" strokeWidth="2.4" />
                  <line x1="288" y1="166" x2="352" y2="166" stroke="#4F46E5" strokeWidth="2.4" />
                  <line x1="352" y1="74" x2="352" y2="90" stroke="#4F46E5" strokeWidth="2.4" />
                  <line x1="352" y1="150" x2="352" y2="166" stroke="#4F46E5" strokeWidth="2.4" />
                  <circle cx="248" cy="74" r="5" fill="#DC2626" />
                  <circle cx="248" cy="166" r="5" fill="#0F172A" />

                  {/* Total Resistance Rv = Rs + Rm */}
                  <rect x="276" y="90" width="152" height="60" rx="8" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.4" />
                  <text x="352" y="109" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="700" fill="#0F172A">
                    Rv = S × Vrange
                  </text>
                  <text x="352" y="127" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="800" fill="#0D9488">
                    {showSensAnswer ? formatOhm(rvTotal) : 'Rv = ?'}
                  </text>
                  <text x="352" y="142" textAnchor="middle" fontFamily="monospace" fontSize="9.5" fill="#4F46E5">
                    Ifsd = {sIfsdUa} μA ({showSensAnswer ? `${(sensitivityVal / 1000).toFixed(1)} kΩ/V` : 'S = ?'})
                  </text>

                  <text x="240" y="212" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#475569">
                    Semakin tinggi Rv berbanding beban RL, semakin kecil kesan pembebanan
                  </text>
                </svg>

                <p className="text-[11px] text-slate-500 text-center">
                  DMM moden mempunyai galangan tetap 10 MΩ supaya hampir tiada arus ditarik dari litar.
                </p>
              </div>
            </div>
          )}

          {/* Tab 4: Standard Analog Multimeter Scale Selector & Error Calculation */}
          {calcTab === 'scale-error' && (
            <div className="grid lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 flex flex-col">
                <AnalogScaleSelector />
              </div>

              {/* Error Calculator + Live Visual Deviation Gauge */}
              <div className="lg:col-span-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between gap-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Ralat &amp; Ketepatan (1.11.2)
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setErrTrue(50);
                      setErrMeasured(49);
                      setShowErrAnswer(false);
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Preset: 50 vs 49
                  </button>
                </div>

                {/* Live Deviation Comparison Visual */}
                <div className="rounded-lg bg-white border border-slate-200 dark:border-slate-700 p-2">
                  <svg viewBox="0 0 280 104" className="w-full max-h-[104px] h-auto select-none">
                    <text x="14" y="18" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#475569">
                      SEBENAR (Yn) VS DIUKUR (Xn)
                    </text>
                    {/* True value bar */}
                    <text x="14" y="42" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                      Yn = {errTrue}
                    </text>
                    <rect x="86" y="31" width="166" height="14" rx="4" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="1.2" />
                    <rect x="86" y="31" width="166" height="14" rx="4" fill="#4F46E5" opacity="0.85" />

                    {/* Measured value bar scaled proportionally to Yn */}
                    <text x="14" y="68" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#0F172A">
                      Xn = {errMeasured}
                    </text>
                    <rect x="86" y="57" width="166" height="14" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
                    <rect
                      x="86"
                      y="57"
                      width={Math.max(4, Math.min(166, errTrue !== 0 ? (errMeasured / errTrue) * 166 : 0))}
                      height="14"
                      rx="4"
                      fill="#0D9488"
                    />
                    {/* Error gap annotation */}
                    <text x="140" y="92" textAnchor="middle" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#B45309">
                      {showErrAnswer
                        ? `e = |${errTrue} − ${errMeasured}| = ${absError.toFixed(2)} (${pctError.toFixed(2)}%)`
                        : `e = |${errTrue} − ${errMeasured}| = ?`}
                    </text>
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Nilai Sebenar (Yn)</label>
                    <input
                      type="number"
                      value={errTrue}
                      onChange={(e) => {
                        setErrTrue(Number(e.target.value));
                        setShowErrAnswer(false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Nilai Diukur (Xn)</label>
                    <input
                      type="number"
                      value={errMeasured}
                      onChange={(e) => {
                        setErrMeasured(Number(e.target.value));
                        setShowErrAnswer(false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                    />
                  </div>
                </div>
                {showErrAnswer ? (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-lg bg-white dark:bg-slate-900/70 py-1.5 px-2 border border-slate-200/70 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500">Mutlak (e)</p>
                        <p className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {absError.toFixed(2)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-white dark:bg-slate-900/70 py-1.5 px-2 border border-slate-200/70 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500">Relatif</p>
                        <p className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {relError.toFixed(4)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-white dark:bg-slate-900/70 py-1.5 px-2 border border-slate-200/70 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500">% Ralat</p>
                        <p className="font-mono text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                          {pctError.toFixed(2)}%
                        </p>
                      </div>
                      <div className="rounded-lg bg-white dark:bg-slate-900/70 py-1.5 px-2 border border-slate-200/70 dark:border-slate-800">
                        <p className="text-[10px] text-slate-500">% Ketepatan</p>
                        <p className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {pctAccuracy.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setShowErrAnswer(false)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Sembunyi Jawapan</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-center py-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Cuba kira ralat mutlak, relatif, % ralat &amp; % ketepatan dahulu.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowErrAnswer(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Tunjuk Jawapan</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (pageIndex === 1) {
    return (
      <div className="h-full flex flex-col justify-center">
      {/* Filterable Comparison Table */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
              Seksyen 1.2 – 1.4.1
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Jadual Perbandingan Jenis Meter AT
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {(['Semua', 'Voltan & Arus', 'Meter Ohm'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setTableFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  tableFilter === cat
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4">Jenis Meter</th>
                <th className="py-3 px-4">Kaedah Sambungan</th>
                <th className="py-3 px-4">Perintang Dalaman</th>
                <th className="py-3 pl-4">Formula / Ciri Skala</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 text-sm">
              {filteredTable.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-4 pr-4 font-semibold text-slate-900 dark:text-white align-top">
                    {row.name}
                  </td>
                  <td className="py-4 px-4 text-slate-700 dark:text-slate-300 align-top">
                    {row.connection}
                  </td>
                  <td className="py-4 px-4 text-slate-700 dark:text-slate-300 align-top">
                    {row.resistor}
                  </td>
                  <td className="py-4 pl-4 align-top space-y-1">
                    <p className="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      {row.formula}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{row.scaleNote}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>
    );
  }

  const isOhmMode = inspectType === 'ohm-series' || inspectType === 'ohm-shunt';

  return (
    <div className="h-full flex flex-col justify-center">
      {/* Panel Pemeriksa Jenis Meter & Simulasi Interaktif Meter Ohm */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-amber-700 dark:text-amber-400 mb-0.5">
              Seksyen 1.4.1 &amp; 1.4.2 · Makmal Litar Interaktif
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {isOhmMode
                ? inspectType === 'ohm-series'
                  ? 'Simulator Interaktif: Meter Ohm Jenis Siri'
                  : 'Simulator Interaktif: Meter Ohm Jenis Pirau'
                : 'Skematik Litar Meter Volt & Meter Arus AT'}
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setVisualMode('interactive')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                visualMode === 'interactive'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isOhmMode ? 'Simulasi Interaktif' : 'Skematik Ringkas SVG'}
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('pdf')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                visualMode === 'pdf'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Rajah Rujukan
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'ohm-series', label: 'Meter Ohm Siri (Interaktif)' },
              { id: 'ohm-shunt', label: 'Meter Ohm Pirau (Interaktif)' },
              { id: 'voltmeter', label: 'Meter Volt AT (Rs)' },
              { id: 'ammeter', label: 'Meter Arus AT (Rsh)' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setInspectType(item.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                inspectType === item.id
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {isOhmMode && visualMode === 'interactive' ? (
          <InteractiveOhmmeterLab mode={inspectType} />
        ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            {visualMode === 'pdf' ? (
              <PdfFigure {...inspectFigure} />
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200 dark:border-slate-700 p-5">
                {inspectType === 'voltmeter' && (
                  <svg viewBox="0 0 560 220" className="w-full h-auto">
                    <text x="280" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">
                      Skematik Ringkas: Meter Volt AT (Perintang Pengganda Rs Bersiri)
                    </text>
                    <line x1="60" y1="115" x2="145" y2="115" stroke="#0F172A" strokeWidth="2.5" />
                    <rect x="145" y="96" width="110" height="38" rx="6" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.5" />
                    <text x="200" y="120" textAnchor="middle" fontFamily="monospace" fontSize="14" fontWeight="700" fill="#3730A3">
                      Rs (Tinggi)
                    </text>
                    <line x1="255" y1="115" x2="335" y2="115" stroke="#0F172A" strokeWidth="2.5" />
                    <circle cx="375" cy="115" r="40" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.5" />
                    <text x="375" y="112" textAnchor="middle" fontSize="13" fontWeight="700" fill="#115E59">
                      GBMK
                    </text>
                    <text x="375" y="130" textAnchor="middle" fontFamily="monospace" fontSize="12" fill="#0D9488">
                      (Rm, Im)
                    </text>
                    <line x1="415" y1="115" x2="500" y2="115" stroke="#0F172A" strokeWidth="2.5" />
                    <circle cx="60" cy="115" r="6" fill="#DC2626" />
                    <circle cx="500" cy="115" r="6" fill="#0F172A" />
                    <text x="60" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#DC2626">
                      + (Merah)
                    </text>
                    <text x="500" y="96" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">
                      − (Hitam)
                    </text>
                    <text x="280" y="192" textAnchor="middle" fontSize="12" fill="#475569">
                      Disambung SELARI merintangi beban · Rs = (V / Im) − Rm
                    </text>
                  </svg>
                )}

                {inspectType === 'ammeter' && (
                  <svg viewBox="0 0 560 240" className="w-full h-auto">
                    <text x="280" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">
                      Skematik Ringkas: Meter Arus AT (Perintang Pirau Rsh Selari)
                    </text>
                    <line x1="60" y1="125" x2="150" y2="125" stroke="#0F172A" strokeWidth="2.5" />
                    <line x1="410" y1="125" x2="500" y2="125" stroke="#0F172A" strokeWidth="2.5" />
                    {/* Top branch: Meter */}
                    <path d="M 150 125 L 150 75 L 245 75" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                    <path d="M 315 75 L 410 75 L 410 125" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                    <circle cx="280" cy="75" r="35" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.5" />
                    <text x="280" y="72" textAnchor="middle" fontSize="12" fontWeight="700" fill="#115E59">
                      GBMK
                    </text>
                    <text x="280" y="88" textAnchor="middle" fontFamily="monospace" fontSize="11" fill="#0D9488">
                      Im, Rm
                    </text>
                    {/* Bottom branch: Rsh */}
                    <path d="M 150 125 L 150 175 L 220 175" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                    <path d="M 340 175 L 410 175 L 410 125" fill="none" stroke="#0F172A" strokeWidth="2.2" />
                    <rect x="220" y="156" width="120" height="38" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
                    <text x="280" y="180" textAnchor="middle" fontFamily="monospace" fontSize="13" fontWeight="700" fill="#92400E">
                      Rsh (Rendah)
                    </text>
                    <text x="95" y="114" fontFamily="monospace" fontSize="12" fontWeight="700" fill="#4F46E5">
                      I masuk →
                    </text>
                    <text x="280" y="222" textAnchor="middle" fontSize="12" fill="#475569">
                      Disambung SESIRI dengan beban · Rsh = (Im × Rm) / (I − Im)
                    </text>
                  </svg>
                )}

                {inspectType === 'ohm-series' && (
                  <img
                    src="/assets/pdf-images/litar-ohm-siri.svg"
                    alt="Skematik Litar Meter Ohm Jenis Siri"
                    className="w-full h-auto"
                  />
                )}

                {inspectType === 'ohm-shunt' && (
                  <img
                    src="/assets/pdf-images/litar-ohm-pirau.svg"
                    alt="Skematik Litar Meter Ohm Jenis Pirau"
                    className="w-full h-auto"
                  />
                )}
              </div>
            )}
          </div>

          {/* Right Explanation: Fungsi R1, R2, Rm (1.4.2) & Meter Ohm warning */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3.5">
              <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                Seksyen 1.4.2 · Fungsi Perintang dalam Litar Meter Ohm
              </p>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  a. Rintangan Arus Terhad (R1)
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Disambung bersiri untuk mengehadkan arus maksimum ke gegelung meter (terutama ketika prob dipintaskan pada 0 Ω) bagi melindungi gegelung daripada terbakar.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  b. Rintangan Pelarasan Sifar (R2)
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Perintang boleh laras (tombol 0 Ω ADJ) untuk menentukur jarum tepat ke 0 Ω sebelum pengukuran, bagi mengimbangi penyusutan voltan bateri dalaman.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  c. Rintangan Meter (Rm)
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  Rintangan dalaman dawai gegelung mekanisme GBMK itu sendiri; diambil kira dalam pengiraan R1 dan R2 demi kejituan Ifsd.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-800 text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
              <strong className="font-semibold">Peringatan Penting (Seksyen 1.3):</strong> Meter ohm mempunyai sumber bateri dalaman sendiri. Bekalan kuasa litar <strong>MESTI DIMATIKAN</strong> sebelum pengukuran rintangan dibuat bagi mengelakkan kerosakan pada meter.
            </div>
          </div>
        </div>
        )}
      </section>
    </div>
  );
};
