import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  FlaskConical,
  History,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { EXPERIMENTS, EXPERIMENT_MAP } from './data/experiments';
import { enrichObservationRow, generateSampleTrials } from './engine/physicsModels';
import { ExperimentId, NavSection, ObservationRow, StudentProfile, WorkflowStepId } from './types/lab';
import {
  loadObservationsStore,
  loadProgressStore,
  loadStudentProfile,
  ObservationsStore,
  ProgressStore,
  saveObservationsStore,
  saveProgressStore,
  saveStudentProfile,
} from './utils/storage';
import { RegisteredUser } from './services/FirebaseUserService';
import {
  clearActiveSession,
  loadActiveSession,
  saveActiveSession,
  UserSession,
} from './services/SessionManager';
import { WelcomePage } from './components/auth/WelcomePage';
import { UserProfile } from './components/auth/UserProfile';
import { ExperimentModule } from './components/lab/ExperimentModule';
import { ReportGenerator } from './components/lab/ReportGenerator';
import { DashboardView } from './components/views/DashboardView';
import { HistoryView } from './components/views/HistoryView';
import { ObservationsOverview } from './components/views/ObservationsOverview';
import { ResourcesView } from './components/views/ResourcesView';
import { AboutView } from './components/views/AboutView';

function getManualDefaultRawValues(expId: ExperimentId): Record<string, number | string> {
  switch (expId) {
    case 'valve-port-timing':
      return { engineType: '4-stroke-diesel', ivo: 15, ivc: 35, fio: 22, evo: 45, evc: 15 };
    case 'flash-fire-point':
      return { fuelId: 'diesel', apparatus: 'pensky-martens', obsFlashC: 56, obsFireC: 64 };
    case 'diesel-performance':
      return { loadKg: 8, springKg: 0.79, rpm: 1479, time10ccSec: 36.2, hwMm: 27.5 };
    case 'diesel-heat-balance':
      return {
        loadKg: 10,
        springKg: 0.95,
        rpm: 1474,
        time10ccSec: 32.1,
        hwMm: 27.2,
        jacketFlowLpm: 5.5,
        calFlowLpm: 4.0,
        twInC: 26,
        twOutC: 46.8,
        tcInC: 26,
        tcOutC: 44.5,
        tgInC: 320,
        tgOutC: 145,
      };
    case 'morse-test':
      return { throttlePct: 75, rpm: 1800, wTotalKg: 12.2, w1CutKg: 8.5, w2CutKg: 8.65, w3CutKg: 8.38, w4CutKg: 8.6 };
    case 'retardation-test':
      return { n1Rpm: 1500, n2Rpm: 1000, loadKg: 6, springKg: 0.64, t1Sec: 16.2, t2Sec: 7.4 };
    case 'refrigeration-cop':
      return {
        heaterLoadW: 450,
        evapWaterMassKg: 15,
        dtSec: 600,
        twInitialC: 24,
        twFinalC: 14.8,
        time10RevSec: 23.4,
        pEvapBar: 2.93,
        pCondBar: 10.65,
        t1C: 5.6,
        t2C: 71.4,
        t3C: 39.5,
        t4C: 0.1,
      };
  }
}

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => loadActiveSession());
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [navSection, setNavSection] = useState<NavSection>('dashboard');
  const [activeExpId, setActiveExpId] = useState<ExperimentId>('diesel-performance');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(() => {
    const base = loadStudentProfile();
    const active = loadActiveSession();
    return active ? { ...base, name: active.fullName } : base;
  });
  const [observations, setObservations] = useState<ObservationsStore>(() => loadObservationsStore());
  const [progress, setProgress] = useState<ProgressStore>(() => loadProgressStore());

  useEffect(() => {
    saveStudentProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveObservationsStore(observations);
  }, [observations]);

  useEffect(() => {
    saveProgressStore(progress);
  }, [progress]);

  const handleRegistrationSuccess = (user: RegisteredUser) => {
    const newSession = saveActiveSession(user);
    setSession(newSession);
    setProfile((prev) => ({
      ...prev,
      name: user.fullName,
    }));
    setNavSection('dashboard');
  };

  const handleLogout = () => {
    clearActiveSession();
    setSession(null);
    setProfileModalOpen(false);
    setMobileMenuOpen(false);
  };

  if (!session) {
    return <WelcomePage onRegistered={handleRegistrationSuccess} />;
  }

  const openExperiment = (id: ExperimentId) => {
    setActiveExpId(id);
    setNavSection('experiment');
    setMobileMenuOpen(false);
    const nowStr = new Date().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    setProgress((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        opened: true,
        lastVisited: nowStr,
      },
    }));
  };

  const navigateSection = (section: NavSection) => {
    setNavSection(section);
    setMobileMenuOpen(false);
  };

  const handleRecordTrial = (expId: ExperimentId, rawValues: Record<string, number | string>, isSample = false) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setObservations((prev) => {
      const existing = prev[expId] ?? [];
      const nextTrialNo = existing.length > 0 ? Math.max(...existing.map((r) => r.trialNo)) + 1 : 1;
      const newRow: ObservationRow = {
        id: `row-${expId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trialNo: nextTrialNo,
        timestamp,
        isSample,
        values: enrichObservationRow(expId, rawValues),
      };
      return {
        ...prev,
        [expId]: [...existing, newRow],
      };
    });
  };

  const handleUpdateCell = (expId: ExperimentId, rowId: string, key: string, value: number | string) => {
    setObservations((prev) => ({
      ...prev,
      [expId]: (prev[expId] ?? []).map((row) => {
        if (row.id !== rowId) return row;
        const updatedRaw = { ...row.values, [key]: value };
        return {
          ...row,
          isSample: false,
          values: enrichObservationRow(expId, updatedRaw),
        };
      }),
    }));
  };

  const handleDeleteRow = (expId: ExperimentId, rowId: string) => {
    setObservations((prev) => {
      const filtered = (prev[expId] ?? []).filter((r) => r.id !== rowId);
      const renumbered = filtered.map((r, idx) => ({ ...r, trialNo: idx + 1 }));
      return { ...prev, [expId]: renumbered };
    });
  };

  const handleLoadSamples = (expId: ExperimentId) => {
    const samples = generateSampleTrials(expId);
    setObservations((prev) => ({
      ...prev,
      [expId]: samples,
    }));
  };

  const handleResetRows = (expId: ExperimentId) => {
    setObservations((prev) => ({
      ...prev,
      [expId]: [],
    }));
  };

  const handleVisitStep = (expId: ExperimentId, step: WorkflowStepId) => {
    setProgress((prev) => {
      const cur = prev[expId];
      const visited = cur.stepsVisited.includes(step) ? cur.stepsVisited : [...cur.stepsVisited, step];
      return {
        ...prev,
        [expId]: {
          ...cur,
          opened: true,
          stepsVisited: visited,
          lastVisited: new Date().toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      };
    });
  };

  const handleUpdateConclusion = (expId: ExperimentId, text: string) => {
    setProgress((prev) => ({
      ...prev,
      [expId]: { ...prev[expId], conclusionText: text },
    }));
  };

  const handleToggleVivaReveal = (expId: ExperimentId, qId: string) => {
    setProgress((prev) => {
      const cur = prev[expId].vivaRevealedIds;
      const next = cur.includes(qId) ? cur.filter((id) => id !== qId) : [...cur, qId];
      return {
        ...prev,
        [expId]: { ...prev[expId], vivaRevealedIds: next },
      };
    });
  };

  const handleRevealAllViva = (expId: ExperimentId, reveal: boolean) => {
    const allIds = reveal ? EXPERIMENT_MAP[expId].vivaQuestions.map((q) => q.id) : [];
    setProgress((prev) => ({
      ...prev,
      [expId]: { ...prev[expId], vivaRevealedIds: allIds },
    }));
  };

  const handleToggleCompleted = (expId: ExperimentId) => {
    setProgress((prev) => ({
      ...prev,
      [expId]: { ...prev[expId], completed: !prev[expId].completed },
    }));
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-72">
      {/* Brand Block */}
      <div className="px-5 py-4 border-b border-slate-200">
        <button
          type="button"
          onClick={() => navigateSection('dashboard')}
          className="text-left group"
        >
          <div className="text-[11px] font-medium text-teal-700">Mechanical Engineering</div>
          <div className="text-sm font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
            Thermal &amp; I.C. Engines Lab
          </div>
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigateSection('dashboard')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              navSection === 'dashboard'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Experiment Modules</div>
          {EXPERIMENTS.map((exp) => {
            const isSelected = navSection === 'experiment' && activeExpId === exp.id;
            const isDone = progress[exp.id]?.completed;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => openExperiment(exp.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs transition-colors text-left ${
                  isSelected
                    ? 'bg-slate-900 text-white font-medium'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FlaskConical className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  <span className="truncate">
                    <span className="font-mono text-[10px] opacity-75 mr-1.5">{exp.code}</span>
                    {exp.shortTitle}
                  </span>
                </span>
                {isDone && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-teal-300' : 'text-emerald-600'}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400">Records &amp; Study</div>
          {[
            { id: 'history', label: 'Experiment History', icon: History },
            { id: 'observations', label: 'Observation Records', icon: ClipboardList },
            { id: 'reports', label: 'Student Lab Reports', icon: FileText },
            { id: 'resources', label: 'Learning Resources', icon: BookOpen },
            { id: 'about', label: 'About Virtual Lab', icon: Info },
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = navSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateSection(item.id as NavSection)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Logged-in User Profile & Logout Footer */}
      <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setProfileModalOpen(true)}
          className="text-left min-w-0 flex-1 hover:text-teal-700 transition-colors"
        >
          <div className="text-xs font-semibold text-slate-900 truncate">{session.fullName}</div>
          <div className="text-[11px] text-slate-500 truncate">{session.occupation}</div>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 transition-colors shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  const activeExperiment = EXPERIMENT_MAP[activeExpId];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean 3-Zone Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-white/95 border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-sm font-bold text-slate-900 whitespace-nowrap truncate">
              Thermal Engineering Virtual Lab
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateSection('dashboard')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigateSection('observations')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Observations
            </button>
            <button
              type="button"
              onClick={() => navigateSection('history')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => navigateSection('reports')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Lab Report
            </button>
            <button
              type="button"
              onClick={() => navigateSection('resources')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Resources
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#0f294a] text-white rounded-lg hover:bg-[#163a66] transition-colors whitespace-nowrap shrink-0 max-w-[180px]"
            >
              <User className="w-3.5 h-3.5 text-teal-300 shrink-0" />
              <span className="truncate">{session.fullName}</span>
            </button>
          </div>
        </header>

        {/* Active View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
          {navSection === 'dashboard' && (
            <DashboardView
              profile={profile}
              onUpdateProfile={setProfile}
              observations={observations}
              progress={progress}
              onOpenExperiment={openExperiment}
              onOpenReports={() => navigateSection('reports')}
            />
          )}

          {navSection === 'experiment' && (
            <ExperimentModule
              key={activeExperiment.id}
              experiment={activeExperiment}
              rows={observations[activeExperiment.id] ?? []}
              progress={progress[activeExperiment.id]}
              onRecordTrial={(raw) => handleRecordTrial(activeExperiment.id, raw, false)}
              onUpdateCell={(rowId, key, val) => handleUpdateCell(activeExperiment.id, rowId, key, val)}
              onDeleteRow={(rowId) => handleDeleteRow(activeExperiment.id, rowId)}
              onAddManualRow={() =>
                handleRecordTrial(activeExperiment.id, getManualDefaultRawValues(activeExperiment.id), false)
              }
              onLoadSamples={() => handleLoadSamples(activeExperiment.id)}
              onResetRows={() => handleResetRows(activeExperiment.id)}
              onVisitStep={(step) => handleVisitStep(activeExperiment.id, step)}
              onUpdateConclusion={(text) => handleUpdateConclusion(activeExperiment.id, text)}
              onToggleVivaReveal={(qId) => handleToggleVivaReveal(activeExperiment.id, qId)}
              onRevealAllViva={(reveal) => handleRevealAllViva(activeExperiment.id, reveal)}
              onToggleCompleted={() => handleToggleCompleted(activeExperiment.id)}
              onOpenReport={() => navigateSection('reports')}
            />
          )}

          {navSection === 'history' && (
            <HistoryView
              observations={observations}
              progress={progress}
              onOpenExperiment={openExperiment}
              onOpenReport={(id) => {
                setActiveExpId(id);
                navigateSection('reports');
              }}
            />
          )}

          {navSection === 'observations' && (
            <ObservationsOverview
              observations={observations}
              onOpenExperiment={openExperiment}
              onLoadSamples={handleLoadSamples}
            />
          )}

          {navSection === 'reports' && (
            <ReportGenerator
              initialExpId={activeExpId}
              profile={profile}
              onUpdateProfile={setProfile}
              observations={observations}
              progress={progress}
              onUpdateConclusion={handleUpdateConclusion}
            />
          )}

          {navSection === 'resources' && <ResourcesView />}

          {navSection === 'about' && <AboutView />}
        </main>
      </div>

      {/* User Profile & Logout Dialog */}
      {profileModalOpen && (
        <UserProfile
          session={session}
          onClose={() => setProfileModalOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
