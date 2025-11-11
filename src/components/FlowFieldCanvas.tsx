"use client";

import { useEffect, useRef } from "react";

export default function FlowFieldCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const raf = useRef<number>();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d", { alpha: true })!;
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => { mouse.current.x = e.clientX; mouse.current.y = e.clientY; };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove);

    // partículas/linhas
    const LINES = 120;
    const points: { x: number; y: number; life: number }[] = [];
    for (let i = 0; i < LINES; i++) {
      points.push({ x: Math.random() * w, y: Math.random() * h, life: Math.random() * 200 + 100 });
    }

    const draw = () => {
      ctx.fillStyle = "rgba(2,6,23,0.08)"; // limpa com rastro suave
      ctx.fillRect(0, 0, w, h);

      for (let p of points) {
        const dx = mouse.current.x - p.x;
        const dy = mouse.current.y - p.y;
        const dist = Math.hypot(dx, dy) + 0.0001;
        const angle = Math.atan2(dy, dx) + Math.cos(p.x * 0.002) * 0.2;

        // velocidade baseada no campo + atração ao rato
        const speed = 0.6 + Math.min(1.4, 140 / dist);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        p.x += vx; p.y += vy;
        ctx.lineTo(p.x, p.y);

        // cor em degradé (emerald -> cyan)
        const g = ctx.createLinearGradient(p.x, p.y, p.x + 60, p.y + 60);
        g.addColorStop(0, "rgba(16,185,129,0.25)");
        g.addColorStop(1, "rgba(14,165,233,0.18)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1;
        ctx.stroke();

        // reset ao sair/life
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
        p.life -= 1;
        if (p.life <= 0) {
          p.x = Math.random() * w; p.y = Math.random() * h; p.life = Math.random() * 200 + 100;
        }
      }

      // grão sutil
      ctx.fillStyle = "rgba(255,255,255,0.02)";
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        ctx.fillRect(x, y, 1, 1);
      }

      raf.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf.current!);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <canvas ref={ref} className="h-full w-full" />
      {/* véu/gradiente para dar depth */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_20%,rgba(16,185,129,.15),transparent_40%),radial-gradient(60%_50%_at_70%_80%,rgba(14,165,233,.12),transparent_50%)]" />
    </div>
  );
}
