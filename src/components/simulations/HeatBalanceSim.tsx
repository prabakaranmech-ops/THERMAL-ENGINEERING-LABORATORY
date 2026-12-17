import React, { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { computeExp4Derived, simulateHeatBalanceState } from '../../engine/physicsModels';

interface HeatBalanceSimProps {
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
}

export const HeatBalanceSim: React.FC<HeatBalanceSimProps> = ({ onRecordTrial }) => {
  const [loadKg, setLoadKg] = useState(10);
  const [jacketFlowLpm, setJacketFlowLpm] = useState(5.5);
  const [calFlowLpm, setCalFlowLpm] = useState(4.0);
  const [tInletC, setTInletC] = useState(26);

  const sim = simulateHeatBalanceState(loadKg, jacketFlowLpm, calFlowLpm, tInletC);
  const derived = computeExp4Derived({
    loadKg: sim.loadKg,
    springKg: sim.springKg,
    rpm: sim.rpm,
    time10ccSec: sim.time10ccSec,
    hwMm: sim.hwMm,
    jacketFlowLpm: sim.jacketFlowLpm,
    calFlowLpm: sim.calFlowLpm,
    twInC: sim.twInC,
    twOutC: sim.twOutC,
    tcInC: sim.tcInC,
    tcOutC: sim.tcOutC,
    tgInC: sim.tgInC,
    tgOutC: sim.tgOutC,
  });

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Brake Load (W)</span>
              <span className="font-mono font-bold tabular-nums">{loadKg} kg</span>
            </div>
            <input type="range" min={2} max={18} step={1} value={loadKg} onChange={(e) => setLoadKg(Number(e.target.value))} className="lab-slider w-full" />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Jacket Flow (ṁ_w)</span>
              <span className="font-mono font-bold tabular-nums">{jacketFlowLpm} LPM</span>
            </div>
            <input type="range" min={2.5} max={10} step={0.5} value={jacketFlowLpm} onChange={(e) => setJacketFlowLpm(Number(e.target.value))} className="lab-slider w-full" />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Calorimeter Flow (ṁ_c)</span>
              <span className="font-mono font-bold tabular-nums">{calFlowLpm} LPM</span>
            </div>
            <input type="range" min={2} max={8} step={0.5} value={calFlowLpm} onChange={(e) => setCalFlowLpm(Number(e.target.value))} className="lab-slider w-full" />
          </label>
          <label className="text-xs text-slate-700 space-y-1">
            <div className="flex justify-between">
              <span className="font-medium">Water Inlet (T_in)</span>
              <span className="font-mono font-bold tabular-nums">{tInletC} °C</span>
            </div>
            <input type="range" min={18} max={35} step={1} value={tInletC} onChange={(e) => setTInletC(Number(e.target.value))} className="lab-slider w-full" />
          </label>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setLoadKg(10);
              setJacketFlowLpm(5.5);
              setCalFlowLpm(4.0);
              setTInletC(26);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() =>
              onRecordTrial({
                loadKg: sim.loadKg,
                springKg: sim.springKg,
                rpm: sim.rpm,
                time10ccSec: sim.time10ccSec,
                hwMm: sim.hwMm,
                jacketFlowLpm: sim.jacketFlowLpm,
                calFlowLpm: sim.calFlowLpm,
                twInC: sim.twInC,
                twOutC: sim.twOutC,
                tcInC: sim.tcInC,
                tcOutC: sim.tcOutC,
                tgInC: sim.tgInC,
                tgOutC: sim.tgOutC,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700"
          >
            <Plus className="w-3.5 h-3.5" /> Record Trial Reading
          </button>
        </div>
      </div>

      {/* Schematic + Heat Balance Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-xs text-slate-500">Thermal Control Volume</div>
              <div className="text-sm font-semibold text-slate-900">Engine &amp; Exhaust Gas Calorimeter Energy Streams</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Total Fuel Heat Input (Q_f)</div>
              <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">{derived.qFuelKjMin} kJ/min</div>
            </div>
          </div>

          {/* Interactive Energy Flow Schematic SVG */}
          <svg viewBox="0 0 520 225" className="w-full bg-slate-50 rounded-lg border border-slate-200">
            {/* Fuel Input Arrow */}
            <rect x="20" y="92" width="84" height="40" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
            <text x="62" y="109" fontSize="9" fill="#92400e" textAnchor="middle" fontWeight="700">FUEL INPUT</text>
            <text x="62" y="123" fontSize="9" fill="#78350f" textAnchor="middle" fontFamily="monospace">{derived.qFuelKjMin} kJ/m</text>
            <line x1="104" y1="112" x2="148" y2="112" stroke="#d97706" strokeWidth="4" />

            {/* Diesel Engine Control Volume */}
            <rect x="148" y="68" width="130" height="88" rx="6" fill="#0f294a" />
            <text x="213" y="104" fontSize="11" fill="#ffffff" textAnchor="middle" fontWeight="700">4-STROKE</text>
            <text x="213" y="120" fontSize="10" fill="#bae6fd" textAnchor="middle">DIESEL ENGINE</text>
            <text x="213" y="137" fontSize="9" fill="#94a3b8" textAnchor="middle" fontFamily="monospace">BP={derived.bpKw} kW</text>

            {/* Cooling Water Jacket Loop (Top) */}
            <path d="M180 68 L180 30 L246 30 L246 68" fill="none" stroke="#0284c7" strokeWidth="3.5" />
            <rect x="166" y="10" width="94" height="24" rx="4" fill="#e0f2fe" stroke="#0284c7" />
            <text x="213" y="25" fontSize="8.5" fill="#0369a1" textAnchor="middle" fontFamily="monospace" fontWeight="700">
              Q_w: {derived.pctJacket}%
            </text>
            <text x="155" y="54" fontSize="8" fill="#0369a1" textAnchor="end" fontFamily="monospace">T_w1={sim.twInC}°C</text>
            <text x="255" y="54" fontSize="8" fill="#dc2626" fontFamily="monospace">T_w2={sim.twOutC}°C</text>

            {/* Brake Power Shaft Output (Bottom) */}
            <line x1="213" y1="156" x2="213" y2="188" stroke="#0d9488" strokeWidth="5" />
            <rect x="158" y="188" width="110" height="26" rx="4" fill="#ccfbf1" stroke="#0d9488" />
            <text x="213" y="204" fontSize="9" fill="#115e59" textAnchor="middle" fontFamily="monospace" fontWeight="700">
              Q_bp: {derived.pctBp}%
            </text>

            {/* Exhaust Pipe to Calorimeter (Right) */}
            <line x1="278" y1="112" x2="345" y2="112" stroke="#dc2626" strokeWidth="6" />
            <text x="312" y="102" fontSize="8" fill="#dc2626" textAnchor="middle" fontFamily="monospace">
              T_g1={sim.tgInC}°C
            </text>

            {/* Exhaust Gas Calorimeter */}
            <rect x="345" y="74" width="132" height="76" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
            <text x="411" y="102" fontSize="10" fill="#ffffff" textAnchor="middle" fontWeight="700">EXHAUST</text>
            <text x="411" y="116" fontSize="9" fill="#cbd5e1" textAnchor="middle">CALORIMETER</text>
            <text x="411" y="134" fontSize="9" fill="#fde047" textAnchor="middle" fontFamily="monospace">
              Q_ex: {derived.pctExhaust}%
            </text>

            <text x="411" y="166" fontSize="8" fill="#0369a1" textAnchor="middle" fontFamily="monospace">
              T_c1={sim.tcInC}°C → T_c2={sim.tcOutC}°C
            </text>
            <text x="411" y="64" fontSize="8" fill="#dc2626" textAnchor="middle" fontFamily="monospace">
              T_g2={sim.tgOutC}°C (Outlet)
            </text>
          </svg>

          {/* Proportional Stacked Heat Balance Bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
              <span>Proportional Energy Distribution (100% of Q_f)</span>
              <span className="font-mono tabular-nums">{derived.qFuelKjMin} kJ/min</span>
            </div>
            <div className="h-5 w-full rounded-md overflow-hidden flex border border-slate-200">
              <div style={{ width: `${derived.pctBp}%` }} className="bg-sky-600" title={`BP: ${derived.pctBp}%`} />
              <div style={{ width: `${derived.pctJacket}%` }} className="bg-teal-600" title={`Jacket: ${derived.pctJacket}%`} />
              <div style={{ width: `${derived.pctExhaust}%` }} className="bg-amber-500" title={`Exhaust: ${derived.pctExhaust}%`} />
              <div style={{ width: `${derived.pctUnaccounted}%` }} className="bg-slate-400" title={`Unaccounted: ${derived.pctUnaccounted}%`} />
            </div>
            <div className="flex flex-wrap gap-4 mt-2 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-sky-600" /> BP ({derived.pctBp}%)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-teal-600" /> Jacket ({derived.pctJacket}%)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> Exhaust ({derived.pctExhaust}%)</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-slate-400" /> Unaccounted ({derived.pctUnaccounted}%)</span>
            </div>
          </div>
        </div>

        {/* Right: Live Heat Balance Sheet Table */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-3">
              Live Heat Balance Sheet (Per Minute)
            </h4>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 text-left font-medium">Energy Stream</th>
                  <th className="py-2 text-right font-medium">kJ/min</th>
                  <th className="py-2 text-right font-medium">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                <tr className="bg-slate-50 font-semibold">
                  <td className="py-2.5 font-sans text-slate-900">Heat Supplied by Fuel (Q_f)</td>
                  <td className="py-2.5 text-right">{derived.qFuelKjMin.toFixed(1)}</td>
                  <td className="py-2.5 text-right">100.00%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-slate-700">1. Brake Power Equivalent (Q_bp)</td>
                  <td className="py-2.5 text-right text-sky-700">{derived.qBpKjMin.toFixed(1)}</td>
                  <td className="py-2.5 text-right text-sky-700">{derived.pctBp.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-slate-700">2. Jacket Cooling Water (Q_w)</td>
                  <td className="py-2.5 text-right text-teal-700">{derived.qJacketKjMin.toFixed(1)}</td>
                  <td className="py-2.5 text-right text-teal-700">{derived.pctJacket.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-slate-700">3. Exhaust Gases (Q_ex)</td>
                  <td className="py-2.5 text-right text-amber-700">{derived.qExhaustKjMin.toFixed(1)}</td>
                  <td className="py-2.5 text-right text-amber-700">{derived.pctExhaust.toFixed(2)}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-slate-700">4. Radiation &amp; Unaccounted (Q_un)</td>
                  <td className="py-2.5 text-right text-slate-600">{derived.qUnaccountedKjMin.toFixed(1)}</td>
                  <td className="py-2.5 text-right text-slate-600">{derived.pctUnaccounted.toFixed(2)}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-50 rounded-md p-2">
              <div className="text-[10px] text-slate-500">Speed</div>
              <div className="text-xs font-mono font-bold text-slate-900">{sim.rpm} RPM</div>
            </div>
            <div className="bg-slate-50 rounded-md p-2">
              <div className="text-[10px] text-slate-500">t (10 cc)</div>
              <div className="text-xs font-mono font-bold text-slate-900">{sim.time10ccSec} s</div>
            </div>
            <div className="bg-slate-50 rounded-md p-2">
              <div className="text-[10px] text-slate-500">T_g1 Exhaust</div>
              <div className="text-xs font-mono font-bold text-rose-700">{sim.tgInC} °C</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
