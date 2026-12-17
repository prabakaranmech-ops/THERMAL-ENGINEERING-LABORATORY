import React, { useEffect, useState } from 'react';
import { Play, Plus, RotateCcw, Zap, ZapOff } from 'lucide-react';
import { computeExp5Derived, simulateMorseState } from '../../engine/physicsModels';

interface MorseTestSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const MorseTestSim: React.FC<MorseTestSimProps> = ({ onRecordTrial }) => {
  const [throttlePct, setThrottlePct] = useState(75);
  const [targetRpm, setTargetRpm] = useState(1800);
  const [cylActive, setCylActive] = useState<[boolean, boolean, boolean, boolean]>([true, true, true, true]);
  const [crankDeg, setCrankDeg] = useState(0);

  // Captured cut-out weights for the current throttle & speed
  const [capturedW, setCapturedW] = useState<{
    total: number | null;
    c1: number | null;
    c2: number | null;
    c3: number | null;
    c4: number | null;
  }>({ total: null, c1: null, c2: null, c3: null, c4: null });

  const sim = simulateMorseState(throttlePct, targetRpm, cylActive);

  // Animate 4-cylinder crank & firing order 1-3-4-2
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCrankDeg((d) => (d + dt * (targetRpm / 1800) * 320) % 720);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [targetRpm]);

  // Reset captured readings when throttle or RPM changes
  const handleParamChange = (nextThrottle: number, nextRpm: number) => {
    setThrottlePct(nextThrottle);
    setTargetRpm(nextRpm);
    setCapturedW({ total: null, c1: null, c2: null, c3: null, c4: null });
  };

  const toggleCylinder = (idx: number) => {
    // Standard Morse Test cuts out one cylinder at a time or lets user toggle freely
    setCylActive((prev) => {
      const next = [...prev] as [boolean, boolean, boolean, boolean];
      next[idx] = !next[idx];
      return next;
    });
  };

  const captureCurrentReading = () => {
    const inactiveIndices = cylActive.map((a, i) => (!a ? i : -1)).filter((i) => i >= 0);
    if (inactiveIndices.length === 0) {
      setCapturedW((c) => ({ ...c, total: sim.dyneLoadKg }));
    } else if (inactiveIndices.length === 1) {
      const k = inactiveIndices[0];
      setCapturedW((c) => ({
        ...c,
        c1: k === 0 ? sim.dyneLoadKg : c.c1,
        c2: k === 1 ? sim.dyneLoadKg : c.c2,
        c3: k === 2 ? sim.dyneLoadKg : c.c3,
        c4: k === 3 ? sim.dyneLoadKg : c.c4,
      }));
    }
  };

  const runFullMorseSequence = () => {
    const all = simulateMorseState(throttlePct, targetRpm, [true, true, true, true]);
    const r1 = simulateMorseState(throttlePct, targetRpm, [false, true, true, true]);
    const r2 = simulateMorseState(throttlePct, targetRpm, [true, false, true, true]);
    const r3 = simulateMorseState(throttlePct, targetRpm, [true, true, false, true]);
    const r4 = simulateMorseState(throttlePct, targetRpm, [true, true, true, false]);
    setCylActive([true, true, true, true]);
    setCapturedW({
      total: all.dyneLoadKg,
      c1: r1.dyneLoadKg,
      c2: r2.dyneLoadKg,
      c3: r3.dyneLoadKg,
      c4: r4.dyneLoadKg,
    });
  };

  const allCaptured =
    capturedW.total !== null &&
    capturedW.c1 !== null &&
    capturedW.c2 !== null &&
    capturedW.c3 !== null &&
    capturedW.c4 !== null;

  const previewDerived = allCaptured
    ? computeExp5Derived({
        rpm: targetRpm,
        wTotalKg: capturedW.total!,
        w1CutKg: capturedW.c1!,
        w2CutKg: capturedW.c2!,
        w3CutKg: capturedW.c3!,
        w4CutKg: capturedW.c4!,
      })
    : null;

  const handleRecord = () => {
    const all = simulateMorseState(throttlePct, targetRpm, [true, true, true, true]);
    const r1 = simulateMorseState(throttlePct, targetRpm, [false, true, true, true]);
    const r2 = simulateMorseState(throttlePct, targetRpm, [true, false, true, true]);
    const r3 = simulateMorseState(throttlePct, targetRpm, [true, true, false, true]);
    const r4 = simulateMorseState(throttlePct, targetRpm, [true, true, true, false]);

    onRecordTrial({
      throttlePct,
      rpm: targetRpm,
      wTotalKg: capturedW.total ?? all.dyneLoadKg,
      w1CutKg: capturedW.c1 ?? r1.dyneLoadKg,
      w2CutKg: capturedW.c2 ?? r2.dyneLoadKg,
      w3CutKg: capturedW.c3 ?? r3.dyneLoadKg,
      w4CutKg: capturedW.c4 ?? r4.dyneLoadKg,
    });
  };

  // Firing order phase offsets for 1-3-4-2 across 720 deg (Cyl1=0, Cyl3=180, Cyl4=360, Cyl2=540)
  const fireOffsets = [0, 540, 180, 360];
  const crankOffsets = [0, 180, 180, 0]; // Flat-plane inline-4 crank throws

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 text-xs text-slate-700 min-w-[220px]">
            <span className="font-semibold whitespace-nowrap">Throttle Opening</span>
            <input
              type="range"
              min={25}
              max={100}
              step={5}
              value={throttlePct}
              onChange={(e) => handleParamChange(Number(e.target.value), targetRpm)}
              className="lab-slider flex-1"
            />
            <span className="font-mono font-bold tabular-nums w-10 text-right">{throttlePct}%</span>
          </label>

          <label className="flex items-center gap-3 text-xs text-slate-700 min-w-[220px]">
            <span className="font-semibold whitespace-nowrap">Governed Speed</span>
            <input
              type="range"
              min={1200}
              max={2600}
              step={100}
              value={targetRpm}
              onChange={(e) => handleParamChange(throttlePct, Number(e.target.value))}
              className="lab-slider flex-1"
            />
            <span className="font-mono font-bold tabular-nums w-16 text-right">{targetRpm} RPM</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={runFullMorseSequence}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" /> Run Full 5-Step Sequence
          </button>
          <button
            type="button"
            onClick={handleRecord}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Record Trial Reading
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">Firing Order: 1 – 3 – 4 – 2 · Hydraulic Dynamometer (C = 2000)</div>
              <div className="text-sm font-semibold text-slate-900">4-Cylinder Spark Cut-Out Console</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Current Dyne Load / BP</div>
              <div className="text-lg font-mono font-bold text-sky-700 tabular-nums">
                {sim.dyneLoadKg} kg <span className="text-xs text-slate-400">({sim.bpKw} kW)</span>
              </div>
            </div>
          </div>

          {/* 4-Cylinder Animated Cutaway */}
          <svg viewBox="0 0 480 200" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            {[0, 1, 2, 3].map((i) => {
              const cx = 75 + i * 110;
              const angle = ((crankDeg + crankOffsets[i]) * Math.PI) / 180;
              const pistonY = 74 + (1 - Math.cos(angle)) * 22;
              const cyclePos = (crankDeg - fireOffsets[i] + 720) % 720;
              const isSparking = cylActive[i] && cyclePos < 55;

              return (
                <g key={i}>
                  {/* Cylinder Liner */}
                  <rect x={cx - 32} y="48" width="64" height="106" fill="#ffffff" stroke="#475569" strokeWidth="2" rx="3" />
                  {/* Spark Plug */}
                  <rect x={cx - 4} y="30" width="8" height="20" fill={cylActive[i] ? '#0f294a' : '#94a3b8'} />
                  {/* Combustion Flash */}
                  {isSparking && (
                    <rect x={cx - 30} y="50" width="60" height={Math.max(8, pistonY - 50)} fill="rgba(245, 158, 11, 0.6)" />
                  )}
                  {!cylActive[i] && (
                    <text x={cx} y="66" fontSize="9" fill="#dc2626" textAnchor="middle" fontWeight="700">CUT OUT</text>
                  )}
                  {/* Piston */}
                  <rect
                    x={cx - 29}
                    y={pistonY}
                    width="58"
                    height="28"
                    rx="2"
                    fill={cylActive[i] ? '#64748b' : '#cbd5e1'}
                    stroke="#334155"
                  />
                  {/* Conrod */}
                  <line x1={cx} y1={pistonY + 26} x2={cx} y2="174" stroke="#475569" strokeWidth="5" />
                  <text x={cx} y="190" fontSize="10" fill="#0f294a" textAnchor="middle" fontWeight="700">
                    CYL {i + 1}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Individual Cylinder Cut-Out Switches */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggleCylinder(i)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                  cylActive[i]
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                }`}
              >
                {cylActive[i] ? <Zap className="w-3.5 h-3.5" /> : <ZapOff className="w-3.5 h-3.5" />}
                Cyl {i + 1}: {cylActive[i] ? 'FIRING' : 'CUT OFF'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-600">
              Active Cylinders: <strong className="font-mono">{sim.activeCount}/4</strong> · Log current dynamometer reading manually or use Full Sequence.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCylActive([true, true, true, true])}
                className="px-2.5 py-1 text-xs border border-slate-200 rounded-md text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> All Firing
              </button>
              <button
                type="button"
                onClick={captureCurrentReading}
                className="px-3 py-1.5 text-xs font-semibold bg-sky-600 text-white rounded-md hover:bg-sky-700"
              >
                Capture Active State
              </button>
            </div>
          </div>
        </div>

        {/* Right: Captured 5-Step Matrix & Morse Calculations */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-3">
              5-Step Morse Readings (@ {targetRpm} RPM)
            </h4>
            <div className="space-y-2 text-xs font-mono tabular-nums">
              {[
                { label: 'All 4 Cylinders Firing (W_total)', val: capturedW.total },
                { label: 'Cylinder 1 Cut Out (W_1cut)', val: capturedW.c1 },
                { label: 'Cylinder 2 Cut Out (W_2cut)', val: capturedW.c2 },
                { label: 'Cylinder 3 Cut Out (W_3cut)', val: capturedW.c3 },
                { label: 'Cylinder 4 Cut Out (W_4cut)', val: capturedW.c4 },
              ].map((r) => (
                <div key={r.label} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-md border border-slate-200">
                  <span className="font-sans text-slate-700">{r.label}</span>
                  <span className="font-bold text-slate-900">{r.val !== null ? `${r.val.toFixed(2)} kg` : 'Pending'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {previewDerived ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Total Brake Power</div>
                  <div className="text-base font-mono font-bold text-sky-700">{previewDerived.bpTotal} kW</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Total Indicated Power</div>
                  <div className="text-base font-mono font-bold text-slate-900">{previewDerived.totalIp} kW</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Frictional Power (FP)</div>
                  <div className="text-base font-mono font-bold text-amber-700">{previewDerived.fpKw} kW</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Mechanical Efficiency</div>
                  <div className="text-base font-mono font-bold text-teal-700">{previewDerived.mechEff}%</div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                Toggle cylinders individually and click <strong>Capture Active State</strong>, or click{' '}
                <strong>Run Full 5-Step Sequence</strong> to compute IP₁–IP₄, FP, and η_mech.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
