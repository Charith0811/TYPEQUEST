import { describe, it, expect } from 'vitest';
import {
  calculateMetrics,
  calculateConsistency,
  WeakKeyAnalyzer,
  TypingEngine,
} from '../../typing-engine/src';
import {
  lightTheme,
  darkTheme,
} from '../../design-tokens/src';
import {
  SEED_COURSES,
  SEED_ACHIEVEMENTS,
  calculateLevel,
  getLevelProgress,
  evaluateStreakStatus,
  TypingSessionSubmitSchema,
  ProfileUpdateSchema,
  UserRegistrationSchema,
  UserLoginSchema,
} from '../src';

describe('TYPEQUEST Complete End-to-End Test Suite', () => {

  // =========================================================================
  // 1. TYPING ENGINE ACCURACY & SPEED CALCULATIONS (ALL EDGE CASES)
  // =========================================================================
  describe('Typing Engine: Mathematical Metrics & Edge Cases', () => {
    it('handles zero duration gracefully without dividing by zero or NaN', () => {
      const metrics = calculateMetrics({
        totalKeystrokes: 0,
        correctKeystrokes: 0,
        incorrectKeystrokes: 0,
        uncorrectedErrors: 0,
        elapsedMs: 0,
        totalTargetChars: 10,
        currentCursorIndex: 0,
        keystrokeTimestamps: [],
      });

      expect(metrics.grossWpm).toBe(0);
      expect(metrics.netWpm).toBe(0);
      expect(metrics.cpm).toBe(0);
      expect(metrics.accuracy).toBe(100);
      expect(calculateConsistency([])).toBe(100);
    });

    it('calculates 100% perfect accuracy when 0 errors occur', () => {
      const metrics = calculateMetrics({
        totalKeystrokes: 250,
        correctKeystrokes: 250,
        incorrectKeystrokes: 0,
        uncorrectedErrors: 0,
        elapsedMs: 60000,
        totalTargetChars: 250,
        currentCursorIndex: 250,
        keystrokeTimestamps: [],
      });

      expect(metrics.accuracy).toBe(100);
      expect(metrics.grossWpm).toBe(50);
      expect(metrics.netWpm).toBe(50);
    });

    it('calculates exact fractional accuracy with decimal rounding', () => {
      // 95 correct, 5 incorrect -> 95/100 = 95.0%
      const m1 = calculateMetrics({
        totalKeystrokes: 100,
        correctKeystrokes: 95,
        incorrectKeystrokes: 5,
        uncorrectedErrors: 0,
        elapsedMs: 60000,
        totalTargetChars: 100,
        currentCursorIndex: 100,
        keystrokeTimestamps: [],
      });
      expect(m1.accuracy).toBe(95);

      // 1 correct, 99 incorrect -> 1%
      const m2 = calculateMetrics({
        totalKeystrokes: 100,
        correctKeystrokes: 1,
        incorrectKeystrokes: 99,
        uncorrectedErrors: 0,
        elapsedMs: 60000,
        totalTargetChars: 100,
        currentCursorIndex: 100,
        keystrokeTimestamps: [],
      });
      expect(m2.accuracy).toBe(1);
    });

    it('calculates gross and net WPM correctly with error penalties', () => {
      // 300 total chars in 60s = 60 Gross WPM. With 5 uncorrected errors: Net WPM = 60 - 5 = 55 WPM
      const metrics = calculateMetrics({
        totalKeystrokes: 300,
        correctKeystrokes: 295,
        incorrectKeystrokes: 5,
        uncorrectedErrors: 5,
        elapsedMs: 60000,
        totalTargetChars: 300,
        currentCursorIndex: 300,
        keystrokeTimestamps: [],
      });

      expect(metrics.grossWpm).toBe(60);
      expect(metrics.netWpm).toBe(55);
    });

    it('accurately identifies weak keys and sorts by error frequency', () => {
      const analyzer = new WeakKeyAnalyzer();
      // Target key 'f' and 'j': 100% accuracy
      for (let i = 0; i < 10; i++) {
        analyzer.recordKeystroke({ key: 'f', targetExpected: 'f', isCorrect: true, timestamp: 100, cursorIndex: i }, 150);
        analyzer.recordKeystroke({ key: 'j', targetExpected: 'j', isCorrect: true, timestamp: 100, cursorIndex: i }, 150);
      }
      // Target key 'z': 6 errors out of 10 attempts
      for (let i = 0; i < 10; i++) {
        const isCorrect = i >= 6;
        analyzer.recordKeystroke({ key: isCorrect ? 'z' : 'x', targetExpected: 'z', isCorrect, timestamp: 100, cursorIndex: i }, 200);
      }

      const weakKeys = analyzer.getWeakestKeys(3);
      expect(weakKeys.length).toBeGreaterThanOrEqual(1);
      expect(weakKeys[0].key).toBe('z');
      expect(weakKeys[0].errors).toBe(6);
      expect(weakKeys[0].accuracy).toBe(40);
    });
  });

  // =========================================================================
  // 2. STATE MACHINE & REAL-TIME EVENT STREAMING
  // =========================================================================
  describe('Typing Engine: State Machine & Event Handling', () => {
    it('progresses through idle -> running -> finished states', () => {
      const text = 'hello';
      const engine = new TypingEngine(text);

      expect(engine.getStatus()).toBe('idle');
      expect(engine.getCurrentIndex()).toBe(0);

      // Type first character
      engine.handleKeyPress('h', 1000);
      expect(engine.getStatus()).toBe('running');
      expect(engine.getCurrentIndex()).toBe(1);

      // Type rest of text correctly
      engine.handleKeyPress('e', 1200);
      engine.handleKeyPress('l', 1400);
      engine.handleKeyPress('l', 1600);
      engine.handleKeyPress('o', 1800);

      expect(engine.getStatus()).toBe('finished');
      expect(engine.getCurrentIndex()).toBe(5);
    });

    it('correctly manages backspaces and maintains accurate character tracking', () => {
      const text = 'code';
      const engine = new TypingEngine(text);

      engine.handleKeyPress('c', 1000);
      engine.handleKeyPress('x', 1200); // Mistake
      expect(engine.getCurrentIndex()).toBe(2);
      expect(engine.getCharacters()[1].status).toBe('incorrect');

      // Backspace
      engine.handleBackspace();
      expect(engine.getCurrentIndex()).toBe(1);
      expect(engine.getCharacters()[1].status).toBe('pending');

      // Type correct char
      engine.handleKeyPress('o', 1400);
      expect(engine.getCurrentIndex()).toBe(2);
      expect(engine.getCharacters()[1].status).toBe('correct');
    });

    it('handles repeated typing resets gracefully', () => {
      const engine = new TypingEngine('reset text');
      engine.handleKeyPress('r', 1000);
      expect(engine.getStatus()).toBe('running');

      engine.reset();
      expect(engine.getStatus()).toBe('idle');
      expect(engine.getCurrentIndex()).toBe(0);
    });
  });

  // =========================================================================
  // 3. CURRICULUM INTEGRITY (6 STAGES, 24 UNITS, LESSONS & EXERCISES)
  // =========================================================================
  describe('Curriculum Structure & Integrity', () => {
    it('contains all 6 progressive learning stages', () => {
      expect(SEED_COURSES).toHaveLength(6);
      const stageTitles = SEED_COURSES.map(c => c.title);

      expect(stageTitles).toContain('Keyboard Fundamentals');
      expect(stageTitles).toContain('Letter Mastery');
      expect(stageTitles).toContain('Word Building');
      expect(stageTitles).toContain('Sentence Mastery');
      expect(stageTitles).toContain('Speed Training');
      expect(stageTitles).toContain('Professional Typing');
    });

    it('ensures each stage has units with lessons and valid exercises', () => {
      for (const course of SEED_COURSES) {
        expect(course.units.length).toBeGreaterThan(0);

        for (const unit of course.units) {
          expect(unit.lessons.length).toBeGreaterThan(0);

          for (const lesson of unit.lessons) {
            expect(lesson.title).toBeTruthy();
            expect(lesson.min_accuracy).toBeGreaterThanOrEqual(90);
            expect(lesson.min_wpm).toBeGreaterThan(0);
            expect(lesson.xp_reward).toBeGreaterThanOrEqual(10);
            expect(lesson.exercises.length).toBeGreaterThan(0);

            for (const exercise of lesson.exercises) {
              expect(exercise.content.trim().length).toBeGreaterThan(0);
              expect(exercise.instructions?.trim().length ?? 0).toBeGreaterThan(0);
            }
          }
        }
      }
    });

    it('seeds comprehensive achievements with valid requirement schemas', () => {
      expect(SEED_ACHIEVEMENTS.length).toBeGreaterThanOrEqual(8);
      for (const ach of SEED_ACHIEVEMENTS) {
        expect(ach.code).toBeTruthy();
        expect(ach.title).toBeTruthy();
        expect(ach.xp_reward).toBeGreaterThan(0);
        expect(ach.requirement).toBeTypeOf('object');
        expect(ach.requirement.threshold).toBeGreaterThan(0);
      }
    });
  });

  // =========================================================================
  // 4. GAMIFICATION, STREAKS & ANTI-CHEAT SECURITY
  // =========================================================================
  describe('Gamification Progression & Anti-Cheat Validation', () => {
    it('calculates correct level and percentage progress across XP brackets', () => {
      // Level 1: 0 - 99 XP
      expect(calculateLevel(50)).toBe(1);
      const p1 = getLevelProgress(50);
      expect(p1.currentLevel).toBe(1);
      expect(p1.progressPercent).toBe(50);

      // Level 2: 100 - 399 XP (300 XP bracket)
      expect(calculateLevel(250)).toBe(2);
      const p2 = getLevelProgress(250);
      expect(p2.currentLevel).toBe(2);
      expect(p2.progressPercent).toBe(50);

      // Level 5: 1600 - 2499 XP (900 XP bracket)
      expect(calculateLevel(1600)).toBe(5);
    });

    it('evaluates daily streak statuses for all calendar cases', () => {
      const today = '2026-11-03';
      const yesterday = '2026-11-02';
      const missedDay = '2026-10-31';

      expect(evaluateStreakStatus(yesterday, today)).toBe('active_pending');
      expect(evaluateStreakStatus(today, today)).toBe('completed_today');
      expect(evaluateStreakStatus(missedDay, today)).toBe('streak_lost');
      expect(evaluateStreakStatus(null, today)).toBe('active_pending');
    });

    it('rejects tampered session payloads with extreme WPM or impossible accuracy', () => {
      const cheatedSession = {
        mode: 'timed' as const,
        duration_seconds: 60,
        correct_chars: 2000,
        incorrect_chars: 0,
        wpm: 400, // Beyond human limit
        accuracy: 100,
        consistency: 100,
        timestamp_ms: Date.now(),
      };

      const result = TypingSessionSubmitSchema.safeParse(cheatedSession);
      expect(result.success).toBe(false);
    });
  });

  // =========================================================================
  // 5. AUTHENTICATION & FORM VALIDATION SCHEMAS
  // =========================================================================
  describe('Authentication & User Input Validation', () => {
    it('validates user registration constraints', () => {
      const validReg = {
        email: 'learner@typequest.dev',
        password: 'securePassword123!',
        username: 'fast_fingers',
      };
      expect(UserRegistrationSchema.safeParse(validReg).success).toBe(true);

      // Invalid email
      expect(UserRegistrationSchema.safeParse({ ...validReg, email: 'not-an-email' }).success).toBe(false);

      // Too short password
      expect(UserRegistrationSchema.safeParse({ ...validReg, password: '123' }).success).toBe(false);

      // Too short username
      expect(UserRegistrationSchema.safeParse({ ...validReg, username: 'a' }).success).toBe(false);
    });

    it('validates user login credentials format', () => {
      expect(UserLoginSchema.safeParse({ email: 'user@test.com', password: 'password123' }).success).toBe(true);
      expect(UserLoginSchema.safeParse({ email: '', password: '' }).success).toBe(false);
    });

    it('validates profile updates and sanitizes username', () => {
      expect(ProfileUpdateSchema.safeParse({ username: 'valid_name_99' }).success).toBe(true);
      expect(ProfileUpdateSchema.safeParse({ username: 'has spaces' }).success).toBe(false);
      expect(ProfileUpdateSchema.safeParse({ username: 'valid_user', daily_goal: 30 }).success).toBe(true);
      expect(ProfileUpdateSchema.safeParse({ username: 'valid_user', daily_goal: -5 }).success).toBe(false);
    });
  });

  // =========================================================================
  // 6. DESIGN SYSTEM & TOKEN CONSISTENCY
  // =========================================================================
  describe('Design Tokens: Light & Dark Theme Parity', () => {
    it('ensures light and dark themes share identical token keys', () => {
      const lightKeys = Object.keys(lightTheme);
      const darkKeys = Object.keys(darkTheme);

      expect(lightKeys.sort()).toEqual(darkKeys.sort());

      // Key UI tokens must exist
      expect(lightTheme).toHaveProperty('primary');
      expect(lightTheme).toHaveProperty('background');
      expect(lightTheme).toHaveProperty('surface');
      expect(lightTheme).toHaveProperty('textPrimary');
      expect(lightTheme).toHaveProperty('textMuted');
      expect(lightTheme).toHaveProperty('border');
      expect(lightTheme).toHaveProperty('success');
      expect(lightTheme).toHaveProperty('error');
    });
  });
});
