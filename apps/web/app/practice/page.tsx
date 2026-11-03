'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypingArena } from '@/components/TypingArena';
import { TactileButton } from '@/components/cyber/TactileButton';

const PRESETS: Record<string, string> = {
  commonWords:
    'the of and a to in is you that it he was for on are as with his they I at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part',
  digraphs:
    'th he in er an re nd at on nt ha es st en ed to it ou ea hi is or ti as te et ng of al de se le sa si ar ve ra ld ur',
  symbols: '! @ # $ % ^ & * ( ) _ + { } [ ] : " ; \' < > ? , . / \\ | ~ `',
  javascript:
    'import { useState, useEffect } from "react"; export default function App() { const [count, setCount] = useState(0); return <button onClick={() => setCount(c => c + 1)}>{count}</button>; }',
};

export default function PracticePage() {
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');
  const [selectedPreset, setSelectedPreset] = useState<string>('commonWords');
  const [customInput, setCustomInput] = useState<string>('');
  const [activeText, setActiveText] = useState<string>(PRESETS.commonWords);

  const handleSelectPreset = (key: string) => {
    setSelectedPreset(key);
    setActiveText(PRESETS[key]);
  };

  const handleApplyCustom = () => {
    if (customInput.trim().length >= 5) {
      setActiveText(customInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface selection:bg-indigo-500 selection:text-white pb-16 flex flex-col justify-between">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-high px-3.5 py-1 text-xs font-metric font-bold text-primary border border-white/10 mb-2">
            <span className="material-symbols-outlined text-sm">keyboard</span>
            <span>CYBER PRACTICE ARENA</span>
          </div>
          <h1 className="font-headline text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
            Targeted Key Training
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Drill high-frequency vocabulary, complex symbol sequences, or import custom terminal code to sharpen muscle memory.
          </p>
        </div>

        {/* Tab & Preset Controls */}
        <div className="rounded-3xl border border-white/10 bg-surface-container-low p-6 mb-8 shadow-xl">
          <div className="flex gap-2 border-b border-white/5 pb-4 mb-4">
            <button
              onClick={() => setActiveTab('presets')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'presets'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'bg-surface-container text-on-surface-variant hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-base">auto_awesome</span> Curated Protocols
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'custom'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'bg-surface-container text-on-surface-variant hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-base">edit_document</span> Custom Telemetry
            </button>
          </div>

          {activeTab === 'presets' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleSelectPreset('commonWords')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'commonWords'
                    ? 'border-primary bg-primary/15 text-white shadow-[0_3px_0_#2F2EBE]'
                    : 'border-white/5 bg-surface-container text-on-surface-variant hover:border-white/20'
                }`}
              >
                <div className="font-headline text-xs font-bold text-white mb-0.5 uppercase">
                  Top 100 Words
                </div>
                <div className="font-metric text-[11px] text-on-surface-variant">High-frequency fluency</div>
              </button>

              <button
                onClick={() => handleSelectPreset('digraphs')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'digraphs'
                    ? 'border-primary bg-primary/15 text-white shadow-[0_3px_0_#2F2EBE]'
                    : 'border-white/5 bg-surface-container text-on-surface-variant hover:border-white/20'
                }`}
              >
                <div className="font-headline text-xs font-bold text-white mb-0.5 uppercase">
                  Digraphs & Pairs
                </div>
                <div className="font-metric text-[11px] text-on-surface-variant">Two-key cadence</div>
              </button>

              <button
                onClick={() => handleSelectPreset('symbols')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'symbols'
                    ? 'border-primary bg-primary/15 text-white shadow-[0_3px_0_#2F2EBE]'
                    : 'border-white/5 bg-surface-container text-on-surface-variant hover:border-white/20'
                }`}
              >
                <div className="font-headline text-xs font-bold text-white mb-0.5 uppercase">
                  Special Symbols
                </div>
                <div className="font-metric text-[11px] text-on-surface-variant">Punctuation & shifts</div>
              </button>

              <button
                onClick={() => handleSelectPreset('javascript')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'javascript'
                    ? 'border-primary bg-primary/15 text-white shadow-[0_3px_0_#2F2EBE]'
                    : 'border-white/5 bg-surface-container text-on-surface-variant hover:border-white/20'
                }`}
              >
                <div className="font-headline text-xs font-bold text-white mb-0.5 uppercase">
                  Code Snippets
                </div>
                <div className="font-metric text-[11px] text-on-surface-variant">TypeScript syntax</div>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Paste code snippets, tech documentation, or passage text..."
                rows={3}
                className="w-full rounded-2xl border border-white/10 bg-surface-container p-3.5 font-mono text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none"
              />
              <TactileButton
                variant="primary"
                size="sm"
                onClick={handleApplyCustom}
                disabled={customInput.trim().length < 5}
              >
                Load Custom Stream
              </TactileButton>
            </div>
          )}
        </div>

        {/* Live Arena */}
        <TypingArena
          key={activeText}
          initialText={activeText}
          config={{ mode: 'custom' }}
          showKeyboard={true}
          lessonTitle="SANDBOX DRILL PROTOCOL"
        />
      </main>
      <Footer />
    </div>
  );
}
