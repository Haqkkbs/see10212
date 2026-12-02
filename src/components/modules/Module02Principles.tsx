import React, { useState, useEffect, useRef } from 'react';
import { Power, RotateCcw, Play } from 'lucide-react';
import { PDF_FIGURES } from '../../data/courseData';
import { PdfFigure } from '../PdfFigure';

type DampingMode = 'critical' | 'over' | 'under';

interface DampingConfig {
  id: DampingMode;
  label: string;
  en: string;
  zeta: number;
  color: string;
  summary: string;
  detail: string;
  statusText: string;
}

const DAMPING_MODES: Record<DampingMode, DampingConfig> = {
  critical: {
    id: 'critical',
    label: 'Redaman Kritikal',
    en: 'Critical Damping',
    zeta: 1.0,
    color: '#0D9488',
    statusText: 'IDEAL · Pantas tanpa ayunan',
    summary: 'Keadaan redaman terbaik dalam instrumen analog.',
    detail:
      'Jarum penunjuk bergerak pantas dan terus berhenti pada nilai sebenar tanpa sebarang ayunan dalam masa yang paling singkat.',
  },
  over: {
    id: 'over',
    label: 'Redaman Berlebihan',
    en: 'Over Damping',
    zeta: 2.35,
    color: '#4F46E5',
    statusText: 'PERLAHAN · Risiko bacaan kurang',
    summary: 'Daya redaman terlalu kuat.',
    detail:
      'Jarum penunjuk bergerak sangat perlahan ke arah kedudukan akhir. Jika bacaan diambil terlalu awal, nilai bacaan akan menjadi kurang daripada nilai sebenar.',
  },
  under: {
    id: 'under',
    label: 'Redaman Kurang',
    en: 'Under Damping',
    zeta: 0.2,
    color: '#D97706',
    statusText: 'BERAYUN · Sukar dibaca segera',
    summary: 'Daya redaman terlalu lemah.',
    detail:
      'Jarum penunjuk berayun ke kiri dan kanan melepasi nilai sebenar beberapa kali sebelum berhenti. Ia mengambil masa lama dan menyukarkan bacaan tepat.',
  },
};

interface Module02PrinciplesProps {
  pageIndex: number;
}

