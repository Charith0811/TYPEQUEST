import { describe, it, expect } from 'vitest';
import { calculateLevel, xpForLevel, getLevelProgress, getLeagueTier, evaluateStreakStatus } from '../src/gamification';

describe('Gamification Calculations', () => {
  it('calculates correct level based on total XP', () => {
    expect(calculateLevel(0)).toBe(1);
    expect(calculateLevel(50)).toBe(1);
    expect(calculateLevel(100)).toBe(2);
    expect(calculateLevel(400)).toBe(3);
    expect(calculateLevel(900)).toBe(4);
    expect(calculateLevel(1600)).toBe(5);
  });

  it('calculates level threshold XP', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(400);
    expect(xpForLevel(4)).toBe(900);
  });

  it('returns level progression details and percentage', () => {
    // 250 XP is Level 2 (100 to 400 XP). Progress is (250-100)/(400-100) = 150/300 = 50%
    const progress = getLevelProgress(250);
    expect(progress.currentLevel).toBe(2);
    expect(progress.currentLevelXp).toBe(100);
    expect(progress.nextLevelXp).toBe(400);
    expect(progress.progressPercent).toBe(50);
    expect(progress.xpRemaining).toBe(150);
  });

  it('determines league tiers accurately', () => {
    expect(getLeagueTier(50)).toBe('Bronze');
    expect(getLeagueTier(250)).toBe('Silver');
    expect(getLeagueTier(600)).toBe('Gold');
    expect(getLeagueTier(1200)).toBe('Obsidian');
    expect(getLeagueTier(2500)).toBe('Diamond');
  });

  it('evaluates streak status properly across dates', () => {
    const today = '2026-11-03';
    expect(evaluateStreakStatus('2026-11-03', today)).toBe('completed_today');
    expect(evaluateStreakStatus('2026-11-02', today)).toBe('active_pending');
    expect(evaluateStreakStatus('2026-10-31', today)).toBe('streak_lost');
  });
});
