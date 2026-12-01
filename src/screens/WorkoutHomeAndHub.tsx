import React, { useMemo, useState } from 'react';
import {
  Play,
  ChevronRight,
  Target,
  Sparkles,
  Clock,
  Lock,
  BarChart3,
} from 'lucide-react';
import {
  Difficulty,
  FocusCategory,
  FocusState,
  GuidedWorkout,
  LoggedActivity,
  ScreenStateMode,
  SportType,
} from '../types';
import { FOCUS_LABELS, SPORTS } from '../data/mockData';
import { useActivities } from '../store';
import { SportIcon } from '../components/SportIcon';
import {
  GoalCardItem,
  ProgramCategory,
  StrengthSwipeDeck,
} from '../components/StrengthSwipeDeck';
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Pill,
  ScreenHeader,
} from '../components/ui';
import { usePersistedState } from '../utils/storage';
import { HabitStreakStrip } from './workout/HabitStreakStrip';
import { CircularSportCarousel } from './workout/CircularSportCarousel';
import { SportSelectorSheet } from './workout/SportSelectorSheet';
import { WorkoutDetailScreen } from './workout/WorkoutDetailScreen';
import { FocusSheet } from './workout/FocusSheet';

export { SportSelectorSheet, WorkoutDetailScreen, FocusSheet };

interface WorkoutHomeProps {
  selectedSport: SportType;
  onSelectSport: (sport: SportType) => void;
  focus: FocusState;
  workouts: GuidedWorkout[];
  difficultyFilter: Difficulty | 'All';
  onChangeDifficulty: (d: Difficulty | 'All') => void;
  onTapStart: () => void;
  onOpenSportSelector: () => void;
  onOpenFocusSheet: () => void;
  onOpenWorkoutDetail: (w: GuidedWorkout) => void;
  onOpenHub: () => void;
  onSelectGoal: (goal: GoalCardItem) => void;
  onOpenAnalytics: () => void;
  onOpenStrengthLogDemo: () => void;
  stateMode: ScreenStateMode;
  onRetryState: () => void;
  under18: boolean;
  activities?: LoggedActivity[];
  fullHub?: boolean;
  onBackFromHub?: () => void;
}

const DIFFICULTIES: (Difficulty | 'All')[] = ['All', 'Easier', 'Steady', 'Harder', 'Variety'];
const PROGRAM_TABS: ProgramCategory[] = ['Home', 'Yoga', 'Strength'];

const DIFFICULTY_TONE: Record<Difficulty, 'success' | 'info' | 'accent' | 'neutral'> = {
  Easier: 'success',
  Steady: 'info',
  Harder: 'accent',
  Variety: 'neutral',
};

function scoreWorkoutForFocus(w: GuidedWorkout, category: FocusCategory): number {
  if (category === 'none') return 0;
  const title = w.title.toLowerCase();
  const purpose = w.purpose.toLowerCase();
  if (category === 'recover') {
    let score = 0;
    if (w.difficulty === 'Easier') score += 3;
    if (w.sportId === 'yoga' || w.sportId === 'walk') score += 3;
    if (title.includes('recovery') || purpose.includes('recover') || purpose.includes('easy')) {
      score += 2;
    }
    return score;
  }
  if (category === 'train_event') {
    let score = 0;
    if (w.difficulty === 'Harder') score += 3;
    if (w.difficulty === 'Steady') score += 2;
    if (w.sportId === 'run' || w.sportId === 'trail_run' || w.sportId === 'ride') score += 2;
    return score;
  }
  if (category === 'build_fitness') {
    let score = 0;
    if (w.difficulty === 'Steady' || w.difficulty === 'Harder') score += 3;
    if (w.estDurationMin >= 30) score += 1;
    return score;
  }
  if (category === 'stay_active') {
    let score = 0;
    if (w.difficulty === 'Variety' || w.difficulty === 'Easier') score += 3;
    if (w.estDurationMin <= 30) score += 2;
    return score;
  }
  return 0;
}

export function rankWorkoutsByFocus(
  workouts: GuidedWorkout[],
  category: FocusCategory
): GuidedWorkout[] {
  if (category === 'none') return workouts;
  return [...workouts].sort(
    (a, b) => scoreWorkoutForFocus(b, category) - scoreWorkoutForFocus(a, category)
  );
}

