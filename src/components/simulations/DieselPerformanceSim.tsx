import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { computeExp3Derived, simulateDieselPerformanceState } from '../../engine/physicsModels';

interface DieselPerformanceSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const DieselPerformanceSim: React.FC<DieselPerformanceSimProps> = ({ onRecordTrial }) => {
  const [loadKg, setLoadKg] = useState<number>(8);
  const [ratedRpm, setRatedRpm] = useState<number>(1500);
  const [burettePhase, setBurettePhase] = useState<number>(0);
  const [crankPhase, setCrankPhase] = useState<number>(0);

  const sim = simulateDieselPerformanceState(loadKg, ratedRpm);
  const derived = computeExp3Derived({
    loadKg: sim.loadKg,
    springKg: sim.springS,
    rpm: sim.rpm,
    time10ccSec: sim.time10ccSec,
    hwMm: sim.hwMm,
  });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Visual flywheel rotation proportional to RPM
      setCrankPhase((p) => (p + dt * (sim.rpm / 1500) * 6.5) % (Math.PI * 2));
      // Burette meniscus falls faster when time10ccSec is shorter
      setBurettePhase((p) => (p + dt / Math.max(4, sim.time10ccSec * 0.25)) % 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sim.rpm, sim.time10ccSec]);

  const pistonOffset = (1 - Math.cos(crankPhase)) * 18;
  const manometerShift = Math.min(28, (sim.hwMm / 80) * 24);
  const buretteLevelY = 58 + burettePhase * 86;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 text-xs text-slate-700 min-w-[230px]">
            <span className="font-semibold whitespace-nowrap">Brake Load (W)</span>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={loadKg}
              onChange={(e) => setLoadKg(Number(e.target.value))}
              className="lab-slider flex-1"
            />
            <span className="font-mono font-bold text-slate-900 tabular-nums w-12 text-right">{loadKg} kg</span>
          </label>

          <label className="flex items-center gap-3 text-xs text-slate-700 min-w-[230px]">
            <span className="font-semibold whitespace-nowrap">Governor Set Speed</span>
            <input
              type="range"
              min={1350}
              max={1650}
              step={50}
              value={ratedRpm}
              onChange={(e) => setRatedRpm(Number(e.target.value))}
              className="lab-slider flex-1"
            />
            <span className="font-mono font-bold text-slate-900 tabular-nums w-16 text-right">{ratedRpm} RPM</span>
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setLoadKg(8);
              setRatedRpm(1500);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() =>
              onRecordTrial({
                loadKg: sim.loadKg,
                springKg: sim.springS,
                rpm: sim.rpm,
                time10ccSec: sim.time10ccSec,
                hwMm: sim.hwMm,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700"
          >
            <Plus className="w-3.5 h-3.5" /> Record Trial Reading
          </button>
        </div>
      </div>

      {/* Main Simulation Bench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">Single-Cylinder 4-Stroke CI Test Rig</div>
              <div className="text-sm font-semibold text-slate-900">
                Rope Brake Dynamometer, Graduated Burette &amp; Air-Box Manometer
              </div>
            </div>
            <div className="text-xs font-mono text-teal-700 font-semibold">
              {loadKg === 0 ? 'NO-LOAD IDLING' : `${Math.round((derived.bpKw / 3.7) * 100)}% RATED LOAD`}
            </div>
          </div>

          <svg viewBox="0 0 560 250" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            {/* Cast-iron bedplate */}
            <rect x="30" y="212" width="500" height="18" rx="2" fill="#1e293b" />

            {/* 1. Graduated Fuel Burette (Left) */}
            <line x1="65" y1="35" x2="65" y2="212" stroke="#64748b" strokeWidth="3" />
            <rect x="55" y="48" width="20" height="106" rx="2" fill="#ffffff" stroke="#475569" strokeWidth="1.5" />
            <rect
              x="56.5"
              y={buretteLevelY}
              width="17"
              height={Math.max(4, 152 - buretteLevelY)}
              fill="#f59e0b"
              opacity="0.85"
            />
            <text x="65" y="26" fontSize="9" fill="#334155" textAnchor="middle" fontWeight="600">BURETTE</text>
            <text x="65" y="37" fontSize="8" fill="#64748b" textAnchor="middle" fontFamily="monospace">
              t₁₀={sim.time10ccSec.toFixed(1)}s
            </text>
            <path d="M65 154 L65 182 L145 182" fill="none" stroke="#d97706" strokeWidth="2.5" />

            {/* 2. U-Tube Water Manometer & Air Box */}
            <rect x="122" y="38" width="44" height="36" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
            <text x="144" y="59" fontSize="8" fill="#0f294a" textAnchor="middle" fontWeight="700">AIR BOX</text>
            <path d="M144 74 L144 125 L178 125" fill="none" stroke="#475569" strokeWidth="4" />

            {/* U-tube */}
            <path d="M98 78 L98 150 Q98 162 110 162 Q122 162 122 150 L122 78" fill="none" stroke="#94a3b8" strokeWidth="5" />
            <path
              d={`M98 ${115 - manometerShift / 2} L98 150 Q98 162 110 162 Q122 162 122 150 L122 ${115 + manometerShift / 2}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="3.5"
            />
            <text x="110" y="176" fontSize="8" fill="#0284c7" textAnchor="middle" fontFamily="monospace">
              h_w={sim.hwMm.toFixed(1)}mm
            </text>

            {/* 3. Diesel Engine Block & Piston */}
            <rect x="178" y="84" width="90" height="128" rx="3" fill="#0f294a" />
            <rect x="193" y="92" width="60" height="72" fill="#e2e8f0" />
            {/* Combustion flash */}
            <rect
              x="194"
              y="93"
              width="58"
              height={12 + pistonOffset}
              fill={crankPhase < 0.8 ? 'rgba(245,158,11,0.55)' : 'rgba(148,163,184,0.2)'}
            />
            {/* Piston */}
            <rect x="195" y={104 + pistonOffset} width="56" height="30" rx="2" fill="#64748b" stroke="#1e293b" />
            {/* Crankshaft & coupling */}
            <line x1="268" y1="175" x2="365" y2="175" stroke="#475569" strokeWidth="9" />

            {/* 4. Rope Brake Drum Dynamometer */}
            <circle cx="385" cy="158" r="50" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
            <circle cx="385" cy="158" r="36" fill="#64748b" />
            {/* Rotating spokes */}
            <g transform={`rotate(${(crankPhase * 180) / Math.PI} 385 158)`}>
              <line x1="349" y1="158" x2="421" y2="158" stroke="#cbd5e1" strokeWidth="3" />
              <line x1="385" y1="122" x2="385" y2="194" stroke="#cbd5e1" strokeWidth="3" />
            </g>
            <circle cx="385" cy="158" r="9" fill="#0f294a" />

            {/* Rope & Spring Balance & Dead Weights */}
            <path d="M435 158 A 50 50 0 1 0 335 158" fill="none" stroke="#b45309" strokeWidth="4" />
            <line x1="385" y1="108" x2="455" y2="78" stroke="#b45309" strokeWidth="3" />
            {/* Spring Balance */}
            <rect x="448" y="55" width="22" height="32" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
            <text x="459" y="48" fontSize="8" fill="#334155" textAnchor="middle" fontFamily="monospace">
              S={sim.springS}kg
            </text>

            {/* Dead Weight Hanger */}
            <line x1="435" y1="158" x2="435" y2="188" stroke="#b45309" strokeWidth="3" />
            <rect x="421" y="185" width="28" height={Math.max(4, Math.min(22, loadKg * 1.1))} fill="#1e293b" rx="1" />
            <text x="478" y="198" fontSize="9" fill="#0f172a" fontWeight="700" fontFamily="monospace">
              W = {loadKg} kg
            </text>

            {/* Cooling water spray */}
            <path d="M362 96 Q372 114 380 124" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        </div>

        {/* Right: Live Instrument Telemetry */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Live Dynamometer &amp; Performance Panel
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Engine Speed (N)', val: `${sim.rpm}`, unit: 'RPM', accent: 'text-slate-900' },
              { label: 'Brake Torque (T)', val: derived.torqueNm.toFixed(2), unit: 'N·m', accent: 'text-slate-900' },
              { label: 'Brake Power (BP)', val: derived.bpKw.toFixed(3), unit: 'kW', accent: 'text-sky-700' },
              { label: 'Indicated Power (IP)', val: derived.ipKw.toFixed(3), unit: 'kW', accent: 'text-slate-900' },
              { label: 'Mech. Efficiency', val: `${derived.mechEff.toFixed(1)}`, unit: '%', accent: 'text-teal-700' },
              { label: 'Brake Thermal Eff.', val: `${derived.bthEff.toFixed(1)}`, unit: '%', accent: 'text-teal-700' },
              { label: 'BSFC', val: derived.bsfc > 0 ? derived.bsfc.toFixed(3) : '∞', unit: 'kg/kWh', accent: 'text-amber-700' },
              { label: 'Air-Fuel Ratio', val: `${derived.afRatio.toFixed(1)}`, unit: ': 1', accent: 'text-slate-900' },
            ].map((m) => (
              <div key={m.label} className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                <div className="text-[11px] text-slate-500">{m.label}</div>
                <div className={`text-lg font-mono font-bold tabular-nums mt-0.5 ${m.accent}`}>
                  {m.val} <span className="text-[10px] font-normal text-slate-400">{m.unit}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            Volumetric Efficiency: <span className="font-mono font-semibold text-slate-700">{derived.volEff.toFixed(1)}%</span> · Fuel Rate:{' '}
            <span className="font-mono font-semibold text-slate-700">{derived.mfKgPerHr.toFixed(3)} kg/h</span>
          </div>
        </div>
      </div>
    </div>
  );
};
