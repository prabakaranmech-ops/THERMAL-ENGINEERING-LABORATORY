import React, { useEffect, useState } from 'react';
import { Flame, Pause, Play, Plus, RotateCcw, ShieldAlert } from 'lucide-react';
import { FUEL_SPECS } from '../../engine/physicsModels';

interface FlashFirePointSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const FlashFirePointSim: React.FC<FlashFirePointSimProps> = ({ onRecordTrial }) => {
  const [fuelId, setFuelId] = useState<string>('diesel');
  const [apparatus, setApparatus] = useState<'pensky-martens' | 'cleveland-open'>('pensky-martens');
  const [heaterPower, setHeaterPower] = useState<number>(60);
  const [stirrerOn, setStirrerOn] = useState<boolean>(true);
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [tempC, setTempC] = useState<number>(27.0);

  const [dipStatus, setDipStatus] = useState<'idle' | 'dipping' | 'flash' | 'fire'>('idle');
  const [loggedFlashC, setLoggedFlashC] = useState<number | null>(null);
  const [loggedFireC, setLoggedFireC] = useState<number | null>(null);
  const [eventLog, setEventLog] = useState<string>('Select fuel & apparatus, turn ON heating, and dip test flame periodically.');

  const fuel = FUEL_SPECS[fuelId] ?? FUEL_SPECS.diesel;
  const trueFlash = apparatus === 'cleveland-open' ? fuel.flashOpenC : fuel.flashClosedC;
  const trueFire = apparatus === 'cleveland-open' ? fuel.firePointC : fuel.firePointC - 4;

  // Heating thermal ODE
  useEffect(() => {
    if (!isHeating) return;
    const interval = window.setInterval(() => {
      setTempC((prev) => {
        if (prev >= 285) return 285;
        // Heating rate scales with heaterPower (accelerated slightly for lab usability: ~1.5 - 6 °C/sec)
        const dT = (heaterPower / 100) * 1.15 - (prev - 27) * 0.0012;
        return Number(Math.min(285, prev + Math.max(0.15, dT)).toFixed(1));
      });
    }, 200);
    return () => clearInterval(interval);
  }, [isHeating, heaterPower]);

  const handleReset = (newFuelId = fuelId, newApp = apparatus) => {
    setIsHeating(false);
    setTempC(27.0);
    setDipStatus('idle');
    setLoggedFlashC(null);
    setLoggedFireC(null);
    const f = FUEL_SPECS[newFuelId] ?? FUEL_SPECS.diesel;
    setEventLog(`Ready: ${f.name} loaded in ${newApp === 'pensky-martens' ? 'Pensky-Martens Closed Cup' : 'Cleveland Open Cup'}.`);
  };

  const handleDipTestFlame = () => {
    if (dipStatus === 'fire') return;
    setDipStatus('dipping');

    // Stirrer off requirement in closed cup subtly introduces +/- 1°C variance if stirrer left off
    const effectiveTemp = stirrerOn ? tempC : tempC - 1.5;

    window.setTimeout(() => {
      if (effectiveTemp >= trueFire) {
        setDipStatus('fire');
        setLoggedFireC((prev) => prev ?? Number(tempC.toFixed(1)));
        if (loggedFlashC === null) {
          setLoggedFlashC(trueFlash);
        }
        setEventLog(`SUSTAINED IGNITION (≥ 5 s) observed at ${tempC.toFixed(1)} °C — Fire Point reached! Extinguish cup.`);
      } else if (effectiveTemp >= trueFlash) {
        setDipStatus('flash');
        setLoggedFlashC((prev) => prev ?? Number(tempC.toFixed(1)));
        setEventLog(`MOMENTARY BLUE FLASH observed across vapour surface at ${tempC.toFixed(1)} °C! Continue heating for Fire Point.`);
        window.setTimeout(() => {
          setDipStatus((curr) => (curr === 'flash' ? 'idle' : curr));
        }, 900);
      } else {
        setDipStatus('idle');
        setEventLog(`Test flame dipped at ${tempC.toFixed(1)} °C — No flash (below LFL vapour concentration).`);
      }
    }, 280);
  };

