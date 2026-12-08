import React from 'react';
import { CARD_FINISH_MAP, CardFinishOption } from '../types/card';

interface StarProps {
  className?: string;
  fill: string;
}

interface CurvesProps {
  finish: CardFinishOption;
}

export const SharedSvgDefs: React.FC = () => (
  <svg
    width="0"
    height="0"
    aria-hidden="true"
    style={{ position: 'absolute', pointerEvents: 'none' }}
  >
    <defs>
      {/* Ivoire & Carmin */}
      <linearGradient id="grad-obs-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2E2D29" />
        <stop offset="55%" stopColor="#1C1C19" />
        <stop offset="100%" stopColor="#0D0D0B" />
      </linearGradient>
      <linearGradient id="grad-rib-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF5168" />
        <stop offset="50%" stopColor="#E21E49" />
        <stop offset="100%" stopColor="#BA0035" />
      </linearGradient>
      <linearGradient id="grad-deep-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E21E49" />
        <stop offset="100%" stopColor="#8C0024" />
      </linearGradient>

      {/* Velours Obsidienne */}
      <linearGradient id="grad-obs-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#35332E" />
        <stop offset="55%" stopColor="#23221E" />
        <stop offset="100%" stopColor="#10100E" />
      </linearGradient>
      <linearGradient id="grad-rib-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F5DFA9" />
        <stop offset="50%" stopColor="#D9AE5F" />
        <stop offset="100%" stopColor="#9A7126" />
      </linearGradient>
      <linearGradient id="grad-deep-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#D9AE5F" />
        <stop offset="100%" stopColor="#7C591A" />
      </linearGradient>

      {/* Sauge & Émeraude */}
      <linearGradient id="grad-obs-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1A3B36" />
        <stop offset="55%" stopColor="#0E2623" />
        <stop offset="100%" stopColor="#061412" />
      </linearGradient>
      <linearGradient id="grad-rib-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2FA494" />
        <stop offset="50%" stopColor="#0E6B61" />
        <stop offset="100%" stopColor="#004541" />
      </linearGradient>
      <linearGradient id="grad-deep-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0E6B61" />
        <stop offset="100%" stopColor="#00302D" />
      </linearGradient>

      {/* Or Champagne */}
      <linearGradient id="grad-obs-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4A392F" />
        <stop offset="55%" stopColor="#31241D" />
        <stop offset="100%" stopColor="#1B130F" />
      </linearGradient>
      <linearGradient id="grad-rib-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F3C79B" />
        <stop offset="50%" stopColor="#C77A47" />
        <stop offset="100%" stopColor="#934B24" />
      </linearGradient>
      <linearGradient id="grad-deep-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#C77A47" />
        <stop offset="100%" stopColor="#723818" />
      </linearGradient>

      {/* Crystal Mesh Gradients — Ivoire & Carmin (Ruby) */}
      <linearGradient id="grad-crys-pearl-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
        <stop offset="55%" stopColor="rgba(254,202,202,0.52)" />
        <stop offset="100%" stopColor="rgba(239,68,68,0.28)" />
      </linearGradient>
      <linearGradient id="grad-crys-mid-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
        <stop offset="35%" stopColor="rgba(239,68,68,0.68)" />
        <stop offset="100%" stopColor="rgba(220,38,38,0.52)" />
      </linearGradient>
      <linearGradient id="grad-crys-gem-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(239,68,68,0.88)" />
        <stop offset="60%" stopColor="rgba(239,68,68,0.74)" />
        <stop offset="100%" stopColor="rgba(185,28,28,0.68)" />
      </linearGradient>
      <linearGradient id="grad-crys-deep-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(239,68,68,0.62)" />
        <stop offset="100%" stopColor="rgba(153,27,27,0.56)" />
      </linearGradient>
      <linearGradient id="grad-crys-prism-ivoire-carmin" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
        <stop offset="45%" stopColor="rgba(186,230,253,0.78)" />
        <stop offset="100%" stopColor="rgba(254,205,211,0.85)" />
      </linearGradient>

      {/* Crystal Mesh Gradients — Velours Obsidienne (Champagne Gold Quartz) */}
      <linearGradient id="grad-crys-pearl-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.68)" />
        <stop offset="55%" stopColor="rgba(254,243,199,0.48)" />
        <stop offset="100%" stopColor="rgba(217,174,95,0.34)" />
      </linearGradient>
      <linearGradient id="grad-crys-mid-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
        <stop offset="38%" stopColor="rgba(230,189,106,0.68)" />
        <stop offset="100%" stopColor="rgba(180,130,45,0.52)" />
      </linearGradient>
      <linearGradient id="grad-crys-gem-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(235,195,112,0.84)" />
        <stop offset="60%" stopColor="rgba(217,174,95,0.74)" />
        <stop offset="100%" stopColor="rgba(154,113,38,0.68)" />
      </linearGradient>
      <linearGradient id="grad-crys-deep-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(217,174,95,0.58)" />
        <stop offset="100%" stopColor="rgba(124,89,26,0.56)" />
      </linearGradient>
      <linearGradient id="grad-crys-prism-velours-obsidienne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
        <stop offset="48%" stopColor="rgba(254,240,138,0.82)" />
        <stop offset="100%" stopColor="rgba(224,242,254,0.8)" />
      </linearGradient>

      {/* Crystal Mesh Gradients — Sauge & Émeraude (Emerald Ice) */}
      <linearGradient id="grad-crys-pearl-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
        <stop offset="55%" stopColor="rgba(209,250,229,0.54)" />
        <stop offset="100%" stopColor="rgba(16,185,129,0.3)" />
      </linearGradient>
      <linearGradient id="grad-crys-mid-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
        <stop offset="35%" stopColor="rgba(16,185,129,0.66)" />
        <stop offset="100%" stopColor="rgba(14,107,97,0.54)" />
      </linearGradient>
      <linearGradient id="grad-crys-gem-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(47,164,148,0.86)" />
        <stop offset="60%" stopColor="rgba(14,107,97,0.74)" />
        <stop offset="100%" stopColor="rgba(0,69,65,0.68)" />
      </linearGradient>
      <linearGradient id="grad-crys-deep-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(14,107,97,0.62)" />
        <stop offset="100%" stopColor="rgba(0,48,45,0.58)" />
      </linearGradient>
      <linearGradient id="grad-crys-prism-sauge-emeraude" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.94)" />
        <stop offset="48%" stopColor="rgba(167,243,208,0.84)" />
        <stop offset="100%" stopColor="rgba(186,230,253,0.82)" />
      </linearGradient>

      {/* Crystal Mesh Gradients — Or Champagne (Rose-Gold Topaz) */}
      <linearGradient id="grad-crys-pearl-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
        <stop offset="55%" stopColor="rgba(255,237,213,0.54)" />
        <stop offset="100%" stopColor="rgba(212,142,91,0.32)" />
      </linearGradient>
      <linearGradient id="grad-crys-mid-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.44)" />
        <stop offset="35%" stopColor="rgba(212,142,91,0.68)" />
        <stop offset="100%" stopColor="rgba(199,122,71,0.54)" />
      </linearGradient>
      <linearGradient id="grad-crys-gem-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(243,199,155,0.86)" />
        <stop offset="60%" stopColor="rgba(199,122,71,0.74)" />
        <stop offset="100%" stopColor="rgba(147,75,36,0.68)" />
      </linearGradient>
      <linearGradient id="grad-crys-deep-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(199,122,71,0.62)" />
        <stop offset="100%" stopColor="rgba(114,56,24,0.58)" />
      </linearGradient>
      <linearGradient id="grad-crys-prism-or-champagne" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(255,255,255,0.94)" />
        <stop offset="48%" stopColor="rgba(254,215,170,0.84)" />
        <stop offset="100%" stopColor="rgba(254,205,211,0.8)" />
      </linearGradient>
    </defs>
  </svg>
);

