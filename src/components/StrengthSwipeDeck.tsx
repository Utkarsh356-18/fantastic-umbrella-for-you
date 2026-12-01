import React, { useRef, useState } from 'react';
import {
  Flame,
  Dumbbell,
  Zap,
  Shield,
  TrendingUp,
  Clock,
  ChevronRight,
  X,
  Play,
  Sparkles,
  Sun,
  Moon,
  Wind,
  HeartPulse,
  Layers,
  ArrowLeft,
  GripVertical,
  ArrowLeftRight,
  MoreVertical,
  RotateCcw,
} from 'lucide-react';
import { ActivityExercise, ExerciseDefinition } from '../types';
import { EXERCISE_LIBRARY } from '../data/mockData';
import { ExerciseAnimation } from './ExerciseAnimation';
import { ExerciseDetailSheet, ReplaceExerciseModal } from './ExerciseDetailSheet';

export interface GoalCardItem {
  id: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  duration: string;
  levelTag: string;
  icon: React.ReactNode;
  accentBg: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    rest: string;
    exerciseId?: string;
  }[];
}

const HOME_WORKOUT_CARDS: GoalCardItem[] = [
  {
    id: 'hw_beginner',
    sectionLabel: 'Home Workout',
    title: 'Beginner',
    subtitle: 'Full-body basics',
    duration: '20 min',
    levelTag: 'No equipment',
    icon: <Shield className="w-4 h-4 text-[#8DAA91]" />,
    accentBg: 'bg-[#8DAA91]/12',
    exercises: [
      { name: 'Jumping Jacks', sets: 2, reps: '30 sec', rest: '20s' },
      { name: 'Incline Push-Ups', sets: 3, reps: '10 reps', rest: '45s' },
      { name: 'Bodyweight Squats', sets: 3, reps: '12 reps', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Reverse Lunges', sets: 3, reps: '10 / leg', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Glute Bridges', sets: 3, reps: '12 reps', rest: '45s' },
      { name: 'Standing Calf Raises', sets: 3, reps: '15 reps', rest: '30s', exerciseId: 'ex_calf' },
      { name: 'Forearm Plank', sets: 3, reps: '30 sec', rest: '30s', exerciseId: 'ex_plank' },
      { name: 'Child’s Pose Stretch', sets: 1, reps: '45 sec', rest: '0s' },
    ],
  },
  {
    id: 'hw_intermediate',
    sectionLabel: 'Home Workout',
    title: 'Intermediate',
    subtitle: 'Balanced strength',
    duration: '30 min',
    levelTag: 'Bodyweight / DB',
    icon: <TrendingUp className="w-4 h-4 text-[#8AA0BD]" />,
    accentBg: 'bg-[#8AA0BD]/12',
    exercises: [
      { name: 'Jumping Jacks', sets: 2, reps: '40 sec', rest: '15s' },
      { name: 'Standard Push-Ups', sets: 4, reps: '12–15 reps', rest: '45s', exerciseId: 'ex_bench' },
      { name: 'Bulgarian Split Squats', sets: 3, reps: '10 / leg', rest: '60s', exerciseId: 'ex_squat' },
      { name: 'Dumbbell Bent-Over Row', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 3, reps: '10 reps', rest: '60s', exerciseId: 'ex_ohp' },
      { name: 'Romanian Deadlift', sets: 3, reps: '12 reps', rest: '60s', exerciseId: 'ex_deadlift' },
      { name: 'Mountain Climbers', sets: 3, reps: '35 sec', rest: '30s', exerciseId: 'ex_plank' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '30s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_advanced',
    sectionLabel: 'Home Workout',
    title: 'Advanced',
    subtitle: 'High-tension power',
    duration: '40 min',
    levelTag: 'Intense',
    icon: <Zap className="w-4 h-4 text-[#F0A31A]" />,
    accentBg: 'bg-orange-50',
    exercises: [
      { name: 'Burpees Warm-Up', sets: 2, reps: '10 reps', rest: '30s' },
      { name: 'Pike / Handstand Push-Ups', sets: 4, reps: '8–10 reps', rest: '75s', exerciseId: 'ex_ohp' },
      { name: 'Pistol Squat Progressions', sets: 4, reps: '6 / leg', rest: '75s', exerciseId: 'ex_squat' },
      { name: 'Explosive Push-Ups', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Explosive Burpee Pull-Ups', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_pulldown' },
      { name: 'Single-Leg Romanian Deadlift', sets: 3, reps: '10 / leg', rest: '60s', exerciseId: 'ex_deadlift' },
      { name: 'Jump Squats', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Hollow Body Hold', sets: 4, reps: '50 sec', rest: '40s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_weight_loss',
    sectionLabel: 'Home Workout',
    title: 'Weight Loss',
    subtitle: 'Fat-burn circuit',
    duration: '25 min',
    levelTag: 'High burn',
    icon: <Flame className="w-4 h-4 text-rose-600" />,
    accentBg: 'bg-rose-50',
    exercises: [
      { name: 'Jumping Jacks', sets: 4, reps: '45 sec', rest: '15s' },
      { name: 'High Knees', sets: 4, reps: '40 sec', rest: '20s' },
      { name: 'Mountain Climbers', sets: 4, reps: '40 sec', rest: '20s', exerciseId: 'ex_plank' },
      { name: 'Squat Jumps', sets: 4, reps: '15 reps', rest: '25s', exerciseId: 'ex_squat' },
      { name: 'Push-Up to Shoulder Tap', sets: 3, reps: '12 reps', rest: '30s', exerciseId: 'ex_bench' },
      { name: 'Reverse Lunge Jumps', sets: 3, reps: '12 / leg', rest: '30s', exerciseId: 'ex_squat' },
      { name: 'Burpees', sets: 4, reps: '12 reps', rest: '30s' },
      { name: 'Forearm Plank Jacks', sets: 3, reps: '35 sec', rest: '30s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_muscle_build',
    sectionLabel: 'Home Workout',
    title: 'Muscle Build',
    subtitle: 'Hypertrophy focus',
    duration: '35 min',
    levelTag: 'Volume',
    icon: <Dumbbell className="w-4 h-4 text-violet-600" />,
    accentBg: 'bg-violet-50',
    exercises: [
      { name: 'Tempo Push-Ups (3s down)', sets: 4, reps: '12 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Bulgarian Split Squats', sets: 4, reps: '10 / leg', rest: '60s', exerciseId: 'ex_squat' },
      { name: 'Bent-Over Barbell Row', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_ohp' },
      { name: 'Romanian Deadlift', sets: 4, reps: '10 reps', rest: '75s', exerciseId: 'ex_deadlift' },
      { name: 'Dumbbell Bicep Curl', sets: 4, reps: '12 reps', rest: '45s', exerciseId: 'ex_curl' },
      { name: 'Standing Calf Raise', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_calf' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
];

const YOGA_CARDS: GoalCardItem[] = [
  {
    id: 'yoga_morning',
    sectionLabel: 'Yoga',
    title: 'Morning Flow',
    subtitle: 'Energise spine & hips',
    duration: '15 min',
    levelTag: 'All levels',
    icon: <Sun className="w-4 h-4 text-[#F0A31A]" />,
    accentBg: 'bg-[#F0A31A]/12',
    exercises: [
      { name: 'Cat–Cow Warm-Up', sets: 2, reps: '60 sec', rest: '15s' },
      { name: 'Sun Salutation A', sets: 4, reps: '1 flow', rest: '20s' },
      { name: 'Low Lunge Twist', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Downward Dog Pedal', sets: 2, reps: '45 sec', rest: '15s' },
    ],
  },
  {
    id: 'yoga_mobility',
    sectionLabel: 'Yoga',
    title: 'Flexibility',
    subtitle: 'Hamstrings & shoulders',
    duration: '25 min',
    levelTag: 'Deep stretch',
    icon: <Wind className="w-4 h-4 text-teal-600" />,
    accentBg: 'bg-teal-50',
    exercises: [
      { name: 'Seated Forward Fold', sets: 3, reps: '60 sec', rest: '20s' },
      { name: 'Pigeon Pose', sets: 2, reps: '60s / side', rest: '20s' },
      { name: 'Thread the Needle', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Reclined Butterfly', sets: 1, reps: '90 sec', rest: '0s' },
    ],
  },
  {
    id: 'yoga_recovery',
    sectionLabel: 'Yoga',
    title: 'Runner Recovery',
    subtitle: 'Calves, quads & IT band',
    duration: '20 min',
    levelTag: 'Post-run',
    icon: <HeartPulse className="w-4 h-4 text-rose-600" />,
    accentBg: 'bg-rose-50',
    exercises: [
      { name: 'Half Splits Stretch', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Lizard Lunge', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Supine Figure-4', sets: 2, reps: '60s / side', rest: '15s' },
      { name: 'Legs-Up-the-Wall', sets: 1, reps: '3 min', rest: '0s' },
    ],
  },
  {
    id: 'yoga_core',
    sectionLabel: 'Yoga',
    title: 'Core & Balance',
    subtitle: 'Stability & breath',
    duration: '25 min',
    levelTag: 'Intermediate',
    icon: <Sparkles className="w-4 h-4 text-indigo-600" />,
    accentBg: 'bg-indigo-50',
    exercises: [
      { name: 'Boat Pose Hold', sets: 3, reps: '40 sec', rest: '25s', exerciseId: 'ex_plank' },
      { name: 'Warrior III Balance', sets: 2, reps: '35s / side', rest: '20s' },
      { name: 'Side Plank', sets: 2, reps: '40s / side', rest: '20s', exerciseId: 'ex_plank' },
      { name: 'Tree Pose', sets: 2, reps: '45s / side', rest: '15s' },
    ],
  },
  {
    id: 'yoga_sleep',
    sectionLabel: 'Yoga',
    title: 'Evening Unwind',
    subtitle: 'Parasympathetic reset',
    duration: '15 min',
    levelTag: 'Restorative',
    icon: <Moon className="w-4 h-4 text-slate-700" />,
    accentBg: 'bg-slate-100',
    exercises: [
      { name: 'Child’s Pose Breathing', sets: 1, reps: '2 min', rest: '0s' },
      { name: 'Supine Spinal Twist', sets: 2, reps: '60s / side', rest: '15s' },
      { name: 'Happy Baby Pose', sets: 1, reps: '90 sec', rest: '0s' },
      { name: 'Savasana', sets: 1, reps: '3 min', rest: '0s' },
    ],
  },
];

const WEIGHT_TRAINING_CARDS: GoalCardItem[] = [
  {
    id: 'wt_push',
    sectionLabel: 'Weight Training',
    title: 'Push Day',
    subtitle: 'Chest · Shoulders · Tri',
    duration: '45 min',
    levelTag: 'Barbell & DB',
    icon: <Dumbbell className="w-4 h-4 text-[#F0A31A]" />,
    accentBg: 'bg-orange-50',
    exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: '8 reps', rest: '90s', exerciseId: 'ex_bench' },
      { name: 'Overhead Press', sets: 4, reps: '8–10 reps', rest: '75s', exerciseId: 'ex_ohp' },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'wt_pull',
    sectionLabel: 'Weight Training',
    title: 'Pull Day',
    subtitle: 'Back · Lats · Biceps',
    duration: '45 min',
    levelTag: 'Barbell & Cable',
    icon: <Layers className="w-4 h-4 text-[#8AA0BD]" />,
    accentBg: 'bg-[#8AA0BD]/12',
    exercises: [
      { name: 'Bent-Over Barbell Row', sets: 4, reps: '8–10 reps', rest: '90s', exerciseId: 'ex_row' },
      { name: 'Lat Pulldown', sets: 4, reps: '10 reps', rest: '75s', exerciseId: 'ex_pulldown' },
      { name: 'Dumbbell Bicep Curl', sets: 3, reps: '12 reps', rest: '45s', exerciseId: 'ex_curl' },
      { name: 'Romanian Deadlift', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_deadlift' },
    ],
  },
  {
    id: 'wt_legs',
    sectionLabel: 'Weight Training',
    title: 'Leg Day',
    subtitle: 'Quads · Hams · Calves',
    duration: '50 min',
    levelTag: 'Heavy compound',
    icon: <TrendingUp className="w-4 h-4 text-[#8DAA91]" />,
    accentBg: 'bg-[#8DAA91]/12',
    exercises: [
      { name: 'Barbell Back Squat', sets: 4, reps: '6–8 reps', rest: '120s', exerciseId: 'ex_squat' },
      { name: 'Romanian Deadlift', sets: 4, reps: '8–10 reps', rest: '90s', exerciseId: 'ex_deadlift' },
      { name: 'Standing Calf Raise', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_calf' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'wt_full',
    sectionLabel: 'Weight Training',
    title: 'Full Body',
    subtitle: '3-day strength split',
    duration: '40 min',
    levelTag: 'Compound',
    icon: <Zap className="w-4 h-4 text-violet-600" />,
    accentBg: 'bg-violet-50',
    exercises: [
      { name: 'Barbell Back Squat', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_squat' },
      { name: 'Barbell Bench Press', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_bench' },
      { name: 'Bent-Over Barbell Row', sets: 3, reps: '10 reps', rest: '75s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 3, reps: '10 reps', rest: '75s', exerciseId: 'ex_ohp' },
    ],
  },
];

interface HomeWorkoutSectionProps {
  onSelectGoal: (goal: GoalCardItem) => void;
}

const HorizontalCardRow: React.FC<{
  title: string;
  cards: GoalCardItem[];
  onSelect: (card: GoalCardItem) => void;
}> = ({ title, cards, onSelect }) => (
  <section className="space-y-2">
    <div className="flex items-center justify-between">
      <h2 className="text-[15px] font-bold text-[#ECE7DF]">{title}</h2>
      <span className="text-[11px] text-[#A39D93]">Swipe ← →</span>
    </div>

    <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
      {cards.map((card) => (
        <button
          key={card.id}
          onClick={() => onSelect(card)}
          className="snap-start shrink-0 w-36 bg-[#16171B] rounded-2xl border border-[#2A2B31] hover:border-[#3A3B42] p-3 text-left flex flex-col justify-between gap-2.5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <div className={`w-8 h-8 rounded-xl ${card.accentBg} flex items-center justify-center`}>
              {card.icon}
            </div>
            <span className="text-[10px] font-semibold text-[#A39D93] flex items-center gap-0.5 tabular-nums">
              <Clock className="w-3 h-3" />
              {card.duration}
            </span>
          </div>

          <div>
            <div className="text-[13.5px] font-bold text-[#ECE7DF] leading-tight">
              {card.title}
            </div>
            <div className="text-[11px] text-[#A39D93] mt-0.5 truncate">{card.subtitle}</div>
          </div>

          <div className="flex items-center justify-between text-[10.5px] font-bold text-[#F0A31A] pt-1 border-t border-[#2A2B31]">
            <span>{card.exercises.length} exercises</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </button>
      ))}
    </div>
  </section>
);

export const StrengthSwipeDeck: React.FC<HomeWorkoutSectionProps> = ({
  onSelectGoal,
}) => {
  return (
    <div className="space-y-4">
      <HorizontalCardRow
        title="Home Workout"
        cards={HOME_WORKOUT_CARDS}
        onSelect={onSelectGoal}
      />
      <HorizontalCardRow
        title="Yoga"
        cards={YOGA_CARDS}
        onSelect={onSelectGoal}
      />
      <HorizontalCardRow
        title="Weight Training"
        cards={WEIGHT_TRAINING_CARDS}
        onSelect={onSelectGoal}
      />
    </div>
  );
};

export const GoalDetailScreen: React.FC<{
  goal: GoalCardItem;
  savedProgress?: { exIdx: number; setIdx: number; totalElapsedS: number; pct: number };
  onBack: () => void;
  onStartStrengthSession: (title: string, exercises: ActivityExercise[], resume?: boolean) => void;
  onRestartStrengthSession: (title: string, exercises: ActivityExercise[]) => void;
  onEditGoalExercises: (title: string, exercises: ActivityExercise[]) => void;
}> = ({
  goal,
  savedProgress,
  onBack,
  onStartStrengthSession,
  onRestartStrengthSession,
  onEditGoalExercises,
}) => {
  const [exercises, setExercises] = useState(goal.exercises);
  const [showStickyStart, setShowStickyStart] = useState(false);
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);
  const [replaceIdx, setReplaceIdx] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const topStartRef = useRef<HTMLButtonElement>(null);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    const topBtn = topStartRef.current;
    if (!container || !topBtn) return;
    const btnRect = topBtn.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    setShowStickyStart(btnRect.bottom <= containerRect.top + 2);
  };

  const buildMappedExercises = (): ActivityExercise[] =>
    exercises.map((ex, idx) => {
      const lib = ex.exerciseId
        ? EXERCISE_LIBRARY.find((e) => e.id === ex.exerciseId)
        : undefined;
      const parsedReps = parseInt(ex.reps, 10) || 10;
      return {
        id: `hw_${goal.id}_${idx}_${Date.now()}`,
        exerciseId: lib?.id ?? `curated_${goal.id}_${idx}`,
        name: ex.name,
        muscles: lib?.muscles ?? [{ group: 'core', weight: 0.6 }],
        sets: Array.from({ length: ex.sets }, (_, sIdx) => ({
          id: `hws_${idx}_${sIdx}`,
          reps: parsedReps,
          weightKg: goal.sectionLabel === 'Weight Training' && lib && !lib.isTimed ? 50 : null,
        })),
      };
    });

  const replaceExerciseWith = (idx: number, def: ExerciseDefinition) => {
    setExercises((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              name: def.name,
              exerciseId: def.id,
            }
          : item
      )
    );
  };

  return (
    <div className="relative flex flex-col h-full bg-[#16171B] overflow-hidden">
      {/* Floating Top Nav Controls (always reachable) */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        <button
          onClick={onBack}
          className="pointer-events-auto w-9 h-9 rounded-full bg-[#0D0E10]/70 backdrop-blur text-[#ECE7DF] hover:bg-[#0D0E10] flex items-center justify-center cursor-pointer shadow-sm"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => onEditGoalExercises(`${goal.sectionLabel} · ${goal.title}`, buildMappedExercises())}
          className="pointer-events-auto w-9 h-9 rounded-full bg-[#0D0E10]/70 backdrop-blur text-[#ECE7DF] hover:bg-[#0D0E10] flex items-center justify-center cursor-pointer shadow-sm"
          aria-label="Workout options"
        >
          <MoreVertical className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Unified Full-Screen Scroll Container (Hero Banner + Sheet scroll together) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto no-scrollbar pb-24"
      >
        {/* Top Hero Banner (scrolls naturally with content) */}
        <div className="relative h-44 bg-[#2A2B31] overflow-hidden">
          <img
            src={
              goal.sectionLabel === 'Yoga'
                ? '/banners/yoga.jpg'
                : goal.sectionLabel === 'Weight Training'
                ? '/banners/weight-training.jpg'
                : '/banners/home-workout.jpg'
            }
            alt={goal.sectionLabel}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/60" />
          <span className="absolute bottom-7 left-4 text-[10.5px] font-bold uppercase tracking-widest text-[#ECE7DF] bg-black/45 backdrop-blur-sm px-2.5 py-1 rounded-full">
            {goal.sectionLabel}
          </span>
        </div>

        {/* Overlapping White Sheet Content */}
        <div className="relative -mt-4 bg-[#16171B] rounded-t-3xl px-4 pt-5 space-y-4">
          {/* Title & Meta */}
          <div>
            <h1 className="text-[22px] font-extrabold text-[#ECE7DF] tracking-tight leading-tight">
              {goal.title}
            </h1>
            <div className="flex items-center gap-4 mt-1.5 text-[12px] font-semibold text-[#A39D93]">
              <span className="flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#ECE7DF]" />
                {goal.duration}
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Flame className="w-3.5 h-3.5 text-[#F0A31A]" />
                {exercises.length} Exercises
              </span>
            </div>
          </div>

          {/* Top CTA: Single Start when fresh, or Progress % + Restart / Continue when paused/left mid-workout */}
          {savedProgress && savedProgress.pct > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11.5px] font-bold">
                <span className="text-[#A39D93]">Workout in progress</span>
                <span className="text-[#F0A31A] tabular-nums">{savedProgress.pct}% completed</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1F2025] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F0A31A] transition-all"
                  style={{ width: `${savedProgress.pct}%` }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  ref={topStartRef}
                  onClick={() =>
                    onRestartStrengthSession(
                      `${goal.sectionLabel} · ${goal.title}`,
                      buildMappedExercises()
                    )
                  }
                  className="px-4 py-3.5 rounded-full bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[#ECE7DF] font-bold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart
                </button>
                <button
                  onClick={() =>
                    onStartStrengthSession(
                      `${goal.sectionLabel} · ${goal.title}`,
                      buildMappedExercises(),
                      true
                    )
                  }
                  className="flex-1 py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Continue ({savedProgress.pct}%)
                </button>
              </div>
            </div>
          ) : (
            <button
              ref={topStartRef}
              onClick={() =>
                onStartStrengthSession(
                  `${goal.sectionLabel} · ${goal.title}`,
                  buildMappedExercises()
                )
              }
              className="w-full py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {goal.title}
            </button>
          )}

          {/* Exercises Header + Edit > */}
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-[15px] font-bold text-[#ECE7DF]">Exercises</h2>
            <button
              onClick={() =>
                onEditGoalExercises(`${goal.sectionLabel} · ${goal.title}`, buildMappedExercises())
              }
              className="text-[12.5px] font-bold text-[#F0A31A] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Edit
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Exercise Rows */}
          <div className="divide-y divide-[#F1F3F6]">
            {exercises.map((ex, idx) => (
              <div
                key={idx}
                onClick={() => setInspectIdx(idx)}
                className="py-3 flex items-center gap-3 cursor-pointer hover:bg-[#1F2025] -mx-2 px-2 rounded-xl transition-colors"
              >
                <GripVertical className="w-4 h-4 text-[#3A3B42] shrink-0" />
                <ExerciseAnimation exerciseName={ex.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-bold text-[#ECE7DF] truncate">
                    {ex.name}
                  </div>
                  <div className="text-[12px] font-mono-num text-[#A39D93] mt-0.5">
                    {ex.sets} × {ex.reps} · Rest {ex.rest}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setReplaceIdx(idx);
                  }}
                  className="p-2 rounded-full hover:bg-[#16171B] text-[#A39D93] hover:text-[#ECE7DF] shrink-0 cursor-pointer"
                  title="Replace exercise"
                  aria-label="Replace exercise"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA (w) — overlay so no layout jump when scrolling */}
      {showStickyStart && (
        <div className="absolute inset-x-0 bottom-0 p-4 border-t border-[#2A2B31] bg-[#16171B]/95 backdrop-blur-sm z-20">
          {savedProgress && savedProgress.pct > 0 ? (
            <div className="flex gap-2">
              <button
                onClick={() =>
                  onRestartStrengthSession(
                    `${goal.sectionLabel} · ${goal.title}`,
                    buildMappedExercises()
                  )
                }
                className="px-4 py-3.5 rounded-full bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[#ECE7DF] font-bold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                onClick={() =>
                  onStartStrengthSession(
                    `${goal.sectionLabel} · ${goal.title}`,
                    buildMappedExercises(),
                    true
                  )
                }
                className="flex-1 py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Continue ({savedProgress.pct}%)
              </button>
            </div>
          ) : (
            <button
              onClick={() =>
                onStartStrengthSession(
                  `${goal.sectionLabel} · ${goal.title}`,
                  buildMappedExercises()
                )
              }
              className="w-full py-3.5 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {goal.title}
            </button>
          )}
        </div>
      )}

      {/* Exercise Description Sheet on Click */}
      {inspectIdx !== null && (
        <ExerciseDetailSheet
          sectionLabel={goal.sectionLabel}
          exercises={exercises}
          index={inspectIdx}
          onChangeIndex={setInspectIdx}
          onReplaceWith={replaceExerciseWith}
          onClose={() => setInspectIdx(null)}
        />
      )}

      {/* Replace Exercise List Modal (when clicking ⇄ on row) */}
      {replaceIdx !== null && exercises[replaceIdx] && (
        <ReplaceExerciseModal
          sectionLabel={goal.sectionLabel}
          currentName={exercises[replaceIdx].name}
          onSelect={(def) => {
            replaceExerciseWith(replaceIdx, def);
            setReplaceIdx(null);
          }}
          onClose={() => setReplaceIdx(null)}
        />
      )}
    </div>
  );
};
