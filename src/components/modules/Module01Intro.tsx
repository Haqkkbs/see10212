import React, { useState, useMemo } from 'react';
import { Search, CheckCircle2, Circle, ArrowRight, BookOpen } from 'lucide-react';
import {
  ANALOG_PRINCIPLES,
  GBMK_HOTSPOTS,
  GLOSSARY_ITEMS,
  LEARNING_OUTCOMES,
  PDF_FIGURES,
} from '../../data/courseData';
import { ModuleId } from '../../types';
import { PdfFigure } from '../PdfFigure';
import { AnalogPrincipleKey, AnalogPrincipleVisual } from '../AnalogPrincipleVisual';

const PRINCIPLE_KEYS: AnalogPrincipleKey[] = [
  'pmmc',
  'moving-iron',
  'electrodynamometer',
  'hot-wire',
  'thermocouple',
  'induction',
  'electrostatic',
];

interface Module01IntroProps {
  pageIndex: number;
  onNavigate: (id: ModuleId) => void;
}

export const Module01Intro: React.FC<Module01IntroProps> = ({ pageIndex, onNavigate }) => {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(GBMK_HOTSPOTS[0].id);
  const [selectedPrincipleIdx, setSelectedPrincipleIdx] = useState<number>(0);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [checkedOutcomes, setCheckedOutcomes] = useState<number[]>([]);

  const selectedHotspot =
    GBMK_HOTSPOTS.find((h) => h.id === selectedHotspotId) ?? GBMK_HOTSPOTS[0];

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ITEMS;
    return GLOSSARY_ITEMS.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
    );
  }, [glossaryQuery]);

  const toggleOutcome = (index: number) => {
    setCheckedOutcomes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // Page 0: Gambaran Keseluruhan
  if (pageIndex === 0) {
    return (
      <div className="h-full flex flex-col justify-center gap-6">
        <section className="rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 text-white p-7 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-indigo-200 mb-3">
            <span>SEE10212</span>
            <span aria-hidden="true">·</span>
            <span>Alat Pengukuran</span>
            <span aria-hidden="true">·</span>
            <span>Modul 01</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl leading-tight">
            Topik 1: Meter Arus Terus (AT)
          </h1>
          <p className="mt-4 text-indigo-100/90 max-w-3xl leading-relaxed text-base sm:text-lg">
            Kuasai konsep asas mekanisme Gegelung Bergerak Magnet Kekal (GBMK), kaedah pengukuran voltan, arus, dan rintangan menggunakan meter analog serta multimeter digital, hingga analisis ralat pengukuran.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-3xl font-bold font-mono tabular-nums text-white">11</p>
              <p className="text-xs text-indigo-200 mt-1">Subtopik Lengkap (1.1 – 1.11)</p>
            </div>
            <div>
              <p className="text-3xl font-bold font-mono tabular-nums text-teal-300">9</p>
              <p className="text-xs text-indigo-200 mt-1">Hasil Pembelajaran Kursus</p>
            </div>
            <div>
              <p className="text-3xl font-bold font-mono tabular-nums text-amber-300">5</p>
              <p className="text-xs text-indigo-200 mt-1">Komponen Binaan GBMK</p>
            </div>
            <div>
              <p className="text-3xl font-bold font-mono tabular-nums text-white">3</p>
              <p className="text-xs text-indigo-200 mt-1">Daya Kilas Utama Operasi</p>
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
              Mekanisme Utama (Seksyen 1.1)
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>Gegelung Bergerak Magnet Kekal (GBMK / PMMC)</strong> ialah mekanisme paling meluas dalam meter volt AT, meter arus AT, meter ohm, dan multimeter analog.
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-1">
              Keupayaan AT &amp; AU
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Direka khusus untuk mengukur kuantiti <strong>Arus Terus (AT / DC)</strong>, namun boleh mengukur <strong>Arus Ulang Alik (AU / AC)</strong> apabila disambung melalui litar penerus (<em>rectifier</em>).
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Page 1: Hasil Pembelajaran
  if (pageIndex === 1) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mb-1">
              Objektif Kursus SEE10212
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              9 Hasil Pembelajaran Topik 1
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Ditanda difahami: {checkedOutcomes.length} / {LEARNING_OUTCOMES.length}
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
          Klik mana-mana hasil pembelajaran untuk menanda semak tahap penguasaan anda:
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LEARNING_OUTCOMES.map((outcome, idx) => {
            const done = checkedOutcomes.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleOutcome(idx)}
                className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-2.5 ${
                  done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70 hover:border-indigo-300 dark:hover:border-indigo-700'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  )}
                </span>
                <span className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                  <strong className="font-mono text-indigo-700 dark:text-indigo-300 mr-1 tabular-nums">
                    {idx + 1}.
                  </strong>
                  {outcome}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // Page 2: Prinsip Instrumen Analog Elektrik (Interaktif dengan Gambar Rajah)
  if (pageIndex === 2) {
    const activePrinciple = ANALOG_PRINCIPLES[selectedPrincipleIdx] ?? ANALOG_PRINCIPLES[0];
    const activeKey = PRINCIPLE_KEYS[selectedPrincipleIdx] ?? 'pmmc';

    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400 mb-0.5">
              Seksyen 1.1 · Konsep Asas Meter AT
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              7 Prinsip Instrumen Pengukuran Analog Elektrik
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Pilih mana-mana prinsip di sebelah kiri untuk melihat rajah binaan
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Clickable List of 7 Terms */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-1.5">
            {ANALOG_PRINCIPLES.map((item, i) => {
              const isSelected = i === selectedPrincipleIdx;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setSelectedPrincipleIdx(i)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-500 dark:border-indigo-400 shadow-xs'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`font-mono text-xs tabular-nums shrink-0 ${
                          isSelected
                            ? 'font-bold text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400'
                        }`}
                      >
                        0{i + 1}
                      </span>
                      <span
                        className={`font-semibold text-sm truncate ${
                          isSelected
                            ? 'text-indigo-900 dark:text-indigo-200'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-6 truncate">
                      {item.en}
                      {item.primary ? ' · Fokus Utama Kursus' : ''}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'text-indigo-600 dark:text-indigo-400 translate-x-0.5'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Live Illustrated Cutaway Diagram + Technical Summary */}
          <div className="lg:col-span-7">
            <AnalogPrincipleVisual
              principleKey={activeKey}
              title={activePrinciple.name}
              enTitle={activePrinciple.en}
              note={activePrinciple.note}
            />
          </div>
        </div>
      </section>
    );
  }

  // Page 3: Rajah Interaktif Titik Panas GBMK
  if (pageIndex === 3) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
              Seksyen 1.1.1 A · Rajah Interaktif Titik Panas
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Pembinaan Asas Mekanisme GBMK (PMMC)
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Klik nombor (1–5) pada rajah untuk memeriksa komponen
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-3 flex flex-col justify-center">
            <svg
              viewBox="0 0 600 410"
              className="w-full max-h-[430px] h-auto select-none mx-auto"
              role="img"
              aria-label="Rajah interaktif binaan asas GBMK dengan lima titik panas komponen"
            >
              <path
                d="M 150 115 A 220 220 0 0 1 450 115"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                d="M 162 110 A 206 206 0 0 1 438 110"
                fill="none"
                stroke="#334155"
                strokeWidth="2"
              />
              {[-45, -30, -15, 0, 15, 30, 45].map((deg, idx) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                const cx = 300;
                const cy = 270;
                return (
                  <line
                    key={idx}
                    x1={cx + 195 * Math.cos(rad)}
                    y1={cy + 195 * Math.sin(rad)}
                    x2={cx + 212 * Math.cos(rad)}
                    y2={cy + 212 * Math.sin(rad)}
                    stroke="#0F172A"
                    strokeWidth={idx % 2 === 0 ? 2.5 : 1.5}
                  />
                );
              })}
              <text x="152" y="92" fontSize="13" fontWeight="700" fill="#334155" fontFamily="monospace">
                0
              </text>
              <text x="292" y="54" fontSize="12" fontWeight="600" fill="#475569" fontFamily="sans-serif">
                SKALA
              </text>
              <text x="432" y="92" fontSize="13" fontWeight="700" fill="#334155" fontFamily="monospace">
                MAX
              </text>

              <path
                d="M 100 185 L 185 185 C 165 210 165 305 185 330 L 100 330 C 72 300 72 215 100 185 Z"
                fill={selectedHotspotId === 'magnet' ? '#DC2626' : '#EF4444'}
                stroke="#991B1B"
                strokeWidth="2.5"
              />
              <path
                d="M 500 185 L 415 185 C 435 210 435 305 415 330 L 500 330 C 528 300 528 215 500 185 Z"
                fill={selectedHotspotId === 'magnet' ? '#2563EB' : '#3B82F6'}
                stroke="#1E40AF"
                strokeWidth="2.5"
              />
              <path
                d="M 100 330 Q 100 398 300 398 Q 500 398 500 330 L 455 330 Q 455 364 300 364 Q 145 364 145 330 Z"
                fill="#64748B"
                stroke="#334155"
                strokeWidth="2"
              />
              <text x="122" y="268" fontSize="34" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
                N
              </text>
              <text x="454" y="268" fontSize="34" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
                S
              </text>

              <g stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4">
                <line x1="185" y1="225" x2="232" y2="238" />
                <line x1="182" y1="258" x2="225" y2="258" />
                <line x1="185" y1="292" x2="232" y2="278" />
                <line x1="415" y1="225" x2="368" y2="238" />
                <line x1="418" y1="258" x2="375" y2="258" />
                <line x1="415" y1="292" x2="368" y2="278" />
              </g>

              <rect
                x="230"
                y="198"
                width="140"
                height="120"
                rx="14"
                fill={selectedHotspotId === 'coil' ? '#FEF3C7' : '#FFFBEB'}
                stroke={selectedHotspotId === 'coil' ? '#D97706' : '#B45309'}
                strokeWidth="8"
              />
              <rect
                x="236"
                y="204"
                width="128"
                height="108"
                rx="10"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="3"
              />

              <circle
                cx="300"
                cy="258"
                r="46"
                fill={selectedHotspotId === 'core' ? '#4F46E5' : '#64748B'}
                stroke="#1E293B"
                strokeWidth="3"
              />
              {/* Concentric Phosphor-Bronze Spiral Control Spring (mounted directly on central pivot spindle) */}
              {(() => {
                const pts: string[] = [];
                const cx = 300;
                const cy = 258;
                const turns = 2.65;
                const steps = 72;
                for (let i = 0; i <= steps; i++) {
                  const t = i / steps;
                  const angle = t * turns * Math.PI * 2 - Math.PI / 2;
                  const r = 11 + t * 21; // r = 11..32 cleanly inside the soft-iron core (r=46)
                  const px = cx + Math.cos(angle) * r;
                  const py = cy + Math.sin(angle) * r;
                  pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
                }
                const lastAngle = turns * Math.PI * 2 - Math.PI / 2;
                const anchorX = cx + Math.cos(lastAngle) * 36;
                const anchorY = cy + Math.sin(lastAngle) * 36;
                const springStroke = selectedHotspotId === 'spring' ? '#2DD4BF' : '#F59E0B';
                return (
                  <g>
                    {/* Subtle contrast halo behind spiral */}
                    <path
                      d={pts.join(' ')}
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="5"
                      strokeLinecap="round"
                      opacity="0.45"
                    />
                    {/* Phosphor-bronze hairspring spiral */}
                    <path
                      d={pts.join(' ')}
                      fill="none"
                      stroke={springStroke}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    {/* Fixed anchor post for outer end of control spring */}
                    <line
                      x1={(cx + Math.cos(lastAngle) * 32).toFixed(1)}
                      y1={(cy + Math.sin(lastAngle) * 32).toFixed(1)}
                      x2={anchorX.toFixed(1)}
                      y2={anchorY.toFixed(1)}
                      stroke={springStroke}
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={anchorX}
                      cy={anchorY}
                      r="3.8"
                      fill="#E2E8F0"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })()}

              <g transform="rotate(24 300 258)">
                <polygon
                  points="296,258 304,258 301,68 299,68"
                  fill={selectedHotspotId === 'pointer' ? '#4F46E5' : '#DC2626'}
                />
                <circle cx="300" cy="258" r="9" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
              </g>

              {GBMK_HOTSPOTS.map((spot) => {
                const cx = (spot.x / 100) * 600;
                const cy = (spot.y / 100) * 410;
                const active = spot.id === selectedHotspotId;
                return (
                  <g
                    key={spot.id}
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${spot.number}. ${spot.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedHotspotId(spot.id);
                      }
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={active ? 22 : 17}
                      fill={active ? '#4F46E5' : '#0F172A'}
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <text
                      x={cx}
                      y={cy + 5}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="700"
                      fill="#FFFFFF"
                      fontFamily="monospace"
                    >
                      {spot.number}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              {GBMK_HOTSPOTS.map((spot) => {
                const active = spot.id === selectedHotspotId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                      active
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-500 dark:border-indigo-400'
                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        <span className="font-mono text-indigo-600 dark:text-indigo-400 mr-2">
                          0{spot.number}.
                        </span>
                        {spot.title}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                        {spot.en}
                      </span>
                    </div>
                    {active && (
                      <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 leading-snug">
                        {spot.description}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-1 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Dipilih: {selectedHotspot.title}</span>
              <button
                type="button"
                onClick={() => onNavigate('mod-02')}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Ke Simulator Daya Kilas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Page 4: Galeri Gambar & Rajah Rujukan
  if (pageIndex === 4) {
    return (
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-teal-700 dark:text-teal-400">
              Galeri Visual · Klik Mana-mana Rajah untuk Zum Lightbox
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Gambar &amp; Rajah Rujukan Topik 1
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Latar putih bersih dikekalkan dalam Mod Gelap
          </span>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <PdfFigure {...PDF_FIGURES.gbmk} imageClassName="max-h-[190px] w-full object-contain" />
          <PdfFigure {...PDF_FIGURES.sambungan} imageClassName="max-h-[190px] w-full object-contain" />
          <PdfFigure {...PDF_FIGURES.analogMeter} imageClassName="max-h-[190px] w-full object-contain" />
          <PdfFigure {...PDF_FIGURES.digitalMeter} imageClassName="max-h-[190px] w-full object-contain" />
        </div>
      </section>
    );
  }

  // Page 5: Glosari Mini
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-mono text-amber-700 dark:text-amber-400">
            Rujukan Pantas Istilah
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Glosari Mini Topik 1</span>
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={glossaryQuery}
            onChange={(e) => setGlossaryQuery(e.target.value)}
            placeholder="Cari istilah (cth: pirau, paralaks)..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {filteredGlossary.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
          Tiada istilah ditemui untuk carian &ldquo;{glossaryQuery}&rdquo;.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredGlossary.map((item) => (
            <div
              key={item.term}
              className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/70"
            >
              <div className="flex items-baseline justify-between gap-2 mb-0.5">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                  {item.term}
                </h3>
                <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 shrink-0">
                  {item.section}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 italic">
                {item.en}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                {item.definition}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