const STAR_MASK_URL =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M32 4 C34.5 22, 42 29.5, 60 32 C42 34.5, 34.5 42, 32 60 C29.5 42, 22 34.5, 4 32 C22 29.5, 29.5 22, 32 4 Z' fill='black'/%3E%3C/svg%3E\")";

export const FourPointStarSvg: React.FC<StarProps> = ({ className, fill }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path
      d="M32 4 C34.5 22, 42 29.5, 60 32 C42 34.5, 34.5 42, 32 60 C29.5 42, 22 34.5, 4 32 C22 29.5, 29.5 22, 32 4 Z"
      fill={fill}
    />
  </svg>
);

export const HoloFourPointStar: React.FC<
  StarProps & { variant?: 'crimson' | 'white'; enableFoil?: boolean }
> = ({ className = 'w-12 h-12', fill, variant = 'crimson', enableFoil = true }) => (
  <span className={`relative inline-block ${className}`} aria-hidden="true">
    <FourPointStarSvg className="w-full h-full" fill={fill} />
    {enableFoil && (
      <span
        className={`pointer-events-none absolute inset-0 ${
          variant === 'white' ? 'holo-star-foil-light' : 'holo-star-foil'
        }`}
        style={{
          maskImage: STAR_MASK_URL,
          WebkitMaskImage: STAR_MASK_URL,
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
        }}
      />
    )}
  </span>
);

export const FrontCurvesSvg: React.FC<CurvesProps> = ({ finish }) => {
  const cfg = CARD_FINISH_MAP[finish];
  const dividerCurve = cfg.isDark ? '#F6F3EE' : '#FFFFFF';
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      viewBox="0 0 440 272"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="258" cy="18" r="36" fill={cfg.circleHalo} />
      <path d="M292 0 C222 72, 222 204, 294 272 L440 272 L440 0 Z" fill={`url(#grad-obs-${finish})`} />
      <path d="M332 0 C274 72, 286 196, 396 254 C328 192, 322 76, 370 0 Z" fill={dividerCurve} />
      <path d="M368 0 C320 74, 328 188, 412 246 L440 246 L440 0 Z" fill={`url(#grad-rib-${finish})`} />
      <path d="M402 44 C378 98, 386 168, 440 208 L440 44 Z" fill={`url(#grad-deep-${finish})`} opacity="0.72" />
    </svg>
  );
};

