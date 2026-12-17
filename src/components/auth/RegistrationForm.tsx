import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Loader2,
  Mail,
  User,
} from 'lucide-react';
import {
  findUserByEmail,
  OCCUPATION_OPTIONS,
  OccupationOption,
  RegisteredUser,
  registerUserInFirestore,
  validateRegistrationInput,
} from '../../services/FirebaseUserService';

interface RegistrationFormProps {
  onSuccess: (user: RegisteredUser) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'register' | 'returning'>('register');

  // Registration fields (strictly 3 details: Full Name, Email ID, Occupation)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [occupationSelect, setOccupationSelect] = useState<OccupationOption>('Student');
  const [customOccupation, setCustomOccupation] = useState('');

  // Returning user lookup field
  const [returningEmail, setReturningEmail] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [duplicateUser, setDuplicateUser] = useState<RegisteredUser | null>(null);

  const resolvedOccupation =
    occupationSelect === 'Other' ? customOccupation.trim() : occupationSelect;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setDuplicateUser(null);

    const validationError = validateRegistrationInput({
      fullName,
      email,
      occupation: resolvedOccupation,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerUserInFirestore({
        fullName,
        email,
        occupation: resolvedOccupation,
      });

      if (result.status === 'duplicate') {
        setDuplicateUser(result.existingUser);
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg(`Welcome, ${result.user.fullName}. Entering Virtual Laboratory...`);
      window.setTimeout(() => {
        onSuccess(result.user);
      }, 650);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to save registration to Firebase. Please retry.'
      );
      setIsSubmitting(false);
    }
  };

  const handleReturningSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setDuplicateUser(null);

    const trimmed = returningEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid registered Email ID.');
      return;
    }

    setIsSubmitting(true);
    try {
      const existing = await findUserByEmail(trimmed);
      if (!existing) {
        setErrorMsg(
          'No registration record was found for this email address. Please switch to New Registration to create your profile.'
        );
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg(`Welcome back, ${existing.fullName}. Loading laboratory workspace...`);
      window.setTimeout(() => {
        onSuccess(existing);
      }, 550);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not look up your email in Firebase. Please retry.'
      );
      setIsSubmitting(false);
    }
  };

  const handleContinueAsExisting = () => {
    if (!duplicateUser || isSubmitting) return;
    setSuccessMsg(`Continuing as ${duplicateUser.fullName}...`);
    window.setTimeout(() => {
      onSuccess(duplicateUser);
    }, 450);
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher: New Registration vs Returning User */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg(null);
            setDuplicateUser(null);
          }}
          className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mode === 'register'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          New Registration
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('returning');
            setErrorMsg(null);
            setDuplicateUser(null);
          }}
          className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mode === 'returning'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Returning User
        </button>
      </div>

      {/* Feedback Banners */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="flex-1 leading-relaxed">{errorMsg}</div>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="flex items-center gap-2.5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {duplicateUser && (
        <div className="p-4 rounded-lg bg-sky-50 border border-sky-200 space-y-3">
          <div className="text-xs text-sky-900 leading-relaxed">
            <strong>Email already registered:</strong> An existing profile for{' '}
            <span className="font-mono">{duplicateUser.email}</span> belongs to{' '}
            <strong>{duplicateUser.fullName}</strong> ({duplicateUser.occupation}). Your original
            record was preserved without overwriting.
          </div>
          <button
            type="button"
            onClick={handleContinueAsExisting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            Continue as {duplicateUser.fullName}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {mode === 'register' ? (
        <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
          {/* 1. Full Name */}
          <div className="space-y-1.5">
            <label htmlFor="reg-fullname" className="block text-xs font-semibold text-slate-800">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-fullname"
                type="text"
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 transition-colors"
              />
            </div>
          </div>

          {/* 2. Email ID */}
          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-800">
              Email ID
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g., student@university.edu"
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 transition-colors"
              />
            </div>
          </div>

          {/* 3. Occupation Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="reg-occupation" className="block text-xs font-semibold text-slate-800">
              Occupation
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="reg-occupation"
                value={occupationSelect}
                onChange={(e) => setOccupationSelect(e.target.value as OccupationOption)}
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 transition-colors"
              >
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Conditional Custom Occupation when "Other" is selected */}
          {occupationSelect === 'Other' && (
            <div className="space-y-1.5">
              <label
                htmlFor="reg-custom-occupation"
                className="block text-xs font-semibold text-slate-800"
              >
                Specify Occupation
              </label>
              <input
                id="reg-custom-occupation"
                type="text"
                required
                maxLength={80}
                value={customOccupation}
                onChange={(e) => setCustomOccupation(e.target.value)}
                placeholder="e.g., Industry Engineer / Visiting Fellow"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-[#0f294a] text-white rounded-lg hover:bg-[#163a66] disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Registering...
              </>
            ) : (
              <>
                Enter Laboratory
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReturningSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="ret-email" className="block text-xs font-semibold text-slate-800">
              Previously Registered Email ID
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ret-email"
                type="email"
                required
                maxLength={160}
                value={returningEmail}
                onChange={(e) => setReturningEmail(e.target.value)}
                placeholder="Enter your registered email address"
                disabled={isSubmitting}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Locating Profile...
              </>
            ) : (
              <>
                Continue to Laboratory
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
