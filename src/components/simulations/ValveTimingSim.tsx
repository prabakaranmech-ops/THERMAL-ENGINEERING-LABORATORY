import React, { useEffect, useState } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { computeExp1Derived } from '../../engine/physicsModels';

interface ValveTimingSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  // 0 deg at TOP (TDC), clockwise rotation
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  let sweep = endDeg - startDeg;
  if (sweep < 0) sweep += 360;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export const ValveTimingSim: React.FC<ValveTimingSimProps> = ({ onRecordTrial }) => {
  const [engineType, setEngineType] = useState<'4-stroke-diesel' | '4-stroke-petrol' | '2-stroke-petrol'>('4-stroke-diesel');

  // 4-stroke controls
  const [ivo, setIvo] = useState(15);
  const [ivc, setIvc] = useState(35);
  const [fio, setFio] = useState(22);
  const [evo, setEvo] = useState(45);
  const [evc, setEvc] = useState(15);

  // 2-stroke port controls
  const [ipo, setIpo] = useState(45);
  const [epo, setEpo] = useState(58);
  const [tpo, setTpo] = useState(42);
  const [ign, setIgn] = useState(18);

  const [crankDeg, setCrankDeg] = useState(30);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedScale, setSpeedScale] = useState(1);

  const is2Stroke = engineType === '2-stroke-petrol';
  const maxCycleDeg = is2Stroke ? 360 : 720;

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCrankDeg((prev) => (prev + dt * 95 * speedScale) % maxCycleDeg);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, speedScale, maxCycleDeg]);

  const handleEngineSwitch = (next: '4-stroke-diesel' | '4-stroke-petrol' | '2-stroke-petrol') => {
    setEngineType(next);
    setCrankDeg(0);
    if (next === '4-stroke-diesel') {
      setIvo(15); setIvc(35); setFio(22); setEvo(45); setEvc(15);
    } else if (next === '4-stroke-petrol') {
      setIvo(12); setIvc(40); setFio(18); setEvo(42); setEvc(10);
    } else {
      setIpo(45); setEpo(58); setTpo(42); setIgn(18);
    }
  };

  const currentRaw: Record<string, number | string> = is2Stroke
    ? { engineType, ivo: ipo, ivc: ipo, evo: epo, evc: epo, ipo, ipc: ipo, epo, epc: epo, tpo, tpc: tpo, ign }
    : { engineType, ivo, ivc, fio, evo, evc };
  const derived = computeExp1Derived(currentRaw);

  // Determine current active stroke / phase
  const thetaMod = crankDeg % maxCycleDeg;
  let activePhase = 'Suction';
  let intakeLift = 0;
  let exhaustLift = 0;
  let combustionGlow = false;

  if (!is2Stroke) {
    // 0° = TDC start of suction
    const inOpen = thetaMod >= 720 - ivo || thetaMod <= 180 + ivc;
    const exOpen = thetaMod >= 540 - evo || thetaMod <= evc;
    if (inOpen) intakeLift = 1;
    if (exOpen) exhaustLift = 1;

    if (thetaMod < 180) activePhase = 'Suction Stroke (0°–180°)';
    else if (thetaMod < 360) activePhase = 'Compression Stroke (180°–360°)';
    else if (thetaMod < 540) activePhase = 'Power / Expansion (360°–540°)';
    else activePhase = 'Exhaust Stroke (540°–720°)';

    if (thetaMod >= 360 - fio && thetaMod <= 395) combustionGlow = true;
  } else {
    // 2-stroke: 0° = TDC, 180° = BDC
    if (thetaMod < 180 - epo) activePhase = 'Power Expansion';
    else if (thetaMod < 180 - tpo) activePhase = 'Exhaust Blowdown';
    else if (thetaMod < 180 + tpo) activePhase = 'Scavenging (Transfer + Exhaust)';
    else activePhase = 'Compression + Crankcase Induction';

    if (thetaMod >= 180 - epo && thetaMod <= 180 + epo) exhaustLift = 1;
    if (thetaMod >= 180 - tpo && thetaMod <= 180 + tpo) intakeLift = 1; // transfer port
    if (thetaMod >= 360 - ign || thetaMod <= 25) combustionGlow = true;
  }

  // Slider-crank piston position (0 = TDC top, 1 = BDC bottom)
  const crankRad = (thetaMod * Math.PI) / 180;
  const rRatio = 0.28; // r/L
  const pistonNorm =
    0.5 * ((1 - Math.cos(crankRad)) + (1 / rRatio) - Math.sqrt((1 / rRatio) ** 2 - Math.sin(crankRad) ** 2));
  const clampedPiston = Math.max(0, Math.min(1, pistonNorm));

  const crankCx = 140;
  const crankCy = 265;
  const crankR = 34;
  const pinX = crankCx + crankR * Math.sin(crankRad);
  const pinY = crankCy - crankR * Math.cos(crankRad);
  const pistonTopY = 74 + clampedPiston * 76;

  return (
    <div className="space-y-6">
      {/* Top Engine Mode & Playback Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: '4-stroke-diesel', label: '4-Stroke Diesel (CI)' },
            { id: '4-stroke-petrol', label: '4-Stroke Petrol (SI)' },
            { id: '2-stroke-petrol', label: '2-Stroke Petrol (Ported)' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleEngineSwitch(m.id as typeof engineType)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                engineType === m.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span>Speed</span>
            <input
              type="range"
              min={0.25}
              max={2.5}
              step={0.25}
              value={speedScale}
              onChange={(e) => setSpeedScale(Number(e.target.value))}
              className="lab-slider w-20"
            />
            <span className="font-mono tabular-nums">{speedScale.toFixed(2)}×</span>
          </label>

          <button
            type="button"
            onClick={() => onRecordTrial(currentRaw)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Trial Reading
          </button>
        </div>
      </div>

      {/* Main Split: Animated Cutaway + Polar Timing Diagram + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Cylinder Cutaway + Polar Timing Diagram */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <div className="text-xs font-medium text-slate-500">Active Cycle Phase</div>
              <div className="text-base font-semibold text-slate-900">{activePhase}</div>
            </div>
            <div className="flex items-center gap-6 text-right">
              <div>
                <div className="text-xs text-slate-500">Crank Angle (θ)</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                  {thetaMod.toFixed(0)}° <span className="text-xs font-normal text-slate-400">/ {maxCycleDeg}°</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Piston Travel</div>
                <div className="text-lg font-mono font-bold text-teal-700 tabular-nums">
                  {(clampedPiston * 110).toFixed(1)} <span className="text-xs font-normal text-slate-400">mm</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Animated Cylinder Cutaway SVG */}
            <svg viewBox="0 0 280 330" className="w-full max-w-[290px] mx-auto bg-slate-50 rounded-lg border border-slate-200">
              {/* Cylinder Block */}
              <rect x="85" y="52" width="110" height="150" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
              <rect x="94" y="56" width="92" height="145" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />

              {/* TDC / BDC Guide lines */}
              <line x1="65" y1="74" x2="215" y2="74" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
              <text x="58" y="77" fontSize="9" fill="#64748b" textAnchor="end" fontFamily="monospace">TDC</text>
              <line x1="65" y1="150" x2="215" y2="150" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
              <text x="58" y="153" fontSize="9" fill="#64748b" textAnchor="end" fontFamily="monospace">BDC</text>

              {/* Chamber Gas / Combustion Glow */}
              <rect
                x="95"
                y="57"
                width="90"
                height={Math.max(4, pistonTopY - 57)}
                fill={
                  combustionGlow
                    ? 'rgba(245, 158, 11, 0.55)'
                    : intakeLift > 0
                    ? 'rgba(14, 165, 233, 0.25)'
                    : exhaustLift > 0
                    ? 'rgba(239, 68, 68, 0.22)'
                    : 'rgba(148, 163, 184, 0.18)'
                }
              />

              {/* Valves (4-stroke) OR Ports (2-stroke) */}
              {!is2Stroke ? (
                <>
                  {/* Intake Valve Left */}
                  <g transform={`translate(0, ${intakeLift * 9})`}>
                    <line x1="118" y1="30" x2="118" y2="56" stroke="#0284c7" strokeWidth="4" />
                    <path d="M107 56 L129 56 L123 61 L113 61 Z" fill="#0284c7" />
                  </g>
                  <text x="118" y="24" fontSize="8" fill="#0284c7" textAnchor="middle" fontWeight="600">INLET</text>

                  {/* Injector / Spark Plug Center */}
                  <rect x="136" y="28" width="8" height="28" fill="#334155" rx="1" />
                  {combustionGlow && (
                    <polygon points="140,56 132,68 148,68" fill="#f59e0b" />
                  )}

                  {/* Exhaust Valve Right */}
                  <g transform={`translate(0, ${exhaustLift * 9})`}>
                    <line x1="162" y1="30" x2="162" y2="56" stroke="#dc2626" strokeWidth="4" />
                    <path d="M151 56 L173 56 L167 61 L157 61 Z" fill="#dc2626" />
                  </g>
                  <text x="162" y="24" fontSize="8" fill="#dc2626" textAnchor="middle" fontWeight="600">EXHAUST</text>
                </>
              ) : (
                <>
                  {/* 2-Stroke Cylinder Wall Ports */}
                  <rect x="184" y="132" width="16" height="16" fill={exhaustLift ? '#fecaca' : '#cbd5e1'} stroke="#dc2626" strokeWidth="1.5" />
                  <text x="206" y="143" fontSize="8" fill="#dc2626" fontWeight="600">EXHAUST</text>
                  <rect x="80" y="142" width="15" height="14" fill={intakeLift ? '#bae6fd' : '#cbd5e1'} stroke="#0284c7" strokeWidth="1.5" />
                  <text x="74" y="151" fontSize="8" fill="#0284c7" textAnchor="end" fontWeight="600">TRANSFER</text>
                  <rect x="80" y="176" width="15" height="14" fill="#d1fae5" stroke="#0d9488" strokeWidth="1.5" />
                  <text x="74" y="186" fontSize="8" fill="#0d9488" textAnchor="end" fontWeight="600">INLET</text>
                  <rect x="136" y="28" width="8" height="28" fill="#334155" rx="1" />
                  {combustionGlow && <circle cx="140" cy="60" r="6" fill="#f59e0b" />}
                </>
              )}

              {/* Crankcase Circle */}
              <circle cx={crankCx} cy={crankCy} r="46" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
              <circle cx={crankCx} cy={crankCy} r="5" fill="#0f294a" />

              {/* Connecting Rod */}
              <line
                x1={pinX}
                y1={pinY}
                x2="140"
                y2={pistonTopY + 26}
                stroke="#475569"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Crank Arm */}
              <line x1={crankCx} y1={crankCy} x2={pinX} y2={pinY} stroke="#0f294a" strokeWidth="6" strokeLinecap="round" />
              <circle cx={pinX} cy={pinY} r="5" fill="#d97706" />

              {/* Piston */}
              <rect x="96" y={pistonTopY} width="88" height="44" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
              <line x1="97" y1={pistonTopY + 8} x2="183" y2={pistonTopY + 8} stroke="#1e293b" strokeWidth="2" />
              <line x1="97" y1={pistonTopY + 14} x2="183" y2={pistonTopY + 14} stroke="#1e293b" strokeWidth="2" />
              <circle cx="140" cy={pistonTopY + 26} r="5" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
            </svg>

            {/* Polar Valve / Port Timing Diagram SVG */}
            <svg viewBox="0 0 300 300" className="w-full max-w-[300px] mx-auto">
              <circle cx="150" cy="150" r="118" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
              <circle cx="150" cy="150" r="95" fill="none" stroke="#f1f5f9" strokeWidth="1" />
              <circle cx="150" cy="150" r="72" fill="none" stroke="#f1f5f9" strokeWidth="1" />

              {/* TDC / BDC vertical axis */}
              <line x1="150" y1="24" x2="150" y2="276" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="1" />
              <text x="150" y="17" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f294a">TDC (0°)</text>
              <text x="150" y="292" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f294a">BDC (180°)</text>

              {!is2Stroke ? (
                <>
                  {/* Suction Arc (Blue) */}
                  <path
                    d={describeArc(150, 150, 102, 360 - ivo, 180 + ivc)}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  {/* Compression Arc (Teal) */}
                  <path
                    d={describeArc(150, 150, 86, 180 + ivc, 360)}
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {/* Power Arc (Amber) */}
                  <path
                    d={describeArc(150, 150, 70, 0, 180 - evo)}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {/* Exhaust Arc (Red) */}
                  <path
                    d={describeArc(150, 150, 54, 180 - evo, evc)}
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  {/* Overlap Highlight */}
                  {ivo + evc > 0 && (
                    <path
                      d={describeArc(150, 150, 114, 360 - ivo, evc)}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="5"
                    />
                  )}
                </>
              ) : (
                <>
                  {/* 2-Stroke Exhaust Port Arc */}
                  <path d={describeArc(150, 150, 102, 180 - epo, 180 + epo)} fill="none" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
                  {/* Transfer Port Arc */}
                  <path d={describeArc(150, 150, 82, 180 - tpo, 180 + tpo)} fill="none" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
                  {/* Inlet Port Arc */}
                  <path d={describeArc(150, 150, 62, 360 - ipo, ipo)} fill="none" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />
                </>
              )}

              {/* Rotating Crank Vector Hand */}
              {(() => {
                const hand = polarToCartesian(150, 150, 112, thetaMod % 360);
                return (
                  <g>
                    <line x1="150" y1="150" x2={hand.x} y2={hand.y} stroke="#0f172a" strokeWidth="2.5" />
                    <circle cx={hand.x} cy={hand.y} r="4.5" fill="#0f172a" />
                    <circle cx="150" cy="150" r="5" fill="#0f294a" />
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Manual Crank Scrubber */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
              <span>Manual Crankshaft Angle Scrubber</span>
              <span className="font-mono tabular-nums">{thetaMod.toFixed(0)}° CA</span>
            </div>
            <input
              type="range"
              min={0}
              max={maxCycleDeg - 1}
              value={Math.round(thetaMod)}
              onChange={(e) => {
                setIsPlaying(false);
                setCrankDeg(Number(e.target.value));
              }}
              className="lab-slider w-full"
            />
          </div>
        </div>

        {/* Right: Timing Angle Controls + Live Derived Metrics */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900">
                {is2Stroke ? 'Port Opening Controls' : 'Cam Valve Timing Controls'}
              </h4>
              <button
                type="button"
                onClick={() => handleEngineSwitch(engineType)}
                className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Defaults
              </button>
            </div>

            {!is2Stroke ? (
              <div className="space-y-3.5">
                {[
                  { label: 'Inlet Valve Open (BTDC)', val: ivo, set: setIvo, min: 0, max: 35, color: 'text-sky-700' },
                  { label: 'Inlet Valve Close (ABDC)', val: ivc, set: setIvc, min: 10, max: 60, color: 'text-sky-700' },
                  { label: engineType === '4-stroke-diesel' ? 'Fuel Injection (BTDC)' : 'Spark Advance (BTDC)', val: fio, set: setFio, min: 5, max: 35, color: 'text-amber-700' },
                  { label: 'Exhaust Valve Open (BBDC)', val: evo, set: setEvo, min: 15, max: 65, color: 'text-rose-700' },
                  { label: 'Exhaust Valve Close (ATDC)', val: evc, set: setEvc, min: 0, max: 35, color: 'text-rose-700' },
                ].map((c) => (
                  <div key={c.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 font-medium">{c.label}</span>
                      <span className={`font-mono font-semibold tabular-nums ${c.color}`}>{c.val}°</span>
                    </div>
                    <input
                      type="range"
                      min={c.min}
                      max={c.max}
                      value={c.val}
                      onChange={(e) => c.set(Number(e.target.value))}
                      className="lab-slider w-full"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3.5">
                {[
                  { label: 'Inlet Port Open/Close (around TDC)', val: ipo, set: setIpo, min: 25, max: 65, color: 'text-teal-700' },
                  { label: 'Exhaust Port Open/Close (around BDC)', val: epo, set: setEpo, min: 40, max: 75, color: 'text-rose-700' },
                  { label: 'Transfer Port Open/Close (around BDC)', val: tpo, set: setTpo, min: 25, max: Math.max(25, epo - 4), color: 'text-sky-700' },
                  { label: 'Spark Ignition (BTDC)', val: ign, set: setIgn, min: 10, max: 32, color: 'text-amber-700' },
                ].map((c) => (
                  <div key={c.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 font-medium">{c.label}</span>
                      <span className={`font-mono font-semibold tabular-nums ${c.color}`}>{c.val}°</span>
                    </div>
                    <input
                      type="range"
                      min={c.min}
                      max={c.max}
                      value={c.val}
                      onChange={(e) => c.set(Number(e.target.value))}
                      className="lab-slider w-full"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Derived Digital Telemetry */}
          <div className="pt-4 border-t border-slate-200 grid grid-cols-2 gap-3">
            {!is2Stroke ? (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Suction Duration</div>
                  <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">{derived.suctionAngle}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Valve Overlap</div>
                  <div className="text-lg font-mono font-bold text-violet-700 tabular-nums">{derived.overlapAngle}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Compression Angle</div>
                  <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">{derived.compressionAngle}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Exhaust Duration</div>
                  <div className="text-lg font-mono font-bold text-rose-700 tabular-nums">{derived.exhaustAngle}°</div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Exhaust Blowdown</div>
                  <div className="text-lg font-mono font-bold text-rose-700 tabular-nums">{derived.blowdownAngle}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Transfer Duration</div>
                  <div className="text-lg font-mono font-bold text-sky-700 tabular-nums">{derived.transferDuration}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Inlet Port Span</div>
                  <div className="text-lg font-mono font-bold text-teal-700 tabular-nums">{derived.inletDuration}°</div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  <div className="text-[11px] text-slate-500">Power Expansion</div>
                  <div className="text-lg font-mono font-bold text-amber-700 tabular-nums">{derived.powerAngle}°</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
