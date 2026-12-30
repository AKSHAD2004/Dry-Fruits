import { useEffect, useRef } from 'react';

const RAISIN_SOURCES = [
  '/raisins/golden-1.webp',
  '/raisins/golden-2.webp',
  '/raisins/golden-3.webp',
  '/raisins/golden-4.webp',
  '/raisins/green-1.webp',
  '/raisins/green-2.webp',
  '/raisins/green-3.webp',
  '/raisins/green-4.webp',
  '/raisins/brown-1.webp',
  '/raisins/brown-2.webp',
  '/raisins/brown-3.webp',
  '/raisins/brown-4.webp',
  '/raisins/black-1.webp',
  '/raisins/black-2.webp',
  '/raisins/black-3.webp',
  '/raisins/black-4.webp',
];

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  alpha: number;
  imgIndex: number;
}

interface HeroRaisinCanvasProps {
  playing: boolean;
}

/**
 * Smooth 60fps canvas background rendering real photographic raisins
 * drifting gently across depth planes. Pauses cleanly when `playing` is false.
 */
export function HeroRaisinCanvas({ playing }: HeroRaisinCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    let lastTime = performance.now();

    const images: HTMLImageElement[] = RAISIN_SOURCES.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const createParticle = (randomY: boolean): Particle => {
      const isMobile = width < 640;
      // Depth factor 0..1 (far -> near)
      const depth = Math.random();
      const baseSize = isMobile ? 26 : 34;
      const size = baseSize + depth * (isMobile ? 28 : 42);
      return {
        x: Math.random() * (width + 80) - 40,
        y: randomY ? Math.random() * (height + 120) - 60 : -size - Math.random() * 80,
        size,
        speedY: 22 + depth * 38,
        speedX: (Math.random() - 0.5) * 10,
        swayAmp: 12 + depth * 18,
        swayFreq: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.55,
        alpha: 0.32 + depth * 0.55,
        imgIndex: Math.floor(Math.random() * images.length),
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 22 : width < 1024 ? 32 : 44;
      if (particles.length === 0) {
        particles = Array.from({ length: targetCount }, () => createParticle(true));
      } else if (particles.length < targetCount) {
        while (particles.length < targetCount) {
          particles.push(createParticle(true));
        }
      } else if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (playingRef.current) {
          p.y += p.speedY * dt;
          p.x += p.speedX * dt;
          p.phase += p.swayFreq * dt;
          p.rotation += p.rotSpeed * dt;

          if (p.y - p.size > height + 40) {
            particles[i] = createParticle(false);
            continue;
          }
          if (p.x < -p.size - 40) p.x = width + p.size;
          if (p.x > width + p.size + 40) p.x = -p.size;
        }

        const img = images[p.imgIndex];
        if (!img.complete || img.naturalWidth === 0) continue;

        const drawX = p.x + Math.sin(p.phase) * p.swayAmp;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(drawX, p.y);
        ctx.rotate(p.rotation);
        ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
