'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface CyberVideoHeroProps {
  className?: string;
  posterSrc?: string;
  title?: string;
  subtitle?: string;
  showControls?: boolean;
}

export function CyberVideoHero({
  className = '',
  posterSrc = '/assets/cyber/rank-s-plus.png',
  title,
  subtitle,
  showControls = true,
}: CyberVideoHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Lazy load using IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInView(entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  // Generative Cyber Particle Video Engine (Runs at 60fps GPU-accelerated)
  useEffect(() => {
    if (!isInView || !isPlaying || shouldReduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle nodes for cyber mesh
    const particleCount = Math.min(35, Math.floor(width / 30));
    const particles: { x: number; y: number; vx: number; vy: number; radius: number; color: string }[] = [];
    const colors = ['rgba(192, 193, 255, 0.6)', 'rgba(78, 222, 163, 0.5)', 'rgba(255, 185, 95, 0.4)'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    setIsLoaded(true);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint cyber grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and draw particles
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Connect nearby nodes
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(128, 131, 255, ${(1 - dist / 110) * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isInView, isPlaying, shouldReduceMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-[#090d16] ${className}`}
    >
      {/* Background Generative Video Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-700 ${
          isLoaded && isPlaying && !shouldReduceMotion ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Poster Image fallback while loading or when motion is reduced */}
      {(!isLoaded || shouldReduceMotion) && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-sm transition-opacity duration-500"
          style={{ backgroundImage: `url(${posterSrc})` }}
        />
      )}

      {/* Radial Vignette & Neon Underglow */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent pointer-events-none" />
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />

      {/* Content overlay */}
      {(title || subtitle) && (
        <div className="relative z-10 p-6 sm:p-8">
          {title && (
            <h3 className="font-headline text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="font-body text-xs sm:text-sm text-on-surface-variant max-w-xl mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Video Play/Pause & Telemetry Controls */}
      {showControls && (
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
          <span className="font-metric text-[9px] uppercase tracking-widest text-secondary font-bold bg-black/60 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md hidden sm:inline-flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-secondary animate-pulse' : 'bg-red-400'}`} />
            {isPlaying ? '60FPS TELEMETRY' : 'PAUSED'}
          </span>

          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause background video' : 'Play background video'}
            className="w-8 h-8 rounded-xl bg-black/70 border border-white/15 text-white flex items-center justify-center hover:border-primary/50 hover:bg-black/90 transition-colors backdrop-blur-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
