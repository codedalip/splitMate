import React, { useEffect, useRef } from 'react';
import { CHAINS } from './chainsData';

export const DeepBookCanvas = ({ className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const REF_W = 1440;
    const REF_H = 842;
    const NC = CHAINS.length;

    const CFG = {
      omega: 0.75, // flow speed
      bn: 10, // number of active blue pulses
      bl: 1.8, // lifetime of pulses
      fadeRatio: 0, // Clean canvas, blur vignettes handled with smooth backdrop-blur in CSS
      shRatio: 26 / REF_W, // matches ~26px tick height
      dashColor: 'rgba(115, 126, 138, 0.82)', // Defined cool grey #737e8a
      blueColor: '#1E6EF3', // Exact electric blue #1E6EF3 (RGB: 30, 110, 243)
      brightBlue: '#1E6EF3',
    };

    const STROKE_STOPS = [
      { w: 375, sw: 2.2 },
      { w: 1440, sw: 3.5 },
      { w: 2560, sw: 6.0 },
    ];

    const getStrokeWidth = (w) => {
      if (w <= STROKE_STOPS[0].w) return STROKE_STOPS[0].sw;
      if (w >= STROKE_STOPS[STROKE_STOPS.length - 1].w) {
        return STROKE_STOPS[STROKE_STOPS.length - 1].sw;
      }
      for (let i = 0; i < STROKE_STOPS.length - 1; i++) {
        const a = STROKE_STOPS[i];
        const b = STROKE_STOPS[i + 1];
        if (w >= a.w && w <= b.w) {
          const t = (w - a.w) / (b.w - a.w);
          return a.sw + (b.sw - a.sw) * t;
        }
      }
      return STROKE_STOPS[1].sw;
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    let SCALE = 1;
    let SH = 20;
    let SW = 3.5;
    let offX = 0;
    let offY = 0;

    let mouseX = -9999;
    let mouseY = -9999;

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      SCALE = Math.max(W / REF_W, H / REF_H);
      SH = SCALE * REF_W * CFG.shRatio;
      SW = getStrokeWidth(W);
      offX = (W - REF_W * SCALE) / 2;
      offY = (H - REF_H * SCALE) / 2;
    };

    resize();

    let phase = 0;
    let lastTime = performance.now();
    let blues = [];
    let seeded = false;
    let animId = null;

    const spawnBlue = (now) => {
      let tries = 0;
      while (tries < 35) {
        const ci = (Math.random() * NC) | 0;
        const T = CHAINS[ci].length;
        const slot = (Math.random() * T) | 0;
        let inUse = false;
        for (let k = 0; k < blues.length; k++) {
          if (blues[k].ci === ci && Math.abs(blues[k].slot - slot) < 2) {
            inUse = true;
            break;
          }
        }
        if (!inUse) {
          blues.push({
            ci,
            slot,
            birth: now,
            life: CFG.bl * (0.8 + Math.random() * 0.5),
          });
          return true;
        }
        tries++;
      }
      return false;
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const draw = (now) => {
      const t = now / 1000;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      phase += CFG.omega * dt;

      // Clear with pitch black canvas matching screenshot #000000
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      // Thicker circular moving tick lines as requested (~3.8px - 4.5px)
      ctx.lineWidth = Math.min(4.6, Math.max(3.6, SW * 1.15));
      ctx.lineCap = 'butt'; // Crisp flat rectangular tick ends from screenshot

      const half = SH / 2;
      const limX1 = -half - 4;
      const limX2 = W + half + 4;
      const limY1 = -half - 4;
      const limY2 = H + half + 4;

      if (!seeded) {
        for (let i = 0; i < CFG.bn; i++) spawnBlue(t);
        seeded = true;
      }

      const nextBlues = [];
      for (let k = 0; k < blues.length; k++) {
        if (t - blues[k].birth < blues[k].life) nextBlues.push(blues[k]);
      }
      blues = nextBlues;
      while (blues.length < CFG.bn) {
        if (!spawnBlue(t)) break;
      }

      const blueKeys = new Set();
      for (let k = 0; k < blues.length; k++) {
        blueKeys.add(blues[k].ci * 1000 + blues[k].slot);
      }

      // Draw standard muted background dashes
      ctx.strokeStyle = CFG.dashColor;
      ctx.beginPath();
      for (let ci = 0; ci < NC; ci++) {
        const chain = CHAINS[ci];
        const T = chain.length;
        if (T < 2) continue;
        for (let i = 0; i < T; i++) {
          let dp = (phase + i) % T;
          if (dp < 0) dp += T;
          const si = dp | 0;
          if (si === T - 1) continue;
          const sf = dp - si;
          const a = chain[si];
          const b = chain[si + 1];
          const fx = a[0] + (b[0] - a[0]) * sf;
          const fy = a[1] + (b[1] - a[1]) * sf;
          const x = fx * SCALE + offX;
          const y = fy * SCALE + offY;
          if (x < limX1 || x > limX2 || y < limY1 || y > limY2) continue;
          if (blueKeys.has(ci * 1000 + i)) continue;

          // Check if near mouse cursor
          const distToMouse = Math.hypot(x - mouseX, y - mouseY);
          if (distToMouse < 90) continue; // draw in mouse pass

          ctx.moveTo(x, y - half);
          ctx.lineTo(x, y + half);
        }
      }
      ctx.stroke();

      // Draw reactive mouse highlight dashes
      if (mouseX > 0 && mouseY > 0) {
        ctx.strokeStyle = '#1E6EF3';
        ctx.beginPath();
        for (let ci = 0; ci < NC; ci++) {
          const chain = CHAINS[ci];
          const T = chain.length;
          if (T < 2) continue;
          for (let i = 0; i < T; i++) {
            let dp = (phase + i) % T;
            if (dp < 0) dp += T;
            const si = dp | 0;
            if (si === T - 1) continue;
            const sf = dp - si;
            const a = chain[si];
            const b = chain[si + 1];
            const fx = a[0] + (b[0] - a[0]) * sf;
            const fy = a[1] + (b[1] - a[1]) * sf;
            const x = fx * SCALE + offX;
            const y = fy * SCALE + offY;
            if (x < limX1 || x > limX2 || y < limY1 || y > limY2) continue;

            const dist = Math.hypot(x - mouseX, y - mouseY);
            if (dist < 90) {
              ctx.moveTo(x, y - half * 1.2);
              ctx.lineTo(x, y + half * 1.2);
            }
          }
        }
        ctx.stroke();
      }

      // Draw crisp solid blue dashes matching screenshot #1E6EF3 (thicker & bolder)
      ctx.lineWidth = Math.min(5.0, Math.max(3.8, SW * 1.25));
      ctx.strokeStyle = '#1E6EF3';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      for (let k = 0; k < blues.length; k++) {
        const b = blues[k];
        const chain = CHAINS[b.ci];
        const T = chain.length;
        if (T < 2) continue;
        let dp = (phase + b.slot) % T;
        if (dp < 0) dp += T;
        const si = dp | 0;
        if (si === T - 1) continue;
        const sf = dp - si;
        const aa = chain[si];
        const bb = chain[si + 1];
        const fx = aa[0] + (bb[0] - aa[0]) * sf;
        const fy = aa[1] + (bb[1] - aa[1]) * sf;
        const x = fx * SCALE + offX;
        const y = fy * SCALE + offY;
        if (x < limX1 || x > limX2 || y < limY1 || y > limY2) continue;
        ctx.moveTo(x, y - half);
        ctx.lineTo(x, y + half);
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset shadow

      // Gradient fade overlays at top and bottom to seamlessly merge with the black page
      const fadeH = H * CFG.fadeRatio;
      if (fadeH > 0) {
        const gT = ctx.createLinearGradient(0, 0, 0, fadeH);
        gT.addColorStop(0, 'rgba(0, 0, 0, 1)');
        gT.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gT;
        ctx.fillRect(0, 0, W, fadeH);

        const gB = ctx.createLinearGradient(0, H - fadeH, 0, H);
        gB.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gB.addColorStop(1, 'rgba(0, 0, 0, 1)');
        ctx.fillStyle = gB;
        ctx.fillRect(0, H - fadeH, W, fadeH);
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 100);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
      style={{ display: 'block' }}
    />
  );
};
