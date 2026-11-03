import { KeystrokeEvent, KeyStats } from './types';

export class WeakKeyAnalyzer {
  private keyRecords: Map<string, { attempts: number; errors: number; totalLatencyMs: number }> = new Map();

  recordKeystroke(event: KeystrokeEvent, latencyMs: number) {
    const key = event.targetExpected.toLowerCase();
    const existing = this.keyRecords.get(key) || { attempts: 0, errors: 0, totalLatencyMs: 0 };

    existing.attempts += 1;
    if (!event.isCorrect) {
      existing.errors += 1;
    }
    if (latencyMs > 0 && latencyMs < 5000) {
      existing.totalLatencyMs += latencyMs;
    }

    this.keyRecords.set(key, existing);
  }

  getStats(): Record<string, KeyStats> {
    const result: Record<string, KeyStats> = {};

    this.keyRecords.forEach((val, key) => {
      const accuracy = val.attempts > 0
        ? Math.round(((val.attempts - val.errors) / val.attempts) * 1000) / 10
        : 100;
      const averageLatencyMs = val.attempts > 0
        ? Math.round(val.totalLatencyMs / val.attempts)
        : 0;

      result[key] = {
        key,
        attempts: val.attempts,
        errors: val.errors,
        accuracy,
        averageLatencyMs,
      };
    });

    return result;
  }

  /**
   * Returns keys with lowest accuracy or highest error rates
   */
  getWeakestKeys(limit = 5): KeyStats[] {
    const all = Object.values(this.getStats());
    return all
      .filter((k) => k.attempts >= 3)
      .sort((a, b) => a.accuracy - b.accuracy || b.errors - a.errors)
      .slice(0, limit);
  }

  reset() {
    this.keyRecords.clear();
  }
}
