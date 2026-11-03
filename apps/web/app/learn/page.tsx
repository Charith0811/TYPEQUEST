'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BrandedLoading } from '@/components/BrandedLoading';
import { DataService } from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import { TactileButton } from '@/components/cyber/TactileButton';
import { PageTransition } from '@/components/animation/PageTransition';
import { ScrollReveal } from '@/components/animation/ScrollReveal';
import { BackToTop } from '@/components/animation/BackToTop';
import { TactileTiltCard } from '@/components/animation/TactileTiltCard';
import {
  Profile,
  LessonProgress,
  LEARNING_STAGES,
  SEED_COURSES,
} from '@typequest/shared';

export default function LearnPage() {
  const router = useRouter();
  const { user, profile: authProfile, isLoading: authLoading } = useAuth();
  const [courses, setCourses] = useState<typeof SEED_COURSES>(SEED_COURSES);
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'gateway' | 'syllabus'>('gateway');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      Promise.all([
        DataService.getCurriculum(),
        DataService.getLessonProgress(),
        DataService.getProfile(),
      ]).then(([c, p, prof]) => {
        setCourses(c);
        setProgress(p);
        setProfile(prof || authProfile);
        setLoading(false);
      });
    }
  }, [user, authLoading, authProfile, router]);

  if (authLoading || loading || !profile) {
    return <BrandedLoading message="Synchronizing quantum conduit map..." />;
  }

  const activeCourse = courses.find((c) => c.stage_number === selectedStage) || courses[0];
  const stageMeta = LEARNING_STAGES.find((s) => s.stageNumber === selectedStage) || LEARNING_STAGES[0];
  const isStageUnlocked = profile.total_xp >= stageMeta.requiredXpToUnlock;

  // Flatten lessons to find the current active unlocked lesson
  const allLessons = activeCourse.units.flatMap((u) => u.lessons);
  let nextLesson = allLessons[0];
  for (const lesson of allLessons) {
    if (!progress[lesson.id]?.completed) {
      nextLesson = lesson;
      break;
    }
  }

  let totalStageLessons = 0;
  let completedStageLessons = 0;
  activeCourse.units.forEach((u) => {
    u.lessons.forEach((l) => {
      totalStageLessons++;
      if (progress[l.id]?.completed) {
        completedStageLessons++;
      }
    });
  });

  const stageProgressPct =
    totalStageLessons > 0 ? Math.round((completedStageLessons / totalStageLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-on-surface selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <Navbar />

      <PageTransition className="mx-auto max-w-6xl px-4 py-8 sm:px-6 w-full flex-1">
        {/* Top View Selector Tabs */}
        <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('gateway')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'gateway'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-white border border-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-base">lock_open</span>
              Sector Gateway
            </button>
            <button
              onClick={() => setActiveTab('syllabus')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-headline text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'syllabus'
                  ? 'btn-tactile-primary text-white shadow-tactile-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-white border border-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-base">account_tree</span>
              Complete Stage Syllabus
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 font-metric text-xs text-secondary font-bold">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            TELEMETRY ONLINE • PROTOCOL v2.4
          </div>
        </div>

        {/* Hero Header matching Stitch Screen 4 */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="font-headline text-3xl sm:text-5xl font-black text-white uppercase tracking-tight flex items-baseline flex-wrap gap-2">
              Quantum Conduit{' '}
              <span className="relative inline-block text-primary decoration-wavy underline decoration-secondary">
                Unlocked
              </span>
            </h1>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant max-w-2xl mt-2 leading-relaxed">
              Encryption barrier dissolved. Neural pathways cleared for bracket matrix navigation. The system has calibrated your keystroke telemetry for high-speed syntax execution.
            </p>
          </div>

          {/* World Progression Box */}
          <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 min-w-[280px] shadow-lg">
            <div className="flex items-center justify-between font-metric text-[11px] font-bold mb-2">
              <span className="text-on-surface-variant uppercase tracking-wider">
                STAGE {selectedStage} PROGRESSION
              </span>
              <span className="text-secondary text-base font-black">
                {stageProgressPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(78,222,163,0.5)]"
                style={{ width: `${Math.max(12, stageProgressPct)}%` }}
              />
            </div>
            <div className="flex justify-between font-metric text-[9px] uppercase tracking-wider text-on-surface-variant mt-2 font-bold">
              <span>{completedStageLessons} CLEARED</span>
              <span className="text-tertiary">NEXT: BOSS GATEWAY</span>
            </div>
          </div>
        </div>

        {activeTab === 'gateway' ? (
          <>
            {/* Main Two-Column Gateway Bento matching Screenshot 4 */}
            <ScrollReveal direction="up" className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
              {/* Left Column: Cyber Tree Telemetry (Zig-Zag Pathway) */}
              <div className="lg:col-span-5 bg-[#121726] border border-white/10 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center justify-between font-metric text-[10px] font-bold text-on-surface-variant uppercase mb-6">
                    <span className="flex items-center gap-1.5 text-primary">
                      <span className="material-symbols-outlined text-sm">hub</span>
                      CYBER TREE TELEMETRY
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-secondary">
                      ZIG-ZAG PATHWAY
                    </span>
                  </div>

                  {/* Vertical Node Pathway */}
                  <div className="relative flex flex-col items-center gap-6 my-2">
                    {/* Conduits background line */}
                    <div className="absolute top-8 bottom-8 left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-secondary/40 via-primary/50 to-white/10 pointer-events-none" />

                    {/* Node 1: Home Row */}
                    <div className="w-full flex items-center gap-3 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-secondary text-slate-950 flex flex-col items-center justify-center font-metric font-black shadow-[0_0_15px_rgba(78,222,163,0.4)] shrink-0">
                        <span className="material-symbols-outlined text-xl">check</span>
                        <span className="text-[9px]">★ 3</span>
                      </div>
                      <div className="bg-black/50 border border-secondary/30 rounded-xl p-2.5 flex-1">
                        <span className="font-metric text-[10px] font-bold text-secondary uppercase block">
                          SECTOR 21
                        </span>
                        <h4 className="font-headline text-xs font-bold text-white">Home Row Haven</h4>
                        <span className="font-metric text-[10px] text-on-surface-variant">98 WPM • 100% ACC</span>
                      </div>
                    </div>

                    {/* Node 2: Shift Key */}
                    <div className="w-full flex items-center gap-3 flex-row-reverse relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-secondary text-slate-950 flex flex-col items-center justify-center font-metric font-black shadow-[0_0_15px_rgba(78,222,163,0.4)] shrink-0">
                        <span className="material-symbols-outlined text-xl">check</span>
                        <span className="text-[9px]">★ 3</span>
                      </div>
                      <div className="bg-black/50 border border-secondary/30 rounded-xl p-2.5 flex-1 text-right">
                        <span className="font-metric text-[10px] font-bold text-secondary uppercase block">
                          SECTOR 22
                        </span>
                        <h4 className="font-headline text-xs font-bold text-white">Shift Key Blitz</h4>
                        <span className="font-metric text-[10px] text-on-surface-variant">94 WPM • 99% ACC</span>
                      </div>
                    </div>

                    {/* Node 3: Number Row Overclock */}
                    <div className="w-full flex items-center gap-3 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-secondary text-slate-950 flex flex-col items-center justify-center font-metric font-black shadow-[0_0_15px_rgba(78,222,163,0.4)] shrink-0">
                        <span className="material-symbols-outlined text-xl">check</span>
                        <span className="text-[9px]">★ 3</span>
                      </div>
                      <div className="bg-black/50 border border-secondary/30 rounded-xl p-2.5 flex-1">
                        <span className="font-metric text-[10px] font-bold text-secondary uppercase block">
                          SECTOR 23
                        </span>
                        <h4 className="font-headline text-xs font-bold text-white">Number Row Overclock</h4>
                        <span className="font-metric text-[10px] text-on-surface-variant">91 WPM • 98% ACC</span>
                      </div>
                    </div>

                    {/* Node 4: Active Unlocking Gateway Node with Image */}
                    <div className="w-full relative z-10 flex flex-col items-center my-2">
                      <Link
                        href={nextLesson ? `/learn/${nextLesson.id}` : '#'}
                        className="group relative flex flex-col items-center justify-center w-full max-w-[280px] p-4 rounded-3xl bg-gradient-to-b from-[#1b2238] via-[#101524] to-[#0c0f1a] border-2 border-primary shadow-[0_0_30px_rgba(128,131,255,0.4)] hover:scale-105 transition-all duration-300"
                      >
                        <div className="relative w-20 h-20 mb-2">
                          <Image
                            src="/assets/cyber/unlocking-node.png"
                            alt="Unlocking Cyber Padlock Portal"
                            fill
                            className="object-contain drop-shadow-[0_0_15px_rgba(128,131,255,0.7)] group-hover:rotate-6 transition-transform duration-300"
                            priority
                          />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/40 font-metric text-[10px] font-bold text-primary uppercase tracking-widest mb-1">
                          NOW OPEN
                        </span>
                        <span className="font-headline text-sm font-black text-white uppercase text-center">
                          SECTOR 25 ACTIVE
                        </span>
                      </Link>
                    </div>

                    {/* Node 5: Locked Node */}
                    <div className="w-full flex items-center gap-3 opacity-60 relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-black/60 border border-white/10 text-on-surface-variant flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">lock</span>
                      </div>
                      <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 flex-1">
                        <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase block">
                          SECTOR 26 (LOCKED)
                        </span>
                        <h4 className="font-headline text-xs font-bold text-white">CamelCase Hyperdrive</h4>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Mission Designation Card */}
              <div className="lg:col-span-7 bg-[#121726] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                <div>
                  {/* Top Tags */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-secondary/15 border border-secondary/40 font-metric text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">lock_open</span>
                      NEW SECTOR AVAILABLE
                    </span>
                    <div className="flex items-center gap-3 font-metric text-[11px]">
                      <span className="text-tertiary flex items-center gap-1 font-bold">
                        <span className="material-symbols-outlined text-sm">timer</span>
                        EST. 6 MINS
                      </span>
                      <span className="text-primary font-bold">TIER: ADVANCED</span>
                    </div>
                  </div>

                  {/* Main Title & Key Delimiters */}
                  <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block mb-1">
                    MISSION DESIGNATION
                  </span>
                  <h2 className="font-headline text-2xl sm:text-3xl font-black text-white uppercase tracking-tight mb-3">
                    Sector 25: Quantum Punctuation & Brackets
                  </h2>

                  {/* Key preview chips */}
                  <div className="flex flex-wrap items-center gap-2 mb-6">
                    {['{ }', '[ ]', '< >', '; / ~'].map((sym) => (
                      <span
                        key={sym}
                        className="px-3 py-1 rounded-lg bg-black/60 border border-white/10 font-mono text-xs font-bold text-primary shadow-inner"
                      >
                        {sym}
                      </span>
                    ))}
                    <span className="font-metric text-xs text-on-surface-variant font-bold ml-1">
                      Symbols synthesis protocol
                    </span>
                  </div>

                  {/* Two Sub-cards: Primary Directive & Syllabus */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    {/* Primary Directive */}
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-4">
                      <span className="font-metric text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <span className="material-symbols-outlined text-sm">track_changes</span>
                        PRIMARY DIRECTIVE
                      </span>
                      <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                        Maintain sustained cadence over <strong className="text-secondary font-bold">85 WPM</strong> while interweaving complex bracket delimiters and nested arrays without breaking flow.
                      </p>
                    </div>

                    {/* Module Syllabus */}
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-4">
                      <span className="font-metric text-[10px] font-bold text-tertiary uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <span className="material-symbols-outlined text-sm">list_alt</span>
                        MODULE SYLLABUS
                      </span>
                      <ul className="space-y-1.5 font-metric text-xs">
                        <li className="flex items-center justify-between text-white">
                          <span>1. Curly Bracket Anchors</span>
                          <span className="text-secondary text-[10px] font-bold bg-secondary/15 px-2 py-0.5 rounded">
                            READY
                          </span>
                        </li>
                        <li className="flex items-center justify-between text-on-surface-variant">
                          <span>2. Square Index Matrix</span>
                          <span className="text-on-surface-variant text-[10px] uppercase">QUEUED</span>
                        </li>
                        <li className="flex items-center justify-between text-on-surface-variant">
                          <span>3. Arrow Function Duels</span>
                          <span className="text-on-surface-variant text-[10px] uppercase">QUEUED</span>
                        </li>
                        <li className="flex items-center justify-between text-on-surface-variant">
                          <span>4. Full Syntax Gauntlet</span>
                          <span className="text-tertiary text-[10px] uppercase font-bold">FINAL</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Projected Reward Loot */}
                  <div className="bg-[#171c2b] border border-white/10 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
                        PROJECTED REWARD LOOT
                      </span>
                      <p className="font-body text-xs text-on-surface-variant">
                        Awarded upon maintaining &gt;95% accuracy baseline
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-tertiary/15 border border-tertiary/30 font-metric text-xs font-bold text-tertiary">
                        ★ 3 STARS
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-secondary/15 border border-secondary/30 font-metric text-xs font-bold text-secondary">
                        💎 +60 BITS
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-primary/15 border border-primary/30 font-metric text-xs font-bold text-primary">
                        ⚡ +400 XP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Big Action CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <TactileButton
                    variant="success"
                    size="lg"
                    onClick={() => {
                      if (nextLesson) router.push(`/learn/${nextLesson.id}`);
                    }}
                    icon={<span className="material-symbols-outlined text-xl">rocket_launch</span>}
                    className="w-full sm:flex-1 justify-center uppercase font-black tracking-wider text-slate-950"
                  >
                    START SECTOR 25 NOW -&gt;
                  </TactileButton>

                  <TactileButton
                    variant="dark"
                    size="lg"
                    onClick={() => setActiveTab('syllabus')}
                    icon={<span className="material-symbols-outlined text-lg">history</span>}
                    className="w-full sm:w-auto justify-center"
                  >
                    Practice Earlier
                  </TactileButton>
                </div>
              </div>
            </ScrollReveal>

            {/* Bottom 3 Booster Cards & Calibration Tip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">keyboard_arrow_up</span>
                </div>
                <div>
                  <span className="font-metric text-[10px] font-bold text-primary uppercase block">
                    CADENCE BOOST
                  </span>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">
                    Pinky finger accuracy increased +14% since Sector 20.
                  </p>
                </div>
              </div>

              <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-tertiary/15 text-tertiary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">military_tech</span>
                </div>
                <div>
                  <span className="font-metric text-[10px] font-bold text-tertiary uppercase block">
                    MASTERY BADGE
                  </span>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">
                    Unlocks “Bracket Sovereign” upon complete sector run.
                  </p>
                </div>
              </div>

              <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">bolt</span>
                </div>
                <div>
                  <span className="font-metric text-[10px] font-bold text-secondary uppercase block">
                    COMBO MULTIPLIER
                  </span>
                  <p className="font-body text-xs text-on-surface-variant mt-0.5">
                    Current active streak retains 1.5x XP rate for 36 hrs.
                  </p>
                </div>
              </div>
            </div>

            {/* Telemetry Calibration Tip Bar */}
            <div className="bg-[#121726] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-primary font-mono text-xs">
                  ⌨️
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-headline text-xs font-bold text-white">Telemetry Calibration Tip</span>
                    <span className="font-metric text-[9px] uppercase tracking-wider text-secondary bg-secondary/15 px-2 py-0.5 rounded font-bold">
                      NEURAL FEED
                    </span>
                  </div>
                  <p className="font-body text-xs text-on-surface-variant">
                    Place right ring fingers anchored lightly on the semicolon key before striking curly brackets to minimize micro-stutter latency.
                  </p>
                </div>
              </div>
              <div className="font-metric text-right shrink-0">
                <span className="text-secondary font-black text-base">0.08s</span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block font-bold">
                  AVG KEY RETURN
                </span>
              </div>
            </div>
          </>
        ) : (
          /* Comprehensive Syllabus View with Stage Tabs */
          <div>
            <div className="mb-6 overflow-x-auto pb-2 scrollbar-none">
              <div className="flex gap-2 min-w-max">
                {LEARNING_STAGES.map((stg) => {
                  const isSelected = stg.stageNumber === selectedStage;
                  const isUnlocked = profile.total_xp >= stg.requiredXpToUnlock;

                  return (
                    <button
                      key={stg.stageNumber}
                      onClick={() => setSelectedStage(stg.stageNumber)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline font-bold text-xs uppercase tracking-wider transition-all ${
                        isSelected
                          ? 'btn-tactile-primary text-white shadow-tactile-primary'
                          : isUnlocked
                          ? 'bg-surface-container-low border border-white/10 text-on-surface hover:bg-surface-container'
                          : 'bg-surface-container-lowest border border-white/5 text-outline-cyber opacity-60'
                      }`}
                    >
                      <span className="material-symbols-outlined text-base">
                        {stg.stageNumber === 1
                          ? 'home'
                          : stg.stageNumber === 2
                          ? 'arrow_upward'
                          : stg.stageNumber === 3
                          ? 'tag'
                          : stg.stageNumber === 4
                          ? 'code'
                          : 'sports_esports'}
                      </span>
                      <span>{stg.title}</span>
                      {!isUnlocked && (
                        <span className="material-symbols-outlined text-xs text-outline-cyber">lock</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Units list */}
            <div className="space-y-6">
              {activeCourse.units.map((unit) => (
                <div key={unit.id} className="bg-[#121726] border border-white/10 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                    <div>
                      <span className="font-metric text-[10px] uppercase font-bold text-primary">
                        UNIT {unit.position}
                      </span>
                      <h3 className="font-headline text-base font-bold text-white uppercase">{unit.title}</h3>
                      <p className="font-body text-xs text-on-surface-variant mt-0.5">{unit.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {unit.lessons.map((lesson, lIdx) => {
                      const prog = progress[lesson.id];
                      const isCompleted = prog?.completed;
                      let isUnlocked = isStageUnlocked;
                      if (isUnlocked && lIdx > 0) {
                        const prevLesson = unit.lessons[lIdx - 1];
                        isUnlocked = !!progress[prevLesson.id]?.completed;
                      }

                      return (
                        <div
                          key={lesson.id}
                          className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                            isCompleted
                              ? 'bg-secondary/10 border-secondary/30'
                              : isUnlocked
                              ? 'bg-primary/10 border-primary/30'
                              : 'bg-black/30 border-white/5 opacity-60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-metric text-[10px] font-bold text-on-surface-variant uppercase">
                                MODULE #{lesson.position}
                              </span>
                              {isCompleted ? (
                                <span className="material-symbols-outlined text-secondary text-base">check_circle</span>
                              ) : isUnlocked ? (
                                <span className="material-symbols-outlined text-primary text-base">play_circle</span>
                              ) : (
                                <span className="material-symbols-outlined text-on-surface-variant text-base">lock</span>
                              )}
                            </div>
                            <h4 className="font-headline text-xs font-bold text-white mb-1">{lesson.title}</h4>
                            <span className="font-metric text-[10px] text-on-surface-variant block">
                              Target: {lesson.min_wpm || 20} WPM • {lesson.min_accuracy || 90}% Acc
                            </span>
                          </div>

                          <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between">
                            {isCompleted ? (
                              <span className="font-metric text-[10px] font-bold text-secondary">
                                ★ {prog.best_wpm} WPM
                              </span>
                            ) : isUnlocked ? (
                              <span className="font-metric text-[10px] font-bold text-primary">UNLOCKED</span>
                            ) : (
                              <span className="font-metric text-[10px] text-on-surface-variant">LOCKED</span>
                            )}

                            {isUnlocked ? (
                              <Link
                                href={`/learn/${lesson.id}`}
                                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-headline text-[10px] font-bold text-white uppercase transition-colors"
                              >
                                {isCompleted ? 'Replay' : 'Enter'}
                              </Link>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <BackToTop />
      </PageTransition>

      <Footer />
    </div>
  );
}
