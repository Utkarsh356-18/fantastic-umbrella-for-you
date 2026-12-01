import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Minus,
  Plus,
  SkipBack,
  SkipForward,
  Search,
  X,
  Check,
} from 'lucide-react';
import { ExerciseDefinition, MuscleGroup } from '../types';
import { EXERCISE_LIBRARY } from '../data/mockData';
import { MuscleMapSvg } from './MuscleMapSvg';
import { ExerciseAnimation, inferMovementType } from './ExerciseAnimation';

const EXTRA_REPLACE_EXERCISES: ExerciseDefinition[] = [
  {
    id: 'rep_pushup',
    name: 'Incline Push-Ups',
    equipment: 'Bodyweight',
    muscles: [
      { group: 'chest', weight: 1.0 },
      { group: 'triceps', weight: 0.5 },
      { group: 'shoulders', weight: 0.4 },
    ],
  },
  {
    id: 'rep_bw_squat',
    name: 'Bodyweight Squats',
    equipment: 'Bodyweight',
    muscles: [
      { group: 'quads', weight: 1.0 },
      { group: 'glutes', weight: 0.8 },
    ],
  },
  {
    id: 'rep_lunge',
    name: 'Reverse Lunges',
    equipment: 'Bodyweight',
    muscles: [
      { group: 'quads', weight: 0.9 },
      { group: 'glutes', weight: 0.8 },
    ],
  },
  {
    id: 'rep_jacks',
    name: 'Jumping Jacks',
    equipment: 'Cardio',
    isTimed: true,
    muscles: [
      { group: 'shoulders', weight: 0.7 },
      { group: 'calves', weight: 0.7 },
    ],
  },
  {
    id: 'rep_burpee',
    name: 'Burpees',
    equipment: 'Cardio',
    muscles: [
      { group: 'chest', weight: 0.6 },
      { group: 'quads', weight: 0.8 },
      { group: 'core', weight: 0.7 },
    ],
  },
  {
    id: 'rep_sunsal',
    name: 'Sun Salutation Flow',
    equipment: 'Yoga',
    isTimed: true,
    muscles: [
      { group: 'shoulders', weight: 0.6 },
      { group: 'hamstrings', weight: 0.6 },
    ],
  },
];

const YOGA_REPLACE_OPTIONS: ExerciseDefinition[] = [
  { id: 'yg_sunsal', name: 'Sun Salutation A', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'shoulders', weight: 0.7 }, { group: 'core', weight: 0.6 }, { group: 'hamstrings', weight: 0.6 }] },
  { id: 'yg_catcow', name: 'Cat–Cow Stretch', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'core', weight: 0.6 }, { group: 'lats', weight: 0.5 }] },
  { id: 'yg_downdog', name: 'Downward-Facing Dog', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'shoulders', weight: 0.8 }, { group: 'hamstrings', weight: 0.8 }, { group: 'calves', weight: 0.7 }] },
  { id: 'yg_warrior1', name: 'Warrior I Pose', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'quads', weight: 0.8 }, { group: 'glutes', weight: 0.6 }, { group: 'shoulders', weight: 0.5 }] },
  { id: 'yg_warrior2', name: 'Warrior II Pose', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'quads', weight: 0.8 }, { group: 'glutes', weight: 0.7 }, { group: 'shoulders', weight: 0.6 }] },
  { id: 'yg_warrior3', name: 'Warrior III Balance', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'glutes', weight: 0.9 }, { group: 'hamstrings', weight: 0.8 }, { group: 'core', weight: 0.7 }] },
  { id: 'yg_pigeon', name: 'Pigeon Pose', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'glutes', weight: 0.9 }, { group: 'hamstrings', weight: 0.5 }] },
  { id: 'yg_cobra', name: 'Cobra Pose', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'core', weight: 0.5 }, { group: 'chest', weight: 0.5 }, { group: 'shoulders', weight: 0.4 }] },
  { id: 'yg_child', name: 'Child’s Pose', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'lats', weight: 0.6 }, { group: 'shoulders', weight: 0.4 }] },
  { id: 'yg_fold', name: 'Seated Forward Fold', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'hamstrings', weight: 1.0 }, { group: 'calves', weight: 0.5 }] },
  { id: 'yg_twist', name: 'Supine Spinal Twist', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'core', weight: 0.7 }, { group: 'glutes', weight: 0.5 }] },
  { id: 'yg_tree', name: 'Tree Pose Balance', equipment: 'Yoga', isTimed: true, muscles: [{ group: 'quads', weight: 0.6 }, { group: 'calves', weight: 0.7 }, { group: 'core', weight: 0.6 }] },
];

