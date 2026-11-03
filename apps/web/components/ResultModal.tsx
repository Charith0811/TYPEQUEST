'use client';

import React from 'react';
import { TypingResult } from '@typequest/typing-engine';
import { LevelCompletedModal } from './cyber/LevelCompletedModal';

export interface ResultModalProps {
  result: TypingResult;
  xpAwarded: number;
  onRetry: () => void;
  nextLessonHref?: string;
  lessonTitle?: string;
  levelNumber?: number;
}

export function ResultModal({
  result,
  xpAwarded,
  onRetry,
  nextLessonHref,
  lessonTitle,
  levelNumber,
}: ResultModalProps) {
  return (
    <LevelCompletedModal
      result={result}
      xpAwarded={xpAwarded}
      onRetry={onRetry}
      nextLessonHref={nextLessonHref}
      lessonTitle={lessonTitle || (result.mode === 'lesson' ? 'SECTOR PROTOCOL' : 'HIGH VELOCITY TRIAL')}
      levelNumber={levelNumber || 1}
    />
  );
}
