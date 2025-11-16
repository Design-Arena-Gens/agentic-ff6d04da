"use client";

import { useEffect, useMemo, useRef } from 'react';

type Props = { triggerSignal: number };

type SpeedLine = {
  angle: number; // radians
  distance: number;
  width: number;
  speed: number;
  brightness: number;
};

export default function ActionCanvas({ triggerSignal }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const powerUpUntilRef = useRef<number>(0);
  const devicePixelRatioRef = useRef<number>(1);

  const lines = useMemo<SpeedLine[]>(() => {
    const arr: SpeedLine[] = [];
    const count = 240; // dense but efficient
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random();
      const width = 0.5 + Math.random() * 2.0;
      const speed = 0.3 + Math.random() * 1.7; // relative units
      const brightness = 0.6 + Math.random() * 0.4;
      arr.push({ angle, distance, width, speed, brightness });
    }
    return arr;
  }, []);

  useEffect(() => {
    powerUpUntilRef.current = performance.now() + 1200; // 1.2s burst
  }, [triggerSignal]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      devicePixelRatioRef.current = dpr;
      const { innerWidth: w, innerHeight: h } = window;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let raf = 0;
    let lastT = performance.now();

    const render = (t: number) => {
      const dt = Math.min(0.05, (t - lastT) / 1000);
      lastT = t;

      const dpr = devicePixelRatioRef.current;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.6; // hero slightly below center for dramatic angle
      const maxR = Math.hypot(cx, cy);

      // Background with slight radial tint
      const bg = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR);
      bg.addColorStop(0, '#0d0d0d');
      bg.addColorStop(1, '#060606');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Parameters
      const now = t;
      const powering = now < powerUpUntilRef.current;
      const speedBoost = powering ? 2.5 : 1.0;
      const lineLenBase = powering ? 0.9 : 0.7;

      // Screen shake
      const shakeMag = powering ? 10 * dpr : 2 * dpr;
      const shakeX = (Math.random() * 2 - 1) * shakeMag;
      const shakeY = (Math.random() * 2 - 1) * shakeMag;
      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Energy aura glow
      for (let i = 0; i < 3; i++) {
        const radius = (Math.sin(now * 0.005 + i) * 0.02 + 0.18 + i * 0.05) * Math.min(w, h);
        ctx.beginPath();
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
        grad.addColorStop(0, 'rgba(120,247,255,0.28)');
        grad.addColorStop(1, 'rgba(120,247,255,0.00)');
        ctx.fillStyle = grad;
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Radial speed lines
      ctx.lineCap = 'round';
      for (let i = 0; i < lines.length; i++) {
        const L = lines[i];
        L.distance += dt * L.speed * speedBoost;
        if (L.distance > 1.2) L.distance -= 1.2;

        const len = (lineLenBase + L.brightness * 0.2) * maxR * 0.25;
        const sx = cx + Math.cos(L.angle) * (L.distance * maxR);
        const sy = cy + Math.sin(L.angle) * (L.distance * maxR);
        const ex = sx + Math.cos(L.angle) * len;
        const ey = sy + Math.sin(L.angle) * len;

        ctx.strokeStyle = `rgba(255,255,255,${0.6 * L.brightness})`;
        ctx.lineWidth = Math.max(1, L.width * dpr);
        ctx.shadowColor = powering ? 'rgba(255,236,61,0.6)' : 'rgba(255,255,255,0.25)';
        ctx.shadowBlur = powering ? 24 * dpr : 8 * dpr;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }

      // Flash during power-up
      if (powering) {
        ctx.fillStyle = 'rgba(255,236,61,0.04)';
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
    };
  }, [lines]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0 }}
      aria-hidden="true"
    />
  );
}
