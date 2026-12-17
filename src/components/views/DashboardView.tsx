import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import { ExperimentId, StudentProfile } from '../../types/lab';
import { ObservationsStore, ProgressStore } from '../../utils/storage';

interface DashboardViewProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  observations: ObservationsStore;
  progress: ProgressStore;
  onOpenExperiment: (id: ExperimentId) => void;
  onOpenReports: () => void;
}

const renderExperimentIllustration = (id: ExperimentId) => {
  switch (id) {
    case 'valve-port-timing':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <circle cx="60" cy="36" r="24" fill="none" stroke="#e2e8f0" strokeWidth="5" />
          <path d="M46 16 A24 24 0 1 1 54 59" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
          <path d="M74 56 A24 24 0 0 1 65 13" fill="none" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="36" x2="77" y2="23" stroke="#0f294a" strokeWidth="2.5" />
          <circle cx="60" cy="36" r="3" fill="#0f294a" />
        </svg>
      );
    case 'flash-fire-point':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect x="34" y="54" width="52" height="8" rx="2" fill="#334155" />
          <path d="M42 28 L78 28 L74 54 L46 54 Z" fill="#d97706" />
          <path d="M60 10 Q69 20 64 28 Q60 31 56 28 Q51 20 60 10 Z" fill="#f97316" />
          <line x1="48" y1="14" x2="48" y2="48" stroke="#0284c7" strokeWidth="2.5" />
        </svg>
      );
    case 'diesel-performance':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect x="24" y="16" width="26" height="42" rx="3" fill="#0f294a" />
          <line x1="50" y1="42" x2="76" y2="42" stroke="#64748b" strokeWidth="4" />
          <circle cx="84" cy="40" r="18" fill="#334155" />
          <circle cx="84" cy="40" r="10" fill="#94a3b8" />
          <line x1="102" y1="40" x2="102" y2="60" stroke="#b45309" strokeWidth="2.5" />
          <rect x="96" y="56" width="12" height="8" fill="#1e293b" />
        </svg>
      );
    case 'diesel-heat-balance':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <rect x="16" y="20" width="36" height="32" rx="4" fill="#0f294a" />
          <line x1="52" y1="36" x2="72" y2="36" stroke="#dc2626" strokeWidth="4" />
          <rect x="72" y="22" width="34" height="28" rx="4" fill="#334155" />
          <path d="M28 20 L28 10 L42 10 L42 20" fill="none" stroke="#0284c7" strokeWidth="2.5" />
          <line x1="34" y1="52" x2="34" y2="64" stroke="#0d9488" strokeWidth="3.5" />
        </svg>
      );
    case 'morse-test':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={22 + i * 21} y="18" width="15" height="34" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
              <rect x={24 + i * 21} y={i === 1 ? 30 : 24} width="11" height="12" fill={i === 2 ? '#dc2626' : '#0f294a'} />
            </g>
          ))}
        </svg>
      );
    case 'retardation-test':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <circle cx="38" cy="36" r="22" fill="#1e293b" />
          <circle cx="38" cy="36" r="14" fill="#64748b" />
          <line x1="72" y1="16" x2="72" y2="56" stroke="#475569" strokeWidth="1.5" />
          <line x1="72" y1="56" x2="108" y2="56" stroke="#475569" strokeWidth="1.5" />
          <line x1="72" y1="20" x2="106" y2="50" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" />
          <line x1="72" y1="20" x2="90" y2="50" stroke="#d97706" strokeWidth="2.5" />
        </svg>
      );
    case 'refrigeration-cop':
      return (
        <svg viewBox="0 0 120 72" className="w-full h-full">
          <path d="M30 50 L30 18 L90 18 L90 50 Z" fill="none" stroke="#0284c7" strokeWidth="3" />
          <rect x="22" y="42" width="20" height="16" rx="4" fill="#1e293b" />
          <rect x="48" y="12" width="26" height="12" rx="2" fill="#fecaca" stroke="#dc2626" strokeWidth="1.5" />
          <rect x="48" y="44" width="28" height="14" rx="2" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
        </svg>
      );
  }
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  onUpdateProfile,
  observations,
  progress,
  onOpenExperiment,
  onOpenReports,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  const completedCount = EXPERIMENTS.filter((e) => progress[e.id]?.completed).length;
  const openedCount = EXPERIMENTS.filter((e) => progress[e.id]?.opened).length;
  const totalTrials = EXPERIMENTS.reduce((acc, e) => acc + (observations[e.id]?.length ?? 0), 0);

  return (
    <div className="space-y-8">
      {/* Institutional Hero Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-medium text-teal-700">
                {profile.department} · Undergraduate &amp; Diploma Laboratory
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Thermal Engineering &amp; I.C. Engines Virtual Laboratory
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                Interactive thermodynamic and mechanical testing bench covering valve/port timing, fuel flash and fire
                points, 4-stroke diesel load performance, exhaust calorimeter heat balance, multi-cylinder Morse
                testing, flywheel retardation, and vapour compression refrigeration COP analysis.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenExperiment('diesel-performance')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Launch Diesel Performance Rig
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenReports}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Open Student Lab Reports
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 min-h-[240px]">
            {!heroImgError ? (
              <img
                src="/src/assets/images/lab_hero_ic_engine_1797495031838.jpg"
                alt="Thermal Engineering and Internal Combustion Engines Virtual Laboratory Bench"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <div>
                  <div className="text-xs font-mono font-semibold text-teal-700">THERMAL LAB BENCH</div>
                  <div className="text-sm font-semibold text-slate-800 mt-1">7 Interactive Experiment Rigs</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column KPI Progress Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50">
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Available Modules</div>
            <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-0.5">
              {EXPERIMENTS.length} <span className="text-xs font-sans font-normal text-slate-500">Experiments</span>
            </div>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Completed Modules</div>
            <div className="text-2xl font-mono font-bold text-teal-700 tabular-nums mt-0.5">
              {completedCount}/{EXPERIMENTS.length}
            </div>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Recorded Trials</div>
            <div className="text-2xl font-mono font-bold text-sky-700 tabular-nums mt-0.5">{totalTrials}</div>
          </div>
          <div className="p-4 sm:px-6">
            <div className="text-xs text-slate-500">Modules Explored</div>
            <div className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-0.5">
              {openedCount}/{EXPERIMENTS.length}
            </div>
          </div>
        </div>
      </section>

      {/* Experiment Modules Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Laboratory Experiment Modules</h2>
            <p className="text-xs text-slate-500">
              Select any module to access theory, apparatus explorer, interactive simulation, observation table, curves,
              and viva voce.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {EXPERIMENTS.map((exp) => {
            const p = progress[exp.id];
            const trialCount = observations[exp.id]?.length ?? 0;

            return (
              <article
                key={exp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      <strong className="font-mono text-slate-900">{exp.code}</strong> · {exp.category}
                    </span>
                    <span className="font-mono">{exp.estimatedMinutes}m</span>
                  </div>

                  {/* Visual Apparatus Thumbnail */}
                  <div className="h-28 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center p-2">
                    {renderExperimentIllustration(exp.id)}
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug">{exp.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">{exp.aim}</p>
                  </div>

                  <div className="text-xs text-slate-500 space-y-1 pt-1">
                    <div className="font-medium text-slate-700">Key Objective:</div>
                    <p className="line-clamp-2 text-slate-600">{exp.objectives[0]}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    {p?.completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="font-mono tabular-nums">{trialCount} trials</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenExperiment(exp.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Start Experiment
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Academic Instructions, Safety & Student Identity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <h3 className="text-base font-semibold">Laboratory Instructions &amp; Safety Protocol</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
            <div className="space-y-2">
              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5 text-sky-700" /> Student Workflow
              </div>
              <ul className="list-disc list-inside space-y-1">
                <li>Review Theory &amp; Apparatus (Steps 01–05) before adjusting simulation controls.</li>
                <li>Record multiple trials across operating loads/temperatures in Step 06.</li>
                <li>Verify equations in Step 08 and curves in Step 09, then print your Lab Report.</li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-slate-800">Physical Lab Safety Reminders</div>
              <ul className="list-disc list-inside space-y-1">
                <li>Verify engine jacket &amp; dynamometer cooling water flow before applying load.</li>
                <li>Keep brass extinguisher cover ready during Flash &amp; Fire Point testing.</li>
                <li>Never touch high-tension ignition leads bare-handed during the Morse Test.</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-slate-700" />
              <h3 className="text-base font-semibold text-slate-900">Student Record Details</h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              {editingProfile ? 'Done' : 'Edit Details'}
            </button>
          </div>

          {editingProfile ? (
            <div className="space-y-2.5 text-xs">
              <input
                type="text"
                value={profile.name}
                onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
                placeholder="Student Name"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md"
              />
              <input
                type="text"
                value={profile.rollNumber}
                onChange={(e) => onUpdateProfile({ ...profile, rollNumber: e.target.value })}
                placeholder="Roll Number"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md font-mono"
              />
              <input
                type="text"
                value={profile.institution}
                onChange={(e) => onUpdateProfile({ ...profile, institution: e.target.value })}
                placeholder="Institution"
                className="w-full px-3 py-1.5 border border-slate-300 rounded-md"
              />
            </div>
          ) : (
            <div className="space-y-1.5 text-xs text-slate-600">
              <div><span className="text-slate-400">Student:</span> <strong className="text-slate-900">{profile.name}</strong></div>
              <div><span className="text-slate-400">Roll No:</span> <span className="font-mono text-slate-900">{profile.rollNumber}</span></div>
              <div><span className="text-slate-400">Course:</span> {profile.course}</div>
              <div><span className="text-slate-400">Institution:</span> {profile.institution}</div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
