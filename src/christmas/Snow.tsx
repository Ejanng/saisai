import { useEffect, useRef } from 'react';

type Spark = { x: number; y: number; vx: number; vy: number; life: number; size: number; color: string };
const SPARK_COLORS = ['#ffd27a', '#fff3cf', '#ffffff', '#ffb347'];

/** Falling snow. Each time `burst` goes up, gold and snow explode from the tree. */
export default function Snow({ burst }: { burst: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const reduced = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!burst || reduced.current) return;
    for (let i = 0; i < 190; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 460;
      sparks.current.push({
        x: innerWidth / 2, y: innerHeight * 0.42,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 120,
        life: 1.6 + Math.random() * 2, size: 1.5 + Math.random() * 4,
        color: SPARK_COLORS[i % SPARK_COLORS.length],
      });
    }
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, frame = 0, last = performance.now();
    let flakes: { x: number; y: number; r: number; v: number; phase: number }[] = [];

    const draw = (dt: number, t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += Math.sin(t / 1400 + f.phase) * 14 * dt;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        ctx.globalAlpha = 0.35 + f.r / 7;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
      }
      sparks.current = sparks.current.filter((s) => (s.life -= dt) > 0);
      for (const s of sparks.current) {
        s.vx *= 1 - 1.1 * dt; s.vy = s.vy * (1 - 1.1 * dt) + 90 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = Math.min(1, s.life); ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, 7); ctx.fill();
      }
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.min(170, Math.round((w * h) / 6500)) }, () => {
        const r = 0.8 + Math.random() * 2.8;
        return { x: Math.random() * w, y: Math.random() * h, r, v: 18 + r * 17, phase: Math.random() * 7 };
      });
      if (reduced.current) draw(0, 0);
    };
    const loop = (t: number) => {
      draw(Math.min(0.05, (t - last) / 1000), t);
      last = t;
      frame = requestAnimationFrame(loop);
    };
    resize();
    addEventListener('resize', resize);
    if (!reduced.current) frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50 size-full" aria-hidden />;
}
