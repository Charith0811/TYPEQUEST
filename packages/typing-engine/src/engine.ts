import {
  CharacterState,
  EngineConfig,
  EngineEventListener,
  EngineStatus,
  KeystrokeEvent,
  TypingMetrics,
  TypingResult,
} from './types';
import { calculateMetrics } from './metrics';
import { WeakKeyAnalyzer } from './analyzer';

export class TypingEngine {
  private targetText: string = '';
  private config: EngineConfig;
  private characters: CharacterState[] = [];
  private currentIndex: number = 0;
  private status: EngineStatus = 'idle';

  private startTime: number | null = null;
  private endTime: number | null = null;
  private lastKeystrokeTime: number | null = null;

  private totalKeystrokes: number = 0;
  private correctKeystrokes: number = 0;
  private incorrectKeystrokes: number = 0;
  private uncorrectedErrors: number = 0;

  private keystrokeTimeline: KeystrokeEvent[] = [];
  private keystrokeTimestamps: number[] = [];
  private analyzer: WeakKeyAnalyzer = new WeakKeyAnalyzer();
  private listeners: Set<EngineEventListener> = new Set();

  constructor(targetText: string = '', config: Partial<EngineConfig> = {}) {
    this.config = {
      mode: config.mode || 'timed',
      durationSeconds: config.durationSeconds ?? 60,
      allowBackspace: config.allowBackspace !== false,
      minAccuracyRequirement: config.minAccuracyRequirement,
      minWpmRequirement: config.minWpmRequirement,
      targetWordCount: config.targetWordCount,
    };

    if (targetText) {
      this.init(targetText, this.config);
    }
  }

  /**
   * Initializes or resets the engine with new text and configuration
   */
  public init(text: string, config?: Partial<EngineConfig>) {
    this.targetText = text.trim();
    if (config) {
      this.config = { ...this.config, ...config };
    }

    this.characters = this.targetText.split('').map((char) => ({
      targetChar: char,
      status: 'pending',
    }));

    this.currentIndex = 0;
    this.status = 'idle';
    this.startTime = null;
    this.endTime = null;
    this.lastKeystrokeTime = null;
    this.totalKeystrokes = 0;
    this.correctKeystrokes = 0;
    this.incorrectKeystrokes = 0;
    this.uncorrectedErrors = 0;
    this.keystrokeTimeline = [];
    this.keystrokeTimestamps = [];
    this.analyzer.reset();

    this.notify();
  }

  public getStatus(): EngineStatus {
    return this.status;
  }

  public getCurrentIndex(): number {
    return this.currentIndex;
  }

  public getCharacters(): readonly CharacterState[] {
    return this.characters;
  }

  public getTargetText(): string {
    return this.targetText;
  }

  public getConfig(): Readonly<EngineConfig> {
    return this.config;
  }

  /**
   * Subscribe to state and metrics changes
   */
  public subscribe(listener: EngineEventListener): () => void {
    this.listeners.add(listener);
    listener({
      status: this.status,
      currentIndex: this.currentIndex,
      metrics: this.getMetrics(),
    });

    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const payload = {
      status: this.status,
      currentIndex: this.currentIndex,
      metrics: this.getMetrics(),
    };
    this.listeners.forEach((listener) => {
      listener(payload);
    });
  }

  /**
   * Process a printable character keypress
   */
  public handleKeyPress(key: string, customTimestamp?: number): boolean {
    if (this.status === 'finished') {
      return false;
    }

    // Ignore multi-char control keys like 'Shift', 'Backspace', etc.
    if (key.length !== 1) {
      return false;
    }

    const now = customTimestamp || Date.now();

    // Start on first keypress
    if (this.status === 'idle') {
      this.status = 'running';
      this.startTime = now;
      this.lastKeystrokeTime = now;
    }

    // Check if timed mode has elapsed before processing
    if (this.checkTimeExpired(now)) {
      this.finish(now);
      return false;
    }

    if (this.currentIndex >= this.characters.length) {
      this.finish(now);
      return false;
    }

    const latencyMs = this.lastKeystrokeTime ? now - this.lastKeystrokeTime : 0;
    this.lastKeystrokeTime = now;
    this.keystrokeTimestamps.push(now);

    const targetChar = this.characters[this.currentIndex].targetChar;
    const isCorrect = key === targetChar;

    this.totalKeystrokes += 1;
    if (isCorrect) {
      this.correctKeystrokes += 1;
      this.characters[this.currentIndex].status = 'correct';
    } else {
      this.incorrectKeystrokes += 1;
      this.characters[this.currentIndex].status = 'incorrect';
    }

    this.characters[this.currentIndex].typedChar = key;
    this.characters[this.currentIndex].timestamp = now;
    this.characters[this.currentIndex].latencyMs = latencyMs;

    const event: KeystrokeEvent = {
      key,
      targetExpected: targetChar,
      isCorrect,
      timestamp: now,
      cursorIndex: this.currentIndex,
    };
    this.keystrokeTimeline.push(event);
    this.analyzer.recordKeystroke(event, latencyMs);

    this.currentIndex += 1;
    this.recalculateUncorrectedErrors();

    // Check completion condition
    if (this.currentIndex >= this.characters.length) {
      this.finish(now);
    } else {
      this.notify();
    }

    return true;
  }

