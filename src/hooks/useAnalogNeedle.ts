import { useEffect, useRef, useState } from 'react';

/**
 * Real-time second-order spring-damper animation loop (requestAnimationFrame)
 * simulating a physical GBMK / PMMC analog meter needle with realistic inertia
 * and near-critical damping.
 */
export function useAnalogNeedle(
  target: number,
  options?: { wn?: number; zeta?: number; active?: boolean }
): number {
  const wn = options?.wn ?? 11.5;
  const zeta = options?.zeta ?? 0.72;
  const active = options?.active ?? true;

  const [value, setValue] = useState(target);
  const stateRef = useRef({ pos: target, vel: 0, target });

  useEffect(() => {
    stateRef.current.target = target;
  }, [target]);

  useEffect(() => {
    if (!active) {
      stateRef.current.pos = stateRef.current.target;
      stateRef.current.vel = 0;
      setValue(stateRef.current.target);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const s = stateRef.current;
      const err = s.pos - s.target;
      const acc = -wn * wn * err - 2 * zeta * wn * s.vel;
      s.vel += acc * dt;
      s.pos += s.vel * dt;

      // Clamp soft physical stops slightly past 0..1
      if (s.pos < -0.04) {
        s.pos = -0.04;
        s.vel = 0;
      } else if (s.pos > 1.06) {
        s.pos = 1.06;
        s.vel = 0;
      }

      if (Math.abs(s.pos - s.target) < 0.0008 && Math.abs(s.vel) < 0.002) {
        s.pos = s.target;
        s.vel = 0;
      }

      setValue(s.pos);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [wn, zeta, active]);

  return value;
}
