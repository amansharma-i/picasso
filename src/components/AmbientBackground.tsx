"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: "amber" | "violet" | "cream";
}

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(48, Math.max(20, Math.floor((width * height) / 36000)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -Math.random() * 0.18 - 0.04,
      alpha: Math.random() * 0.4 + 0.12,
      hue: i % 5 === 0 ? "amber" : i % 3 === 0 ? "violet" : "cream",
    }));

    const colorMap = {
      amber: "245, 166, 35",
      violet: "167, 139, 250",
      cream: "246, 242, 234",
    };

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colorMap[p.hue]}, ${p.alpha})`;
        ctx.fill();
      }
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07060b]"
    >
      {/* Warm amber aurora orb */}
      <div
        className="animate-aurora-a absolute -top-[18%] -left-[10%] h-[58vw] max-h-[760px] w-[58vw] max-w-[760px] rounded-full opacity-30 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(245,166,35,0.42) 0%, rgba(217,119,6,0.14) 45%, transparent 72%)",
        }}
      />
      {/* Violet aurora orb */}
      <div
        className="animate-aurora-b absolute -right-[12%] top-[18%] h-[56vw] max-h-[720px] w-[56vw] max-w-[720px] rounded-full opacity-28 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.45) 0%, rgba(88,28,135,0.18) 45%, transparent 74%)",
        }}
      />
      {/* Bottom ember glow */}
      <div
        className="absolute -bottom-[22%] left-[24%] h-[44vw] max-h-[560px] w-[52vw] max-w-[680px] rounded-full opacity-20 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(245,166,35,0.32) 0%, rgba(139,92,246,0.16) 50%, transparent 75%)",
        }}
      />
      {/* Subtle grain texture */}
      <div className="grain-overlay absolute inset-0 opacity-30" />
      {/* Floating ink dust canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
