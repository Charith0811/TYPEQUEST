export interface StageDefinition {
  stageNumber: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  badgeIcon: string;
  colorAccent: string;
  requiredXpToUnlock: number;
}

export const LEARNING_STAGES: StageDefinition[] = [
  {
    stageNumber: 1,
    slug: 'keyboard-fundamentals',
    title: 'Keyboard Fundamentals',
    subtitle: 'The Home Row Foundation',
    description: 'Master hand placement, posture, and anchor keys (A S D F - J K L ;) without glancing at your keyboard.',
    badgeIcon: 'Sparkles',
    colorAccent: '#4F46E5', // Indigo
    requiredXpToUnlock: 0,
  },
  {
    stageNumber: 2,
    slug: 'letter-mastery',
    title: 'Letter Mastery',
    subtitle: 'Upper & Lower Keyboard Reaches',
    description: 'Expand muscle memory to upper row (QWERTY) and lower row (ZXCVBNM) with precision finger extensions.',
    badgeIcon: 'Zap',
    colorAccent: '#3B82F6', // Blue
    requiredXpToUnlock: 120,
  },
  {
    stageNumber: 3,
    slug: 'word-building',
    title: 'Word Building',
    subtitle: 'High-Frequency N-Grams & Syllables',
    description: 'Transition from single keystrokes to fluid, multi-letter word patterns and 100 most frequent English words.',
    badgeIcon: 'Flame',
    colorAccent: '#10B981', // Emerald
    requiredXpToUnlock: 350,
  },
  {
    stageNumber: 4,
    slug: 'sentence-mastery',
    title: 'Sentence Mastery',
    subtitle: 'Punctuation, Rhythm & Capitalization',
    description: 'Integrate dynamic shift-key coordination, commas, periods, quotation marks, and natural prose cadences.',
    badgeIcon: 'Award',
    colorAccent: '#8B5CF6', // Purple
    requiredXpToUnlock: 750,
  },
  {
    stageNumber: 5,
    slug: 'speed-training',
    title: 'Speed Training',
    subtitle: 'Endurance Bursts & Velocity Sprints',
    description: 'Break through 50+ WPM barriers using interval sprints, timed endurance challenges, and rhythmic pacing.',
    badgeIcon: 'TrendingUp',
    colorAccent: '#F59E0B', // Amber
    requiredXpToUnlock: 1300,
  },
  {
    stageNumber: 6,
    slug: 'professional-typing',
    title: 'Professional Typing',
    subtitle: 'Syntax, Code & Technical Formatting',
    description: 'Elite dexterity with braces ({}), brackets ([]), operators (!==, =>), numbers, and technical documentation.',
    badgeIcon: 'ShieldCheck',
    colorAccent: '#EC4899', // Pink
    requiredXpToUnlock: 2000,
  },
];
