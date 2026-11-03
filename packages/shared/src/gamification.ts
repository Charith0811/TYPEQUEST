import { LeagueTier } from './types';

/**
 * Calculates user level based on total XP.
 * Formula: Level = floor(sqrt(totalXP / 100)) + 1
 */
export function calculateLevel(totalXp: number): number {
  if (totalXp <= 0) return 1;
  return Math.floor(Math.sqrt(totalXp / 100)) + 1;
}

/**
 * Returns total XP threshold required to reach level L
 */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.pow(level - 1, 2) * 100;
}

/**
 * Returns detailed progress towards the next level
 */
export function getLevelProgress(totalXp: number): {
  currentLevel: number;
  currentLevelXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpRemaining: number;
  progressPercent: number;
} {
  const currentLevel = calculateLevel(totalXp);
  const currentLevelXp = xpForLevel(currentLevel);
  const nextLevelXp = xpForLevel(currentLevel + 1);

  const xpIntoLevel = Math.max(0, totalXp - currentLevelXp);
  const xpNeededForLevel = nextLevelXp - currentLevelXp;
  const progressPercent = Math.min(
    100,
    Math.round((xpIntoLevel / xpNeededForLevel) * 1000) / 10
  );

  return {
    currentLevel,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpRemaining: Math.max(0, nextLevelXp - totalXp),
    progressPercent,
  };
}

/**
 * Determines League Tier based on weekly accumulated XP
 */
export function getLeagueTier(weeklyXp: number): LeagueTier {
  if (weeklyXp >= 2000) return 'Diamond';
  if (weeklyXp >= 1000) return 'Obsidian';
  if (weeklyXp >= 500) return 'Gold';
  if (weeklyXp >= 200) return 'Silver';
  return 'Bronze';
}

/**
 * Evaluates streak status
 */
export function evaluateStreakStatus(
  lastActivityDateStr: string | null | undefined,
  currentDateStr: string
): 'completed_today' | 'active_pending' | 'streak_lost' {
  if (!lastActivityDateStr) {
    return 'active_pending';
  }

  const lastDate = new Date(lastActivityDateStr);
  const today = new Date(currentDateStr);

  // Normalize to UTC midnight
  lastDate.setUTCHours(0, 0, 0, 0);
  today.setUTCHours(0, 0, 0, 0);

  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'completed_today';
  }
  if (diffDays === 1) {
    return 'active_pending';
  }
  return 'streak_lost';
}
