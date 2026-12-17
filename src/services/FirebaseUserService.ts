import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './FirebaseConfig';

export const OCCUPATION_OPTIONS = [
  'Student',
  'Faculty',
  'Research Scholar',
  'Lab Technician',
  'Other',
] as const;

export type OccupationOption = (typeof OCCUPATION_OPTIONS)[number];

export interface RegisteredUser {
  userId: string;
  fullName: string;
  email: string;
  occupation: string;
  createdAtIso: string;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  occupation: string;
}

export type RegistrationResult =
  | { status: 'created'; user: RegisteredUser }
  | { status: 'duplicate'; existingUser: RegisteredUser };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateRegistrationInput(input: RegistrationInput): string | null {
  const name = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const occupation = input.occupation.trim();

  if (name.length < 2 || name.length > 100) {
    return 'Please enter your Full Name (2 to 100 characters).';
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    return 'Please enter a valid Email ID (e.g., student@university.edu).';
  }
  if (occupation.length < 2 || occupation.length > 80) {
    return 'Please select or specify your Occupation (2 to 80 characters).';
  }
  return null;
}

async function computeEmailHash(normalizedEmail: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(normalizedEmail);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function parseFriendlyFirestoreMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('client is offline') || raw.includes('unavailable') || raw.includes('network')) {
    return 'Unable to reach Firebase Firestore. Please check your internet connection and retry.';
  }
  if (raw.includes('Quota exceeded')) {
    return 'Firestore daily quota reached. Please try again later or check your Firebase Spark/Blaze plan.';
  }
  if (raw.includes('permission-denied') || raw.includes('PERMISSION_DENIED')) {
    return 'Firestore security rules rejected the request. Please verify the registration fields and try again.';
  }
  return 'Could not complete registration with Firebase. Please verify your details and retry.';
}

export async function findUserByEmail(email: string): Promise<RegisteredUser | null> {
  const normalized = normalizeEmail(email);
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new Error('Please enter a valid Email ID.');
  }

  const emailHash = await computeEmailHash(normalized);
  const indexPath = `userEmails/${emailHash}`;

  let indexSnap;
  try {
    indexSnap = await getDoc(doc(db, 'userEmails', emailHash));
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, indexPath);
    } catch (wrapped) {
      throw new Error(parseFriendlyFirestoreMessage(wrapped));
    }
  }

  if (!indexSnap.exists()) {
    return null;
  }

  const indexData = indexSnap.data();
  const userId = String(indexData.userId ?? '');
  if (!userId) return null;

  const userPath = `users/${userId}`;
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (!userSnap.exists()) return null;
    const u = userSnap.data();
    const createdAtVal = u.createdAt?.toDate ? u.createdAt.toDate().toISOString() : new Date().toISOString();
    return {
      userId: String(u.userId ?? userSnap.id),
      fullName: String(u.fullName ?? ''),
      email: String(u.email ?? normalized),
      occupation: String(u.occupation ?? ''),
      createdAtIso: createdAtVal,
    };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, userPath);
    } catch (wrapped) {
      throw new Error(parseFriendlyFirestoreMessage(wrapped));
    }
  }
}

export async function registerUserInFirestore(
  input: RegistrationInput
): Promise<RegistrationResult> {
  const validationError = validateRegistrationInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const occupation = input.occupation.trim();

  // Duplicate-email guard: never overwrite an existing user profile
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return { status: 'duplicate', existingUser };
  }

  const emailHash = await computeEmailHash(email);
  const usersCollectionRef = collection(db, 'users');
  const newUserRef = doc(usersCollectionRef); // Auto-generated Firestore document ID
  const userId = newUserRef.id;
  const emailIndexRef = doc(db, 'userEmails', emailHash);

  try {
    const batch = writeBatch(db);
    batch.set(newUserRef, {
      userId,
      fullName,
      email,
      occupation,
      createdAt: serverTimestamp(),
    });
    batch.set(emailIndexRef, {
      userId,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, `users/${userId}`);
    } catch (wrapped) {
      throw new Error(parseFriendlyFirestoreMessage(wrapped));
    }
  }

  return {
    status: 'created',
    user: {
      userId,
      fullName,
      email,
      occupation,
      createdAtIso: new Date().toISOString(),
    },
  };
}
