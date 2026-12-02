import React, { useState } from 'react';
import { Calculator, AlertTriangle } from 'lucide-react';
import { PDF_FIGURES } from '../../data/courseData';
import { PdfFigure } from '../PdfFigure';
import { InteractiveOhmmeterLab } from '../InteractiveOhmmeterLab';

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

  // Ammeter Rsh state
  const [aTargetMa, setATargetMa] = useState(100); // mA
  const [aImMa, setAImMa] = useState(1); // mA
  const [aRm, setARm] = useState(50); // Ohm

  // Sensitivity state (Exact example from Section 1.6.2: Ifsd = 50 uA, Range = 10 V)
  const [sIfsdUa, setSIfsdUa] = useState(50);
  const [sRangeV, setSRangeV] = useState(10);

  // Scale & Error state (Exact examples from Sections 1.7.3 & 1.11.2)
  const [scaleRead, setScaleRead] = useState(44);
  const [scaleMax, setScaleMax] = useState(50);
  const [scaleRange, setScaleRange] = useState(5);
  const [errTrue, setErrTrue] = useState(50);
  const [errMeasured, setErrMeasured] = useState(49);

  // Table filter & Inspector
  const [tableFilter, setTableFilter] = useState<'Semua' | 'Voltan & Arus' | 'Meter Ohm'>('Semua');
  const [inspectType, setInspectType] = useState<MeterInspectType>('ohm-series');
  const [visualMode, setVisualMode] = useState<'interactive' | 'pdf'>('interactive');

  // Voltmeter calculations
  const vImA = Math.max(vImUa, 0.1) * 1e-6;
  const rsSingle = vTarget / vImA - vRm;
  const r2Dual = vTarget / vImA - vRm;
  const r1Dual = vHigh / vImA - vRm - Math.max(0, r2Dual);

  // Ammeter calculation
  const aValid = aTargetMa > aImMa;
  const rshVal = aValid ? (aImMa * aRm) / (aTargetMa - aImMa) : 0;

  // Sensitivity calculation
  const sensitivityVal = 1 / (Math.max(sIfsdUa, 0.1) * 1e-6);
  const rvTotal = sensitivityVal * sRangeV;

  // Scale & Error calculation
  const actualReading = scaleMax > 0 ? (scaleRead / scaleMax) * scaleRange : 0;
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
      <div className="h-full flex flex-col justify-center space-y-5">
        <section>
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
            Modul 03 · Seksyen 1.2, 1.6.2, 1.7.2 &amp; 1.11.2
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Kalkulator Formula Rasmi SEE10212
          </h1>
        </section>

        {/* Formula Calculator Card */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Kalkulator Formula SEE10212
            </h2>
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
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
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

        {/* Tab 1: Voltmeter Rs */}
        {calcTab === 'voltmeter' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setVMode('single')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                      vMode === 'single'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Julat Tunggal
                  </button>
                  <button
                    type="button"
                    onClick={() => setVMode('dual')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                      vMode === 'dual'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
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
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Muat Preset (Ifsd = 50 μA, Rm = 1 kΩ)
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    {vMode === 'single' ? 'Julat Voltan (V)' : 'Julat Rendah V2 (V)'}
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={vTarget}
                    onChange={(e) => setVTarget(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
                {vMode === 'dual' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Julat Tinggi V1 (V)
                    </label>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={vHigh}
                      onChange={(e) => setVHigh(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Arus Skala Penuh Im / Ifsd (μA)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={5}
                    value={vImUa}
                    onChange={(e) => setVImUa(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Rintangan Gegelung Rm (Ω)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={50}
                    value={vRm}
                    onChange={(e) => setVRm(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-900 space-y-3">
              <p className="text-xs font-mono text-indigo-700 dark:text-indigo-300">
                FORMULA SEKSYEN 1.2 A
              </p>
              {vMode === 'single' ? (
                <>
                  <p className="font-mono text-sm text-slate-800 dark:text-slate-200">
                    Rs = (V / Im) − Rm
                  </p>
                  <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Nilai Perintang Pengganda (Rs):
                    </p>
                    <p className="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums mt-1">
                      {formatOhm(rsSingle)}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    R2 = (V2 / Im) − Rm
                    <br />
                    R1 = (V1 / Im) − Rm − R2
                  </p>
                  <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 space-y-2">
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Perintang Julat Rendah (R2):
                      </p>
                      <p className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                        {formatOhm(r2Dual)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Perintang Julat Tinggi (R1):
                      </p>
                      <p className="text-xl font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                        {formatOhm(r1Dual)}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Ammeter Rsh */}
        {calcTab === 'ammeter' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setATargetMa(100);
                    setAImMa(1);
                    setARm(50);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Muat Preset (I = 100 mA, Im = 1 mA, Rm = 50 Ω)
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Arus Julat Maks I (mA)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={aTargetMa}
                    onChange={(e) => setATargetMa(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Arus Meter Im (mA)
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={aImMa}
                    onChange={(e) => setAImMa(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Rintangan Gegelung Rm (Ω)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={aRm}
                    onChange={(e) => setARm(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Perintang Pirau (Rsh) sentiasa bernilai sangat rendah untuk memintas arus (I − Im).
                </span>
              </p>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-teal-50/70 dark:bg-teal-950/35 border border-teal-200/80 dark:border-teal-900 space-y-3">
              <p className="text-xs font-mono text-teal-700 dark:text-teal-300">
                FORMULA SEKSYEN 1.2 B
              </p>
              <p className="font-mono text-sm text-slate-800 dark:text-slate-200">
                Rsh = (Im × Rm) / (I − Im)
              </p>
              <div className="pt-2 border-t border-teal-200/70 dark:border-teal-800">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Nilai Perintang Pirau (Rsh):
                </p>
                {aValid ? (
                  <>
                    <p className="text-2xl font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums mt-1">
                      {rshVal.toFixed(4)} Ω
                    </p>
                    <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                      Arus dipintas melalui Rsh: {(aTargetMa - aImMa).toFixed(2)} mA
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-semibold text-rose-600 dark:text-rose-400 mt-1">
                    Nilai I mestilah lebih besar daripada Im.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Sensitivity S & Rv */}
        {calcTab === 'sensitivity' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Kira kepekaan meter (Ω/V) dan jumlah rintangan dalaman meter volt (Rv).
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSIfsdUa(50);
                    setSRangeV(10);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Preset Nota (50 μA · Julat 10 V)
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Arus Pesongan Skala Penuh Ifsd (μA)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={sIfsdUa}
                    onChange={(e) => setSIfsdUa(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Julat Voltan Dipilih Vrange (V)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={sRangeV}
                    onChange={(e) => setSRangeV(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-900 space-y-3">
              <p className="text-xs font-mono text-indigo-700 dark:text-indigo-300">
                FORMULA SEKSYEN 1.6.2
              </p>
              <p className="font-mono text-xs text-slate-800 dark:text-slate-200">
                S = 1 / Ifsd &nbsp;·&nbsp; Rv = S × Vrange
              </p>
              <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Kepekaan (S)</p>
                  <p className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {(sensitivityVal / 1000).toFixed(1)} kΩ/V
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Rintangan (Rv)</p>
                  <p className="text-xl font-bold font-mono text-teal-700 dark:text-teal-300 tabular-nums">
                    {formatOhm(rvTotal)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Scale Reading & Error Calculation */}
        {calcTab === 'scale-error' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Analog Scale Reader */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Bacaan Skala Analog (1.7.2)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setScaleRead(44);
                    setScaleMax(50);
                    setScaleRange(5);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Preset: 44/50 × 5 mA
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Bacaan Skala</label>
                  <input
                    type="number"
                    value={scaleRead}
                    onChange={(e) => setScaleRead(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Maks Skala</label>
                  <input
                    type="number"
                    value={scaleMax}
                    onChange={(e) => setScaleMax(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Julat Dipilih</label>
                  <input
                    type="number"
                    value={scaleRange}
                    onChange={(e) => setScaleRange(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-baseline justify-between">
                <span className="text-xs font-mono text-slate-500">
                  ({scaleRead} / {scaleMax}) × {scaleRange}
                </span>
                <span className="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 tabular-nums">
                  {actualReading.toFixed(2)} unit
                </span>
              </div>
            </div>

            {/* Error Calculator */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Pengiraan Ralat (1.11.2)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setErrTrue(50);
                    setErrMeasured(49);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Preset Nota: 50 V vs 49 V
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Nilai Sebenar (Yn)</label>
                  <input
                    type="number"
                    value={errTrue}
                    onChange={(e) => setErrTrue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Nilai Diukur (Xn)</label>
                  <input
                    type="number"
                    value={errMeasured}
                    onChange={(e) => setErrMeasured(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div>
                  <p className="text-[11px] text-slate-500">Mutlak (e)</p>
                  <p className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {absError.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Relatif</p>
                  <p className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {relError.toFixed(4)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">% Ralat</p>
                  <p className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    {pctError.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">% Ketepatan</p>
                  <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {pctAccuracy.toFixed(2)}%
                  </p>
                </div>
              </div>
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