export const WorkoutHomeScreen: React.FC<WorkoutHomeProps> = ({
  selectedSport,
  onSelectSport,
  focus,
  workouts,
  difficultyFilter,
  onChangeDifficulty,
  onTapStart,
  onOpenSportSelector,
  onOpenFocusSheet,
  onOpenWorkoutDetail,
  onOpenHub,
  onSelectGoal,
  onOpenAnalytics,
  stateMode,
  onRetryState,
  under18,
  activities: activitiesProp,
  fullHub = false,
  onBackFromHub,
}) => {
  const { activities: storeActivities } = useActivities();
  const resolvedActivities =
    activitiesProp && activitiesProp.length > 0 ? activitiesProp : storeActivities;

  const [whyOpenId, setWhyOpenId] = useState<string | null>(null);
  const [programTab, setProgramTab] = usePersistedState<ProgramCategory>(
    'workout_program_tab',
    'Home'
  );
  const [todayCommitted, setTodayCommitted] = usePersistedState<boolean>(
    'workout_today_committed',
    false
  );

  const rankedWorkouts = useMemo(
    () => rankWorkoutsByFocus(workouts, focus.category),
    [workouts, focus.category]
  );

  const filteredWorkouts = useMemo(
    () =>
      rankedWorkouts.filter((w) =>
        difficultyFilter === 'All' ? true : w.difficulty === difficultyFilter
      ),
    [rankedWorkouts, difficultyFilter]
  );

  const focusChipLabel =
    focus.category === 'none' ? 'Set Focus' : FOCUS_LABELS[focus.category].label;

  return (
    <div className="flex flex-col h-full bg-canvas">
      {/* Header */}
      {fullHub ? (
        <ScreenHeader
          title="Guided Workouts"
          subtitle={
            focus.category === 'none'
              ? 'Weekly batch · Refreshes Mon 00:00'
              : `Ranked for ${FOCUS_LABELS[focus.category].label}`
          }
          onBack={onBackFromHub}
          backLabel="Back to Workout tab"
          rightSlot={
            <button
              type="button"
              onClick={onOpenFocusSheet}
              className="min-h-[44px] px-3 rounded-full bg-elevated hover:bg-active border border-border text-[11.5px] font-bold text-ink flex items-center gap-1.5 cursor-pointer"
              aria-label="Change training focus"
            >
              <Target className="w-3.5 h-3.5 text-accent" />
              <span className="max-w-[96px] truncate">{focusChipLabel}</span>
            </button>
          }
        />
      ) : (
        <ScreenHeader
          title="Workout"
          rightSlot={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenFocusSheet}
                className="min-h-[44px] px-2.5 rounded-full bg-elevated hover:bg-active border border-border text-[11.5px] font-bold text-ink flex items-center gap-1 cursor-pointer"
                aria-label={`Training focus: ${focusChipLabel}`}
              >
                <Target className="w-3.5 h-3.5 text-accent shrink-0" />
                <span className="max-w-[84px] truncate">{focusChipLabel}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="min-h-[44px] px-2.5 rounded-full bg-elevated hover:bg-active border border-border text-[11.5px] font-bold text-ink flex items-center gap-1 cursor-pointer"
                aria-label="Open analytics"
              >
                <BarChart3 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Stats</span>
              </button>
            </div>
          }
        />
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {!fullHub ? (
          <>
            {/* Zone (a): Quick Record Hero Card */}
            <Card variant="surface" padding="md" className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-micro font-bold uppercase text-muted">
                  Quick Record
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium text-success flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    {selectedSport.isGps ? 'GPS Ready' : 'Indoor Timer'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSportSelector}
                    className="min-h-[44px] px-2 text-[12px] font-bold text-muted hover:text-ink underline cursor-pointer"
                  >
                    All
                  </button>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<Play className="w-5 h-5 fill-current" />}
                onClick={onTapStart}
              >
                Start {selectedSport.name}
              </Button>

              <CircularSportCarousel
                selectedSport={selectedSport}
                onSelectSport={onSelectSport}
              />
            </Card>

            {/* Zone (b): Compact Streak / Habit Strip */}
            <HabitStreakStrip
              activities={resolvedActivities}
              todayCommitted={todayCommitted}
              onToggleCommit={() => setTodayCommitted((v) => !v)}
            />

            {/* Zone (c): Programs Section with Segmented Control + See all (S8) */}
            {under18 ? (
              <Card variant="surface" padding="md" className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-muted shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13px] font-bold text-ink">
                    Guided Workouts unavailable
                  </div>
                  <p className="text-body-sm text-muted mt-0.5 leading-relaxed">
                    Athletes under 18 have Quick Record and Strength Log enabled. Focus details and Guided Workouts are disabled.
                  </p>
                </div>
              </Card>
            ) : (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-section text-ink">Programs</h2>
                  <button
                    type="button"
                    onClick={onOpenHub}
                    className="min-h-[44px] px-2 text-[12.5px] font-bold text-accent hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    See all
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Segmented Control (Home | Yoga | Strength) */}
                <div
                  role="tablist"
                  aria-label="Program categories"
                  className="grid grid-cols-3 gap-1 p-1 rounded-full bg-surface border border-border"
                >
                  {PROGRAM_TABS.map((tab) => {
                    const active = programTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setProgramTab(tab)}
                        className={`min-h-[44px] rounded-full text-[12px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-accent text-on-accent'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {stateMode === 'loading' ? (
                  <div className="flex gap-2.5 overflow-hidden">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-36 h-32 shrink-0 rounded-2xl bg-elevated animate-pulse"
                      />
                    ))}
                  </div>
                ) : stateMode === 'error' ? (
                  <ErrorBanner
                    message="Couldn't load programs."
                    onRetry={onRetryState}
                  />
                ) : stateMode === 'empty' ? (
                  <EmptyState
                    title="No programs matching focus"
                    description="Pick a focus or use Quick Record above."
                    action={{ label: 'Set Focus', onClick: onOpenFocusSheet }}
                  />
                ) : (
                  <StrengthSwipeDeck
                    onSelectGoal={onSelectGoal}
                    category={programTab}
                    hideTitle
                  />
                )}
              </section>
            )}
          </>
        ) : under18 ? (
          <Card variant="surface" padding="md" className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-muted shrink-0 mt-0.5" />
            <div>
              <div className="text-[13px] font-bold text-ink">
                Guided Workouts unavailable
              </div>
              <p className="text-body-sm text-muted mt-0.5 leading-relaxed">
                Athletes under 18 have Quick Record and Strength Log enabled. Focus details and Guided Workouts are disabled.
              </p>
            </div>
          </Card>
        ) : (
          <section className="space-y-3">
            {/* Difficulty Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {DIFFICULTIES.map((d) => (
                <Pill
                  key={d}
                  active={difficultyFilter === d}
                  onClick={() => onChangeDifficulty(d)}
                  className="shrink-0"
                >
                  {d}
                </Pill>
              ))}
            </div>

            {stateMode === 'loading' && (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <Card key={i} variant="surface" padding="md" className="animate-pulse space-y-2.5">
                    <div className="flex justify-between">
                      <div className="h-3.5 w-24 bg-elevated rounded" />
                      <div className="h-3.5 w-14 bg-elevated rounded" />
                    </div>
                    <div className="h-4 w-48 bg-elevated rounded" />
                    <div className="h-3 w-full bg-elevated rounded" />
                  </Card>
                ))}
              </div>
            )}

            {stateMode === 'error' && (
              <ErrorBanner
                title="Couldn't load weekly batch"
                message="Quick Record still works offline."
                onRetry={onRetryState}
              />
            )}

            {stateMode === 'empty' && (
              <EmptyState
                icon={<Sparkles className="w-5 h-5 text-accent" />}
                title="Set a focus to get workouts"
                description="Log 3+ activities in 30 days and pick a focus for personalised sessions."
                action={{ label: 'Set Focus', onClick: onOpenFocusSheet }}
              />
            )}

            {(stateMode === 'normal' || stateMode === 'empty') && (
              <div className="space-y-2.5">
                {filteredWorkouts.map((w) => {
                  const sport = SPORTS.find((s) => s.id === w.sportId) ?? SPORTS[0];
                  const isWhyOpen = whyOpenId === w.id;
                  return (
                    <Card
                      key={w.id}
                      variant="surface"
                      padding="md"
                      className="hover:border-accent/40 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenWorkoutDetail(w)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted">
                              <SportIcon sportId={w.sportId} className="w-3.5 h-3.5 text-ink" />
                              {sport.name}
                            </span>
                            <Pill tone={DIFFICULTY_TONE[w.difficulty]}>
                              {w.difficulty}
                            </Pill>
                          </div>
                          <span className="text-[12px] font-semibold text-ink tabular-nums flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-muted" />
                            {w.estDurationMin} min
                          </span>
                        </div>

                        <h3 className="text-section text-ink leading-snug">
                          {w.title}
                        </h3>
                        <p className="text-body-sm text-muted mt-0.5">{w.purpose}</p>
                      </button>

                      <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setWhyOpenId(isWhyOpen ? null : w.id)}
                          aria-expanded={isWhyOpen}
                          className="min-h-[44px] px-2 -ml-2 text-[11.5px] font-semibold text-muted hover:text-ink flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-accent" />
                          Why this?
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenWorkoutDetail(w)}
                          className="min-h-[44px] px-2 -mr-2 text-[12px] font-bold text-accent flex items-center gap-0.5 cursor-pointer"
                        >
                          View steps
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isWhyOpen && (
                        <div className="mt-2 p-2.5 rounded-xl bg-elevated text-[11.5px] text-ink leading-relaxed border border-border">
                          {w.whyText}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
