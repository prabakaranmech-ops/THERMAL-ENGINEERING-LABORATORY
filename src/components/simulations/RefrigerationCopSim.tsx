import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { computeExp7Derived, simulateRefrigerationState } from '../../engine/physicsModels';

interface RefrigerationCopSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const RefrigerationCopSim: React.FC<RefrigerationCopSimProps> = ({ onRecordTrial }) => {
  const [heaterLoadW, setHeaterLoadW] = useState(450);
  const [condenserFanSpeed, setCondenserFanSpeed] = useState<'low' | 'medium' | 'high'>('medium');
  const [evapWaterMassKg, setEvapWaterMassKg] = useState(15);
  const [ambientTempC, setAmbientTempC] = useState(28);
  const [fanAngle, setFanAngle] = useState(0);
  const [pulseBlink, setPulseBlink] = useState(false);

  const sim = simulateRefrigerationState(heaterLoadW, condenserFanSpeed, evapWaterMassKg, ambientTempC);
  const derived = computeExp7Derived({
    heaterLoadW: sim.heaterLoadW,
    evapWaterMassKg: sim.evapWaterMassKg,
    dtSec: sim.dtSec,
    twInitialC: sim.twInitialC,
    twFinalC: sim.twFinalC,
    time10RevSec: sim.time10RevSec,
    t1C: sim.t1C,
    t3C: sim.t3C,
    t4C: sim.t4C,
  });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const fanMult = condenserFanSpeed === 'high' ? 12 : condenserFanSpeed === 'medium' ? 7 : 3.5;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setFanAngle((a) => (a + dt * fanMult * 60) % 360);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [condenserFanSpeed]);

  // Energy meter pulse LED synced to time10RevSec
  useEffect(() => {
    const periodMs = Math.max(300, (sim.time10RevSec / 10) * 400);
    const id = window.setInterval(() => {
      setPulseBlink((b) => !b);
    }, periodMs);
    return () => clearInterval(id);
  }, [sim.time10RevSec]);

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Evap. Heater Load</span>
              <span className="font-mono font-bold tabular-nums">{heaterLoadW} W</span>
            </div>
            <input type="range" min={150} max={1000} step={50} value={heaterLoadW} onChange={(e) => setHeaterLoadW(Number(e.target.value))} className="lab-slider w-full" />
          </label>

          <label className="text-xs text-slate-700 space-y-1">
            <span className="font-medium block">Condenser Fan Speed</span>
            <select
              value={condenserFanSpeed}
              onChange={(e) => setCondenserFanSpeed(e.target.value as typeof condenserFanSpeed)}
              className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-300 rounded-md"
            >
              <option value="low">Low Fan Speed</option>
              <option value="medium">Medium Fan Speed</option>
              <option value="high">High Fan Speed</option>
            </select>
          </label>

          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Chiller Water Mass</span>
              <span className="font-mono font-bold tabular-nums">{evapWaterMassKg} kg</span>
            </div>
            <input type="range" min={10} max={25} step={1} value={evapWaterMassKg} onChange={(e) => setEvapWaterMassKg(Number(e.target.value))} className="lab-slider w-full" />
          </label>

          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Ambient Temp</span>
              <span className="font-mono font-bold tabular-nums">{ambientTempC} °C</span>
            </div>
            <input type="range" min={20} max={38} step={1} value={ambientTempC} onChange={(e) => setAmbientTempC(Number(e.target.value))} className="lab-slider w-full" />
          </label>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setHeaterLoadW(450);
              setCondenserFanSpeed('medium');
              setEvapWaterMassKg(15);
              setAmbientTempC(28);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() =>
              onRecordTrial({
                heaterLoadW: sim.heaterLoadW,
                evapWaterMassKg: sim.evapWaterMassKg,
                dtSec: sim.dtSec,
                twInitialC: sim.twInitialC,
                twFinalC: sim.twFinalC,
                time10RevSec: sim.time10RevSec,
                pEvapBar: sim.pEvapBar,
                pCondBar: sim.pCondBar,
                t1C: sim.t1C,
                t2C: sim.t2C,
                t3C: sim.t3C,
                t4C: sim.t4C,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700"
          >
            <Plus className="w-3.5 h-3.5" /> Record Trial Reading
          </button>
        </div>
      </div>

      {/* Main VCRS Schematic + Instrumentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">Refrigerant Loop: R-134a · EMC = 3200 imp/kWh</div>
              <div className="text-sm font-semibold text-slate-900">Vapour Compression Refrigeration Cycle Test Rig</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Actual COP</div>
              <div className="text-2xl font-mono font-bold text-teal-700 tabular-nums">{derived.actualCop.toFixed(2)}</div>
            </div>
          </div>

          <svg viewBox="0 0 520 260" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            {/* Cycle Piping Color Coded by Thermodynamic State */}
            {/* 1 -> 2 High Pressure Hot Discharge (Red) */}
            <path d="M120 190 L120 55 L195 55" fill="none" stroke="#dc2626" strokeWidth="5" />
            {/* 2 -> 3 Condenser Subcooled Liquid (Orange) */}
            <path d="M325 55 L410 55 L410 105" fill="none" stroke="#d97706" strokeWidth="5" />
            {/* 3 -> 4 After TXV Cold Wet Mixture (Cyan) */}
            <path d="M410 145 L410 195 L325 195" fill="none" stroke="#06b6d4" strokeWidth="5" />
            {/* 4 -> 1 Evaporator Suction Vapour (Blue) */}
            <path d="M205 195 L152 195" fill="none" stroke="#0284c7" strokeWidth="5" />

            {/* Hermetic Compressor (Bottom Left) */}
            <rect x="85" y="168" width="68" height="54" rx="14" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            <text x="119" y="193" fontSize="9" fill="#ffffff" textAnchor="middle" fontWeight="700">HERMETIC</text>
            <text x="119" y="205" fontSize="8.5" fill="#94a3b8" textAnchor="middle">COMPRESSOR</text>
            <text x="119" y="236" fontSize="8.5" fill="#0f294a" textAnchor="middle" fontFamily="monospace" fontWeight="700">
              W_c = {derived.wcKw} kW
            </text>

            {/* Finned Condenser + Fan (Top) */}
            <rect x="195" y="28" width="130" height="54" rx="4" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <line key={idx} x1={208 + idx * 20} y1="32" x2={208 + idx * 20} y2="78" stroke="#94a3b8" strokeWidth="1.5" />
            ))}
            <g transform={`rotate(${fanAngle} 260 55)`}>
              <line x1="244" y1="55" x2="276" y2="55" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="260" y1="39" x2="260" y2="71" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <text x="260" y="18" fontSize="9.5" fill="#991b1b" textAnchor="middle" fontWeight="700">
              AIR-COOLED CONDENSER ({condenserFanSpeed.toUpperCase()})
            </text>

            {/* Expansion Valve TXV (Right) */}
            <polygon points="396,105 424,105 410,125" fill="#d97706" stroke="#78350f" />
            <polygon points="396,145 424,145 410,125" fill="#06b6d4" stroke="#155e75" />
            <text x="444" y="128" fontSize="9" fill="#334155" fontWeight="700">TXV</text>

            {/* Evaporator Chiller Tank (Bottom Center-Right) */}
            <rect x="205" y="156" width="120" height="72" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <path d="M218 178 Q240 166 265 178 T312 178" fill="none" stroke="#06b6d4" strokeWidth="3" />
            <path d="M218 202 Q240 190 265 202 T312 202" fill="none" stroke="#0284c7" strokeWidth="3" />
            <text x="265" y="148" fontSize="9.5" fill="#0369a1" textAnchor="middle" fontWeight="700">
              EVAPORATOR CHILLER ({evapWaterMassKg} kg H₂O)
            </text>
            <text x="265" y="242" fontSize="8.5" fill="#0f294a" textAnchor="middle" fontFamily="monospace" fontWeight="700">
              Q_e = {derived.qeKw} kW | T_w: {sim.twInitialC}→{sim.twFinalC}°C
            </text>

            {/* State Tags T1, T2, T3, T4 */}
            <rect x="132" y="148" width="54" height="17" rx="3" fill="#ffffff" stroke="#0284c7" />
            <text x="159" y="160" fontSize="8" fill="#0369a1" textAnchor="middle" fontFamily="monospace">T₁={sim.t1C}°C</text>

            <rect x="128" y="64" width="56" height="17" rx="3" fill="#ffffff" stroke="#dc2626" />
            <text x="156" y="76" fontSize="8" fill="#b91c1c" textAnchor="middle" fontFamily="monospace">T₂={sim.t2C}°C</text>

            <rect x="336" y="64" width="56" height="17" rx="3" fill="#ffffff" stroke="#d97706" />
            <text x="364" y="76" fontSize="8" fill="#b45309" textAnchor="middle" fontFamily="monospace">T₃={sim.t3C}°C</text>

            <rect x="336" y="166" width="56" height="17" rx="3" fill="#ffffff" stroke="#0891b2" />
            <text x="364" y="178" fontSize="8" fill="#0e7490" textAnchor="middle" fontFamily="monospace">T₄={sim.t4C}°C</text>

            {/* Energy Meter Pulse Indicator */}
            <rect x="16" y="106" width="84" height="44" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <text x="58" y="121" fontSize="7.5" fill="#475569" textAnchor="middle" fontWeight="700">ENERGY METER</text>
            <circle cx="32" cy="136" r="4" fill={pulseBlink ? '#ef4444' : '#cbd5e1'} />
            <text x="66" y="139" fontSize="8" fill="#0f172a" textAnchor="middle" fontFamily="monospace">
              {sim.time10RevSec}s/10
            </text>
          </svg>
        </div>

        {/* Right: Gauges & COP Performance */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
          <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Bourdon Gauges &amp; Thermodynamic COP Panel
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-3">
              <div className="text-[11px] text-sky-800">Suction Pressure (P₁)</div>
              <div className="text-lg font-mono font-bold text-sky-900 tabular-nums">{sim.pEvapBar} bar</div>
            </div>
            <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
              <div className="text-[11px] text-rose-800">Discharge Pressure (P₂)</div>
              <div className="text-lg font-mono font-bold text-rose-900 tabular-nums">{sim.pCondBar} bar</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Refrigerating Effect (Q_e)</div>
              <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">{derived.qeKw} kW</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Compressor Power (W_c)</div>
              <div className="text-lg font-mono font-bold text-amber-700 tabular-nums">{derived.wcKw} kW</div>
            </div>

            <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
              <div className="text-[11px] text-teal-800">Actual COP (Q_e / W_c)</div>
              <div className="text-xl font-mono font-bold text-teal-900 tabular-nums">{derived.actualCop}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[11px] text-slate-500">Carnot Theoretical COP</div>
              <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">{derived.carnotCop}</div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              Relative COP: <strong className="font-mono text-slate-900">{derived.relCopPct}%</strong>
            </span>
            <span>
              Capacity: <strong className="font-mono text-slate-900">{derived.tonOfRef} TR</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
