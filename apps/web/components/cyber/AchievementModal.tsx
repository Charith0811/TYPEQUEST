'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import confetti from 'canvas-confetti';
import { TactileButton } from './TactileButton';

export interface AchievementModalProps {
  title?: string;
  description?: string;
  tier?: string;
  xpReward?: number;
  gemsReward?: number;
  bitsReward?: number;
  titleUnlocked?: string;
  iconName?: string;
  onClose: () => void;
  onEquip?: () => void;
}

export function AchievementModal({
  title = 'SPEED OF LIGHT',
  description = 'Sustained triple-digit typing velocity for over 60 seconds with 100% precision. The neural core has recognized your mastery over the tactile plane.',
  tier = 'LEGENDARY ACHIEVEMENT • TIER IV',
  xpReward = 500,
  gemsReward,
  bitsReward = 150,
  titleUnlocked = 'Hypersonic Typist',
  onClose,
  onEquip,
}: AchievementModalProps) {
  const displayGems = gemsReward ?? bitsReward ?? 150;
  const [equipped, setEquipped] = useState(false);
  const [shared, setShared] = useState(false);

  React.useEffect(() => {
    try {
      confetti({
        particleCount: 90,
        spread: 100,
        origin: { y: 0.45 },
        colors: ['#ffb95f', '#4edea3', '#c0c1ff', '#8083ff'],
      });
    } catch (e) {}
  }, []);

  const handleEquip = () => {
    setEquipped(true);
    if (onEquip) onEquip();
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator
        .share({
          title: `TypeQuest - ${title}`,
          text: `I just unlocked the ${title} achievement in TypeQuest! ${description}`,
        })
        .catch(() => {});
    }
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-3xl bg-[#0b0f19] border border-primary/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_90px_rgba(128,131,255,0.25)] overflow-hidden my-auto">
        {/* Ambient Top Burst Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-44 bg-gradient-to-b from-tertiary/20 via-primary-container/10 to-transparent blur-3xl pointer-events-none" />

        {/* Top Header Pills */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary/15 border border-tertiary/30">
            <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
            <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-tertiary">
              {tier}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 border border-secondary/30">
            <span className="material-symbols-outlined text-secondary text-sm">verified</span>
            <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-secondary">
              TELEMETRY VERIFIED
            </span>
          </div>
        </div>

        {/* Central Rotating Crest Emblem */}
        <div className="relative flex flex-col items-center justify-center my-3">
          {/* Subtle orbital dashed telemetry rings */}
          <div className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-primary/20 border-dashed animate-[spin_40s_linear_infinite] pointer-events-none" />
          <div className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-white/5 pointer-events-none" />

          {/* Central 3D Crest Badge Image */}
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden shadow-[0_0_40px_rgba(255,185,95,0.4)] border-2 border-tertiary/40 group hover:scale-105 transition-transform duration-500">
            <Image
              src="/assets/cyber/speed-of-light.png"
              alt="Speed of Light Legendary Insignia"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* Feat Completed Banner & Title */}
        <div className="text-center my-4">
          <span className="font-metric text-xs uppercase tracking-widest text-tertiary font-bold flex items-center justify-center gap-1 mb-1">
            <span className="material-symbols-outlined text-sm">bolt</span>
            FEAT COMPLETED
          </span>
          <h2 className="font-headline text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
            {title}
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto mt-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* 3 Reward Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
          {/* Experience Card */}
          <div className="bg-[#121726] rounded-2xl p-4 border border-primary/20 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary border border-primary/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">bolt</span>
            </div>
            <div className="min-w-0">
              <span className="font-metric text-[10px] text-on-surface-variant uppercase font-bold block">
                EXPERIENCE
              </span>
              <span className="font-metric text-lg font-black text-white block">
                +{xpReward} XP
              </span>
              <span className="font-metric text-[10px] text-secondary font-bold block truncate">
                Cadet Level +18%
              </span>
            </div>
          </div>

          {/* Store Currency Card */}
          <div className="bg-[#121726] rounded-2xl p-4 border border-secondary/20 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-secondary/15 text-secondary border border-secondary/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">diamond</span>
            </div>
            <div className="min-w-0">
              <span className="font-metric text-[10px] text-on-surface-variant uppercase font-bold block">
                STORE CURRENCY
              </span>
              <span className="font-metric text-lg font-black text-white block">
                {displayGems} GEMS
              </span>
              <span className="font-metric text-[10px] text-on-surface-variant block truncate">
                Keystroke Soundpack Unl...
              </span>
            </div>
          </div>

          {/* Title Unlocked Card */}
          <div className="bg-[#121726] rounded-2xl p-4 border border-tertiary/20 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-tertiary/15 text-tertiary border border-tertiary/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">military_tech</span>
            </div>
            <div className="min-w-0">
              <span className="font-metric text-[10px] text-on-surface-variant uppercase font-bold block">
                TITLE UNLOCKED
              </span>
              <span className="font-headline text-sm font-black text-white block truncate">
                {titleUnlocked}
              </span>
              <span className="font-metric text-[10px] text-on-surface-variant block truncate">
                Equippable profile title
              </span>
            </div>
          </div>
        </div>

        {/* Quest Completion Score & Next Objective Bento */}
        <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between font-metric text-xs font-bold mb-1.5">
              <span className="text-on-surface-variant uppercase flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-secondary">emoji_events</span>
                QUEST COMPLETION SCORE
              </span>
              <span className="text-white font-headline text-sm font-black">48 / 60 (80%)</span>
            </div>
            <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/5">
              <div className="h-full bg-gradient-to-r from-primary via-primary-container to-secondary rounded-full w-[80%]" />
            </div>
            <span className="font-metric text-[10px] text-on-surface-variant uppercase tracking-wider block mt-1.5">
              12 achievements remaining in CYBER DIVISION I
            </span>
          </div>

          <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex items-center gap-3 min-w-[240px]">
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-on-surface-variant shrink-0">
              <span className="material-symbols-outlined text-base">lock</span>
            </div>
            <div className="min-w-0">
              <div className="font-metric text-[10px] font-bold text-tertiary uppercase truncate">
                NEXT OBJECTIVE: Godspeed
              </div>
              <span className="font-metric text-[10px] text-secondary font-bold block">
                Hold 120 WPM for 90s • Best: 104 WPM
              </span>
            </div>
          </div>
        </div>

        {/* 3 Action Buttons Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <TactileButton
            variant="amber"
            size="md"
            onClick={handleEquip}
            icon={<span className="material-symbols-outlined text-lg">badge</span>}
            className="w-full sm:flex-1 justify-center text-xs font-black uppercase tracking-wider"
          >
            {equipped ? 'BADGE EQUIPPED!' : 'EQUIP BADGE TO PROFILE'}
          </TactileButton>

          <TactileButton
            variant="dark"
            size="md"
            onClick={handleShare}
            icon={<span className="material-symbols-outlined text-lg">share</span>}
            className="w-full sm:w-auto justify-center text-xs uppercase tracking-wider"
          >
            {shared ? 'LINK COPIED' : 'SHARE TELEMETRY'}
          </TactileButton>

          <TactileButton
            variant="primary"
            size="md"
            onClick={onClose}
            icon={<span className="material-symbols-outlined text-lg">arrow_forward</span>}
            className="w-full sm:flex-1 justify-center text-xs font-black uppercase tracking-wider"
          >
            CONTINUE QUEST
          </TactileButton>
        </div>

        {/* Bottom Telemetry Ticker */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-6 pt-3 border-t border-white/5 font-metric text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">
          <span className="flex items-center gap-1.5 text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            LATENCY: 14MS
          </span>
          <span>•</span>
          <span>BURST DURATION: 64.2 SEC</span>
          <span>•</span>
          <span>BURST PEAK: 112 WPM</span>
        </div>
      </div>
    </div>
  );
}
