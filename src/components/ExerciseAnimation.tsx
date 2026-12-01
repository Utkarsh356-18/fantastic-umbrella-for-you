import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export type MovementType =
  | 'squat'
  | 'pushup'
  | 'pull'
  | 'press'
  | 'plank'
  | 'cardio'
  | 'yoga';

export function inferMovementType(name: string): MovementType {
  const n = name.toLowerCase();
  if (n.includes('squat') || n.includes('lunge') || n.includes('calf') || n.includes('bridge')) {
    return 'squat';
  }
  if (n.includes('push') || n.includes('bench')) {
    return 'pushup';
  }
  if (n.includes('row') || n.includes('pull') || n.includes('deadlift') || n.includes('curl')) {
    return 'pull';
  }
  if (n.includes('press') || n.includes('overhead')) {
    return 'press';
  }
  if (n.includes('plank') || n.includes('hollow') || n.includes('boat')) {
    return 'plank';
  }
  if (n.includes('jack') || n.includes('burpee') || n.includes('climber') || n.includes('jump')) {
    return 'cardio';
  }
  return 'yoga';
}

interface ExerciseAnimationProps {
  exerciseName: string;
  size?: 'sm' | 'lg';
  paused?: boolean;
  dark?: boolean;
}

export const ExerciseAnimation: React.FC<ExerciseAnimationProps> = ({
  exerciseName,
  size = 'sm',
  paused: externalPaused = false,
  dark = true,
}) => {
  const [localPaused, setLocalPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);

  const isPaused = externalPaused || localPaused;
  const type = inferMovementType(exerciseName);
  const ink = dark ? 'var(--color-ink)' : 'var(--color-canvas)';
  const accent = 'var(--color-accent)';
  const limbSecondary = 'var(--color-muted)';
  const floorColor = dark ? 'rgba(236, 231, 223, 0.16)' : 'rgba(13, 14, 16, 0.2)';
  const playState = isPaused ? 'paused' : 'running';
  const speed = slowMo ? 2 : 1;

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center overflow-hidden select-none ${
        size === 'lg'
          ? dark
            ? 'w-full h-48 rounded-2xl bg-surface border border-border'
            : 'w-full h-48 rounded-2xl bg-elevated border border-border'
          : 'w-11 h-11 rounded-xl bg-elevated'
      }`}
    >
      {/* Subtle Responsive Controls in Large View */}
      {size === 'lg' && (
        <>
          <div className="absolute top-2.5 left-3 flex items-center gap-1.5 z-10">
            <span
              className={`w-2 h-2 rounded-full ${
                isPaused ? 'bg-accent' : 'bg-success animate-pulse'
              }`}
            />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {isPaused ? 'Paused' : 'Form Demo'}
            </span>
          </div>

          <div className="absolute top-1 right-1.5 flex items-center gap-1 z-10">
            <button
              type="button"
              onClick={() => setSlowMo((s) => !s)}
              aria-label={slowMo ? 'Switch to 1x speed' : 'Switch to 0.5x slow motion'}
              className={`min-h-[44px] px-2.5 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors cursor-pointer ${
                slowMo
                  ? 'text-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <span
                className={`px-2 py-0.5 rounded-full border ${
                  slowMo
                    ? 'bg-accent border-accent text-on-accent'
                    : dark
                    ? 'bg-elevated border-border text-muted'
                    : 'bg-surface border-border text-muted'
                }`}
              >
                {slowMo ? '0.5×' : '1×'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLocalPaused((p) => !p)}
              className="w-11 h-11 rounded-full flex items-center justify-center text-ink cursor-pointer"
              aria-label={isPaused ? 'Play animation' : 'Pause animation'}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center border ${
                  dark ? 'bg-elevated border-border' : 'bg-surface border-border'
                }`}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              </span>
            </button>
          </div>
        </>
      )}

      <svg
        viewBox="0 0 120 96"
        className={size === 'lg' ? 'w-full h-full max-w-[260px]' : 'w-10 h-10'}
      >
        {/* Ground shadow + floor line */}
        <ellipse
          cx="60"
          cy="82"
          rx="28"
          ry="3"
          fill={floorColor}
          style={{
            animation: `anim-shadow ${1.6 * speed}s ease-in-out infinite`,
            animationPlayState: playState,
          }}
        />
        <line x1="16" y1="82" x2="104" y2="82" stroke={floorColor} strokeWidth="2" strokeLinecap="round" />

        {type === 'squat' && (
          <g>
            {/* Planted Lower Legs */}
            <line x1="53" y1="66" x2="50" y2="81" stroke={limbSecondary} strokeWidth="5" strokeLinecap="round" />
            <line x1="67" y1="66" x2="70" y2="81" stroke={limbSecondary} strokeWidth="5" strokeLinecap="round" />
            {/* Moving Upper Body + Hips */}
            <g
              style={{
                animation: `anim-squat-body ${1.7 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            >
              {/* Thighs */}
              <line x1="60" y1="52" x2="53" y2="66" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
              <line x1="60" y1="52" x2="67" y2="66" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
              {/* Torso */}
              <line x1="60" y1="30" x2="60" y2="52" stroke={ink} strokeWidth="7" strokeLinecap="round" />
              {/* Counterbalance Arms */}
              <line x1="60" y1="33" x2="78" y2="38" stroke={accent} strokeWidth="4" strokeLinecap="round" />
              {/* Head */}
              <circle cx="60" cy="20" r="6.5" fill={accent} />
            </g>
          </g>
        )}

        {type === 'pushup' && (
          <g>
            {/* Anchored Toes + Pivoting Body */}
            <g
              style={{
                transformOrigin: '24px 80px',
                animation: `anim-pushup-pivot ${1.6 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            >
              {/* Legs + Torso */}
              <line x1="24" y1="80" x2="80" y2="52" stroke={ink} strokeWidth="6.5" strokeLinecap="round" />
              {/* Accent Core/Chest Stripe */}
              <line x1="56" y1="64" x2="76" y2="54" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
              {/* Head */}
              <circle cx="88" cy="48" r="6" fill={accent} />
            </g>
            {/* Planted Hands + Flexing Arm */}
            <polyline
              points="76,55 82,68 78,81"
              fill="none"
              stroke={limbSecondary}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                transformOrigin: '78px 81px',
                animation: `anim-pushup-arm ${1.6 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            />
          </g>
        )}

        {type === 'pull' && (
          <g>
            {/* Planted Legs */}
            <line x1="50" y1="54" x2="46" y2="81" stroke={limbSecondary} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="56" y1="54" x2="58" y2="81" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            {/* Hinged Torso */}
            <line x1="52" y1="54" x2="68" y2="34" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            <circle cx="74" cy="26" r="6" fill={accent} />
            {/* Animated Pulling Arm + Dumbbell */}
            <g
              style={{
                animation: `anim-pull-arm ${1.5 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            >
              <polyline
                points="66,37 64,50 70,63"
                fill="none"
                stroke={ink}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="64" y="62" width="12" height="5" rx="2.5" fill={accent} />
            </g>
          </g>
        )}

        {type === 'press' && (
          <g>
            {/* Standing Body */}
            <line x1="60" y1="52" x2="53" y2="81" stroke={limbSecondary} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="60" y1="52" x2="67" y2="81" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="60" y1="28" x2="60" y2="52" stroke={ink} strokeWidth="7.5" strokeLinecap="round" />
            <circle cx="60" cy="19" r="6" fill={accent} />
            {/* Animated Arms + Barbell */}
            <g
              style={{
                animation: `anim-press-bar ${1.6 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            >
              <line x1="45" y1="34" x2="47" y2="18" stroke={ink} strokeWidth="4" strokeLinecap="round" />
              <line x1="75" y1="34" x2="73" y2="18" stroke={ink} strokeWidth="4" strokeLinecap="round" />
              <line x1="35" y1="18" x2="85" y2="18" stroke={accent} strokeWidth="4" strokeLinecap="round" />
              <circle cx="35" cy="18" r="3.5" fill={ink} />
              <circle cx="85" cy="18" r="3.5" fill={ink} />
            </g>
          </g>
        )}

        {type === 'plank' && (
          <g>
            {/* Subtle Breathing Core Pulse */}
            <g
              style={{
                animation: `anim-plank-hold ${2.2 * speed}s ease-in-out infinite`,
                animationPlayState: playState,
              }}
            >
              <line x1="22" y1="79" x2="82" y2="62" stroke={ink} strokeWidth="6.5" strokeLinecap="round" />
              <line x1="46" y1="72" x2="66" y2="66" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="90" cy="58" r="6" fill={accent} />
              <polyline
                points="78,63 78,79 86,79"
                fill="none"
                stroke={limbSecondary}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {type === 'cardio' && (
          <g
            style={{
              animation: `anim-cardio-jump ${0.85 * speed}s ease-in-out infinite`,
              animationPlayState: playState,
            }}
          >
            <circle cx="60" cy="19" r="6" fill={accent} />
            <line x1="60" y1="26" x2="60" y2="51" stroke={ink} strokeWidth="7" strokeLinecap="round" />
            {/* Sweeping Arms */}
            <line x1="60" y1="31" x2="38" y2="18" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="31" x2="82" y2="18" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            {/* Dynamic Legs */}
            <line x1="60" y1="51" x2="47" y2="78" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            <line x1="60" y1="51" x2="73" y2="78" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
          </g>
        )}

        {type === 'yoga' && (
          <g
            style={{
              transformOrigin: '60px 75px',
              animation: `anim-yoga-flow ${2.8 * speed}s ease-in-out infinite`,
              animationPlayState: playState,
            }}
          >
            {/* Breath Aura Ring */}
            <circle
              cx="60"
              cy="44"
              r="24"
              fill="none"
              stroke={accent}
              strokeOpacity="0.18"
              strokeWidth="2"
            />
            <circle cx="60" cy="22" r="6" fill={accent} />
            <line x1="60" y1="29" x2="60" y2="54" stroke={ink} strokeWidth="6.5" strokeLinecap="round" />
            <path d="M 60 33 Q 42 22, 49 12" fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" />
            <path d="M 60 33 Q 78 22, 71 12" fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" />
            <line x1="60" y1="54" x2="60" y2="81" stroke={ink} strokeWidth="5.5" strokeLinecap="round" />
            <polyline points="60,65 71,60 60,55" fill="none" stroke={limbSecondary} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </svg>
    </div>
  );
};