export const BackCurvesSvg: React.FC<CurvesProps> = ({ finish }) => {
  const cfg = CARD_FINISH_MAP[finish];
  const dividerCurve = cfg.isDark ? '#F6F3EE' : '#FFFFFF';
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      viewBox="0 0 440 272"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="192" cy="18" r="34" fill={cfg.circleHalo} />
      <path d="M0 0 L142 0 C216 70, 216 202, 138 272 L0 272 Z" fill={`url(#grad-obs-${finish})`} />
      <path
        d="M74 0 C128 64, 134 156, 66 218 C36 244, 14 252, 0 256 L0 244 C32 232, 62 208, 82 172 C104 126, 98 58, 48 0 Z"
        fill={dividerCurve}
      />
      <circle cx="90" cy="130" r="56" fill={dividerCurve} />
      <circle cx="90" cy="130" r="36" fill={`url(#grad-rib-${finish})`} />
      <path d="M0 44 C34 76, 42 132, 18 178 L0 178 Z" fill={`url(#grad-deep-${finish})`} opacity="0.85" />
    </svg>
  );
};

export const CRYSTAL_FACETS = [
  { points: '0,0 112,0 64,92', tone: 'pearl', strokeWidth: 0.95, cx: 59, cy: 31 },
  { points: '112,0 220,0 154,74', tone: 'mid', strokeWidth: 0.95, cx: 162, cy: 25 },
  { points: '112,0 154,74 64,92', tone: 'gem', strokeWidth: 0.9, cx: 110, cy: 55 },
  { points: '0,0 64,92 0,184', tone: 'mid', strokeWidth: 0.95, cx: 21, cy: 92 },
  { points: '64,92 154,74 128,176', tone: 'pearl', strokeWidth: 0.9, cx: 115, cy: 114 },
  { points: '64,92 128,176 0,184', tone: 'gem', strokeWidth: 0.9, cx: 64, cy: 151 },
  { points: '0,184 128,176 88,272 0,272', tone: 'pearl', strokeWidth: 0.95, cx: 54, cy: 226 },
  { points: '128,176 236,158 196,272 88,272', tone: 'mid', strokeWidth: 0.9, cx: 162, cy: 219 },
  { points: '154,74 262,88 236,158 128,176', tone: 'pearl', strokeWidth: 0.9, cx: 195, cy: 124 },
  { points: '220,0 326,0 262,88 154,74', tone: 'mid', strokeWidth: 0.95, cx: 240, cy: 40 },
  { points: '326,0 440,0 368,94 262,88', tone: 'gem', strokeWidth: 1, cx: 349, cy: 45 },
  { points: '262,88 368,94 334,192 236,158', tone: 'gem', strokeWidth: 0.95, cx: 300, cy: 133 },
  { points: '368,94 440,0 440,152 334,192', tone: 'gem', strokeWidth: 1, cx: 395, cy: 109 },
  { points: '236,158 334,192 292,272 196,272', tone: 'deep', strokeWidth: 0.95, cx: 264, cy: 223 },
  { points: '334,192 440,152 440,272 292,272', tone: 'gem', strokeWidth: 1, cx: 366, cy: 222 },
] as const;

export const CrystalMeshSvg: React.FC<CurvesProps> = ({ finish }) => (
  <svg
    className="card-crystal-mesh"
    viewBox="0 0 440 272"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
  >
    {CRYSTAL_FACETS.map((f, idx) => (
      <polygon
        key={`base-${idx}`}
        points={f.points}
        fill={`url(#grad-crys-${f.tone}-${finish})`}
        stroke="rgba(255,255,255,0.8)"
        strokeWidth={f.strokeWidth}
      />
    ))}
    {/* Interactive Prismatic Hover Sparkle Overlays */}
    {CRYSTAL_FACETS.map((f, idx) => (
      <polygon
        key={`sparkle-${idx}`}
        className="crystal-facet-sparkle"
        data-facet-index={idx}
        data-cx={f.cx}
        data-cy={f.cy}
        points={f.points}
        fill={`url(#grad-crys-prism-${finish})`}
        stroke="rgba(255,255,255,0.95)"
        strokeWidth="1.25"
        style={{ opacity: 0 }}
      />
    ))}
    {/* Sharp Ice Specular Glints & Frost Edges */}
    <polygon points="0,0 52,0 18,46" fill="rgba(255,255,255,0.52)" />
    <polygon points="440,0 388,0 424,52" fill="rgba(255,255,255,0.46)" />
    <polygon points="440,272 376,272 418,218" fill="rgba(255,255,255,0.38)" />
    <path
      d="M64 92 L154 74 L262 88 L368 94 M128 176 L236 158 L334 192"
      stroke="rgba(255,255,255,0.88)"
      strokeWidth="1.2"
    />
  </svg>
);
