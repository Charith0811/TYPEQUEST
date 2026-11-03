export type CharacterStatus = 'pending' | 'correct' | 'incorrect' | 'corrected';

export interface CharacterState {
  targetChar: string;
  typedChar?: string;
  status: CharacterStatus;
  timestamp?: number;
  latencyMs?: number;
}

export type EngineMode = 'timed' | 'words' | 'lesson' | 'custom';

export type EngineStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface EngineConfig {
  mode: EngineMode;
  durationSeconds?: number;
  targetWordCount?: number;
  allowBackspace?: boolean;
  minAccuracyRequirement?: number; // for lesson completion checks
  minWpmRequirement?: number;
}

export interface KeystrokeEvent {
  key: string;
  targetExpected: string;
  isCorrect: boolean;
  timestamp: number;
  cursorIndex: number;
}

export interface KeyStats {
  key: string;
  attempts: number;
  errors: number;
  accuracy: number;
  averageLatencyMs: number;
}

export interface TypingMetrics {
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  incorrectKeystrokes: number;
  uncorrectedErrors: number;
  elapsedSeconds: number;
  remainingSeconds: number | null;
  consistency: number;
  progressPercentage: number;
}

export interface TypingResult {
  metrics: TypingMetrics;
  mode: EngineMode;
  targetText: string;
  completedAt: string;
  passedRequirements?: boolean;
  keyStats: Record<string, KeyStats>;
  keystrokeTimeline: KeystrokeEvent[];
}

export type EngineEventListener = (state: {
  status: EngineStatus;
  currentIndex: number;
  metrics: TypingMetrics;
}) => void;
