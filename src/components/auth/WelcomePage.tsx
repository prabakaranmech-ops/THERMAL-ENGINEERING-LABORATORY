import React from 'react';
import { FlaskConical, ShieldCheck } from 'lucide-react';
import { RegisteredUser } from '../../services/FirebaseUserService';
import { RegistrationForm } from './RegistrationForm';

interface WelcomePageProps {
  onRegistered: (user: RegisteredUser) => void;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({ onRegistered }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      {/* Minimal Institutional Header */}
      <header className="border-b border-slate-200 px-6 sm:px-10 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0f294a] text-white flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4 text-teal-300" />
          </div>
          <span className="text-sm font-bold text-slate-900 tracking-tight whitespace-nowrap">
            Thermal Engineering &amp; I.C. Engines Virtual Laboratory
          </span>
        </div>
        <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
          Department of Mechanical Engineering
        </span>
      </header>

      {/* Main Split Registration Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
          {/* Left Institutional Context Panel */}
          <div className="lg:col-span-5 bg-[#0f294a] text-white p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-300">
                <FlaskConical className="w-4 h-4" />
                <span>Digital Laboratory Access</span>
              </div>
              <h1 className="text-2xl font-bold leading-snug tracking-tight text-balance">
                Welcome to the Virtual Laboratory
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Please provide your basic information to access the digital laboratory and perform
                interactive experiments.
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/15 text-xs text-slate-200">
              <div className="space-y-2.5">
                <div className="font-semibold text-white">Included Laboratory Modules</div>
                <ul className="space-y-1.5 text-slate-300">
                  <li>01. Valve Timing &amp; Port Timing Diagrams</li>
                  <li>02. Flash Point &amp; Fire Point Determination</li>
                  <li>03. 4-Stroke Diesel Performance &amp; Heat Balance</li>
                  <li>04. Multi-Cylinder Morse &amp; Retardation Tests</li>
                  <li>05. Vapour Compression Refrigeration COP</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-white/15">
                <p className="text-xs font-medium text-teal-200 leading-relaxed">
                  Developed by Dr. V. Prabakaran., HOD/ Mech., Agni college of Technology, Chennai.
                </p>
              </div>
            </div>
          </div>

          {/* Right Registration Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6 bg-white">
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Laboratory Registration</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your name, email address, and academic role to begin or resume your session.
                </p>
              </div>

              <RegistrationForm onSuccess={onRegistered} />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <span>
                Your profile is saved in Google Firebase Firestore strictly for academic session
                identification and lab reports. Password-free registration identifies your session
                record without verifying email ownership; enable Firebase Authentication for
                multi-user production deployments requiring strict identity proof.
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-600">
        Thermal Engineering &amp; I.C. Engines Virtual Laboratory · Developed by Dr. V. Prabakaran., HOD/ Mech., Agni college of Technology, Chennai.
      </footer>
    </div>
  );
};
