"use client";

import { useEffect, useRef } from 'react';

export default function FilmGrain() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { innerWidth: w, innerHeight: h } = window;
      const targetW = Math.floor(w * 0.5); // render half-res for cheap noise
      const targetH = Math.floor(h * 0.5);
      canvas.width = Math.max(2, targetW);
      canvas.height = Math.max(2, targetH);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let raf = 0;
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const imageData = ctx.createImageData(w, h);
      const data = imageData.data;

      // Monochrome noise with slight bluish tint
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v * 0.9;      // R
        data[i + 1] = v * 0.95; // G
        data[i + 2] = v;        // B
        data[i + 3] = 18;       // alpha ~ 7%
      }
      ctx.putImageData(imageData, 0, 0);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', mixBlendMode: 'soft-light' }}
        aria-hidden="true"
      />
      <div
        aria-hidden
        style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 3px)',
          mixBlendMode: 'overlay'
        }}
      />
    </div>
  );
}
