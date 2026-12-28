import { useEffect, useRef } from 'react';

const PALETTE = {
  particle: '226, 232, 240',
  glow: '125, 211, 252',
  line: '203, 213, 225',
  ring: '56, 189, 248',
  lineAlpha: 0.28,
};

const MAX_EXTRA_PARTICLES = 54;
const LINK_DISTANCE = 155;
const MOUSE_RADIUS = 190;

export const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let animId = null;
    let baseCount = 68;
    let tick = 0;
    const particles = [];
    const ripples = [];
    const mouse = { x: null, y: null, smoothX: null, smoothY: null, active: false };

    const createParticle = (x, y, burst = false) => {
      const speed = burst ? 1.8 + Math.random() * 2.5 : 0.18 + Math.random() * 0.35;
      const angle = Math.random() * Math.PI * 2;
      return {
        x: x ?? Math.random() * width,
        y: y ?? Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: burst ? 2.0 + Math.random() * 1.8 : 1.1 + Math.random() * 1.6,
        alpha: 0.55 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.018 + Math.random() * 0.025,
        burst,
        life: burst ? 1 : null,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = width * height;
      baseCount =
        width < 640
          ? 32
          : width < 1024
          ? 56
          : Math.min(105, Math.max(68, Math.floor(area / 17000)));

      while (particles.length < baseCount) {
        particles.push(createParticle());
      }
      if (particles.length > baseCount + MAX_EXTRA_PARTICLES) {
        particles.length = baseCount + MAX_EXTRA_PARTICLES;
      }
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (mouse.smoothX === null) {
        mouse.smoothX = e.clientX;
        mouse.smoothY = e.clientY;
      }
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleClick = (e) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 95,
        life: 1,
      });

      const spawn = 8;
      for (let i = 0; i < spawn; i += 1) {
        if (particles.length >= baseCount + MAX_EXTRA_PARTICLES) {
          const burstIdx = particles.findIndex((p) => p.burst);
          if (burstIdx !== -1) particles.splice(burstIdx, 1);
          else break;
        }
        particles.push(createParticle(e.clientX, e.clientY, true));
      }
    };

    const drawGlowDot = (x, y, radius, pRgb, gRgb, alpha) => {
      const outerR = radius * 3.8;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, outerR);
      grad.addColorStop(0, `rgba(${gRgb}, ${(alpha * 0.65).toFixed(3)})`);
      grad.addColorStop(0.4, `rgba(${pRgb}, ${(alpha * 0.25).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${gRgb}, 0)`);

      ctx.beginPath();
      ctx.arc(x, y, outerR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pRgb}, ${Math.min(1, alpha + 0.1).toFixed(3)})`;
      ctx.fill();
    };

    const step = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);
      const { particle: pRgb, glow: gRgb, line: lRgb, ring: rRgb, lineAlpha } = PALETTE;

      if (mouse.active && mouse.x !== null && mouse.y !== null) {
        mouse.smoothX += (mouse.x - mouse.smoothX) * 0.14;
        mouse.smoothY += (mouse.y - mouse.smoothY) * 0.14;
      }

      // Click shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * 0.09 + 1.1;
        rp.life -= 0.025;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rRgb}, ${(rp.life * 0.5).toFixed(3)})`;
        ctx.lineWidth = 1.4 * rp.life + 0.4;
        ctx.stroke();
      }

      // Update positions
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.burst) {
          p.vx *= 0.975;
          p.vy *= 0.975;
          p.life -= 0.008;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
        }

        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        if (mouse.active && mouse.smoothX !== null && mouse.smoothY !== null) {
          const dx = p.x - mouse.smoothX;
          const dy = p.y - mouse.smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist < MOUSE_RADIUS && dist > 1) {
            const force = ((MOUSE_RADIUS - dist) / MOUSE_RADIUS) * 0.022;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            const speed = Math.hypot(p.vx, p.vy);
            if (speed > 2 && !p.burst) {
              p.vx = (p.vx / speed) * 2;
              p.vy = (p.vy / speed) * 2;
            }
          }
        }
      }

      // Crisp geometric constellation lines
      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const aFade = a.burst ? a.life : 1;

        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < LINK_DISTANCE) {
            const opacity =
              (1 - dist / LINK_DISTANCE) * lineAlpha * Math.min(aFade, b.burst ? b.life : 1);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${lRgb}, ${opacity.toFixed(3)})`;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (mouse.active && mouse.smoothX !== null && mouse.smoothY !== null) {
          const mdx = a.x - mouse.smoothX;
          const mdy = a.y - mouse.smoothY;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < MOUSE_RADIUS) {
            const opacity = (1 - mdist / MOUSE_RADIUS) * 0.45 * aFade;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${gRgb}, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.smoothX, mouse.smoothY);
            ctx.stroke();
            ctx.lineWidth = 0.75;
          }
        }
      }

      // Crisp glowing nodes
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const pulse = 0.8 + 0.2 * Math.sin(tick * p.pulseSpeed + p.phase);
        const alpha = p.alpha * pulse * (p.burst ? p.life : 1);
        drawGlowDot(p.x, p.y, p.radius, pRgb, gRgb, alpha);
      }

      animId = window.requestAnimationFrame(step);
    };

    resize();
    step();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseout', handleMouseLeave);
    window.addEventListener('click', handleClick);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
};
