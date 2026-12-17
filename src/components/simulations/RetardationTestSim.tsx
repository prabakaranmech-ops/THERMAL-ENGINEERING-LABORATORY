import React, { useEffect, useState } from 'react';
import { Play, Plus, RotateCcw } from 'lucide-react';
import { computeExp6Derived, simulateRetardationPhysics } from '../../engine/physicsModels';

interface RetardationTestSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const RetardationTestSim: React.FC<RetardationTestSimProps> = ({ onRecordTrial }) => {
  const [n1Rpm, setN1Rpm] = useState(1500);
  const [n2Rpm, setN2Rpm] = useState(1000);
  const [loadKg, setLoadKg] = useState(6);
  const [flywheelInertia, setFlywheelInertia] = useState(0.34);

  const [mode, setMode] = useState<'idle' | 'run1' | 'run2'>('idle');
  const [currentRpm, setCurrentRpm] = useState(1500);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [wheelAngle, setWheelAngle] = useState(0);

  const [t1Captured, setT1Captured] = useState<number | null>(null);
  const [t2Captured, setT2Captured] = useState<number | null>(null);

  const phys = simulateRetardationPhysics(n1Rpm, n2Rpm, loadKg, flywheelInertia);

  // Coast-down animation & chronometer (accelerated 3x visually so students don't wait 20 real seconds, while chronometer tracks physical seconds)
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const realDt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (mode === 'idle') {
        setWheelAngle((a) => (a + realDt * (n1Rpm / 1500) * 7) % (Math.PI * 2));
      } else {
        const simDt = realDt * 3.5; // 3.5x time-compression for lab stopwatch usability
        const targetTime = mode === 'run1' ? phys.t1NoLoadSec : phys.t2LoadedSec;

        setElapsedSec((prevT) => {
          const nextT = prevT + simDt;
          const progress = Math.min(1, nextT / targetTime);
          const nextRpm = n1Rpm - (n1Rpm - n2Rpm) * progress;
          setCurrentRpm(nextRpm);
          setWheelAngle((a) => (a + realDt * (nextRpm / 1500) * 7) % (Math.PI * 2));

          if (progress >= 1) {
            if (mode === 'run1') setT1Captured(phys.t1NoLoadSec);
            else setT2Captured(phys.t2LoadedSec);
            setMode('idle');
            return targetTime;
          }
          return nextT;
        });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mode, n1Rpm, n2Rpm, phys.t1NoLoadSec, phys.t2LoadedSec]);

  const startCoastDown = (which: 'run1' | 'run2') => {
    setCurrentRpm(n1Rpm);
    setElapsedSec(0);
    setMode(which);
  };

  const resetCaptures = () => {
    setMode('idle');
    setCurrentRpm(n1Rpm);
    setElapsedSec(0);
    setT1Captured(null);
    setT2Captured(null);
  };

  const derived = computeExp6Derived({
    n1Rpm,
    n2Rpm,
    loadKg,
    springKg: phys.springS,
    t1Sec: t1Captured ?? phys.t1NoLoadSec,
    t2Sec: t2Captured ?? phys.t2LoadedSec,
  });

  return (
    <div className="space-y-6">
      {/* Parameter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Start Speed (N₁)</span>
              <span className="font-mono font-bold tabular-nums">{n1Rpm} RPM</span>
            </div>
            <input
              type="range"
              min={1300}
              max={1700}
              step={50}
              value={n1Rpm}
              onChange={(e) => {
                setN1Rpm(Number(e.target.value));
                resetCaptures();
              }}
              className="lab-slider w-full"
            />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">End Speed (N₂)</span>
              <span className="font-mono font-bold tabular-nums">{n2Rpm} RPM</span>
            </div>
            <input
              type="range"
              min={700}
              max={1150}
              step={50}
              value={n2Rpm}
              onChange={(e) => {
                setN2Rpm(Number(e.target.value));
                resetCaptures();
              }}
              className="lab-slider w-full"
            />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Loaded Run Weight (W)</span>
              <span className="font-mono font-bold tabular-nums">{loadKg} kg</span>
            </div>
            <input
              type="range"
              min={3}
              max={12}
              step={1}
              value={loadKg}
              onChange={(e) => {
                setLoadKg(Number(e.target.value));
                setT2Captured(null);
              }}
              className="lab-slider w-full"
            />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Flywheel Inertia (I)</span>
              <span className="font-mono font-bold tabular-nums">{flywheelInertia} kg·m²</span>
            </div>
            <input
              type="range"
              min={0.24}
              max={0.48}
              step={0.02}
              value={flywheelInertia}
              onChange={(e) => {
                setFlywheelInertia(Number(e.target.value));
                resetCaptures();
              }}
              className="lab-slider w-full"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() =>
            onRecordTrial({
              n1Rpm,
              n2Rpm,
              loadKg,
              springKg: phys.springS,
              t1Sec: t1Captured ?? phys.t1NoLoadSec,
              t2Sec: t2Captured ?? phys.t2LoadedSec,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Record Trial Reading
        </button>
      </div>

      {/* Main Simulation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">Coast-Down Tachometer &amp; Chronometer</div>
              <div className="text-sm font-semibold text-slate-900">
                {mode === 'run1'
                  ? 'Fuel Cut Off — Measuring No-Load Coast-Down (t₁)'
                  : mode === 'run2'
                  ? `Fuel Cut Off + ${loadKg} kg Brake — Measuring Loaded Coast-Down (t₂)`
                  : 'Engine Running at N₁ — Ready to Cut Off Fuel'}
              </div>
            </div>
            <div className="flex items-center gap-4 text-right">
              <div>
                <div className="text-xs text-slate-500">Tachometer</div>
                <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {currentRpm.toFixed(0)} <span className="text-xs font-normal text-slate-400">RPM</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Stopwatch</div>
                <div className="text-xl font-mono font-bold text-teal-700 tabular-nums">
                  {elapsedSec.toFixed(2)} <span className="text-xs font-normal text-slate-400">s</span>
                </div>
              </div>
            </div>
          </div>

          <svg viewBox="0 0 480 215" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            {/* Flywheel & Brake Assembly */}
            <circle cx="135" cy="110" r="68" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
            <circle cx="135" cy="110" r="52" fill="#475569" />
            <g transform={`rotate(${(wheelAngle * 180) / Math.PI} 135 110)`}>
              <line x1="83" y1="110" x2="187" y2="110" stroke="#e2e8f0" strokeWidth="4" />
              <line x1="135" y1="58" x2="135" y2="162" stroke="#e2e8f0" strokeWidth="4" />
              <circle cx="135" cy="68" r="5" fill="#f59e0b" />
            </g>
            <circle cx="135" cy="110" r="12" fill="#0f294a" />
            <text x="135" y="196" fontSize="10" fill="#334155" textAnchor="middle" fontWeight="600">
              HEAVY FLYWHEEL (I = {flywheelInertia} kg·m²)
            </text>

            {/* Brake Rope Overlay during Run 2 */}
            <path
              d="M203 110 A 68 68 0 0 0 67 110"
              fill="none"
              stroke={mode === 'run2' ? '#d97706' : '#cbd5e1'}
              strokeWidth="4.5"
            />

            {/* Real-time N(t) Coast-Down Graph Preview inside SVG */}
            <rect x="245" y="26" width="215" height="150" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <text x="352" y="42" fontSize="9.5" fill="#0f294a" textAnchor="middle" fontWeight="700">
              COAST-DOWN DECELERATION N(t)
            </text>
            {/* Axes */}
            <line x1="272" y1="52" x2="272" y2="155" stroke="#64748b" strokeWidth="1" />
            <line x1="272" y1="155" x2="445" y2="155" stroke="#64748b" strokeWidth="1" />
            <text x="267" y="62" fontSize="8" fill="#64748b" textAnchor="end" fontFamily="monospace">{n1Rpm}</text>
            <text x="267" y="145" fontSize="8" fill="#64748b" textAnchor="end" fontFamily="monospace">{n2Rpm}</text>
            {/* No-load trajectory */}
            <line x1="272" y1="60" x2="430" y2="144" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 2" />
            <text x="412" y="128" fontSize="8" fill="#0284c7" fontWeight="600">t₁={phys.t1NoLoadSec}s</text>
            {/* Loaded trajectory */}
            <line
              x1="272"
              y1="60"
              x2={272 + (phys.t2LoadedSec / phys.t1NoLoadSec) * 158}
              y2="144"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            <text
              x={272 + (phys.t2LoadedSec / phys.t1NoLoadSec) * 158 + 4}
              y="151"
              fontSize="8"
              fill="#d97706"
              fontWeight="600"
            >
              t₂={phys.t2LoadedSec}s
            </text>
          </svg>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={mode !== 'idle'}
              onClick={() => startCoastDown('run1')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> Run No-Load Coast-Down (t₁)
            </button>

            <button
              type="button"
              disabled={mode !== 'idle'}
              onClick={() => startCoastDown('run2')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> Run Loaded Coast-Down (t₂)
            </button>

            <button
              type="button"
              onClick={resetCaptures}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Right: Retardation Results */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-3">
              Captured Run-Down Timings &amp; Calculations
            </h4>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-sky-50 border border-sky-200 rounded-lg p-3">
                <div className="text-xs text-sky-800">No-Load Time (t₁)</div>
                <div className="text-xl font-mono font-bold text-sky-900 tabular-nums mt-0.5">
                  {t1Captured !== null ? `${t1Captured} s` : `${phys.t1NoLoadSec} s*`}
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="text-xs text-amber-800">Loaded Time (t₂)</div>
                <div className="text-xl font-mono font-bold text-amber-900 tabular-nums mt-0.5">
                  {t2Captured !== null ? `${t2Captured} s` : `${phys.t2LoadedSec} s*`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">Applied Brake Torque T_b</div>
                <div className="text-base font-mono font-bold text-slate-900">{derived.tbNm} N·m</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">Frictional Torque T_f</div>
                <div className="text-base font-mono font-bold text-teal-700">{derived.tfNm} N·m</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">Frictional Power (FP)</div>
                <div className="text-base font-mono font-bold text-sky-700">{derived.fpKw} kW</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-[11px] text-slate-500">Measured Inertia (I)</div>
                <div className="text-base font-mono font-bold text-slate-900">{derived.inertiaKgM2} kg·m²</div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            *Run both No-Load (t₁) and Loaded (t₂) coast-down animations to capture live stopwatch timings, then click{' '}
            <strong>Record Trial Reading</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
