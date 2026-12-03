import React, { useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';

export type AnalogPrincipleKey =
  | 'pmmc'
  | 'moving-iron'
  | 'electrodynamometer'
  | 'hot-wire'
  | 'thermocouple'
  | 'induction'
  | 'electrostatic';

interface PrincipleMeta {
  key: AnalogPrincipleKey;
  supply: string;
  scaleType: string;
  application: string;
  inputLabel: string;
}

export const PRINCIPLE_DETAILS: Record<AnalogPrincipleKey, PrincipleMeta> = {
  pmmc: {
    key: 'pmmc',
    supply: 'AT sahaja (AU perlu penerus)',
    scaleType: 'Seragam (Linear, Td ∝ I)',
    application: 'Meter Volt AT, Meter Arus AT, Meter Ohm & Multimeter Analog',
    inputLabel: 'Arus AT (I)',
  },
  'moving-iron': {
    key: 'moving-iron',
    supply: 'AT & AU',
    scaleType: 'Tidak seragam (Padat di 0, Td ∝ I²)',
    application: 'Meter panel suis industri & pengukuran voltan/arus AU',
    inputLabel: 'Arus Gegelung (AT/AU)',
  },
  electrodynamometer: {
    key: 'electrodynamometer',
    supply: 'AT & AU (RMS Sebenar)',
    scaleType: 'Linear (Watt) / Tidak seragam (V, A)',
    application: 'Meter Watt (Wattmeter) & instrumen piawai makmal',
    inputLabel: 'Arus I₁ & I₂',
  },
  'hot-wire': {
    key: 'hot-wire',
    supply: 'AT, AU & Frekuensi Tinggi (RF)',
    scaleType: 'Tidak seragam (Haba ∝ I²)',
    application: 'Pengukuran arus frekuensi radio (RF) tanpa kesan aruhan',
    inputLabel: 'Arus Pemanas (I)',
  },
  thermocouple: {
    key: 'thermocouple',
    supply: 'AT, AU & Frekuensi Sangat Tinggi',
    scaleType: 'Tidak seragam (∝ I²)',
    application: 'Meter arus RF berkepekaan tinggi & penderia suhu',
    inputLabel: 'Arus Diukur (AT/AU/RF)',
  },
  induction: {
    key: 'induction',
    supply: 'AU sahaja (50 / 60 Hz)',
    scaleType: 'Luas (sehingga 300°)',
    application: 'Meter Tenaga Elektrik (kWj) & meter papan suis AU',
    inputLabel: 'Beban AU (50 Hz)',
  },
  electrostatic: {
    key: 'electrostatic',
    supply: 'AT & AU (Voltan Tinggi)',
    scaleType: 'Tidak seragam (Td ∝ V²)',
    application: 'Meter Volt voltan tinggi (kV) — hampir sifar arus beban',
    inputLabel: 'Voltan Tinggi (kV)',
  },
};

interface AnalogPrincipleVisualProps {
  principleKey: AnalogPrincipleKey;
  title: string;
  enTitle: string;
  note: string;
}

export const AnalogPrincipleVisual: React.FC<AnalogPrincipleVisualProps> = ({
  principleKey,
  title,
  enTitle,
  note,
}) => {
  const meta = PRINCIPLE_DETAILS[principleKey];
  const [autoPlay, setAutoPlay] = useState(true);
  const [manualLevel, setManualLevel] = useState(0.72); // 0..1
  const [animTime, setAnimTime] = useState(0); // continuous seconds for smooth animation
  const [movingIronType, setMovingIronType] = useState<'attraction' | 'repulsion'>('attraction');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!autoPlay || prefersReduced) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setAnimTime((t) => t + dt);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoPlay]);

  // Smooth oscillating input level (0 -> 0.95 -> 0) when autoPlay is enabled
  const level = autoPlay ? 0.48 + 0.47 * Math.sin(animTime * 1.55 - Math.PI / 2) : manualLevel;
  const quadLevel = level * level; // Non-linear I² / V² deflection response
  const isEnergized = level > 0.06;

  // Continuous disc rotation phase for Induction meter
  const discAngle = (animTime * 140 * Math.max(0.25, level)) % 360;
  // Moving dash offset for current/flux flow animations
  const dashOffset = -(animTime * 28);

  return (
    <div className="h-full flex flex-col justify-between gap-2.5">
      {/* Diagram Frame (Clean Light Technical Plate even in Dark Mode) */}
      <div className="rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-3 flex flex-col items-center justify-between gap-2">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 px-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-indigo-700">SIMULASI PRINSIP OPERASI</span>
            {principleKey === 'moving-iron' && (
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMovingIronType('attraction')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    movingIronType === 'attraction'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Jenis Tarikan
                </button>
                <button
                  type="button"
                  onClick={() => setMovingIronType('repulsion')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    movingIronType === 'repulsion'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Jenis Tolakan
                </button>
              </div>
            )}
          </div>
          <span className="tabular-nums font-semibold text-slate-600">
            {meta.inputLabel}: {Math.round(level * 100)}%
          </span>
        </div>

        {/* 1. PMMC / GBMK */}
        {principleKey === 'pmmc' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip GBMK">
            {/* Linear Scale Arc (-38° to +38°) */}
            <path d="M 150 58 A 128 128 0 0 1 310 58" fill="none" stroke="#E2E8F0" strokeWidth="12" strokeLinecap="round" />
            <path d="M 154 56 A 122 122 0 0 1 306 56" fill="none" stroke="#334155" strokeWidth="1.8" />
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const rad = ((-38 + f * 76 - 90) * Math.PI) / 180;
              return (
                <line
                  key={f}
                  x1={230 + Math.cos(rad) * 114}
                  y1={154 + Math.sin(rad) * 114}
                  x2={230 + Math.cos(rad) * 124}
                  y2={154 + Math.sin(rad) * 124}
                  stroke="#0F172A"
                  strokeWidth="1.6"
                />
              );
            })}
            <text x="142" y="48" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#475569">0</text>
            <text x="230" y="23" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">SKALA SERAGAM (Td ∝ I)</text>
            <text x="314" y="48" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#475569">MAX</text>

            {/* Horseshoe Magnet Poles N & S */}
            <path d="M 76 106 L 146 106 C 130 124 130 182 146 200 L 76 200 C 54 178 54 128 76 106 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
            <path d="M 384 106 L 314 106 C 330 124 330 182 314 200 L 384 200 C 406 178 406 128 384 106 Z" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2.2" />
            <text x="96" y="162" fontSize="26" fontWeight="800" fill="#FFFFFF">N</text>
            <text x="346" y="162" fontSize="26" fontWeight="800" fill="#FFFFFF">S</text>

            {/* Radial Flux Lines */}
            <g stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 3">
              <line x1="142" y1="132" x2="180" y2="142" />
              <line x1="138" y1="154" x2="178" y2="154" />
              <line x1="142" y1="176" x2="180" y2="166" />
              <line x1="318" y1="132" x2="280" y2="142" />
              <line x1="322" y1="154" x2="282" y2="154" />
              <line x1="318" y1="176" x2="280" y2="166" />
            </g>

            {/* Rotating Moving Coil + Pointer Assembly */}
            <g transform={`rotate(${-38 + level * 76} 230 154)`}>
              {/* Copper Moving Coil Frame */}
              <rect x="184" y="116" width="92" height="76" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="5.5" />
              {/* Current direction dots on coil sides */}
              {isEnergized && (
                <>
                  <circle cx="184" cy="154" r="5" fill="#4F46E5" />
                  <circle cx="184" cy="154" r="2" fill="#FFFFFF" />
                  <circle cx="276" cy="154" r="5" fill="#4F46E5" />
                  <text x="276" y="157" textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF">×</text>
                </>
              )}
              {/* Pointer Needle */}
              <polygon points="227,154 233,154 231,34 229,34" fill="#DC2626" />
            </g>

            {/* Stationary Soft-Iron Core in Center */}
            <circle cx="230" cy="154" r="27" fill="#64748B" stroke="#1E293B" strokeWidth="2.2" />
            {/* Concentric Hairspring */}
            <path d="M 230 144 C 241 144 241 164 230 164 C 217 164 217 139 230 139 C 246 139 246 169 230 169" fill="none" stroke="#F59E0B" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="230" cy="154" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.5" />

            <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Gegelung berputar berkadar terus dengan arus AT (I) melawan spring kawalan
            </text>
          </svg>
        )}

        {/* 2. MOVING IRON (AUTHENTIC ATTRACTION TYPE & REPULSION TYPE WITH LIVE ANIMATION!) */}
        {principleKey === 'moving-iron' && movingIronType === 'attraction' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi Besi Bergerak Jenis Tarikan">
            {/* Non-linear Scale Arc (-34° to +26° centered at pivot 218, 154) */}
            <path d="M 150 54 A 122 122 0 0 1 286 52" fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M 154 52 A 116 116 0 0 1 282 50" fill="none" stroke="#334155" strokeWidth="1.8" />
            {/* Crowded quadratic ticks (0, 1, 2, 3, 4, 5) */}
            {[0, 1, 2, 3, 4, 5].map((num) => {
              const frac = (num / 5) * (num / 5);
              const deg = -34 + frac * 60;
              const rad = ((deg - 90) * Math.PI) / 180;
              return (
                <g key={num}>
                  <line
                    x1={218 + Math.cos(rad) * 110}
                    y1={154 + Math.sin(rad) * 110}
                    x2={218 + Math.cos(rad) * 120}
                    y2={154 + Math.sin(rad) * 120}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={218 + Math.cos(rad) * 100}
                    y={154 + Math.sin(rad) * 100 + 3}
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill="#475569"
                  >
                    {num}
                  </text>
                </g>
              );
            })}
            <text x="218" y="21" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#0D9488">
              JENIS TARIKAN (ATTRACTION) · SKALA PADAT DI 0 (∝ I²)
            </text>

            {/* Stationary Flat Hollow Coil Cross-Section (Left) */}
            {/* Magnetic field glow inside hollow slot proportional to level */}
            <rect
              x="54"
              y="118"
              width="94"
              height="38"
              fill="#38BDF8"
              opacity={0.08 + level * 0.28}
            />
            {/* Top Winding Block */}
            <rect x="54" y="94" width="94" height="24" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={`t${i}`} cx={64 + i * 15} cy="106" r="4.5" fill="#D97706" stroke="#92400E" strokeWidth="1" />
            ))}
            {/* Bottom Winding Block */}
            <rect x="54" y="156" width="94" height="24" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={`b${i}`} cx={64 + i * 15} cy="168" r="4.5" fill="#D97706" stroke="#92400E" strokeWidth="1" />
            ))}
            {/* Coil End Frame Left */}
            <line x1="54" y1="94" x2="54" y2="180" stroke="#92400E" strokeWidth="2.5" />
            <text x="101" y="86" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#92400E">
              Gegelung Tetap
            </text>
            <text x="101" y="194" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
              Rongga Medan Magnet
            </text>

            {/* Animated Flux Lines inside coil slot */}
            {isEnergized && (
              <g stroke="#0284C7" strokeWidth="1.5" strokeDasharray="5 4" strokeDashoffset={dashOffset} opacity={0.4 + level * 0.6}>
                <line x1="60" y1="128" x2="146" y2="128" />
                <line x1="60" y1="138" x2="146" y2="138" />
                <line x1="60" y1="148" x2="146" y2="148" />
              </g>
            )}

            {/* Stationary Curved Air Damping Chamber (Right) */}
            <path
              d="M 278 118 A 66 66 0 0 1 288 188 L 266 184 A 46 46 0 0 0 260 128 Z"
              fill="#E0F2FE"
              stroke="#0284C7"
              strokeWidth="1.8"
            />
            <text x="352" y="148" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#0369A1">Kebuk Redaman</text>
            <text x="352" y="160" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#0369A1">Udara</text>

            {/* RIGID ROTATING ASSEMBLY: Eccentric Soft-Iron Oval Vane + Pointer + Damping Piston */}
            <g transform={`rotate(${quadLevel * 60} 218 154)`}>
              {/* Eccentric Oval Soft-Iron Disc (starts at -42° outside coil mouth, swings UP & INTO hollow slot!) */}
              <g transform="rotate(-42 218 154)">
                <ellipse cx="176" cy="154" rx="46" ry="15" fill="#64748B" stroke="#0F172A" strokeWidth="2.4" />
                <text x="172" y="157" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#FFFFFF">
                  Besi Lembut
                </text>
              </g>

              {/* Rigid Damping Arm + Piston moving inside curved air chamber */}
              <g transform="rotate(-22 218 154)">
                <line x1="218" y1="154" x2="274" y2="154" stroke="#334155" strokeWidth="2.2" />
                <rect x="268" y="146" width="12" height="16" rx="2" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.2" />
              </g>

              {/* Red Pointer Needle starting at -34° (0 on scale) */}
              <g transform="rotate(-34 218 154)">
                <polygon points="215,154 221,154 219,38 217,38" fill="#DC2626" />
              </g>
            </g>

            {/* Control Hairspring & Central Spindle */}
            <path d="M 218 145 C 228 145 228 163 218 163 C 207 163 207 141 218 141" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
            <circle cx="218" cy="154" r="6.5" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />

            {/* Attraction direction cue */}
            {isEnergized && (
              <g opacity={0.45 + level * 0.55}>
                <path d="M 164 184 A 46 46 0 0 1 154 146" fill="none" stroke="#DC2626" strokeWidth="2" />
                <polygon points="149,150 155,141 159,151" fill="#DC2626" />
              </g>
            )}

            <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Arus menguja medan gegelung → kepingan besi lembut ditarik masuk ke dalam rongga
            </text>
          </svg>
        )}

        {principleKey === 'moving-iron' && movingIronType === 'repulsion' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi Besi Bergerak Jenis Tolakan">
            {/* Non-linear Scale Arc (-34° to +34°) */}
            <path d="M 156 54 A 120 120 0 0 1 304 54" fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M 160 52 A 114 114 0 0 1 300 52" fill="none" stroke="#334155" strokeWidth="1.8" />
            {[0, 1, 2, 3, 4, 5].map((num) => {
              const frac = (num / 5) * (num / 5);
              const deg = -34 + frac * 68;
              const rad = ((deg - 90) * Math.PI) / 180;
              return (
                <g key={num}>
                  <line
                    x1={230 + Math.cos(rad) * 108}
                    y1={154 + Math.sin(rad) * 108}
                    x2={230 + Math.cos(rad) * 118}
                    y2={154 + Math.sin(rad) * 118}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={230 + Math.cos(rad) * 98}
                    y={154 + Math.sin(rad) * 98 + 3}
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="monospace"
                    fontWeight="700"
                    fill="#475569"
                  >
                    {num}
                  </text>
                </g>
              );
            })}
            <text x="230" y="21" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
              JENIS TOLAKAN (REPULSION) · KUTUB SAMA SALING MENOLAK (N ↔ N)
            </text>

            {/* Cylindrical Stationary Excitation Coil (End Cross-Section) */}
            <circle cx="230" cy="154" r="56" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.4" />
            <circle cx="230" cy="154" r="44" fill="#F8FAFC" stroke="#D97706" strokeWidth="2" />
            {/* Energized field tint inside coil */}
            <circle cx="230" cy="154" r="43" fill="#38BDF8" opacity={level * 0.22} />

            {/* Fixed Soft-Iron Vane (bolted to inner wall at -48°) */}
            <g transform="rotate(-48 230 154)">
              <rect x="223" y="114" width="14" height="28" rx="4" fill="#475569" stroke="#0F172A" strokeWidth="2" />
              {isEnergized && (
                <text x="230" y="132" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FCA5A5">N</text>
              )}
            </g>

            {/* Moving Soft-Iron Vane + Pointer (starts right next to Fixed Vane at -34°, repelled clockwise!) */}
            <g transform={`rotate(${-34 + quadLevel * 68} 230 154)`}>
              {/* Arm from spindle to moving iron rod */}
              <line x1="230" y1="154" x2="230" y2="122" stroke="#1E293B" strokeWidth="2.5" />
              <rect x="223" y="114" width="14" height="28" rx="4" fill="#0D9488" stroke="#115E59" strokeWidth="2" />
              {isEnergized && (
                <text x="230" y="132" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FEF08A">N</text>
              )}
              {/* Red Pointer Needle */}
              <polygon points="227,154 233,154 231,38 229,38" fill="#DC2626" />
            </g>

            {/* Repulsion Arc Cue between vanes when energized */}
            {isEnergized && (
              <path
                d="M 205 128 A 34 34 0 0 1 236 120"
                fill="none"
                stroke="#DC2626"
                strokeWidth="2"
                strokeDasharray="3 2"
                opacity={0.45 + level * 0.55}
              />
            )}

            {/* Central Spindle + Control Spring */}
            <path d="M 230 146 C 239 146 239 162 230 162 C 220 162 220 142 230 142" fill="none" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="230" cy="154" r="6" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />

            {/* Side Callout Labels */}
            <text x="92" y="126" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#334155">Besi Tetap</text>
            <text x="92" y="138" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#64748B">(Dipasang tetap)</text>
            <line x1="136" y1="130" x2="196" y2="128" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 2" />

            <text x="368" y="126" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#0D9488">Besi Bergerak</text>
            <text x="368" y="138" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#0F766E">(Ditolak berputar)</text>
            <line x1="322" y1="130" x2="262" y2="132" stroke="#0D9488" strokeWidth="1.2" strokeDasharray="3 2" />

            <text x="92" y="182" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#92400E">Gegelung Tetap</text>
            <text x="368" y="182" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#DC2626">
              {isEnergized ? 'Tolakan: N ↔ N' : 'I = 0 (Tiada tolakan)'}
            </text>

            <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Kedua-dua besi dimagnetkan dengan kutub sama lalu saling menolak (AT &amp; AU)
            </text>
          </svg>
        )}

        {/* 3. ELECTRODYNAMOMETER */}
        {principleKey === 'electrodynamometer' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip Elektrodinamometer">
            <path d="M 148 54 A 120 120 0 0 1 312 54" fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M 153 52 A 114 114 0 0 1 307 52" fill="none" stroke="#334155" strokeWidth="1.8" />
            <text x="230" y="22" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
              WATT / VOLT / ARUS · INTERAKSI I₁ &amp; I₂
            </text>

            {/* Left Fixed Coil */}
            <rect x="74" y="104" width="62" height="84" rx="8" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.6" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={84 + i * 14} y1="104" x2={84 + i * 14} y2="188" stroke="#6366F1" strokeWidth="2.5" opacity={0.35 + level * 0.6} />
            ))}
            <text x="105" y="96" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="800" fill="#3730A3">Geg. Tetap A (I₁)</text>

            {/* Right Fixed Coil */}
            <rect x="324" y="104" width="62" height="84" rx="8" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.6" />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={334 + i * 14} y1="104" x2={334 + i * 14} y2="188" stroke="#6366F1" strokeWidth="2.5" opacity={0.35 + level * 0.6} />
            ))}
            <text x="355" y="96" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="800" fill="#3730A3">Geg. Tetap B (I₁)</text>

            {/* Animated Air-Core Flux Lines */}
            <g stroke="#0D9488" strokeWidth="1.8" strokeDasharray="6 4" strokeDashoffset={dashOffset} opacity={0.25 + level * 0.75}>
              <line x1="142" y1="126" x2="318" y2="126" />
              <line x1="142" y1="146" x2="318" y2="146" />
              <line x1="142" y1="166" x2="318" y2="166" />
            </g>

            {/* Rotating Central Moving Coil + Pointer */}
            <g transform={`rotate(${-36 + level * 72} 230 146)`}>
              <rect x="196" y="116" width="68" height="60" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
              <polygon points="227,146 233,146 231,32 229,32" fill="#DC2626" />
            </g>
            <circle cx="230" cy="146" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <text x="230" y="198" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#B45309">
              Gegelung Bergerak (I₂)
            </text>

            <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Tiada magnet kekal · Medan gegelung tetap berinteraksi dengan gegelung bergerak
            </text>
          </svg>
        )}

        {/* 4. HOT WIRE */}
        {principleKey === 'hot-wire' && (() => {
          const sag = quadLevel * 28; // wire thermal sag in px
          const midY = 104 + sag;
          const wireColor = level < 0.25 ? '#64748B' : level < 0.6 ? '#EA580C' : '#DC2626';
          return (
            <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip Wayar Panas">
              <path d="M 155 54 A 115 115 0 0 1 305 54" fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
              <path d="M 160 52 A 110 110 0 0 1 300 52" fill="none" stroke="#334155" strokeWidth="1.8" />
              <text x="230" y="22" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#DC2626">
                PENGEMBANGAN HABA DAWAI (H = I²Rt)
              </text>

              {/* Terminals A & B */}
              <rect x="44" y="93" width="22" height="22" rx="4" fill="#334155" />
              <rect x="394" y="93" width="22" height="22" rx="4" fill="#334155" />
              <text x="55" y="108" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">A</text>
              <text x="405" y="108" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">B</text>

              {/* Cold reference dashed line */}
              <line x1="66" y1="104" x2="394" y2="104" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />

              {/* Glowing Heated Sagging Resistance Wire */}
              <path
                d={`M 66 104 Q 230 ${104 + sag * 2} 394 104`}
                fill="none"
                stroke="#F97316"
                strokeWidth="8"
                opacity={quadLevel * 0.4}
                strokeLinecap="round"
              />
              <path
                d={`M 66 104 Q 230 ${104 + sag * 2} 394 104`}
                fill="none"
                stroke={wireColor}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <text x="128" y="95" fontSize="9" fontFamily="monospace" fontWeight="700" fill={wireColor}>
                {level > 0.35 ? 'Dawai Panas (Mengembang!)' : 'Dawai Sejuk'}
              </text>

              {/* Tension Thread going down from sagging wire to Pulley */}
              <circle cx="230" cy={midY} r="3.5" fill="#0F172A" />
              <line x1="230" y1={midY} x2="230" y2="170" stroke="#0F172A" strokeWidth="2" />

              {/* Rotating Brass Pulley + Pointer */}
              <g transform={`rotate(${-34 + quadLevel * 68} 230 170)`}>
                <circle cx="230" cy="170" r="14" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
                <line x1="230" y1="158" x2="230" y2="182" stroke="#92400E" strokeWidth="1.5" />
                <polygon points="227,170 233,170 231,40 229,40" fill="#DC2626" />
              </g>
              <circle cx="230" cy="170" r="4.5" fill="#0F172A" />
              <text x="200" y="174" textAnchor="end" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#92400E">Takal</text>

              {/* Tension Spring contracting right as wire sags */}
              <line x1="244" y1="170" x2={308 + quadLevel * 14} y2="170" stroke="#0F172A" strokeWidth="1.8" />
              <path
                d={`M ${308 + quadLevel * 14} 170 L ${316 + quadLevel * 12} 162 L ${324 + quadLevel * 10} 178 L ${332 + quadLevel * 8} 162 L ${340 + quadLevel * 6} 178 L ${348 + quadLevel * 4} 162 L ${356 + quadLevel * 2} 170 L 382 170`}
                fill="none"
                stroke="#0D9488"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <rect x="382" y="156" width="8" height="28" rx="2" fill="#334155" />
              <text x="346" y="194" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#0D9488">
                Spring Penegang
              </text>

              <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
                Dawai mengendur apabila panas → spring menarik benang &amp; memutar takal jarum
              </text>
            </svg>
          );
        })()}

        {/* 5. THERMOCOUPLE */}
        {principleKey === 'thermocouple' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip Termokopel">
            <rect x="24" y="38" width="166" height="146" rx="10" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.6" />
            <text x="107" y="56" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#9A3412">
              ELEMEN PEMANAS
            </text>
            <line x1="44" y1="114" x2="72" y2="114" stroke="#4F46E5" strokeWidth="2.6" />
            <path
              d="M 72 114 L 80 100 L 90 128 L 100 100 L 110 128 L 120 100 L 130 128 L 138 114 L 166 114"
              fill="none"
              stroke={level > 0.3 ? '#EA580C' : '#64748B'}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <text x="107" y="152" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
              Arus Diukur (AT/AU/RF)
            </text>

            {/* Pulsing Hot Junction Glow */}
            <circle cx="152" cy="114" r={10 + quadLevel * 16} fill="#FB923C" opacity={0.12 + quadLevel * 0.45} />
            <circle cx="152" cy="114" r="7" fill={level > 0.2 ? '#DC2626' : '#64748B'} stroke="#FEF08A" strokeWidth="2" />
            <text x="152" y="88" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#DC2626">
              Persimpangan
            </text>
            <text x="152" y="98" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#DC2626">
              Panas
            </text>

            {/* Seebeck Dissimilar Metal Wires + Animated EMF Flow */}
            <path d="M 159 111 L 222 82 L 288 82" fill="none" stroke="#D97706" strokeWidth="3" />
            <path d="M 159 117 L 222 146 L 288 146" fill="none" stroke="#0D9488" strokeWidth="3" />
            {isEnergized && (
              <path
                d="M 164 111 L 222 82 L 284 82"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="2.4"
                strokeDasharray="5 8"
                strokeDashoffset={dashOffset}
              />
            )}
            <text x="234" y="73" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#B45309">Logam A (+)</text>
            <text x="234" y="162" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#0F766E">Logam B (−)</text>
            <text x="238" y="117" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#4F46E5">
              {(quadLevel * 12).toFixed(1)} mV AT
            </text>

            {/* Right: Live Deflecting GBMK Meter */}
            <rect x="288" y="42" width="146" height="140" rx="12" fill="#F8FAFC" stroke="#4F46E5" strokeWidth="2.4" />
            <path d="M 308 108 A 56 56 0 0 1 414 108" fill="none" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
            <path d="M 312 106 A 52 52 0 0 1 410 106" fill="none" stroke="#334155" strokeWidth="1.5" />
            <g transform={`rotate(${-36 + quadLevel * 72} 361 138)`}>
              <line x1="361" y1="138" x2="361" y2="72" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <circle cx="361" cy="138" r="6" fill="#0F172A" />
            <text x="361" y="168" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#3730A3">
              METER GBMK
            </text>

            <text x="230" y="212" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Kesan Seebeck menukar haba persimpangan kepada voltan AT untuk memacu meter GBMK
            </text>
          </svg>
        )}

        {/* 6. INDUCTION */}
        {principleKey === 'induction' && (() => {
          const rad = (discAngle * Math.PI) / 180;
          const markerX = 250 + Math.cos(rad) * 86;
          const markerY = 112 + Math.sin(rad) * 20;
          const marker2X = 250 + Math.cos(rad + Math.PI) * 86;
          const marker2Y = 112 + Math.sin(rad + Math.PI) * 20;
          return (
            <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip Aruhan">
              {/* Upper Voltage Electromagnet */}
              <path d="M 102 26 L 182 26 L 182 84 L 158 84 L 158 50 L 126 50 L 126 84 L 102 84 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
              <rect x="116" y="34" width="52" height="24" rx="4" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2.2" />
              <text x="142" y="50" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#3730A3">Geg. V (AU)</text>

              {/* Lower Current Electromagnet */}
              <path d="M 102 194 L 182 194 L 182 140 L 158 140 L 158 170 L 126 170 L 126 140 L 102 140 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2" />
              <rect x="116" y="164" width="52" height="24" rx="4" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2.2" />
              <text x="142" y="180" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#115E59">Geg. I (AU)</text>

              {/* Alternating Flux Arrows passing through disc */}
              <line x1="142" y1="84" x2="142" y2="140" stroke="#4F46E5" strokeWidth="2.4" strokeDasharray="5 4" strokeDashoffset={dashOffset} opacity={0.3 + level * 0.7} />

              {/* Spinning Aluminum Disc (3D Isometric Ellipse) */}
              <ellipse cx="250" cy="116" rx="116" ry="29" fill="#CBD5E1" stroke="#475569" strokeWidth="2.4" />
              <ellipse cx="250" cy="112" rx="114" ry="27" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />

              {/* Visible Rotating Spokes / Index Marks on Aluminum Disc */}
              <line x1={markerX} y1={markerY} x2={marker2X} y2={marker2Y} stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="4 3" />
              <circle cx={markerX} cy={markerY} r="4.5" fill="#DC2626" />
              <circle cx={marker2X} cy={marker2Y} r="3.5" fill="#475569" />

              {/* Induced Eddy Current Swirls on Disc */}
              {isEnergized && (
                <>
                  <ellipse cx="182" cy="112" rx="22" ry="9" fill="none" stroke="#D97706" strokeWidth="2" strokeDasharray="4 3" strokeDashoffset={dashOffset} />
                  <ellipse cx="222" cy="116" rx="17" ry="7" fill="none" stroke="#0D9488" strokeWidth="2" strokeDasharray="4 3" strokeDashoffset={-dashOffset} />
                </>
              )}
              <text x="200" y="95" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="800" fill="#B45309">Arus Pusar</text>

              {/* Vertical Spindle */}
              <line x1="250" y1="48" x2="250" y2="184" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="250" cy="112" rx="10" ry="4" fill="#0F172A" />

              {/* Brake Magnet on Right */}
              <rect x="342" y="84" width="38" height="16" rx="3" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
              <rect x="342" y="128" width="38" height="16" rx="3" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.5" />
              <text x="388" y="114" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#475569">Magnet</text>
              <text x="388" y="126" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#475569">Brek</text>

              <text x="230" y="214" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
                Fluks AU mengaruh arus pusar → cakera aluminium berputar (Meter kWj)
              </text>
            </svg>
          );
        })()}

        {/* 7. ELECTROSTATIC */}
        {principleKey === 'electrostatic' && (
          <svg viewBox="0 0 460 226" className="w-full max-h-[222px] h-auto select-none" role="img" aria-label="Animasi prinsip Elektrostatik">
            <path d="M 152 54 A 118 118 0 0 1 308 54" fill="none" stroke="#E2E8F0" strokeWidth="11" strokeLinecap="round" />
            <path d="M 157 52 A 112 112 0 0 1 303 52" fill="none" stroke="#334155" strokeWidth="1.8" />
            <text x="230" y="22" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4F46E5">
              VOLTAN TINGGI (kV) · TARIKAN CAS ELEKTROSTATIK (∝ V²)
            </text>

            {/* Stationary Charged Quadrant Plates (+) */}
            <path d="M 118 106 L 194 106 L 194 184 L 118 184 A 72 72 0 0 1 118 106 Z" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.4" />
            <text x="148" y="130" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626" opacity={0.35 + level * 0.65}>+ +</text>
            <text x="148" y="168" textAnchor="middle" fontSize="13" fontWeight="800" fill="#DC2626" opacity={0.35 + level * 0.65}>+ +</text>
            <text x="148" y="200" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#991B1B">Plat Tetap (+)</text>

            {/* Pivoted Moving Vane Plate (−) rotating deeper between Fixed Plates + Pointer */}
            <g transform={`rotate(${-34 + quadLevel * 64} 242 146)`}>
              {/* Vane rotated into quadrant */}
              <g transform="rotate(14 242 146)">
                <path d="M 242 146 L 166 130 A 76 76 0 0 0 166 162 Z" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.4" />
                <path d="M 242 146 L 318 130 A 76 76 0 0 1 318 162 Z" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.4" />
                <text x="192" y="150" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">−</text>
                <text x="292" y="150" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1D4ED8">−</text>
              </g>
              {/* Red Pointer */}
              <polygon points="239,146 245,146 243,34 241,34" fill="#DC2626" />
            </g>

            <circle cx="242" cy="146" r="7" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2" />
            <text x="314" y="200" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#1D4ED8">Plat Bergerak (−)</text>

            {/* High Voltage Terminals */}
            <line x1="56" y1="138" x2="118" y2="138" stroke="#DC2626" strokeWidth="2.4" />
            <line x1="360" y1="146" x2="412" y2="146" stroke="#2563EB" strokeWidth="2.4" />
            <text x="56" y="128" fontSize="10" fontFamily="monospace" fontWeight="800" fill="#DC2626">+kV</text>
            <text x="390" y="136" fontSize="10" fontFamily="monospace" fontWeight="800" fill="#2563EB">−kV</text>

            <text x="230" y="216" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#475569">
              Cas berlawanan menarik plat bergerak masuk ke celah plat tetap (hampir sifar arus)
            </text>
          </svg>
        )}

        {/* Compact Live Animation Playback & Manual Control Bar */}
        <div className="w-full pt-1.5 border-t border-slate-100 flex items-center gap-3 px-1">
          <button
            type="button"
            onClick={() => {
              if (autoPlay) setManualLevel(level);
              setAutoPlay((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-indigo-700 text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{autoPlay ? 'Jeda Animasi' : 'Main Animasi'}</span>
          </button>

          <div className="flex-1 flex items-center gap-2">
            <span className="text-[10px] font-mono text-slate-400">0%</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={level}
              onChange={(e) => {
                setAutoPlay(false);
                setManualLevel(Number(e.target.value));
              }}
              aria-label={`Laras tahap ${meta.inputLabel}`}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <span className="text-[10px] font-mono text-slate-400">100%</span>
          </div>
        </div>
      </div>

      {/* Concise Engineering Summary Strip */}
      <div className="space-y-1.5">
        <div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
            {title}{' '}
            <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
              ({enTitle})
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
            {note}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/80 dark:border-slate-800 text-xs">
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70">
            <p className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">JENIS BEKALAN</p>
            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5 leading-snug">
              {meta.supply}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70">
            <p className="text-[10px] font-mono text-teal-700 dark:text-teal-400">CIRI SKALA</p>
            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5 leading-snug">
              {meta.scaleType}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70">
            <p className="text-[10px] font-mono text-amber-700 dark:text-amber-400">APLIKASI UTAMA</p>
            <p className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5 leading-snug">
              {meta.application}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