const ALL_REPLACE_OPTIONS: ExerciseDefinition[] = [
  ...EXERCISE_LIBRARY,
  ...EXTRA_REPLACE_EXERCISES,
];

interface ExerciseGuide {
  instructions: string[];
  focusAreas: { label: string; group: MuscleGroup; weight: number }[];
  mistakes: { title: string; detail: string }[];
  breathing: string[];
}

function getExerciseGuide(name: string, exerciseId?: string): ExerciseGuide {
  const type = inferMovementType(name);
  const lib = exerciseId ? EXERCISE_LIBRARY.find((e) => e.id === exerciseId) : undefined;

  const defaultMuscles: { label: string; group: MuscleGroup; weight: number }[] = lib
    ? lib.muscles.map((m) => ({
        label: m.group.charAt(0).toUpperCase() + m.group.slice(1),
        group: m.group,
        weight: m.weight,
      }))
    : type === 'pushup'
    ? [
        { label: 'Chest', group: 'chest', weight: 1.0 },
        { label: 'Triceps', group: 'triceps', weight: 0.6 },
        { label: 'Shoulders', group: 'shoulders', weight: 0.5 },
        { label: 'Core', group: 'core', weight: 0.4 },
      ]
    : type === 'squat'
    ? [
        { label: 'Quads', group: 'quads', weight: 1.0 },
        { label: 'Glutes', group: 'glutes', weight: 0.8 },
        { label: 'Hamstrings', group: 'hamstrings', weight: 0.5 },
        { label: 'Calves', group: 'calves', weight: 0.3 },
      ]
    : type === 'pull'
    ? [
        { label: 'Lats', group: 'lats', weight: 1.0 },
        { label: 'Biceps', group: 'biceps', weight: 0.6 },
        { label: 'Traps', group: 'traps', weight: 0.5 },
        { label: 'Forearms', group: 'forearms', weight: 0.4 },
      ]
    : type === 'press'
    ? [
        { label: 'Shoulders', group: 'shoulders', weight: 1.0 },
        { label: 'Triceps', group: 'triceps', weight: 0.6 },
        { label: 'Core', group: 'core', weight: 0.3 },
      ]
    : type === 'plank'
    ? [
        { label: 'Core', group: 'core', weight: 1.0 },
        { label: 'Shoulders', group: 'shoulders', weight: 0.4 },
        { label: 'Glutes', group: 'glutes', weight: 0.4 },
      ]
    : [
        { label: 'Shoulders', group: 'shoulders', weight: 0.8 },
        { label: 'Quads', group: 'quads', weight: 0.8 },
        { label: 'Glutes', group: 'glutes', weight: 0.6 },
        { label: 'Calves', group: 'calves', weight: 0.6 },
      ];

  const byType: Record<string, Omit<ExerciseGuide, 'focusAreas'>> = {
    pushup: {
      instructions: [
        `Start in a high plank position with your hands slightly wider than shoulder-width apart and your body in a straight line from head to heels.`,
        `Lower your chest toward the floor by bending your elbows at a 45° angle, pause briefly at the bottom, then press back up to the starting position.`,
      ],
      mistakes: [
        { title: 'Hips sagging', detail: 'Keep your glutes and core braced so your lower back does not arch.' },
        { title: 'Flaring elbows', detail: 'Avoid flaring elbows out to 90°; tuck them slightly to protect your shoulders.' },
        { title: 'Partial range of motion', detail: 'Lower with control until your chest is just above the floor.' },
      ],
      breathing: [
        'Inhale steadily as you lower your chest toward the floor.',
        'Exhale forcefully as you press back up to full arm extension.',
      ],
    },
    squat: {
      instructions: [
        `Stand with feet shoulder-width apart and toes turned slightly outward. Keep your chest upright and core engaged.`,
        `Push your hips back and bend your knees until your thighs are at least parallel to the floor, then drive through your mid-foot to stand tall.`,
      ],
      mistakes: [
        { title: 'Knees caving inward', detail: 'Actively push your knees outward in line with your toes.' },
        { title: 'Heels lifting off', detail: 'Keep your weight balanced over mid-foot and heel throughout the rep.' },
        { title: 'Rounding the lower back', detail: 'Maintain a neutral spine and stop depth before your pelvis tucks.' },
      ],
      breathing: [
        'Inhale deeply into your belly at the top and brace your core.',
        'Exhale as you drive upward past the sticking point.',
      ],
    },
    pull: {
      instructions: [
        `Set a stable hinge or grip with your shoulders packed down and away from your ears.`,
        `Pull smoothly through your elbows toward your torso, squeeze your back at peak contraction, and lower under control.`,
      ],
      mistakes: [
        { title: 'Using momentum', detail: 'Avoid jerking your torso; keep the pull controlled.' },
        { title: 'Shrugging shoulders', detail: 'Keep your lats engaged rather than pulling with your upper traps.' },
      ],
      breathing: [
        'Exhale as you pull the weight toward your body.',
        'Inhale as you return to full extension under control.',
      ],
    },
    press: {
      instructions: [
        `Stand tall with your core braced and grip just outside shoulder width.`,
        `Press directly overhead until your arms lock out smoothly, then lower back to shoulder level with control.`,
      ],
      mistakes: [
        { title: 'Arching the lower back', detail: 'Squeeze glutes and ribs down instead of leaning back.' },
        { title: 'Pressing forward', detail: 'Keep the bar path vertical over your mid-foot.' },
      ],
      breathing: [
        'Inhale and brace before initiating the press.',
        'Exhale as you lock out overhead.',
      ],
    },
    plank: {
      instructions: [
        `Align your elbows directly beneath your shoulders and extend your legs behind you.`,
        `Brace your abs, squeeze your glutes, and hold a rigid straight line without letting your hips drop or pike.`,
      ],
      mistakes: [
        { title: 'Holding your breath', detail: 'Maintain steady shallow breaths while keeping core tension.' },
        { title: 'Hips too high or low', detail: 'Tuck your pelvis slightly to keep a flat neutral line.' },
      ],
      breathing: [
        'Take slow, controlled nasal breaths every 3–4 seconds.',
        'Keep abdominal tension steady on both inhale and exhale.',
      ],
    },
    cardio: {
      instructions: [
        `Start in an athletic stance with light knees and arms ready.`,
        `Move rhythmically at a steady pace, landing softly on the balls of your feet to absorb impact.`,
      ],
      mistakes: [
        { title: 'Landing too hard', detail: 'Stay light on the balls of your feet rather than slamming your heels.' },
        { title: 'Not engaging the core', detail: 'Keep your trunk braced to maintain clean posture.' },
      ],
      breathing: [
        'Inhale rhythmically as you open your stance.',
        'Exhale as you return to the starting position.',
      ],
    },
    yoga: {
      instructions: [
        `Move into the posture slowly with a tall spine and relaxed shoulders.`,
        `Hold smoothly within a comfortable stretch—never force into sharp pain—and lengthen on each exhale.`,
      ],
      mistakes: [
        { title: 'Forcing depth', detail: 'Use a slight knee bend if your hamstrings or hips feel tight.' },
        { title: 'Rushing transitions', detail: 'Match every movement to a full breath cycle.' },
      ],
      breathing: [
        'Inhale to lengthen your spine and create space.',
        'Exhale slowly to soften deeper into the stretch.',
      ],
    },
  };

  return {
    ...byType[type],
    focusAreas: defaultMuscles,
  };
}

