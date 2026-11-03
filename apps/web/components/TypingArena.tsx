'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  TypingEngine,
  TypingMetrics,
  TypingResult,
  EngineConfig,
} from '@typequest/typing-engine';
import { VirtualKeyboard } from './VirtualKeyboard';
import { ResultModal } from './ResultModal';
import { AudioPlayer } from '@/lib/audio-player';
import { DataService } from '@/lib/data-service';
import confetti from 'canvas-confetti';
import { Zap, Target, Clock, Activity, RotateCcw, Volume2 } from 'lucide-react';
import { UserSettings } from '@typequest/shared';

interface TypingArenaProps {
  initialText: string;
  config?: Partial<EngineConfig>;
  lessonId?: string;
  nextLessonHref?: string;
  onFinish?: (result: TypingResult) => void;
  showKeyboard?: boolean;
}

export function TypingArena({
  initialText,
  config = {},
  lessonId,
  nextLessonHref,
  onFinish,
  showKeyboard = true,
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

        // Record session to Supabase / DataService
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
          if (data.passed) {
            AudioPlayer.playSuccess();
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
            });
          }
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

  // Scroll active word into view smoothly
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

      // Prevent scrolling on Space
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
      }

      setActiveKey(e.key);
      setTimeout(() => setActiveKey(''), 120);

      // Backspace handling
      if (e.key === 'Backspace') {
        e.preventDefault();
        engineRef.current.handleBackspace();
        return;
      }

      // Single printable characters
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
      <div className="flex items-center justify-between px-6 py-4 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-lg backdrop-blur-sm">
        {/* WPM */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{metrics?.netWpm ?? 0}</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Net WPM</div>
          </div>
        </div>

        {/* Accuracy */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-400">{metrics?.accuracy ?? 100}%</div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Accuracy</div>
          </div>
        </div>

        {/* Timer / Progress */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-black text-purple-300">
              {metrics?.remainingSeconds !== null && metrics?.remainingSeconds !== undefined
                ? `${metrics.remainingSeconds}s`
                : `${metrics?.elapsedSeconds ?? 0}s`}
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {metrics?.remainingSeconds !== null ? 'Time Left' : 'Elapsed'}
            </div>
          </div>
        </div>

        {/* Reset Action */}
        <button
          onClick={initEngine}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Restart exercise"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="hidden sm:inline text-xs font-semibold">Restart</span>
        </button>
      </div>

      {/* Typing Display Container */}
      <div
        ref={containerRef}
        onClick={() => setIsFocused(true)}
        className={`relative min-h-[180px] max-h-[260px] overflow-y-auto rounded-3xl border p-6 sm:p-8 font-mono text-xl sm:text-2xl leading-relaxed select-none transition-all duration-200 cursor-text ${
          isFocused
            ? 'border-indigo-500/60 bg-[#121A2A] shadow-xl shadow-indigo-500/10'
            : 'border-slate-800 bg-[#0E1522] opacity-70'
        }`}
      >
        {/* Unfocused overlay */}
        {!isFocused && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] rounded-3xl z-20">
            <div className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg animate-bounce-subtle">
              Click to focus typing arena
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center">
          {characters.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            let charColor = 'text-slate-500'; // pending

            if (item.status === 'correct') {
              charColor = 'text-emerald-400';
            } else if (item.status === 'incorrect') {
              charColor = 'text-rose-400 bg-rose-500/20 rounded';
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
                    className={`absolute z-10 pointer-events-none animate-pulse ${
                      caretStyle === 'line'
                        ? 'left-0 top-0 bottom-0 w-0.5 bg-indigo-400 rounded-full'
                        : caretStyle === 'block'
                        ? 'inset-0 bg-indigo-500/40 rounded'
                        : 'left-0 right-0 bottom-0 h-1 bg-indigo-400 rounded-full'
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

      {/* Result Modal */}
      {result && (
        <ResultModal
          result={result}
          xpAwarded={xpAwarded}
          onRetry={initEngine}
          nextLessonHref={nextLessonHref}
        />
      )}
    </div>
  );
}
