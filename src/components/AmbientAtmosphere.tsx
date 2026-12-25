import { motion } from 'framer-motion';

interface GlowOrb {
  id: string;
  size: number;
  left: string;
  top: string;
  opacity: [number, number, number];
  dx: number[];
  dy: number[];
  duration: number;
  delay: number;
}

interface ButterflySpec {
  id: string;
  size: number;
  startX: string;
  startY: string;
  color: string;
  accent: string;
  dx: number[];
  dy: number[];
  rotate: number[];
  duration: number;
  flapDuration: number;
  delay: number;
}

const GLOW_ORBS: readonly GlowOrb[] = [
  {
    id: 'glow-1',
    size: 380,
    left: '12%',
    top: '10%',
    opacity: [0.22, 0.44, 0.18],
    dx: [0, 42, -20, 0],
    dy: [0, -26, 30, 0],
    duration: 19,
    delay: 0,
  },
  {
    id: 'glow-2',
    size: 460,
    left: '66%',
    top: '4%',
    opacity: [0.18, 0.4, 0.16],
    dx: [0, -48, 24, 0],
    dy: [0, 34, -18, 0],
    duration: 23,
    delay: 3,
  },
  {
    id: 'glow-3',
    size: 340,
    left: '74%',
    top: '56%',
    opacity: [0.18, 0.36, 0.16],
    dx: [0, -34, 20, 0],
    dy: [0, -38, 22, 0],
    duration: 21,
    delay: 6,
  },
  {
    id: 'glow-4',
    size: 320,
    left: '26%',
    top: '68%',
    opacity: [0.16, 0.34, 0.14],
    dx: [0, 30, -26, 0],
    dy: [0, -24, 18, 0],
    duration: 17,
    delay: 1.5,
  },
];

// Soft luminous butterflies using light palette tones so they stand out gently over the olive canvas.
const BUTTERFLIES: readonly ButterflySpec[] = [
  {
    id: 'bf-1',
    size: 22,
    startX: '4%',
    startY: '34%',
    color: '#CADBA5',
    accent: '#FFFFFF',
    dx: [0, 28, 44, 18, 0],
    dy: [0, -28, -10, 22, 0],
    rotate: [14, 24, 8, -10, 14],
    duration: 24,
    flapDuration: 0.48,
    delay: 0,
  },
  {
    id: 'bf-2',
    size: 16,
    startX: '84%',
    startY: '18%',
    color: '#FFFFFF',
    accent: '#CADBA5',
    dx: [0, -52, -90, -30, 0],
    dy: [0, 26, -14, -28, 0],
    rotate: [-16, -28, -6, 12, -16],
    duration: 28,
    flapDuration: 0.42,
    delay: 2.5,
  },
  {
    id: 'bf-3',
    size: 20,
    startX: '76%',
    startY: '72%',
    color: '#CADBA5',
    accent: '#B6CA97',
    dx: [0, -42, -18, 34, 0],
    dy: [0, -46, -84, -36, 0],
    rotate: [-10, -20, 6, 18, -10],
    duration: 26,
    flapDuration: 0.52,
    delay: 4,
  },
  {
    id: 'bf-4',
    size: 15,
    startX: '32%',
    startY: '78%',
    color: '#C1D1A0',
    accent: '#FFFFFF',
    dx: [0, 36, 72, 18, 0],
    dy: [0, -38, -18, 12, 0],
    rotate: [18, 8, 22, -6, 18],
    duration: 22,
    flapDuration: 0.38,
    delay: 6.5,
  },
  {
    id: 'bf-5',
    size: 18,
    startX: '92%',
    startY: '42%',
    color: '#FFFFFF',
    accent: '#98C584',
    dx: [0, -28, -12, 16, 0],
    dy: [0, -30, 18, 28, 0],
    rotate: [-8, 12, 20, -14, -8],
    duration: 30,
    flapDuration: 0.5,
    delay: 1.2,
  },
];

function ButterflyGlyph({ color, accent, size }: { color: string; accent: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="overflow-visible drop-shadow-[0_0_10px_rgba(248,178,210,0.65)]"
    >
      <g className="butterfly-wing-left" style={{ transformOrigin: '16px 16px' }}>
        <path
          d="M15.4 15.2C11.6 7.4 3.2 7.2 4.1 14.3C4.6 18.2 9.4 18.8 15.2 16.9Z"
          fill={color}
          fillOpacity="0.92"
        />
        <path
          d="M15.2 17.2C10.1 18.4 6.2 22.1 8.8 25.1C11.1 27.6 14.8 23.6 15.5 17.8Z"
          fill={accent}
          fillOpacity="0.86"
        />
      </g>
      <g className="butterfly-wing-right" style={{ transformOrigin: '16px 16px' }}>
        <path
          d="M16.6 15.2C20.4 7.4 28.8 7.2 27.9 14.3C27.4 18.2 22.6 18.8 16.8 16.9Z"
          fill={color}
          fillOpacity="0.92"
        />
        <path
          d="M16.8 17.2C21.9 18.4 25.8 22.1 23.2 25.1C20.9 27.6 17.2 23.6 16.5 17.8Z"
          fill={accent}
          fillOpacity="0.86"
        />
      </g>
      <rect x="15.3" y="10.5" width="1.4" height="11" rx="0.7" fill="#1A421F" fillOpacity="0.72" />
    </svg>
  );
}

export function AmbientAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="ambient-layer pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Drifting soft pink ambient glows */}
      {GLOW_ORBS.map((orb) => (
        <motion.div
          key={orb.id}
          initial={{ opacity: orb.opacity[0], x: 0, y: 0, scale: 0.96 }}
          animate={{
            opacity: orb.opacity,
            x: orb.dx,
            y: orb.dy,
            scale: [0.95, 1.1, 0.98, 0.95],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            width: orb.size,
            height: orb.size,
            left: orb.left,
            top: orb.top,
            background:
              'radial-gradient(circle, rgba(255, 168, 212, 0.58) 0%, rgba(255, 194, 226, 0.28) 44%, transparent 72%)',
            filter: 'blur(52px)',
          }}
          className="absolute rounded-full mix-blend-screen will-change-transform"
        />
      ))}

      {/* Delicate fluttering butterflies */}
      {BUTTERFLIES.map((bf) => (
        <motion.div
          key={bf.id}
          style={{
            left: bf.startX,
            top: bf.startY,
            ['--flap-duration' as string]: `${bf.flapDuration}s`,
          }}
          initial={{ opacity: 0.65, x: 0, y: 0, rotate: bf.rotate[0] }}
          animate={{
            opacity: [0.55, 0.92, 0.68, 0.88, 0.55],
            x: bf.dx,
            y: bf.dy,
            rotate: bf.rotate,
          }}
          transition={{
            duration: bf.duration,
            delay: bf.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute will-change-transform"
        >
          <ButterflyGlyph color={bf.color} accent={bf.accent} size={bf.size} />
        </motion.div>
      ))}
    </div>
  );
}
