import React, { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Clock,
  ChevronRight,
  Play,
  ArrowLeft,
  GripVertical,
  ArrowLeftRight,
  MoreVertical,
  RotateCcw,
} from 'lucide-react';
import { ActivityExercise, ExerciseDefinition } from '../../types';
import { EXERCISE_LIBRARY } from '../../data/mockData';
import { ExerciseAnimation } from '../../components/ExerciseAnimation';
import { ExerciseDetailSheet, ReplaceExerciseModal } from '../../components/ExerciseDetailSheet';
import { usePersistedState } from '../../utils/storage';
import type { GoalCardItem } from './programCards';

export interface GoalDetailScreenProps {
  goal: GoalCardItem;
  savedProgress?: { exIdx: number; setIdx: number; totalElapsedS: number; pct: number };
  onBack: () => void;
  onStartStrengthSession: (title: string, exercises: ActivityExercise[], resume?: boolean) => void;
  onRestartStrengthSession: (title: string, exercises: ActivityExercise[]) => void;
  onEditGoalExercises: (title: string, exercises: ActivityExercise[]) => void;
}

export const GoalDetailScreen: React.FC<GoalDetailScreenProps> = ({
  goal,
  savedProgress,
  onBack,
  onStartStrengthSession,
  onRestartStrengthSession,
  onEditGoalExercises,
}) => {
  const [swapsByGoalId, setSwapsByGoalId] = usePersistedState<
    Record<string, GoalCardItem['exercises']>
  >('kineta_goal_exercise_swaps', {});
  const exercises = swapsByGoalId[goal.id] ?? goal.exercises;

  const [showStickyStart, setShowStickyStart] = useState(false);
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);
  const [replaceIdx, setReplaceIdx] = useState<number | null>(null);
  const [prevGoalId, setPrevGoalId] = useState(goal.id);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const topStartRef = useRef<HTMLButtonElement>(null);

  if (prevGoalId !== goal.id) {
    setPrevGoalId(goal.id);
    setInspectIdx(null);
    setReplaceIdx(null);
    setShowStickyStart(false);
  }

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [goal.id]);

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
    setSwapsByGoalId((prev) => {
      const base = prev[goal.id] ?? goal.exercises;
      const updated = base.map((item, i) =>
        i === idx
          ? {
              ...item,
              name: def.name,
              exerciseId: def.id,
            }
          : item
      );
      return { ...prev, [goal.id]: updated };
    });
  };

  const bannerSrc =
    goal.sectionLabel === 'Yoga'
      ? '/banners/yoga.webp'
      : goal.sectionLabel === 'Weight Training'
      ? '/banners/weight-training.webp'
      : '/banners/home-workout.webp';

  return (
    <div className="relative flex flex-col h-full bg-surface overflow-hidden">
      {/* Floating Top Nav Controls */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto w-11 h-11 rounded-full bg-canvas/75 backdrop-blur text-ink hover:bg-canvas flex items-center justify-center cursor-pointer shadow-sm"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onEditGoalExercises(`${goal.sectionLabel} · ${goal.title}`, buildMappedExercises())}
          className="pointer-events-auto w-11 h-11 rounded-full bg-canvas/75 backdrop-blur text-ink hover:bg-canvas flex items-center justify-center cursor-pointer shadow-sm"
          aria-label="Edit workout exercises"
        >
          <MoreVertical className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Unified Full-Screen Scroll Container */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto no-scrollbar pb-24"
      >
        {/* Top Hero Banner */}
        <div className="relative h-44 bg-active overflow-hidden">
          <img
            src={bannerSrc}
            alt={goal.sectionLabel}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-canvas/45 via-canvas/15 to-canvas/70" />
          <span className="absolute bottom-7 left-4 text-[10.5px] font-bold uppercase tracking-widest text-ink bg-canvas/55 backdrop-blur-sm px-2.5 py-1 rounded-full">
            {goal.sectionLabel}
          </span>
        </div>

        {/* Overlapping Sheet Content */}
        <div className="relative -mt-4 bg-surface rounded-t-3xl px-4 pt-5 space-y-4">
          {/* Title & Meta */}
          <div>
            <h1 className="text-[22px] font-extrabold text-ink tracking-tight leading-tight">
              {goal.title}
            </h1>
            <div className="flex items-center gap-4 mt-1.5 text-[12px] font-semibold text-muted">
              <span className="flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-ink" />
                {goal.duration}
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Flame className="w-3.5 h-3.5 text-accent" />
                {exercises.length} Exercises
              </span>
            </div>
          </div>

          {/* Top CTA */}
          {savedProgress && savedProgress.pct > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11.5px] font-bold">
                <span className="text-muted">Workout in progress</span>
                <span className="text-accent tabular-nums">{savedProgress.pct}% completed</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-elevated overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${savedProgress.pct}%` }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  ref={topStartRef}
                  onClick={() =>
                    onRestartStrengthSession(
                      `${goal.sectionLabel} · ${goal.title}`,
                      buildMappedExercises()
                    )
                  }
                  className="min-h-[44px] px-4 py-3 rounded-full bg-elevated hover:bg-active border border-border text-ink font-bold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restart
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartStrengthSession(
                      `${goal.sectionLabel} · ${goal.title}`,
                      buildMappedExercises(),
                      true
                    )
                  }
                  className="flex-1 min-h-[44px] py-3 rounded-full bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Continue ({savedProgress.pct}%)
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              ref={topStartRef}
              onClick={() =>
                onStartStrengthSession(
                  `${goal.sectionLabel} · ${goal.title}`,
                  buildMappedExercises()
                )
              }
              className="w-full min-h-[48px] py-3.5 rounded-full bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {goal.title}
            </button>
          )}

          {/* Exercises Header + Edit */}
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-[15px] font-bold text-ink">Exercises</h2>
            <button
              type="button"
              onClick={() =>
                onEditGoalExercises(`${goal.sectionLabel} · ${goal.title}`, buildMappedExercises())
              }
              className="min-h-[44px] px-2 text-[12.5px] font-bold text-accent hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Edit
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Exercise Rows */}
          <div className="divide-y divide-border">
            {exercises.map((ex, idx) => (
              <div key={`${goal.id}-${idx}`} className="py-1.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setInspectIdx(idx)}
                  className="flex-1 min-w-0 min-h-[44px] py-1.5 flex items-center gap-3 text-left cursor-pointer hover:bg-elevated px-2 -ml-2 rounded-xl transition-colors"
                >
                  <GripVertical className="w-4 h-4 text-muted/60 shrink-0" />
                  <ExerciseAnimation exerciseName={ex.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold text-ink truncate">
                      {ex.name}
                    </div>
                    <div className="text-[12px] font-mono-num text-muted mt-0.5">
                      {ex.sets} × {ex.reps} · Rest {ex.rest}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setReplaceIdx(idx)}
                  className="w-11 h-11 rounded-full hover:bg-elevated text-muted hover:text-ink flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label={`Replace ${ex.name}`}
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      {showStickyStart && (
        <div className="absolute inset-x-0 bottom-0 p-4 border-t border-border bg-surface/95 backdrop-blur-sm z-20">
          {savedProgress && savedProgress.pct > 0 ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onRestartStrengthSession(
                    `${goal.sectionLabel} · ${goal.title}`,
                    buildMappedExercises()
                  )
                }
                className="min-h-[44px] px-4 py-3 rounded-full bg-elevated hover:bg-active border border-border text-ink font-bold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                Restart
              </button>
              <button
                type="button"
                onClick={() =>
                  onStartStrengthSession(
                    `${goal.sectionLabel} · ${goal.title}`,
                    buildMappedExercises(),
                    true
                  )
                }
                className="flex-1 min-h-[44px] py-3 rounded-full bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Continue ({savedProgress.pct}%)
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                onStartStrengthSession(
                  `${goal.sectionLabel} · ${goal.title}`,
                  buildMappedExercises()
                )
              }
              className="w-full min-h-[48px] py-3.5 rounded-full bg-accent hover:bg-accent-hover text-on-accent font-extrabold text-[15px] flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start {goal.title}
            </button>
          )}
        </div>
      )}

      {/* Exercise Description Sheet */}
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

      {/* Replace Exercise List Modal */}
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
