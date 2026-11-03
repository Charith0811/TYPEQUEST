'use client';

import React from 'react';

interface VirtualKeyboardProps {
  activeKey?: string;
  targetKey?: string;
}

const KEYBOARD_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Ctrl', 'Alt', 'Space', 'Alt', 'Ctrl'],
];

// Finger colors: left pinky (rose), left ring (amber), left middle (emerald), left index (blue),
// right index (blue), right middle (emerald), right ring (amber), right pinky (rose), thumbs (purple)
const FINGER_ZONE: Record<string, string> = {
  // Left Pinky
  '`': 'border-rose-500/40 text-rose-300',
  '1': 'border-rose-500/40 text-rose-300',
  'q': 'border-rose-500/40 text-rose-300',
  'a': 'border-rose-500/40 text-rose-300',
  'z': 'border-rose-500/40 text-rose-300',
  'Tab': 'border-slate-700 text-slate-400',
  'Caps': 'border-slate-700 text-slate-400',
  'Shift': 'border-slate-700 text-slate-400',

  // Left Ring
  '2': 'border-amber-500/40 text-amber-300',
  'w': 'border-amber-500/40 text-amber-300',
  's': 'border-amber-500/40 text-amber-300',
  'x': 'border-amber-500/40 text-amber-300',

  // Left Middle
  '3': 'border-emerald-500/40 text-emerald-300',
  'e': 'border-emerald-500/40 text-emerald-300',
  'd': 'border-emerald-500/40 text-emerald-300',
  'c': 'border-emerald-500/40 text-emerald-300',

  // Left Index
  '4': 'border-sky-500/40 text-sky-300',
  '5': 'border-sky-500/40 text-sky-300',
  'r': 'border-sky-500/40 text-sky-300',
  't': 'border-sky-500/40 text-sky-300',
  'f': 'border-sky-500/40 text-sky-300',
  'g': 'border-sky-500/40 text-sky-300',
  'v': 'border-sky-500/40 text-sky-300',
  'b': 'border-sky-500/40 text-sky-300',

  // Right Index
  '6': 'border-sky-500/40 text-sky-300',
  '7': 'border-sky-500/40 text-sky-300',
  'y': 'border-sky-500/40 text-sky-300',
  'u': 'border-sky-500/40 text-sky-300',
  'h': 'border-sky-500/40 text-sky-300',
  'j': 'border-sky-500/40 text-sky-300',
  'n': 'border-sky-500/40 text-sky-300',
  'm': 'border-sky-500/40 text-sky-300',

  // Right Middle
  '8': 'border-emerald-500/40 text-emerald-300',
  'i': 'border-emerald-500/40 text-emerald-300',
  'k': 'border-emerald-500/40 text-emerald-300',
  ',': 'border-emerald-500/40 text-emerald-300',

  // Right Ring
  '9': 'border-amber-500/40 text-amber-300',
  'o': 'border-amber-500/40 text-amber-300',
  'l': 'border-amber-500/40 text-amber-300',
  '.': 'border-amber-500/40 text-amber-300',

  // Right Pinky
  '0': 'border-rose-500/40 text-rose-300',
  '-': 'border-rose-500/40 text-rose-300',
  '=': 'border-rose-500/40 text-rose-300',
  'p': 'border-rose-500/40 text-rose-300',
  '[': 'border-rose-500/40 text-rose-300',
  ']': 'border-rose-500/40 text-rose-300',
  '\\': 'border-rose-500/40 text-rose-300',
  ';': 'border-rose-500/40 text-rose-300',
  "'": 'border-rose-500/40 text-rose-300',
  '/': 'border-rose-500/40 text-rose-300',

  // Space
  'Space': 'border-indigo-500/40 text-indigo-300',
};

export function VirtualKeyboard({ activeKey, targetKey }: VirtualKeyboardProps) {
  const normTarget = targetKey === ' ' ? 'Space' : targetKey?.toLowerCase();
  const normActive = activeKey === ' ' ? 'Space' : activeKey?.toLowerCase();

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-xl backdrop-blur-sm max-w-4xl mx-auto select-none">
      <div className="flex flex-col gap-1.5 items-center">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex gap-1.5 w-full justify-center">
            {row.map((k, kIdx) => {
              const isTarget = normTarget === k.toLowerCase();
              const isActive = normActive === k.toLowerCase();
              const isHomeAnchor = k === 'f' || k === 'j';

              let width = 'w-9 sm:w-12 h-10';
              if (k === 'Space') width = 'w-56 sm:w-72 h-10';
              else if (k === 'Backspace' || k === 'Tab' || k === 'Enter' || k === 'Shift') width = 'w-16 sm:w-20 h-10';
              else if (k === 'Caps' || k === 'Ctrl' || k === 'Alt') width = 'w-12 sm:w-14 h-10';

              const zoneClass = FINGER_ZONE[k] || 'border-slate-800 text-slate-400';

              return (
                <div
                  key={`${k}-${kIdx}`}
                  className={`relative flex items-center justify-center rounded-lg border font-mono text-xs sm:text-sm font-semibold transition-all duration-75 ${width} ${
                    isTarget
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/40 scale-105 animate-pulse z-10'
                      : isActive
                      ? 'bg-slate-700 border-white text-white scale-95'
                      : `bg-slate-800/80 ${zoneClass} hover:border-slate-600`
                  }`}
                >
                  <span>{k}</span>
                  {/* Tactile bumps on F and J */}
                  {isHomeAnchor && (
                    <span className="absolute bottom-1 w-2.5 h-0.5 bg-slate-400 rounded-full" />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Pinky</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Ring</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Middle</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Index</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" /> Thumb (Space)</span>
      </div>
    </div>
  );
}
