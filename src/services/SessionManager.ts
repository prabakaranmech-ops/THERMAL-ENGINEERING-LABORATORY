import { RegisteredUser } from './FirebaseUserService';

const SESSION_STORAGE_KEY = 'thermolab_active_user_session_v1';

export interface UserSession {
  userId: string;
  fullName: string;
  email: string;
  occupation: string;
  createdAtIso: string;
}

export function loadActiveSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (!parsed.userId || !parsed.fullName || !parsed.email || !parsed.occupation) {
      return null;
    }
    return {
      userId: String(parsed.userId),
      fullName: String(parsed.fullName),
      email: String(parsed.email),
      occupation: String(parsed.occupation),
      createdAtIso: String(parsed.createdAtIso ?? new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

export function saveActiveSession(user: RegisteredUser): UserSession {
  const session: UserSession = {
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    occupation: user.occupation,
    createdAtIso: user.createdAtIso,
  };
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
  return session;
}

export function clearActiveSession(): void {
  try {
    // Clears ONLY the local application session; never deletes the Firestore user document
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
