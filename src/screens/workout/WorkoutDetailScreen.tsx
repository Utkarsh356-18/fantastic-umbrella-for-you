import React, { useState } from 'react';
import {
  MapPin,
  Play,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Watch,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Pill,
  ScreenHeader,
  ToastBanner,
  useToast,
} from '../../components/ui';
import { RouteMapSvg } from '../../components/RouteMapSvg';
import { SPORTS } from '../../data/mockData';
import type { Difficulty, GuidedWorkout, ScreenStateMode } from '../../types';

export interface WorkoutDetailProps {
  workout: GuidedWorkout;
  onBack: () => void;
  onRecordNow: (workout: GuidedWorkout) => void;
  onRate: (id: string, rating: 'up' | 'down') => void;
  stateMode: ScreenStateMode;
}

const DIFFICULTY_TONE: Record<Difficulty, 'success' | 'info' | 'accent' | 'neutral'> = {
  Easier: 'success',
  Steady: 'info',
  Harder: 'accent',
  Variety: 'neutral',
};

export const WorkoutDetailScreen: React.FC<WorkoutDetailProps> = ({
  workout,
  onBack,
  onRecordNow,
  onRate,
  stateMode,
}) => {
  const sport = SPORTS.find((s) => s.id === workout.sportId) ?? SPORTS[0];
  const [routeRetried, setRouteRetried] = useState(false);
  const { toast, showToast, dismissToast } = useToast();

  return (
    <div className="relative flex flex-col h-full bg-canvas">
      <ScreenHeader
        title={sport.name}
        onBack={onBack}
        backLabel="Back to workouts"
        rightSlot={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onRate(workout.id, 'up')}
              aria-pressed={workout.rating === 'up'}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                workout.rating === 'up'
                  ? 'bg-success/12 border-success/40 text-success'
                  : 'border-transparent text-muted hover:bg-elevated hover:text-ink'
              }`}
              aria-label="Thumbs up"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onRate(workout.id, 'down')}
              aria-pressed={workout.rating === 'down'}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                workout.rating === 'down'
                  ? 'bg-danger-soft border-danger/40 text-danger-text'
                  : 'border-transparent text-muted hover:bg-elevated hover:text-ink'
              }`}
              aria-label="Thumbs down"
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {stateMode === 'loading' ? (
          <div className="space-y-3">
            <div className="h-6 w-28 rounded-full bg-elevated animate-pulse" />
            <div className="h-7 w-56 rounded-lg bg-elevated animate-pulse" />
            <div className="h-24 rounded-2xl bg-elevated animate-pulse" />
            <div className="h-40 rounded-2xl bg-elevated animate-pulse" />
          </div>
        ) : (
          <>
            {/* Title & Meta */}
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Pill tone={DIFFICULTY_TONE[workout.difficulty]}>
                  {workout.difficulty}
                </Pill>
                <span className="text-[12px] font-semibold text-muted tabular-nums">
                  {workout.estDurationMin} min
                </span>
              </div>
              <h2 className="text-title text-ink leading-tight">
                {workout.title}
              </h2>
              <p className="text-body text-muted mt-1">{workout.purpose}</p>
            </div>

            {/* Why recommended */}
            <Card variant="surface" padding="md" className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <div className="text-micro font-bold uppercase text-muted">
                  Why recommended
                </div>
                <p className="text-[12.5px] text-ink mt-0.5 leading-relaxed">
                  {workout.whyText}
                </p>
              </div>
            </Card>

            {/* Suggested Route Preview (GPS sports) */}
            {sport.isGps && (
              <Card variant="surface" padding="none" className="overflow-hidden">
                {stateMode === 'error' && !routeRetried ? (
                  <div className="p-3">
                    <ErrorBanner
                      title="Route generation failed"
                      message="You can still record without a route."
                      onRetry={() => setRouteRetried(true)}
                      retryLabel="Retry route"
                    />
                  </div>
                ) : workout.route ? (
                  <>
                    <RouteMapSvg route={workout.route} heightClass="h-40" />
                    <div className="px-3.5 py-2.5 flex items-center justify-between text-[12px]">
                      <div className="flex items-center gap-1.5 font-bold text-ink">
                        <MapPin className="w-3.5 h-3.5 text-accent" />
                        {workout.route.name}
                      </div>
                      <span className="text-muted tabular-nums">
                        {workout.route.distanceKm} km · +{workout.route.elevGainM}m
                      </span>
                    </div>
                  </>
                ) : null}
              </Card>
            )}

            {/* Ordered Steps */}
            <div className="space-y-2">
              <div className="text-micro font-bold uppercase text-muted">
                Workout Steps
              </div>
              {workout.steps.length === 0 || stateMode === 'empty' ? (
                <EmptyState
                  title="Route-only session"
                  description="No structured intervals — follow the suggested path at an easy pace."
                />
              ) : (
                workout.steps.map((st, idx) => (
                  <Card
                    key={st.id}
                    variant="surface"
                    padding="sm"
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-elevated text-ink text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-micro font-bold uppercase text-accent">
                          {st.type}
                        </div>
                        <div className="text-[13px] font-bold text-ink truncate">
                          {st.title}
                        </div>
                        <div className="text-[11px] text-muted">{st.target}</div>
                      </div>
                    </div>
                    <span className="font-mono-num text-[12px] font-bold text-ink shrink-0">
                      {st.duration}
                    </span>
                  </Card>
                ))
              )}
            </div>
          </>
        )}
      </div>

      <ToastBanner toast={toast} onDismiss={dismissToast} />

      {/* Bottom Sticky Actions */}
      <div className="p-4 bg-surface border-t border-border space-y-2 shrink-0">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          leftIcon={<Play className="w-4 h-4 fill-current" />}
          onClick={() => onRecordNow(workout)}
        >
          Record Now
        </Button>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          leftIcon={<Watch className="w-3.5 h-3.5 text-muted" />}
          onClick={() =>
            showToast('Send to Device is a V1.5 preview — coming soon.', {
              tone: 'info',
            })
          }
        >
          <span>Send to Device</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-active text-muted ml-1">
            Coming soon
          </span>
        </Button>
      </div>
    </div>
  );
};
