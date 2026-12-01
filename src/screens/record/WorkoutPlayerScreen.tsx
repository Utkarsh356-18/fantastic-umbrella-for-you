import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Flag,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { ExerciseAnimation } from '../../components/ExerciseAnimation';
import { LoggedActivity } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { BottomSheet, Button, ToastBanner, useToast } from '../../components/ui';

export interface WorkoutPlayerProps {
  activity: LoggedActivity;
  initialProgress?: { exIdx: number; setIdx: number; totalElapsedS: number };
  onBack: (progress: { exIdx: number; setIdx: number; totalElapsedS: number; pct: number }) => void;
  onEdit: () => void;
  onFinish: (elapsedS: number) => void;
  onDiscard: () => void;
}

const HOLD_DURATION_MS = 750;
const RING_RADIUS = 10;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const WorkoutPlayerScreen: React.FC<WorkoutPlayerProps> = ({
  activity,
  initialProgress,
  onBack,
  onEdit,
  onFinish,
  onDiscard,
}) => {
  const exercises = activity.exercises ?? [];
  const [exIdx, setExIdx] = useState(initialProgress?.exIdx ?? 0);
  const [setIdx, setSetIdx] = useState(initialProgress?.setIdx ?? 0);
  const [totalElapsedS, setTotalElapsedS] = useState(initialProgress?.totalElapsedS ?? 0);
  const [phase, setPhase] = useState<'ready' | 'work' | 'rest'>('ready');
  const [countdownS, setCountdownS] = useState(20);
  const [readyStarted, setReadyStarted] = useState(false);
  const [readyRunning, setReadyRunning] = useState(false);
  const [running, setRunning] = useState(false);
  const [finishPromptOpen, setFinishPromptOpen] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [stageSplash, setStageSplash] = useState<'GET READY' | 'REST' | null>(null);

  const holdTimerRef = useRef<number | null>(null);
  const holdCompletedRef = useRef(false);
  const splashTimerRef = useRef<number | null>(null);
  const { toast, showToast, dismissToast } = useToast();

  const showSplashFor2s = useCallback((label: 'GET READY' | 'REST') => {
    if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
    setStageSplash(label);
    splashTimerRef.current = window.setTimeout(() => {
      setStageSplash(null);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (splashTimerRef.current) window.clearTimeout(splashTimerRef.current);
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  const currentEx = exercises[exIdx];
  const nextEx = exercises[exIdx + 1];
  const totalSets = currentEx?.sets.length ?? 0;
  const currentSet = currentEx?.sets[setIdx];

  const startWorkPhase = useCallback(() => {
    setPhase('work');
    setReadyRunning(false);
    setRunning(true);
  }, []);

  const advanceAfterRest = useCallback(() => {
    if (setIdx + 1 < totalSets) {
      setSetIdx((s) => s + 1);
    } else if (exIdx + 1 < exercises.length) {
      setExIdx((e) => e + 1);
      setSetIdx(0);
    }
    setPhase('work');
    setCountdownS(30);
    setRunning(true);
  }, [exIdx, exercises.length, setIdx, totalSets]);

  const triggerRestOrFinish = useCallback(() => {
    const isLastSet = setIdx + 1 >= totalSets;
    const isLastEx = exIdx + 1 >= exercises.length;
    if (isLastSet && isLastEx) {
      onFinish(totalElapsedS);
      return;
    }
    setPhase('rest');
    setCountdownS(20);
    showSplashFor2s('REST');
  }, [exIdx, exercises.length, onFinish, setIdx, showSplashFor2s, totalElapsedS, totalSets]);

  // Total workout timer — MUST NOT run during 'ready' (Get Ready)
  useEffect(() => {
    if (!running || phase === 'ready' || !currentEx) return;
    const id = window.setInterval(() => {
      setTotalElapsedS((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, currentEx]);

  // Get Ready (20s) countdown — independent of Total timer
  useEffect(() => {
    if (phase !== 'ready' || !readyRunning || !currentEx) return;
    const id = window.setInterval(() => {
      setCountdownS((c) => {
        if (c <= 1) {
          startWorkPhase();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, readyRunning, currentEx, startWorkPhase]);

  // Rest countdown
  useEffect(() => {
    if (phase !== 'rest' || !currentEx) return;
    const id = window.setInterval(() => {
      setCountdownS((c) => {
        if (c <= 1) {
          advanceAfterRest();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, currentEx, advanceAfterRest]);

  const handleCompleteOrSkip = () => {
    if (!currentEx) return;
    if (phase === 'ready') {
      startWorkPhase();
    } else if (phase === 'work') {
      triggerRestOrFinish();
    } else {
      advanceAfterRest();
    }
  };

  const handlePrev = () => {
    setPhase('work');
    setCountdownS(30);
    if (setIdx > 0) {
      setSetIdx(setIdx - 1);
    } else if (exIdx > 0) {
      setExIdx(exIdx - 1);
      setSetIdx(0);
    }
  };

  const handleBackWithProgress = () => {
    const totalAllSets = exercises.reduce((sum, e) => sum + e.sets.length, 0);
    const doneBefore = exercises
      .slice(0, exIdx)
      .reduce((sum, e) => sum + e.sets.length, 0);
    const completedSets = doneBefore + setIdx;
    const hasStarted = totalElapsedS > 0 || completedSets > 0;
    const pct =
      !hasStarted || totalAllSets === 0
        ? 0
        : Math.min(99, Math.max(5, Math.round((completedSets / totalAllSets) * 100)));
    onBack({ exIdx, setIdx, totalElapsedS, pct });
  };

  const handlePlayPause = () => {
    if (phase === 'ready') {
      if (!readyStarted) {
        setReadyStarted(true);
        setReadyRunning(true);
        showSplashFor2s('GET READY');
      } else {
        setReadyRunning((r) => !r);
      }
      return;
    }
    setRunning((r) => !r);
  };

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const startHoldFinish = () => {
    clearHoldTimer();
    holdCompletedRef.current = false;
    setHoldProgress(5);
    const start = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / HOLD_DURATION_MS) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        holdCompletedRef.current = true;
        clearHoldTimer();
        setHoldProgress(0);
        setDiscardConfirmOpen(false);
        setFinishPromptOpen(true);
      }
    }, 25);
  };

  const cancelHoldFinish = (showHint: boolean) => {
    const wasHolding = holdProgress > 0 && !holdCompletedRef.current;
    clearHoldTimer();
    setHoldProgress(0);
    if (showHint && wasHolding) {
      showToast('Hold to finish', { tone: 'info', durationMs: 1800 });
    }
  };

  const isPlayActive = phase === 'ready' ? readyRunning : running;
  const ringOffset = RING_CIRCUMFERENCE * (1 - holdProgress / 100);

  return (
    <div className="relative flex flex-col h-full bg-canvas text-ink">
      {/* Top Header */}
      <div className="px-4 pt-3 pb-2 space-y-1.5 shrink-0">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
          <button
            type="button"
            onClick={handleBackWithProgress}
            className="w-11 h-11 -ml-2 rounded-full hover:bg-elevated flex items-center justify-center cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5 text-ink" />
          </button>

          <div className="text-body font-bold text-ink text-center truncate px-1">
            {activity.title}
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="min-h-[44px] px-3 rounded-xl bg-elevated hover:bg-active border border-border text-micro font-bold text-ink flex items-center gap-1 cursor-pointer"
            aria-label="Edit exercises"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit
          </button>
        </div>

        <div className="flex items-center justify-center text-micro font-mono-num text-muted">
          <span>Total {formatDuration(totalElapsedS)}</span>
        </div>
      </div>

      {/* Focused Center Stage */}
      <div className="flex-1 flex flex-col justify-between px-4 py-3 overflow-y-auto no-scrollbar gap-3">
        {currentEx ? (
          <>
            {stageSplash ? (
              <div className="w-full h-48 shrink-0 rounded-2xl bg-surface border border-border flex flex-col items-center justify-center gap-1.5 select-none">
                <span
                  className={`text-[30px] font-extrabold tracking-widest uppercase ${
                    stageSplash === 'REST' ? 'text-success' : 'text-accent'
                  }`}
                >
                  {stageSplash}
                </span>
                <span className="text-body-sm font-semibold text-muted">
                  {stageSplash === 'REST'
                    ? `Next: ${
                        setIdx + 1 < totalSets
                          ? `${currentEx.name} (Set ${setIdx + 2})`
                          : nextEx?.name ?? 'Finish'
                      }`
                    : currentEx.name}
                </span>
              </div>
            ) : (
              <ExerciseAnimation
                exerciseName={
                  phase === 'rest' && setIdx + 1 >= totalSets && nextEx
                    ? nextEx.name
                    : currentEx.name
                }
                size="lg"
                paused={phase === 'work' && !running}
                dark
              />
            )}

            {/* Centered Exercise Info + Countdown */}
            <div className="text-center space-y-1 my-auto">
              <div
                className={`text-micro font-bold uppercase tracking-widest ${
                  phase === 'rest' ? 'text-success' : 'text-accent'
                }`}
              >
                {phase === 'ready'
                  ? `Get Ready · Exercise ${exIdx + 1} of ${exercises.length}`
                  : phase === 'rest'
                  ? 'Rest Break · Breathe'
                  : `Exercise ${exIdx + 1} of ${exercises.length} · Set ${setIdx + 1} of ${totalSets}`}
              </div>

              <h2 className="text-[22px] font-extrabold leading-tight text-ink">
                {phase === 'rest' ? 'Recover for Next Set' : currentEx.name}
              </h2>

              <p className="text-body font-mono-num text-muted">
                {phase === 'rest'
                  ? `Up next: ${
                      setIdx + 1 < totalSets
                        ? `${currentEx.name} (Set ${setIdx + 2})`
                        : nextEx?.name ?? 'Finish'
                    }`
                  : `Set ${setIdx + 1} of ${totalSets} · ${currentSet?.reps ?? 10} reps${
                      currentSet?.weightKg ? ` · ${currentSet.weightKg} kg` : ' · Bodyweight'
                    }`}
              </p>

              {(phase === 'rest' || phase === 'ready') && (
                <div className="pt-3 flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setCountdownS((c) => c + 25)}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-elevated hover:bg-active border border-border text-body-sm font-bold text-ink cursor-pointer"
                  >
                    +25s
                  </button>

                  <div
                    className={`font-mono-num text-[36px] font-bold tracking-tight leading-none min-w-24 ${
                      phase === 'ready' ? 'text-accent' : 'text-success'
                    }`}
                  >
                    {formatDuration(countdownS)}
                  </div>

                  <button
                    type="button"
                    onClick={phase === 'ready' ? startWorkPhase : advanceAfterRest}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-body-sm font-bold text-on-accent cursor-pointer ${
                      phase === 'ready'
                        ? 'bg-accent hover:bg-accent-hover'
                        : 'bg-success hover:opacity-90'
                    }`}
                  >
                    Skip
                  </button>
                </div>
              )}
            </div>

            {/* 3-Button Transport Controls */}
            <div className="flex items-center justify-center gap-5 pb-1 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                disabled={exIdx === 0 && setIdx === 0 && phase === 'work'}
                className="w-12 h-12 rounded-full bg-elevated hover:bg-active border border-border disabled:opacity-30 flex items-center justify-center cursor-pointer"
                aria-label="Previous"
              >
                <SkipBack className="w-5 h-5 text-ink" />
              </button>

              <button
                type="button"
                onClick={handlePlayPause}
                className="w-16 h-16 rounded-full bg-accent hover:bg-accent-hover text-on-accent flex items-center justify-center shadow-lg shadow-accent/25 cursor-pointer"
                aria-label={isPlayActive ? 'Pause' : 'Start'}
              >
                {isPlayActive ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleCompleteOrSkip}
                className="w-12 h-12 rounded-full bg-success hover:opacity-90 text-on-accent flex items-center justify-center cursor-pointer"
                aria-label={phase === 'rest' ? 'Skip rest' : 'Complete set'}
                title={phase === 'rest' ? 'Skip Rest' : 'Complete Set → Rest'}
              >
                {phase === 'rest' ? (
                  <SkipForward className="w-5 h-5" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="my-auto text-center space-y-3">
            <p className="text-card font-bold text-ink">No exercises in this session</p>
            <Button variant="primary" onClick={onEdit}>
              Add Exercises
            </Button>
          </div>
        )}
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Compact Single-Row Footer */}
      <div className="px-4 py-2 border-t border-border bg-surface flex items-center justify-between gap-3 shrink-0">
        {nextEx ? (
          <button
            type="button"
            onClick={() => {
              setExIdx(exIdx + 1);
              setSetIdx(0);
              setPhase('ready');
              setCountdownS(20);
              setReadyStarted(true);
              setReadyRunning(true);
            }}
            className="min-h-[44px] text-body-sm text-muted hover:text-ink truncate min-w-0 text-left cursor-pointer"
            title="Jump to next exercise"
          >
            Next: <strong className="text-ink">{nextEx.name}</strong> →
          </button>
        ) : (
          <span className="text-body-sm text-success font-semibold">Final exercise</span>
        )}

        <button
          type="button"
          onPointerDown={startHoldFinish}
          onPointerUp={() => cancelHoldFinish(true)}
          onPointerCancel={() => cancelHoldFinish(false)}
          onPointerLeave={() => cancelHoldFinish(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              showToast('Press and hold Finish to end workout', { tone: 'info' });
            }
          }}
          aria-label="Hold to finish workout"
          title="Press & hold to finish"
          className="relative min-h-[44px] px-4 py-2 rounded-full bg-ink text-canvas font-extrabold text-body-sm flex items-center gap-2 shrink-0 cursor-pointer select-none"
        >
          <span className="relative w-6 h-6 flex items-center justify-center">
            <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="2.5"
              />
              {holdProgress > 0 && (
                <circle
                  cx="12"
                  cy="12"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                />
              )}
            </svg>
            <Flag className="w-3 h-3 absolute" />
          </span>
          <span>{holdProgress > 0 ? 'Hold…' : 'Finish'}</span>
        </button>
      </div>

      {/* Finish BottomSheet */}
      <BottomSheet
        open={finishPromptOpen}
        onClose={() => setFinishPromptOpen(false)}
        title={`Nice work. ${exIdx + (setIdx > 0 ? 1 : 0)} of ${exercises.length} exercises`}
        subtitle={`Total time ${formatDuration(totalElapsedS)} · Stored locally`}
      >
        <div className="space-y-3">
          {totalElapsedS < 60 && (
            <p className="text-body-sm text-accent font-semibold">
              This one is very short ({totalElapsedS}s). Save it or discard?
            </p>
          )}

          {!discardConfirmOpen ? (
            <div className="space-y-2.5">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => {
                  setFinishPromptOpen(false);
                  onFinish(totalElapsedS);
                }}
              >
                Review and save
              </Button>
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => setFinishPromptOpen(false)}
              >
                Resume
              </Button>
              <button
                type="button"
                onClick={() => setDiscardConfirmOpen(true)}
                className="w-full min-h-[44px] py-2 text-center text-body-sm font-semibold text-muted hover:text-danger-text cursor-pointer"
              >
                Discard
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <p className="text-body-sm text-muted">
                Delete this activity? It will be kept for 7 days in Recently discarded.
              </p>
              <div className="flex gap-2.5">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setDiscardConfirmOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  onClick={() => {
                    setDiscardConfirmOpen(false);
                    setFinishPromptOpen(false);
                    onDiscard();
                  }}
                >
                  Confirm Discard
                </Button>
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
};
