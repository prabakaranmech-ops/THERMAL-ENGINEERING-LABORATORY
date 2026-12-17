import { EXPERIMENTS } from '../data/experiments';
import { ExperimentId, ExperimentProgress, ObservationRow, StudentProfile } from '../types/lab';

const STORAGE_KEYS = {
  profile: 'thermolab_student_profile_v1',
  observations: 'thermolab_observations_v1',
  progress: 'thermolab_progress_v1',
};

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: 'Aarav Sharma',
  rollNumber: 'ME-2026-042',
  department: 'Department of Mechanical Engineering',
  institution: 'Institute of Engineering & Technology',
  course: 'ME-304: Thermal Engineering & I.C. Engines Lab',
  semester: 'Semester VI (B.Tech / Diploma)',
};

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    return { ...DEFAULT_STUDENT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export type ObservationsStore = Record<ExperimentId, ObservationRow[]>;

export function createEmptyObservationsStore(): ObservationsStore {
  return {
    'valve-port-timing': [],
    'flash-fire-point': [],
    'diesel-performance': [],
    'diesel-heat-balance': [],
    'morse-test': [],
    'retardation-test': [],
    'refrigeration-cop': [],
  };
}

export function loadObservationsStore(): ObservationsStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.observations);
    if (!raw) return createEmptyObservationsStore();
    return { ...createEmptyObservationsStore(), ...JSON.parse(raw) };
  } catch {
    return createEmptyObservationsStore();
  }
}

export function saveObservationsStore(store: ObservationsStore): void {
  try {
    localStorage.setItem(STORAGE_KEYS.observations, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export type ProgressStore = Record<ExperimentId, ExperimentProgress>;

export function createInitialProgressStore(): ProgressStore {
  const store = {} as ProgressStore;
  for (const exp of EXPERIMENTS) {
    store[exp.id] = {
      opened: false,
      completed: false,
      lastVisited: null,
      stepsVisited: [],
      conclusionText: exp.defaultConclusion,
      vivaRevealedIds: [],
    };
  }
  return store;
}

export function loadProgressStore(): ProgressStore {
  const defaults = createInitialProgressStore();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<ProgressStore>;
    const merged = { ...defaults };
    for (const exp of EXPERIMENTS) {
      if (parsed[exp.id]) {
        merged[exp.id] = {
          ...defaults[exp.id],
          ...parsed[exp.id],
          conclusionText: parsed[exp.id]?.conclusionText ?? exp.defaultConclusion,
        };
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

export function saveProgressStore(store: ProgressStore): void {
  try {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}