interface ExerciseDetailSheetProps {
  sectionLabel?: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    rest: string;
    exerciseId?: string;
  }[];
  index: number;
  onChangeIndex: (idx: number) => void;
  onReplaceWith: (idx: number, replacement: ExerciseDefinition) => void;
  onClose: () => void;
}

export const ReplaceExerciseModal: React.FC<{
  sectionLabel?: string;
  currentName: string;
  onSelect: (def: ExerciseDefinition) => void;
  onClose: () => void;
}> = ({ sectionLabel, currentName, onSelect, onClose }) => {
  const [query, setQuery] = useState('');
  const pool = sectionLabel === 'Yoga' ? YOGA_REPLACE_OPTIONS : ALL_REPLACE_OPTIONS;
  const filtered = pool.filter((e) =>
    e.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="absolute inset-0 z-[60] bg-surface flex flex-col overflow-hidden">
        <div className="px-4 pt-3.5 pb-3 border-b border-border space-y-2.5 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-extrabold text-ink">Replace Exercise</h3>
              <p className="text-[11px] text-muted truncate">
                Replacing: {currentName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
              aria-label="Close replace list"
            >
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercises..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-elevated border border-border text-[13px] text-ink focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar divide-y divide-border px-4">
          {filtered.map((item) => {
            const isCurrent = item.name.toLowerCase() === currentName.toLowerCase();
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="w-full min-h-[44px] py-3 flex items-center gap-3 text-left hover:bg-elevated -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
              >
                <ExerciseAnimation exerciseName={item.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold text-ink truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-muted truncate">
                    {item.equipment} · {item.muscles.map((m) => m.group).join(', ')}
                  </div>
                </div>
                {isCurrent ? (
                  <Check className="w-4 h-4 text-accent shrink-0" />
                ) : (
                  <span className="text-[11px] font-bold text-accent shrink-0">Select</span>
                )}
              </button>
            );
          })}
        </div>
    </div>
  );
};

export const ExerciseDetailSheet: React.FC<ExerciseDetailSheetProps> = ({
  sectionLabel,
  exercises,
  index,
  onChangeIndex,
  onReplaceWith,
  onClose,
}) => {
  const [tab, setTab] = useState<'Video' | 'Muscle' | 'How to do'>('Video');
  const [setsAdjust, setSetsAdjust] = useState<Record<number, number>>({});
  const [replaceOpen, setReplaceOpen] = useState(false);

  const ex = exercises[index];
  if (!ex) return null;

  const currentSets = setsAdjust[index] ?? ex.sets;
  const guide = getExerciseGuide(ex.name, ex.exerciseId);
  const muscleScores = guide.focusAreas.reduce<Partial<Record<MuscleGroup, number>>>(
    (acc, item) => {
      acc[item.group] = item.weight * 4;
      return acc;
    },
    {}
  );

  return (
    <div className="absolute inset-0 z-50 bg-surface flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-4 pt-3 pb-2.5 border-b border-border flex items-center justify-between gap-2 shrink-0">
          <h2 className="text-[16px] font-extrabold uppercase tracking-tight text-ink truncate">
            {ex.name}
          </h2>
          <button
            type="button"
            onClick={() => setReplaceOpen(true)}
            className="min-h-[44px] px-2 flex flex-col items-center justify-center text-accent hover:text-accent-hover text-[10.5px] font-bold shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Replace</span>
          </button>
        </div>

        {/* Scrollable Content (Static, no animation on description) */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-5">
          {/* Animated Preview Frame + 3-Pill Switcher */}
          <div className="space-y-3">
            {tab === 'Muscle' ? (
              <div className="w-full h-40 rounded-2xl bg-elevated border border-border flex items-center justify-center">
                <div className="scale-75">
                  <MuscleMapSvg muscleScores={muscleScores} view="both" />
                </div>
              </div>
            ) : (
              <ExerciseAnimation exerciseName={ex.name} size="lg" />
            )}

            <div className="flex justify-center">
              <div className="inline-flex bg-elevated p-1 rounded-full">
                {(['Video', 'Muscle', 'How to do'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`min-h-[44px] px-4 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer ${
                      tab === t ? 'bg-accent text-on-accent shadow-sm' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sets / Target Stepper */}
          <div className="flex items-center justify-between py-2 border-y border-border">
            <div>
              <div className="text-[12px] font-extrabold uppercase tracking-wider text-accent">
                TARGET
              </div>
              <div className="text-[11px] text-muted">
                {ex.reps} · Rest {ex.rest}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSetsAdjust((p) => ({ ...p, [index]: Math.max(1, currentSets - 1) }))
                }
                className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center text-ink cursor-pointer"
                aria-label="Decrease sets"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-num text-[16px] font-extrabold text-ink min-w-14 text-center">
                {currentSets} sets
              </span>
              <button
                type="button"
                onClick={() =>
                  setSetsAdjust((p) => ({ ...p, [index]: Math.min(10, currentSets + 1) }))
                }
                className="w-11 h-11 rounded-full bg-elevated border border-border flex items-center justify-center text-ink cursor-pointer"
                aria-label="Increase sets"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* INSTRUCTIONS */}
          <section className="space-y-2">
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-accent">
              INSTRUCTIONS
            </h3>
            <div className="space-y-2 text-[13px] text-ink leading-relaxed">
              {guide.instructions.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>

          {/* FOCUS AREA + MUSCLE MAP */}
          <section className="space-y-3">
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-accent">
              FOCUS AREA
            </h3>
            <div className="flex flex-wrap gap-2">
              {guide.focusAreas.map((fa) => (
                <span
                  key={fa.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-elevated border border-border text-[12px] font-semibold text-ink"
                >
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  {fa.label}
                </span>
              ))}
            </div>
            <div className="bg-elevated rounded-2xl border border-border p-4">
              <MuscleMapSvg muscleScores={muscleScores} view="both" />
            </div>
          </section>

          {/* COMMON MISTAKES */}
          <section className="space-y-2.5">
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-accent">
              COMMON MISTAKES
            </h3>
            <div className="space-y-3">
              {guide.mistakes.map((m, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-accent/12 text-accent text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <div className="text-[13px] font-bold text-ink">{m.title}</div>
                    <p className="text-[12px] text-muted mt-0.5 leading-relaxed">
                      {m.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* BREATHING TIPS */}
          <section className="space-y-2">
            <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-accent">
              BREATHING TIPS
            </h3>
            <ul className="space-y-1.5 text-[12.5px] text-ink list-disc pl-4">
              {guide.breathing.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </section>
        </div>

        {/* Bottom Prev / Index / Next + CLOSE */}
        <div className="px-4 py-3 border-t border-border bg-surface flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeIndex(Math.max(0, index - 1))}
              disabled={index === 0}
              className="w-11 h-11 rounded-full bg-elevated border border-border disabled:opacity-35 flex items-center justify-center text-ink cursor-pointer"
              aria-label="Previous exercise"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <span className="font-mono-num text-[12px] font-bold text-ink min-w-10 text-center">
              {index + 1}/{exercises.length}
            </span>
            <button
              type="button"
              onClick={() => onChangeIndex(Math.min(exercises.length - 1, index + 1))}
              disabled={index === exercises.length - 1}
              className="w-11 h-11 rounded-full bg-elevated border border-border disabled:opacity-35 flex items-center justify-center text-ink cursor-pointer"
              aria-label="Next exercise"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] py-3 rounded-full bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-[14px] tracking-wide cursor-pointer"
          >
            CLOSE
          </button>
        </div>

        {replaceOpen && (
          <ReplaceExerciseModal
            sectionLabel={sectionLabel}
            currentName={ex.name}
            onSelect={(def) => {
              onReplaceWith(index, def);
              setReplaceOpen(false);
            }}
            onClose={() => setReplaceOpen(false)}
          />
        )}
    </div>
  );
};
