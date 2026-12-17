import React from 'react';
import { Briefcase, LogOut, Mail, ShieldAlert, User, X } from 'lucide-react';
import { UserSession } from '../../services/SessionManager';

interface UserProfileProps {
  session: UserSession;
  onClose: () => void;
  onLogout: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ session, onClose, onLogout }) => {
  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#0f294a] text-white">
          <div>
            <div className="text-[11px] text-teal-300 font-medium">Registered Laboratory User</div>
            <h3 id="user-profile-title" className="text-base font-bold">
              User Profile &amp; Session
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <User className="w-4 h-4 text-[#0f294a] mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500">Full Name</div>
                <div className="text-sm font-semibold text-slate-900">{session.fullName}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <Mail className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500">Email ID</div>
                <div className="text-sm font-mono text-slate-900 break-all">{session.email}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <Briefcase className="w-4 h-4 text-[#0f294a] mt-0.5 shrink-0" />
              <div>
                <div className="text-[11px] text-slate-500">Occupation</div>
                <div className="text-sm font-semibold text-slate-900">{session.occupation}</div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 flex items-start gap-2 pt-1 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Logging out clears only your local browser session and returns you to the welcome
              page. Your Firebase registration record and recorded experiment observations remain
              preserved.
            </span>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
            <span className="text-[11px] font-mono text-slate-400 truncate">
              ID: {session.userId}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
