'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TypingEngine,
  TypingMetrics,
  TypingResult,
  EngineConfig,
} from '@typequest/typing-engine';
import { VirtualKeyboard } from './VirtualKeyboard';
import { LevelCompletedModal } from './cyber/LevelCompletedModal';
import { LevelUpModal } from './cyber/LevelUpModal';
import { AudioPlayer } from '@/lib/audio-player';
import { DataService } from '@/lib/data-service';
import confetti from 'canvas-confetti';
import { UserSettings, getLevelProgress } from '@typequest/shared';

interface TypingArenaProps {
  initialText: string;
  config?: Partial<EngineConfig>;
  lessonId?: string;
  nextLessonHref?: string;
  onFinish?: (result: TypingResult) => void;
  showKeyboard?: boolean;
  lessonTitle?: string;
  levelNumber?: number;
}

export function TypingArena({
  initialText,
  config = {},
  lessonId,
  nextLessonHref,
  onFinish,
  showKeyboard = true,
  lessonTitle,
  levelNumber,
}: TypingArenaProps) {
  const engineRef = useRef<TypingEngine | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);

  const [metrics, setMetrics] = useState<TypingMetrics | null>(null);
  const [status, setStatus] = useState<string>('idle');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [activeKey, setActiveKey] = useState<string>('');
  const [isFocused, setIsFocused] = useState<boolean>(true);
  const [result, setResult] = useState<TypingResult | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number>(0);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [levelUpData, setLevelUpData] = useState<{ level: number; show: boolean } | null>(null);

  // Initialize engine
  const initEngine = useCallback(() => {
    const engine = new TypingEngine(initialText, config);
    engineRef.current = engine;

    engine.subscribe((state) => {
      setStatus(state.status);
      setCurrentIndex(state.currentIndex);
      setMetrics(state.metrics);

      if (state.status === 'finished') {
        const res = engine.getResult();
        setResult(res);

        // Fetch user profile before submit to detect level-up
        DataService.getProfile().then((preProfile) => {
          const oldLevel = preProfile ? getLevelProgress(preProfile.total_xp).currentLevel : 1;

          DataService.submitTypingSession({
            lessonId: lessonId || null,
            mode: config.mode || 'timed',
            durationSeconds: res.metrics.elapsedSeconds,
            correctChars: res.metrics.correctKeystrokes,
            incorrectChars: res.metrics.incorrectKeystrokes,
            wpm: res.metrics.netWpm,
            accuracy: res.metrics.accuracy,
            consistency: res.metrics.consistency,
          }).then((data) => {
            setXpAwarded(data.xpAwarded);

            // Check if level up occurred
            if (preProfile) {
              const newLevel = getLevelProgress(preProfile.total_xp + data.xpAwarded).currentLevel;
              if (newLevel > oldLevel) {
                setLevelUpData({ level: newLevel, show: true });
              }
            }

            if (data.passed) {
              AudioPlayer.playSuccess();
              try {
                confetti({
                  particleCount: 80,
                  spread: 70,
                  origin: { y: 0.6 },
                  colors: ['#c0c1ff', '#8083ff', '#4edea3', '#ffb95f'],
                });
              } catch (e) {}
            }
          });
        });

        if (onFinish) {
          onFinish(res);
        }
      }
    });

    setMetrics(engine.getMetrics());
    setStatus('idle');
    setCurrentIndex(0);
    setResult(null);
  }, [initialText, config, lessonId, onFinish]);

  useEffect(() => {
    DataService.getUserSettings().then(setSettings);
    initEngine();
  }, [initEngine]);

  // Periodic clock tick for timed tests
  useEffect(() => {
    if (status !== 'running') return;
    const interval = setInterval(() => {
      if (engineRef.current && engineRef.current.getStatus() === 'running') {
        engineRef.current.tick();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [status]);

  // Scroll active char into view smoothly
  useEffect(() => {
    if (activeCharRef.current) {
      activeCharRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [currentIndex]);

  // Handle keystroke listener
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isFocused || !engineRef.current || status === 'finished') return;

      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
      }

      setActiveKey(e.key);
      setTimeout(() => setActiveKey(''), 120);

      if (e.key === 'Backspace') {
        e.preventDefault();
        engineRef.current.handleBackspace();
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const targetExpected = engineRef.current.getCharacters()[currentIndex]?.targetChar;
        const isCorrect = e.key === targetExpected;

        if (settings?.sound_enabled) {
          if (isCorrect) {
            AudioPlayer.playKeystroke(settings.sound_profile || 'mechanical', settings.sound_volume);
          } else {
            AudioPlayer.playError();
          }
        }

        engineRef.current.handleKeyPress(e.key);
      }
    },
    [isFocused, status, currentIndex, settings]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const characters = engineRef.current ? engineRef.current.getCharacters() : [];
  const targetKey = characters[currentIndex]?.targetChar;
  const caretStyle = settings?.caret_style || 'line';

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
      {/* Live Heads-Up Display (HUD) */}
      <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-surface-container-low border border-white/10 shadow-xl backdrop-blur-xl">
        {/* WPM */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 border border-primary/30 text-primary">
            <span className="material-symbols-outlined text-2xl">speed</span>
          </div>
          <div>
            <motion.div
              key={metrics?.netWpm}
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.15 }}
              className="font-metric text-2xl sm:text-3xl font-black text-white"
            >
              {metrics?.netWpm ?? 0}
            </motion.div>
            <div className="font-metric text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Net WPM
            </div>
          </div>
        </div>

        {/* Accuracy */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/15 border border-secondary/30 text-secondary">
            <span className="material-symbols-outlined text-2xl">gps_fixed</span>
          </div>
          <div>
            <motion.div
              key={metrics?.accuracy}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.15 }}
              className="font-metric text-2xl sm:text-3xl font-black text-secondary"
            >
              {metrics?.accuracy ?? 100}%
            </motion.div>
            <div className="font-metric text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Accuracy
            </div>
          </div>
        </div>

        {/* Timer / Progress */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tertiary/15 border border-tertiary/30 text-tertiary">
            <span className="material-symbols-outlined text-2xl">timer</span>
          </div>
          <div>
            <div className={`font-metric text-2xl sm:text-3xl font-black transition-colors ${
              metrics?.remainingSeconds !== null && metrics?.remainingSeconds !== undefined && metrics.remainingSeconds <= 10
                ? 'text-red-400 animate-pulse'
                : 'text-tertiary'
            }`}>
              {metrics?.remainingSeconds !== null && metrics?.remainingSeconds !== undefined
                ? `${metrics.remainingSeconds}s`
                : `${metrics?.elapsedSeconds ?? 0}s`}
            </div>
            <div className="font-metric text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              {metrics?.remainingSeconds !== null ? 'Time Left' : 'Elapsed'}
            </div>
          </div>
        </div>

        {/* Reset Action */}
        <button
          onClick={initEngine}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-on-surface-variant hover:text-white hover:bg-surface-container transition-colors font-metric text-xs uppercase font-bold hover:scale-105 active:scale-95"
          title="Restart exercise"
        >
          <span className="material-symbols-outlined text-base">replay</span>
          <span className="hidden sm:inline">Restart</span>
        </button>
      </div>

      {/* Animated Session Progress Bar */}
      <div className="w-full bg-[#121726] h-2 rounded-full overflow-hidden border border-white/5">
        <motion.div
          className="h-full bg-gradient-to-r from-primary via-primary-container to-secondary rounded-full shadow-[0_0_12px_rgba(78,222,163,0.5)]"
          initial={{ width: '0%' }}
          animate={{ width: `${Math.min(100, metrics?.progressPercentage || 0)}%` }}
          transition={{ ease: 'easeOut', duration: 0.2 }}
        />
      </div>

      {/* Typing Display Container */}
      <div
        ref={containerRef}
        onClick={() => setIsFocused(true)}
        className={`relative min-h-[190px] max-h-[270px] overflow-y-auto rounded-3xl border p-6 sm:p-8 font-mono text-xl sm:text-2xl leading-relaxed select-none transition-all duration-200 cursor-text ${
          isFocused
            ? 'border-primary/50 bg-surface-container-low shadow-[0_0_30px_rgba(128,131,255,0.15)]'
            : 'border-white/5 bg-surface-container-lowest opacity-70'
        }`}
      >
        {/* Unfocused overlay */}
        {!isFocused && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px] rounded-3xl z-20">
            <div className="px-5 py-2.5 rounded-xl bg-primary-container text-white text-xs uppercase font-headline font-bold shadow-xl animate-bounce-subtle">
              Click to focus cyber arena
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center">
          {characters.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            let charColor = 'text-slate-500';

            if (item.status === 'correct') {
              charColor = 'text-white font-medium drop-shadow-[0_0_4px_rgba(78,222,163,0.3)]';
            } else if (item.status === 'incorrect') {
              charColor = 'text-error bg-error/20 rounded drop-shadow-[0_0_6px_rgba(255,180,171,0.5)]';
            }

            return (
              <span
                key={idx}
                ref={isCurrent ? activeCharRef : null}
                className={`relative transition-colors duration-75 ${charColor} ${
                  item.targetChar === ' ' ? 'inline-block w-3 sm:w-4' : ''
                }`}
              >
                {/* Active Caret */}
                {isCurrent && isFocused && (
                  <span
                    className={`absolute z-10 pointer-events-none ${
                      caretStyle === 'line'
                        ? 'left-0 top-0 bottom-0 w-0.5 bg-primary-container shadow-[0_0_8px_#8083ff] rounded-full'
                        : caretStyle === 'block'
                        ? 'inset-0 bg-primary/40 rounded'
                        : 'left-0 right-0 bottom-0 h-1 bg-primary-container shadow-[0_0_8px_#8083ff] rounded-full'
                    }`}
                  />
                )}
                {item.targetChar}
              </span>
            );
          })}
        </div>
      </div>

      {/* Virtual Keyboard Preview */}
      {showKeyboard && (
        <VirtualKeyboard activeKey={activeKey} targetKey={targetKey} />
      )}

      {/* Celebrations & Overlays with AnimatePresence */}
      <AnimatePresence>
        {levelUpData && levelUpData.show && (
          <LevelUpModal
            level={levelUpData.level}
            onClose={() => setLevelUpData(null)}
          />
        )}

        {result && (
          <LevelCompletedModal
            result={result}
            xpAwarded={xpAwarded}
            onRetry={initEngine}
            nextLessonHref={nextLessonHref}
            lessonTitle={lessonTitle}
            levelNumber={levelNumber}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
