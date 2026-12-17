export type ExperimentId =
  | 'valve-port-timing'
  | 'flash-fire-point'
  | 'diesel-performance'
  | 'diesel-heat-balance'
  | 'morse-test'
  | 'retardation-test'
  | 'refrigeration-cop';

export type NavSection =
  | 'dashboard'
  | 'experiment'
  | 'history'
  | 'observations'
  | 'reports'
  | 'resources'
  | 'about';

export type WorkflowStepId =
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observation'
  | 'calculations'
  | 'graphs'
  | 'results'
  | 'conclusion'
  | 'viva';

export interface VariableDefinition {
  symbol: string;
  name: string;
  unit: string;
}

export interface EquationSpec {
  id: string;
  title: string;
  formula: string;
  description: string;
}

export interface ApparatusItem {
  name: string;
  role: string;
  specification: string;
  category: 'Primary Unit' | 'Instrumentation' | 'Loading / Auxiliary';
}

export interface ControlParameter {
  key: string;
  label: string;
  unit: string;
  type: 'slider' | 'select' | 'toggle';
  min?: number;
  max?: number;
  step?: number;
  defaultValue: number | string | boolean;
  options?: { label: string; value: string | number }[];
  description?: string;
}

export interface ObservationColumn {
  key: string;
  label: string;
  unit: string;
  kind: 'measured' | 'calculated';
  decimals?: number;
  editable?: boolean;
  min?: number;
  max?: number;
}

export interface GraphSeries {
  dataKey: string;
  name: string;
  color: string;
  unit: string;
  dashed?: boolean;
}

export interface GraphConfig {
  id: string;
  title: string;
  subtitle: string;
  type: 'line' | 'bar' | 'composed';
  xKey: string;
  xLabel: string;
  xUnit: string;
  yLabel: string;
  yUnit: string;
  series: GraphSeries[];
}

export interface VivaQuestion {
  id: string;
  question: string;
  answer: string;
  topic: string;
}

export interface LearningResourceContent {
  keyFormulas: { title: string; formula: string; note: string }[];
  terminology: { term: string; definition: string }[];
  commonErrors: string[];
  troubleshooting: { issue: string; cause: string; remedy: string }[];
  safetyGuidance: string[];
  applications: string[];
}

export interface ExperimentSpec {
  id: ExperimentId;
  code: string;
  title: string;
  shortTitle: string;
  category: string;
  difficulty: 'Undergraduate' | 'Diploma / UG';
  estimatedMinutes: number;
  imagePath?: string;
  has3DApparatus?: boolean;
  aim: string;
  introduction: string;
  practicalRelevance: string;
  objectives: string[];
  theory: {
    principle: string;
    physicalInterpretation: string;
    equations: EquationSpec[];
    variables: VariableDefinition[];
    assumptions: string[];
    limitations: string;
  };
  apparatus: ApparatusItem[];
  procedure: string[];
  controls: ControlParameter[];
  observationColumns: ObservationColumn[];
  graphs: GraphConfig[];
  vivaQuestions: VivaQuestion[];
  learningResources: LearningResourceContent;
  defaultConclusion: string;
}

export interface ObservationRow {
  id: string;
  trialNo: number;
  timestamp: string;
  isSample?: boolean;
  values: Record<string, number | string>;
}

export interface CalculationStep {
  label: string;
  formula: string;
  substitution: string;
  result: string;
  unit: string;
}

export interface ExperimentProgress {
  opened: boolean;
  completed: boolean;
  lastVisited: string | null;
  stepsVisited: WorkflowStepId[];
  conclusionText: string;
  vivaRevealedIds: string[];
}

export interface StudentProfile {
  name: string;
  rollNumber: string;
  department: string;
  institution: string;
  course: string;
  semester: string;
}
