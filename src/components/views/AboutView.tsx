import React from 'react';
import { EXPERIMENTS } from '../../data/experiments';

export const AboutView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">
          About the Thermal Engineering &amp; I.C. Engines Virtual Laboratory
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          This institutional browser-based virtual laboratory supports undergraduate and diploma Mechanical Engineering
          courses in Internal Combustion Engines, Fuel &amp; Lubricant Testing, and Refrigeration &amp; Air Conditioning.
          Each of the {EXPERIMENTS.length} laboratory experiments follows a standardized 12-step academic workflow
          combining theoretical derivation, interactive apparatus visualization, real-time mathematical simulation,
          observation logging, Recharts plotting, viva voce preparation, and print-ready PDF lab report export.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          Mathematical Modeling &amp; Simulation Limitations
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          In accordance with rigorous engineering education standards, this virtual laboratory uses calibrated
          thermodynamic, kinematic, and lumped-parameter empirical models in SI units rather than claiming to run
          real-world engine hardware, full 3D Computational Fluid Dynamics (CFD), Finite Element Analysis (FEA), or
          NIST REFPROP molecular-equation solvers. Specifically:
        </p>
        <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5 leading-relaxed">
          <li>
            <strong>Valve &amp; Port Timing:</strong> Models rigid slider-crank piston displacement and angular cam/port
            durations without transient 1D acoustic wave dynamics.
          </li>
          <li>
            <strong>Flash &amp; Fire Point:</strong> Models bulk heating ramp rates and ASTM D93/D92 ignition thresholds
            rather than turbulent vapour-air chemical reaction kinetics.
          </li>
          <li>
            <strong>Diesel Performance, Heat Balance, Morse &amp; Retardation Tests:</strong> Uses calibrated single-
            and multi-cylinder engine curves (Willans line friction, orifice air-box flow, calorimeter energy balance,
            and lumped rotational deceleration ODEs).
          </li>
          <li>
            <strong>Refrigeration COP:</strong> Uses correlated R-134a saturation/superheat thermodynamic state points
            and energy-meter power equations.
          </li>
        </ul>
      </div>
    </div>
  );
};