export const Module02Principles: React.FC<Module02PrinciplesProps> = ({ pageIndex }) => {
  const [powerOn, setPowerOn] = useState(true);
  const [targetCurrentUa, setTargetCurrentUa] = useState(35);
  const [dampingMode, setDampingMode] = useState<DampingMode>('critical');

  const [needleValue, setNeedleValue] = useState(0);
  const [history, setHistory] = useState<Array<{ t: number; v: number }>>([]);
  const [simTick, setSimTick] = useState(0);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const timeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const targetVal = powerOn ? targetCurrentUa : 0;
  const activeConfig = DAMPING_MODES[dampingMode];

  const triggerStepTest = () => {
    posRef.current = 0;
    velRef.current = 0;
    timeRef.current = 0;
    setNeedleValue(0);
    setHistory([{ t: 0, v: 0 }]);
    setSimTick((n) => n + 1);
  };

  useEffect(() => {
    if (pageIndex !== 1) return;
    let lastTs = performance.now();
    const omega = 5.4;
    const zeta = DAMPING_MODES[dampingMode].zeta;

    const step = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.04);
      lastTs = now;

      const accel =
        -2 * zeta * omega * velRef.current - omega * omega * (posRef.current - targetVal);
      velRef.current += accel * dt;
      posRef.current += velRef.current * dt;

      if (posRef.current < 0) {
        posRef.current = 0;
        if (velRef.current < 0) velRef.current *= -0.15;
      } else if (posRef.current > 58) {
        posRef.current = 58;
        if (velRef.current > 0) velRef.current *= -0.15;
      }

      timeRef.current += dt;
      const currentV = posRef.current;
      const currentT = timeRef.current;

      setNeedleValue(currentV);
      setHistory((prev) => {
        const next = [...prev, { t: currentT, v: currentV }];
        return next.filter((pt) => pt.t >= currentT - 4.5);
      });

      const settled =
        Math.abs(posRef.current - targetVal) < 0.06 && Math.abs(velRef.current) < 0.08;
      if (!settled || currentT < 3.6) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [targetVal, dampingMode, simTick, pageIndex]);

  const needleAngle = -48 + (needleValue / 50) * 96;
  const tMax = history.length > 0 ? Math.max(4.0, history[history.length - 1].t) : 4.0;
  const tMin = Math.max(0, tMax - 4.5);
  const curvePoints = history
    .map((pt) => {
      const x = 44 + ((pt.t - tMin) / 4.5) * 336;
      const y = 165 - (Math.min(58, Math.max(0, pt.v)) / 58) * 135;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const targetY = 165 - (targetVal / 58) * 135;
  const isEquilibrium = Math.abs(needleValue - targetVal) < 0.5;

  // Page 0: 3 Daya Kilas Utama
  if (pageIndex === 0) {
    return (
      <div className="h-full flex flex-col justify-center space-y-6">
        <section>
          <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
            Modul 02 · Seksyen 1.1.1 B
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Prinsip Operasi GBMK: Tiga Daya Kilas Utama
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Apabila arus elektrik mengalir melalui gegelung bergerak, medan magnet terhasil dan bertindak balas dengan medan magnet kekal. Operasi meter bergantung kepada keseimbangan tiga daya kilas berikut:
          </p>
        </section>

        <section className="grid md:grid-cols-3 gap-5">
          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-2">
                01 · Daya Kilas Pertama
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Daya Kilas Pesongan (Td)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-3">
                Deflecting Torque
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                Dihasilkan oleh interaksi antara arus dalam gegelung dengan medan magnet kekal (berdasarkan daya elektromagnet / Hukum Tangan Kiri Fleming). Ia menggerakkan jarum penunjuk dari kedudukan sifar.
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 font-mono text-sm font-semibold text-indigo-800 dark:text-indigo-200 tabular-nums">
              Td ∝ I (berkadar terus dengan arus)
            </div>
          </article>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-2">
                02 · Daya Kilas Kedua
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Daya Kilas Kawalan (Tc)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-3">
                Controlling Torque
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                Disediakan oleh dua <strong>spring pilin</strong> yang bertindak menentang daya kilas pesongan. Apabila bekalan arus diputuskan, spring mengembalikan jarum ke kedudukan sifar (0).
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 font-mono text-sm font-semibold text-teal-800 dark:text-teal-200 tabular-nums">
              Jarum berhenti apabila Td = Tc
            </div>
          </article>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono text-amber-700 dark:text-amber-400 mb-2">
                03 · Daya Kilas Ketiga
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Daya Kilas Redaman
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-3">
                Damping Torque
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                Dihasilkan oleh <strong>arus pusar (eddy current)</strong> yang teraruh pada bekas/rangka aluminium apabila gegelung bergerak memotong medan magnet.
              </p>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 font-mono text-sm font-semibold text-amber-900 dark:text-amber-200">
              Menghalang ayunan (oscillation)
            </div>
          </article>
        </section>
      </div>
    );
  }

  // Page 1: Real-Time Interactive Simulator
  if (pageIndex === 1) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              Simulator Masa Nyata · GBMK (Ifsd = 50 μA)
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Makmal Pesongan Jarum &amp; Lengkung Pemampan
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPowerOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                powerOn
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{powerOn ? 'Bekalan AT: HIDUP' : 'Bekalan AT: MATI'}</span>
            </button>
            <button
              type="button"
              onClick={triggerStepTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Uji Pesongan dari 0</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-3.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-1">
                <span>PAPAN SKALA METER GBMK (0 – 50 μA)</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  Bacaan: {needleValue.toFixed(1)} μA
                </span>
              </div>
              <svg viewBox="0 0 420 190" className="w-full max-h-[195px] h-auto mx-auto">
                <path d="M 55 170 A 170 170 0 0 1 365 170" fill="none" stroke="#E2E8F0" strokeWidth="14" />
                <path d="M 45 166 A 180 180 0 0 1 375 166" fill="none" stroke="#0F172A" strokeWidth="2.4" />
                {powerOn && (
                  <g transform={`rotate(${-48 + (targetCurrentUa / 50) * 96} 210 206)`}>
                    <polygon points="210,18 204,7 216,7" fill={activeConfig.color} />
                  </g>
                )}
                {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map((val) => {
                  const deg = -48 + (val / 50) * 96;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const isMajor = val % 10 === 0;
                  return (
                    <g key={val}>
                      <line
                        x1={210 + 180 * Math.cos(rad)}
                        y1={206 + 180 * Math.sin(rad)}
                        x2={210 + (isMajor ? 164 : 171) * Math.cos(rad)}
                        y2={206 + (isMajor ? 164 : 171) * Math.sin(rad)}
                        stroke="#0F172A"
                        strokeWidth={isMajor ? 2.2 : 1.2}
                      />
                      {isMajor && (
                        <text
                          x={210 + 148 * Math.cos(rad)}
                          y={206 + 148 * Math.sin(rad) + 4}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="monospace"
                          fill="#334155"
                        >
                          {val}
                        </text>
                      )}
                    </g>
                  );
                })}
                <g transform={`rotate(${needleAngle} 210 206)`}>
                  <line x1="210" y1="206" x2="210" y2="30" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
                </g>
                <circle cx="210" cy="186" r="12" fill="#1E293B" />
                <circle cx="210" cy="186" r="5" fill="#94A3B8" />
              </svg>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-3.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-1">
                <span>GRAF LENGKUNG PEMAMPAN MASA NYATA</span>
                <span style={{ color: activeConfig.color }} className="font-semibold">
                  {activeConfig.label}
                </span>
              </div>
              <svg viewBox="0 0 400 190" className="w-full max-h-[185px] h-auto mx-auto">
                {[45, 85, 125, 165].map((y) => (
                  <line key={y} x1="44" y1={y} x2="380" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                ))}
                <line x1="44" y1="18" x2="44" y2="165" stroke="#0F172A" strokeWidth="2" />
                <line x1="44" y1="165" x2="384" y2="165" stroke="#0F172A" strokeWidth="2" />
                <line x1="44" y1={targetY} x2="380" y2={targetY} stroke="#64748B" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x="50" y={Math.max(28, targetY - 5)} fontSize="10" fill="#475569" fontFamily="monospace">
                  Nilai Sebenar ({targetVal} μA)
                </text>
                {curvePoints && (
                  <polyline
                    points={curvePoints}
                    fill="none"
                    stroke={activeConfig.color}
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}
                <text x="14" y="100" transform="rotate(-90 14 100)" fontSize="11" fontWeight="600" fill="#334155">
                  Bacaan (μA)
                </text>
                <text x="342" y="183" fontSize="11" fontWeight="600" fill="#334155">
                  Masa (s)
                </text>
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3.5">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
              <div className="flex items-baseline justify-between mb-1.5">
                <label htmlFor="current-slider" className="text-sm font-semibold text-slate-900 dark:text-white">
                  Arus Masukan (I)
                </label>
                <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                  {powerOn ? `${targetCurrentUa} μA` : '0 μA (MATI)'}
                </span>
              </div>
              <input
                id="current-slider"
                type="range"
                min={5}
                max={50}
                step={1}
                value={targetCurrentUa}
                disabled={!powerOn}
                onChange={(e) => setTargetCurrentUa(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer disabled:opacity-40"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1 tabular-nums">
                <span>5 μA</span>
                <span>25 μA</span>
                <span>50 μA (Ifsd)</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Pilih Keadaan Redaman (Arus Pusar)
              </p>
              {(Object.values(DAMPING_MODES) as DampingConfig[]).map((cfg) => {
                const active = cfg.id === dampingMode;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => {
                      setDampingMode(cfg.id);
                      posRef.current = 0;
                      velRef.current = 0;
                      timeRef.current = 0;
                      setHistory([{ t: 0, v: 0 }]);
                      setSimTick((n) => n + 1);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-400'
                        : 'bg-transparent border-slate-200 dark:border-slate-700 hover:bg-white/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {cfg.label}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {cfg.statusText}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-500">Td = {((targetVal / 50) * 100).toFixed(0)}% · Tc = {((needleValue / 50) * 100).toFixed(0)}%</span>
                <span className={isEquilibrium ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                  {isEquilibrium ? 'STABIL (Td = Tc)' : 'BERGERAK'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                {activeConfig.detail}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPowerOn(true);
                  setTargetCurrentUa(35);
                  setDampingMode('critical');
                  triggerStepTest();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Set Semula Simulator</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Page 2: Lengkung Pemampan Reference
  return (
    <div className="h-full flex flex-col justify-center space-y-5">
      <div>
        <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
          Seksyen 1.1.2 · Perbandingan Rasmi
        </p>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Lengkung Pemampan (Damping Curve) Instrumen Analog
        </h2>
      </div>
      <section className="grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7">
          <PdfFigure {...PDF_FIGURES.damping} imageClassName="max-h-[360px] w-full object-contain" />
        </div>
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 space-y-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            3 Keadaan Redaman
          </h3>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            <div className="py-3 first:pt-0">
              <p className="font-semibold text-teal-700 dark:text-teal-400">
                a. Redaman Kritikal (Critical Damping)
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {DAMPING_MODES.critical.detail}
              </p>
            </div>
            <div className="py-3">
              <p className="font-semibold text-indigo-700 dark:text-indigo-400">
                b. Redaman Berlebihan (Over Damping)
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {DAMPING_MODES.over.detail}
              </p>
            </div>
            <div className="py-3 last:pb-0">
              <p className="font-semibold text-amber-700 dark:text-amber-400">
                c. Redaman Kurang (Under Damping)
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {DAMPING_MODES.under.detail}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
