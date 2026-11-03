import { describe, it, expect } from 'vitest';
import { calculateMetrics, calculateConsistency } from '../src/metrics';

describe('Typing Metrics Calculations', () => {
  it('correctly calculates gross WPM and CPM', () => {
    // 50 characters in 30 seconds = 10 words in 0.5 minutes = 20 WPM
    const metrics = calculateMetrics({
      totalKeystrokes: 50,
      correctKeystrokes: 50,
      incorrectKeystrokes: 0,
      uncorrectedErrors: 0,
      elapsedMs: 30000,
      totalTargetChars: 50,
      currentCursorIndex: 50,
      keystrokeTimestamps: [1000, 1600, 2200, 2800, 3400],
    });

    expect(metrics.grossWpm).toBe(20);
    expect(metrics.netWpm).toBe(20);
    expect(metrics.cpm).toBe(100);
    expect(metrics.accuracy).toBe(100);
  });

  it('correctly deducts uncorrected errors for net WPM', () => {
    // 60 total keystrokes in 60s (12 words) with 2 uncorrected errors => Net WPM = 12 - 2 = 10
    const metrics = calculateMetrics({
      totalKeystrokes: 60,
      correctKeystrokes: 58,
      incorrectKeystrokes: 2,
      uncorrectedErrors: 2,
      elapsedMs: 60000,
      totalTargetChars: 60,
      currentCursorIndex: 60,
      keystrokeTimestamps: [],
    });

    expect(metrics.grossWpm).toBe(12);
    expect(metrics.netWpm).toBe(10);
    expect(metrics.accuracy).toBeCloseTo(96.7, 1);
  });

  it('calculates consistency accurately from inter-keystroke intervals', () => {
    // Perfectly rhythmic keystrokes every 200ms
    const rhythmicTimestamps = [1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400];
    const score = calculateConsistency(rhythmicTimestamps);
    expect(score).toBe(100);

    // Highly erratic keystrokes
    const erraticTimestamps = [1000, 1050, 1100, 2500, 2520, 2900];
    const erraticScore = calculateConsistency(erraticTimestamps);
    expect(erraticScore).toBeLessThan(80);
  });
});
