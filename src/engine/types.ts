export type Difficulty = 'FACILE' | 'MOYEN' | 'DIFFICILE' | 'TRES_DIFFICILE';

export interface Coord {
  r: number;
  c: number;
}

export interface NumberedPoint {
  num: number;
  r: number;
  c: number;
}

export type ShapeType =
  | 'RECTANGLE'
  | 'L_SHAPE'
  | 'U_SHAPE'
  | 'ZIGZAG'
  | 'CORRIDOR_BRIDGE'
  | 'LATERAL_WING'
  | 'ORGANIC_PILLARS';

export interface ColorPalette {
  id: string;
  name: string;
  pathPrimary: string;
  pathSecondary: string;
  pathGlow: string;
  visitedCellBg: string;
  nodeRing: string;
  accentText: string;
}

export interface LevelMetrics {
  accessibleCount: number;
  blockedCount: number;
  turnCount: number;
  narrowCorridors: number;
  branchFactor: number;
  shapeType: ShapeType;
  complexityScore: number;
}

export interface LevelData {
  id: string;
  signature: string;
  rows: number;
  cols: number;
  blockedCells: boolean[][];
  numberedPoints: NumberedPoint[];
  solution: Coord[];
  difficulty: Difficulty;
  palette: ColorPalette;
  metrics: LevelMetrics;
  isFallback?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export type MoveRejectionReason =
  | 'OUT_OF_BOUNDS'
  | 'BLOCKED_CELL'
  | 'ALREADY_VISITED'
  | 'NOT_ADJACENT'
  | 'MUST_START_AT_ONE'
  | 'WRONG_NUMBER_ORDER';

export interface MoveValidationResult {
  allowed: boolean;
  reason?: MoveRejectionReason;
  message?: string;
}

export interface HintResult {
  tier: 1 | 2 | 3;
  rewoundPath: Coord[];
  revealedCells: Coord[];
  didRewind: boolean;
}

export interface ScoreBreakdown {
  baseScore: number;
  timeBonus: number;
  efficiencyBonus: number;
  subtotal: number;
  hintMultiplier: number;
  finalScore: number;
  hintsUsed: number;
  isPerfect: boolean;
}

export interface DifficultyWeights {
  FACILE: number;
  MOYEN: number;
  DIFFICILE: number;
  TRES_DIFFICILE: number;
}

export type DifficultyProfileMode = 'ADAPTIVE' | 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT' | Difficulty;

export type CampaignObjectiveType =
  | 'COMPLETE_LEVELS'
  | 'NO_HINT_WINS'
  | 'MIN_SCORE'
  | 'COMPLETE_DIFFICULTY'
  | 'WIN_STREAK'
  | 'UNDER_TIME';

export interface CampaignObjective {
  id: string;
  type: CampaignObjectiveType;
  label: string;
  target: number;
  requiredDifficulty?: Difficulty;
}

export interface CampaignStage {
  id: string;
  worldId: number;
  stageNumber: number;
  title: string;
  description: string;
  weights: DifficultyWeights;
  objectives: CampaignObjective[];
  rewardTitle: string;
}

export interface CampaignWorld {
  id: number;
  name: string;
  subtitle: string;
  description: string;
  stages: CampaignStage[];
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
}
