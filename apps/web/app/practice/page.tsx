'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypingArena } from '@/components/TypingArena';
import { Keyboard, FileText, Sparkles, Code2, Hash } from 'lucide-react';

const PRESETS: Record<string, string> = {
  commonWords: 'the of and a to in is you that it he was for on are as with his they I at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part',
  digraphs: 'th he in er an re nd at on nt ha es st en ed to it ou ea hi is or ti as te et ng of al de se le sa si ar ve ra ld ur',
  symbols: '! @ # $ % ^ & * ( ) _ + { } [ ] : " ; \' < > ? , . / \\ | ~ `',
  javascript: 'import { useState, useEffect } from "react"; export default function App() { const [count, setCount] = useState(0); return <button onClick={() => setCount(c => c + 1)}>{count}</button>; }',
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
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-indigo-500 selection:text-white pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/30 mb-2">
            <Keyboard className="h-3.5 w-3.5" />
            <span>Sandbox Practice Arena</span>
          </div>
          <h1 className="text-3xl font-black text-white">Targeted Practice</h1>
          <p className="text-sm text-slate-400">Drill high-frequency words, symbols, or paste custom text to hone specific weaknesses.</p>
        </div>

        {/* Tab & Preset Controls */}
        <div className="rounded-3xl border border-slate-800 bg-[#151E2E] p-6 mb-8 shadow-xl">
          <div className="flex gap-2 border-b border-slate-800 pb-4 mb-4">
            <button
              onClick={() => setActiveTab('presets')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'presets'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Curated Presets
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                activeTab === 'custom'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> Custom Text
            </button>
          </div>

          {activeTab === 'presets' ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleSelectPreset('commonWords')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'commonWords'
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5">Top 100 Words</div>
                <div className="text-[11px] text-slate-400">High-frequency fluency</div>
              </button>

              <button
                onClick={() => handleSelectPreset('digraphs')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'digraphs'
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5">Digraphs & Pairs</div>
                <div className="text-[11px] text-slate-400">Two-letter transitions</div>
              </button>

              <button
                onClick={() => handleSelectPreset('symbols')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'symbols'
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5 flex items-center gap-1"><Hash className="h-3 w-3" /> Special Symbols</div>
                <div className="text-[11px] text-slate-400">Punctuation & shifts</div>
              </button>

              <button
                onClick={() => handleSelectPreset('javascript')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedPreset === 'javascript'
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5 flex items-center gap-1"><Code2 className="h-3 w-3" /> Code Snippets</div>
                <div className="text-[11px] text-slate-400">React & TypeScript syntax</div>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Paste any article, book paragraph, or code snippet to practice..."
                rows={3}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 p-3 font-mono text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                onClick={handleApplyCustom}
                disabled={customInput.trim().length < 5}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-colors"
              >
                Load Custom Text
              </button>
            </div>
          )}
        </div>

        {/* Live Arena */}
        <TypingArena
          key={activeText}
          initialText={activeText}
          config={{ mode: 'custom' }}
          showKeyboard={true}
        />
      </main>
      <Footer />
    </div>
  );
}
