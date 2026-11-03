import { TypingMetrics } from './types';

/**
 * Standard word count conversion: 1 word = 5 keystrokes
 */
export const CHARS_PER_WORD = 5;

/**
 * Computes real-time and final typing metrics from raw counters and time.
 */
export function calculateMetrics(params: {
  totalKeystrokes: number;
  correctKeystrokes: number;
  incorrectKeystrokes: number;
  uncorrectedErrors: number;
  elapsedMs: number;
  durationSeconds?: number;
  totalTargetChars: number;
  currentCursorIndex: number;
  keystrokeTimestamps: number[];
}): TypingMetrics {
  const {
    totalKeystrokes,
    correctKeystrokes,
    incorrectKeystrokes,
    uncorrectedErrors,
    elapsedMs,
    durationSeconds,
    totalTargetChars,
    currentCursorIndex,
    keystrokeTimestamps,
  } = params;

  // Prevent divide-by-zero on initial start
  const safeElapsedSeconds = Math.max(0.2, elapsedMs / 1000);
  const minutes = safeElapsedSeconds / 60;

  // Gross WPM: All typed characters normalized to 5-char words per minute
  const grossWpm = Math.round(((totalKeystrokes / CHARS_PER_WORD) / minutes) * 10) / 10;

  // Net WPM: Deducting uncorrected errors
  const rawNetWpm = ((totalKeystrokes / CHARS_PER_WORD) - uncorrectedErrors) / minutes;
  const netWpm = Math.max(0, Math.round(rawNetWpm * 10) / 10);

  // CPM: Correct characters per minute
  const cpm = Math.round((correctKeystrokes / minutes) * 10) / 10;

  // Accuracy: Correct presses divided by all key presses
  const accuracy = totalKeystrokes > 0
    ? Math.round((correctKeystrokes / totalKeystrokes) * 1000) / 10
    : 100;

  // Consistency calculation based on inter-keystroke intervals (IKI)
  const consistency = calculateConsistency(keystrokeTimestamps);

  // Remaining time calculation if timed mode
  let remainingSeconds: number | null = null;
  if (typeof durationSeconds === 'number' && durationSeconds > 0) {
    remainingSeconds = Math.max(0, Math.ceil(durationSeconds - safeElapsedSeconds));
  }

  // Progress percentage
  const progressPercentage = totalTargetChars > 0
    ? Math.min(100, Math.round((currentCursorIndex / totalTargetChars) * 1000) / 10)
    : 0;

  return {
    grossWpm,
    netWpm,
    cpm,
    accuracy,
    totalKeystrokes,
    correctKeystrokes,
    incorrectKeystrokes,
    uncorrectedErrors,
    elapsedSeconds: Math.round(safeElapsedSeconds * 10) / 10,
    remainingSeconds,
    consistency,
    progressPercentage,
  };
}

/**
 * Calculates typing rhythm consistency (0-100%).
 * Uses Coefficient of Variation (CV) of inter-keystroke intervals:
 * CV = standard_deviation / mean
 * Consistency score = (1 - min(1, CV)) * 100
 */
export function calculateConsistency(timestamps: number[]): number {
  if (timestamps.length < 5) {
    return 100;
  }

  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    const diff = timestamps[i] - timestamps[i - 1];
    // Filter out extreme pauses (> 3 seconds) so user taking a break does not ruin standard flow
    if (diff > 0 && diff < 3000) {
      intervals.push(diff);
    }
  }

  if (intervals.length < 4) {
    return 100;
  }

  const mean = intervals.reduce((acc, val) => acc + val, 0) / intervals.length;
  if (mean === 0) return 100;

  const variance = intervals.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / intervals.length;
  const standardDeviation = Math.sqrt(variance);

  const cv = standardDeviation / mean;
  const consistency = Math.max(0, Math.min(100, Math.round((1 - Math.min(1, cv)) * 100)));

  return consistency;
}
