import { ExperimentId, ExperimentSpec } from '../types/lab';
import { EXPERIMENTS_PART_1 } from './experimentsPart1';
import { EXPERIMENTS_PART_2 } from './experimentsPart2';

export const EXPERIMENTS: ExperimentSpec[] = [...EXPERIMENTS_PART_1, ...EXPERIMENTS_PART_2];

export const EXPERIMENT_MAP: Record<ExperimentId, ExperimentSpec> = EXPERIMENTS.reduce(
  (acc, exp) => {
    acc[exp.id] = exp;
    return acc;
  },
  {} as Record<ExperimentId, ExperimentSpec>
);