  const handleExtinguish = () => {
    setDipStatus('idle');
    setIsHeating(false);
    setEventLog('Cup smothered with brass cover lid and heater turned OFF.');
  };

  const handleRecord = () => {
    const obsFlash = loggedFlashC ?? Number(Math.max(tempC, trueFlash).toFixed(1));
    const obsFire = loggedFireC ?? Number(Math.max(obsFlash + 6, trueFire).toFixed(1));
    onRecordTrial({
      fuelId,
      apparatus,
      obsFlashC: obsFlash,
      obsFireC: obsFire,
    });
  };

  const vapourIntensity = Math.max(0, Math.min(1, (tempC - 25) / Math.max(20, trueFire - 25)));

  return (
    <div className="space-y-6">
      {/* Top Action & Sample Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={fuelId}
            onChange={(e) => {
              setFuelId(e.target.value);
              handleReset(e.target.value, apparatus);
            }}
            className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-md text-slate-900"
          >
            {Object.values(FUEL_SPECS).map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setApparatus('pensky-martens');
                handleReset(fuelId, 'pensky-martens');
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                apparatus === 'pensky-martens' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Pensky-Martens Closed Cup
            </button>
            <button
              type="button"
              onClick={() => {
                setApparatus('cleveland-open');
                handleReset(fuelId, 'cleveland-open');
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                apparatus === 'cleveland-open' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Cleveland Open Cup
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleReset()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Cup
          </button>
          <button
            type="button"
            onClick={handleRecord}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Record Trial Reading
          </button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Apparatus Canvas */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">{fuel.category}</div>
              <div className="text-sm font-semibold text-slate-900">{fuel.name}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Bulk Oil Temperature</div>
              <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                {tempC.toFixed(1)} <span className="text-xs font-normal text-slate-400">°C</span>
              </div>
            </div>
          </div>

          <svg viewBox="0 0 420 270" className="w-full max-w-[460px] mx-auto bg-slate-50 rounded-lg border border-slate-200">
            {/* Base & Electric Heater Mantle */}
            <rect x="85" y="210" width="190" height="34" rx="4" fill="#1e293b" />
            <rect
              x="105"
              y="202"
              width="150"
              height="10"
              rx="2"
              fill={isHeating ? `rgba(239, 68, 68, ${0.4 + (heaterPower / 100) * 0.6})` : '#475569'}
            />

            {/* Brass Sample Cup */}
            <path d="M125 112 L235 112 L228 202 L132 202 Z" fill="#d97706" stroke="#92400e" strokeWidth="2" />
            {/* Oil Fill Cutaway */}
            <path d="M133 142 L227 142 L222 195 L138 195 Z" fill="#92400e" opacity="0.88" />
            <ellipse cx="180" cy="142" rx="47" ry="6" fill="#b45309" />

            {/* Rising Hydrocarbon Vapour */}
            {vapourIntensity > 0.15 && (
              <g opacity={vapourIntensity * 0.75}>
                <path d="M150 135 Q145 120 155 110" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M180 134 Q185 118 175 106" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M208 135 Q202 120 210 109" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
              </g>
            )}

            {/* Closed Cup Lid & Stirrer */}
            {apparatus === 'pensky-martens' && (
              <g>
                <rect x="119" y="103" width="122" height="11" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
                {/* Stirrer Shaft */}
                <line x1="180" y1="68" x2="180" y2="178" stroke="#334155" strokeWidth="3" />
                <rect x="165" y="166" width="30" height="5" fill="#475569" />
                <rect x="168" y="56" width="24" height="14" rx="2" fill="#0f294a" />
              </g>
            )}

            {/* Stem Thermometer */}
            <rect x="148" y="34" width="8" height="148" rx="4" fill="#ffffff" stroke="#475569" strokeWidth="1.2" />
            <rect
              x="150"
              y={Math.max(40, 175 - ((tempC - 20) / 260) * 130)}
              width="4"
              height={Math.min(138, ((tempC - 20) / 260) * 130 + 6)}
              fill="#dc2626"
            />
            <circle cx="152" cy="178" r="5.5" fill="#dc2626" />
            <text x="140" y="50" fontSize="9" fill="#334155" textAnchor="end" fontFamily="monospace">
              {tempC.toFixed(0)}°C
            </text>

            {/* Test Flame Pivot Arm */}
            <g transform={dipStatus === 'dipping' ? 'translate(-45, 22) rotate(-18 270 100)' : ''}>
              <line x1="295" y1="95" x2="235" y2="108" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              <circle cx="233" cy="108" r="4" fill="#d97706" />
              {/* Pilot bead flame */}
              <path d="M233 96 Q239 104 233 108 Q227 104 233 96 Z" fill="#38bdf8" />
            </g>

            {/* Momentary Blue Flash Visual */}
            {dipStatus === 'flash' && (
              <ellipse cx="180" cy="126" rx="46" ry="18" fill="rgba(56, 189, 248, 0.72)" stroke="#0284c7" strokeWidth="2" />
            )}

            {/* Sustained Fire Point Flame */}
            {dipStatus === 'fire' && (
              <g>
                <path d="M180 65 Q218 102 204 136 Q180 146 156 136 Q142 102 180 65 Z" fill="#f97316" opacity="0.88" />
                <path d="M180 86 Q198 112 190 134 Q180 140 170 134 Q162 112 180 86 Z" fill="#fde047" />
              </g>
            )}

            {/* Vapour Readiness Gauge Bar */}
            <rect x="315" y="55" width="16" height="145" rx="3" fill="#e2e8f0" stroke="#94a3b8" />
            <rect
              x="317"
              y={198 - vapourIntensity * 140}
              width="12"
              height={vapourIntensity * 140}
              rx="2"
              fill={vapourIntensity > 0.85 ? '#dc2626' : vapourIntensity > 0.65 ? '#d97706' : '#0d9488'}
            />
            <text x="323" y="216" fontSize="8" fill="#475569" textAnchor="middle">VAPOUR</text>
            <text x="323" y="226" fontSize="8" fill="#475569" textAnchor="middle">LFL</text>
          </svg>

          {/* Live Status Banner */}
          <div
            className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
              dipStatus === 'fire'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : dipStatus === 'flash'
                ? 'bg-sky-50 border-sky-200 text-sky-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {eventLog}
          </div>
        </div>

        {/* Right: Heater & Flame Dip Controls + Logged Observations */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-900">Apparatus Controls</h4>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsHeating((h) => !h)}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
                  isHeating
                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isHeating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isHeating ? 'Pause Heater' : 'Start Heating'}
              </button>

              <button
                type="button"
                onClick={() => setStirrerOn((s) => !s)}
                disabled={apparatus === 'cleveland-open'}
                className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${
                  apparatus === 'cleveland-open'
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : stirrerOn
                    ? 'bg-teal-50 text-teal-800 border-teal-300'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                Stirrer: {apparatus === 'cleveland-open' ? 'N/A (Open)' : stirrerOn ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Heater Rheostat Power</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{heaterPower}%</span>
              </div>
              <input
                type="range"
                min={15}
                max={100}
                step={5}
                value={heaterPower}
                onChange={(e) => setHeaterPower(Number(e.target.value))}
                className="lab-slider w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleDipTestFlame}
                disabled={dipStatus === 'fire'}
                className="inline-flex items-center justify-center gap-2 px-3 py-3 text-xs font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-50 transition-colors"
              >
                <Flame className="w-4 h-4" />
                Dip Test Flame
              </button>

              <button
                type="button"
                onClick={handleExtinguish}
                className="inline-flex items-center justify-center gap-2 px-3 py-3 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
              >
                <ShieldAlert className="w-4 h-4" />
                Smother / Extinguish
              </button>
            </div>
          </div>

          {/* Captured Flash & Fire Point Readouts */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="text-xs font-medium text-slate-500">Observed Cup Readings</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-xs text-slate-500">Observed Flash Point</div>
                <div className="text-xl font-mono font-bold text-sky-700 tabular-nums mt-0.5">
                  {loggedFlashC !== null ? `${loggedFlashC.toFixed(1)} °C` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="text-xs text-slate-500">Observed Fire Point</div>
                <div className="text-xl font-mono font-bold text-rose-700 tabular-nums mt-0.5">
                  {loggedFireC !== null ? `${loggedFireC.toFixed(1)} °C` : '—'}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">{fuel.volatilityNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
