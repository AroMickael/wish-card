import React from 'react';
import { CARD_FINISH_MAP, CardFinishOption } from '../types/card';

export interface FrostBurst {
  id: number;
  particles: FrostParticle[];
}

export interface FrostParticle {
  id: string;
  originX: number;
  originY: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
  delay: number;
  duration: number;
  kind: 'star' | 'shard';
  color: string;
}

export function createFrostBurst(
  burstId: number,
  finish: CardFinishOption = 'ivoire-carmin'
): FrostBurst {
  const colors = CARD_FINISH_MAP[finish].frostParticleColors;
  const particles: FrostParticle[] = [];
  const count = 22;

  for (let i = 0; i < count; i++) {
    // Distribute around the perimeter of the 440x272 card (rotated -10deg)
    const angle = (i / count) * Math.PI * 2 + (Math.random() * 0.28 - 0.14);
    const rx = 195 + Math.random() * 35;
    const ry = 115 + Math.random() * 25;
    const originX = Math.cos(angle) * rx;
    const originY = Math.sin(angle) * ry;

    const push = 42 + Math.random() * 78;
    const dx = Math.cos(angle) * push;
    const dy = Math.sin(angle) * push - 14;

    particles.push({
      id: `${burstId}-${i}`,
      originX,
      originY,
      dx,
      dy,
      rot: Math.round((Math.random() * 2 - 1) * 160),
      size: Math.round(9 + Math.random() * 11),
      delay: Math.round(Math.random() * 140),
      duration: Math.round(620 + Math.random() * 320),
      kind: i % 3 === 0 ? 'shard' : 'star',
      color: colors[i % colors.length],
    });
  }

  return { id: burstId, particles };
}

interface FrostParticlesBurstProps {
  bursts: FrostBurst[];
}

export const FrostParticlesBurst: React.FC<FrostParticlesBurstProps> = ({
  bursts,
}) => {
  if (bursts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      aria-hidden="true"
    >
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="absolute left-1/2 top-1/2"
          style={{ transform: 'translate(-50%, -50%) rotate(-10deg)' }}
        >
          {burst.particles.map((p) => (
            <span
              key={p.id}
              className="frost-particle"
              style={
                {
                  left: `${p.originX.toFixed(1)}px`,
                  top: `${p.originY.toFixed(1)}px`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--fp-dx': `${p.dx.toFixed(1)}px`,
                  '--fp-dy': `${p.dy.toFixed(1)}px`,
                  '--fp-rot': `${p.rot}deg`,
                  '--fp-delay': `${p.delay}ms`,
                  '--fp-dur': `${p.duration}ms`,
                } as React.CSSProperties
              }
            >
              {p.kind === 'star' ? (
                <svg viewBox="0 0 24 24" fill="none" className="w-full h-full drop-shadow-sm">
                  <path
                    d="M12 1 C13 8, 16 11, 23 12 C16 13, 13 16, 12 23 C11 16, 8 13, 1 12 C8 11, 11 8, 12 1 Z"
                    fill={p.color}
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" fill="none" className="w-full h-full drop-shadow-sm">
                  <polygon
                    points="10,1 18,12 10,19 2,10"
                    fill={p.color}
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth="1"
                  />
                </svg>
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};