  /**
   * Process backspace event
   */
  public handleBackspace(): boolean {
    if (this.status !== 'running' || !this.config.allowBackspace || this.currentIndex === 0) {
      return false;
    }

    this.currentIndex -= 1;
    const prevChar = this.characters[this.currentIndex];
    prevChar.typedChar = undefined;
    prevChar.status = 'pending';
    prevChar.timestamp = undefined;
    prevChar.latencyMs = undefined;

    this.recalculateUncorrectedErrors();
    this.notify();
    return true;
  }

  /**
   * Periodic clock tick for timed tests
   */
  public tick(customTimestamp?: number): void {
    if (this.status !== 'running') return;
    const now = customTimestamp || Date.now();
    if (this.checkTimeExpired(now)) {
      this.finish(now);
    } else {
      this.notify();
    }
  }

  private checkTimeExpired(now: number): boolean {
    if (
      this.config.mode === 'timed' &&
      typeof this.config.durationSeconds === 'number' &&
      this.startTime
    ) {
      const elapsed = (now - this.startTime) / 1000;
      return elapsed >= this.config.durationSeconds;
    }
    return false;
  }

  private recalculateUncorrectedErrors() {
    let uncorrected = 0;
    for (let i = 0; i < this.currentIndex; i++) {
      if (this.characters[i].status === 'incorrect') {
        uncorrected += 1;
      }
    }
    this.uncorrectedErrors = uncorrected;
  }

  /**
   * Concludes the typing session
   */
  public finish(customTimestamp?: number) {
    if (this.status === 'finished') return;

    this.status = 'finished';
    this.endTime = customTimestamp || Date.now();
    this.recalculateUncorrectedErrors();
    this.notify();
  }

  public reset() {
    this.init(this.targetText, this.config);
  }

  /**
   * Compute current metrics
   */
  public getMetrics(): TypingMetrics {
    const now = this.endTime || (this.startTime ? Date.now() : 0);
    const elapsedMs = this.startTime ? Math.max(0, now - this.startTime) : 0;

    return calculateMetrics({
      totalKeystrokes: this.totalKeystrokes,
      correctKeystrokes: this.correctKeystrokes,
      incorrectKeystrokes: this.incorrectKeystrokes,
      uncorrectedErrors: this.uncorrectedErrors,
      elapsedMs,
      durationSeconds: this.config.mode === 'timed' ? this.config.durationSeconds : undefined,
      totalTargetChars: this.characters.length,
      currentCursorIndex: this.currentIndex,
      keystrokeTimestamps: this.keystrokeTimestamps,
    });
  }

  /**
   * Generates the final session result
   */
  public getResult(): TypingResult {
    const metrics = this.getMetrics();
    const passedAccuracy =
      typeof this.config.minAccuracyRequirement === 'number'
        ? metrics.accuracy >= this.config.minAccuracyRequirement
        : true;
    const passedWpm =
      typeof this.config.minWpmRequirement === 'number'
        ? metrics.netWpm >= this.config.minWpmRequirement
        : true;

    return {
      metrics,
      mode: this.config.mode,
      targetText: this.targetText,
      completedAt: new Date(this.endTime || Date.now()).toISOString(),
      passedRequirements: passedAccuracy && passedWpm,
      keyStats: this.analyzer.getStats(),
      keystrokeTimeline: this.keystrokeTimeline,
    };
  }
}
