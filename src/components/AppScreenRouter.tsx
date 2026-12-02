import React, { Suspense, lazy } from 'react';
import {
  ActivityExercise,
  BleSensor,
  BottomTab,
  Difficulty,
  FocusState,
  GoalProgressEntry,
  GuidedWorkout,
  LoggedActivity,
  PrivacyLevel,
  RoutePreview,
  ScreenId,
  ScreenStateMode,
  SportType,
} from '../types';
import { SPORTS } from '../data/mockData';
import {
  PreStartRecordScreen,
  SavedSuccessScreen,
} from '../screens/RecordFlowScreens';
import {
  ActivityDetailScreen,
  ShareablesScreen,
  StrengthLogScreen,
  WorkoutPlayerScreen,
} from '../screens/StrengthAndShareScreens';
import { DmScreen } from '../screens/DmScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { GoalCardItem, GoalDetailScreen } from './StrengthSwipeDeck';
import { LiveRecordSlot, SaveActivitySlot } from './AppShellChrome';

const HomeScreen = lazy(() =>
  import('../screens/HomeScreen').then((m) => ({ default: m.HomeScreen }))
);
const DiscoverScreen = lazy(() =>
  import('../screens/DiscoverScreen').then((m) => ({ default: m.DiscoverScreen }))
);
const WorkoutHomeScreen = lazy(() =>
  import('../screens/WorkoutHomeAndHub').then((m) => ({ default: m.WorkoutHomeScreen }))
);
const WorkoutDetailScreen = lazy(() =>
  import('../screens/WorkoutHomeAndHub').then((m) => ({ default: m.WorkoutDetailScreen }))
);
const NutritionScreen = lazy(() =>
  import('../screens/NutritionScreen').then((m) => ({ default: m.NutritionScreen }))
);
const ProfileScreen = lazy(() =>
  import('../screens/ProfileScreen').then((m) => ({ default: m.ProfileScreen }))
);

const TabSkeleton: React.FC = () => (
  <div
    className="flex flex-col h-full bg-canvas text-ink p-4 gap-4 animate-pulse"
    aria-busy="true"
    aria-label="Loading screen"
  >
    <div className="flex items-center justify-between">
      <div className="h-6 w-28 rounded-lg bg-elevated" />
      <div className="h-9 w-20 rounded-full bg-elevated" />
    </div>
    <div className="h-28 rounded-2xl bg-surface border border-border" />
    <div className="h-44 rounded-2xl bg-surface border border-border" />
    <div className="h-36 rounded-2xl bg-surface border border-border" />
  </div>
);

export interface PendingPlayerSession {
  title: string;
  sportId: string;
  exercises: ActivityExercise[];
  elapsedS: number;
}

export interface AppScreenRouterProps {
  screen: ScreenId;
  history: ScreenId[];
  stateMode: ScreenStateMode;
  setStateMode: (m: ScreenStateMode) => void;
  offline: boolean;
  under18: boolean;
  activities: LoggedActivity[];
  activeActivity: LoggedActivity;
  s11Activity: LoggedActivity;
  playerPreviewActivity: LoggedActivity;
  selectedSport: SportType;
  setSelectedSport: (s: SportType) => void;
  focus: FocusState;
  workouts: GuidedWorkout[];
  setWorkouts: (updater: GuidedWorkout[] | ((prev: GuidedWorkout[]) => GuidedWorkout[])) => void;
  difficultyFilter: Difficulty | 'All';
  setDifficultyFilter: (d: Difficulty | 'All') => void;
  activeWorkoutDetail: GuidedWorkout;
  setActiveWorkoutDetail: (w: GuidedWorkout) => void;
  guidedSessionWorkout?: GuidedWorkout;
  selectedRoute?: RoutePreview;
  setSelectedRoute: (r: RoutePreview | undefined) => void;
  sensors: BleSensor[];
  setSensors: React.Dispatch<React.SetStateAction<BleSensor[]>>;
  controlsSheetOpen: boolean;
  setControlsSheetOpen: (open: boolean) => void;
  selectedGoalCard: GoalCardItem | null;
  setSelectedGoalCard: (g: GoalCardItem | null) => void;
  goalProgress: Record<string, GoalProgressEntry>;
  setGoalProgress: (
    updater:
      | Record<string, GoalProgressEntry>
      | ((prev: Record<string, GoalProgressEntry>) => Record<string, GoalProgressEntry>)
  ) => void;
  resumeGoalSession: boolean;
  setResumeGoalSession: (v: boolean) => void;
  pendingPlayerSession: PendingPlayerSession | null;
  setPendingPlayerSession: React.Dispatch<React.SetStateAction<PendingPlayerSession | null>>;
  pendingStrengthDraft: LoggedActivity | null;
  setPendingStrengthDraft: React.Dispatch<React.SetStateAction<LoggedActivity | null>>;
  weightUnit: 'kg' | 'lb';
  setWeightUnit: (updater: 'kg' | 'lb' | ((prev: 'kg' | 'lb') => 'kg' | 'lb')) => void;
  setActiveActivityId: (id: string) => void;
  addActivity: (a: LoggedActivity) => void;
  updateActivity: (id: string, patch: Partial<LoggedActivity>) => void;
  navigateTo: (next: ScreenId, resetState?: boolean) => void;
  goBack: (fallback?: ScreenId) => void;
  switchRootTab: (tab: BottomTab, target: ScreenId) => void;
  setScreen: (s: ScreenId) => void;
  setRecordingOrigin: (o: 'quick' | 'player') => void;
  startLiveRecording: (guided?: GuidedWorkout) => void;
  handleSaveActivity: (payload: {
    title: string;
    description: string;
    privacy: PrivacyLevel;
    hideStartEnd: boolean;
    hideStats: boolean;
    effort: number;
    tags: string[];
  }) => void;
  handleDiscardSession: () => void;
  onOpenSportSelector: () => void;
  onOpenFocusSheet: () => void;
  onPauseTimer: () => void;
  onResumeTimer: () => void;
  onSeedElapsed: (secs: number, distKm: number, isGps: boolean) => void;
}

export const AppScreenRouter: React.FC<AppScreenRouterProps> = (p) => {
  const mappedStateMode = p.stateMode === 'normal' ? 'default' : p.stateMode;

  const renderScreen = () => {
    switch (p.screen) {
    case 'HOME_TAB':
      return (
        <HomeScreen
          activities={p.activities}
          onOpenActivity={(a) => {
            p.setActiveActivityId(a.id);
            p.navigateTo('S12');
          }}
          onOpenDm={() => p.navigateTo('DM_SCREEN')}
          onStartWorkout={() => p.switchRootTab('Workout', 'S1')}
          onSaveGuidedWorkout={(w) =>
            p.setWorkouts((prev) => (prev.some((x) => x.id === w.id) ? prev : [w, ...prev]))
          }
          onOpenDiscoverSessions={() => p.switchRootTab('Discover', 'EXPLORE_TAB')}
          under18={p.under18}
          stateMode={p.stateMode}
        />
      );
    case 'DM_SCREEN':
      return <DmScreen onBack={() => p.goBack('HOME_TAB')} stateMode={mappedStateMode} />;
    case 'ANALYTICS_SCREEN':
      return (
        <AnalyticsScreen
          activities={p.activities}
          onBack={() => p.goBack('S1')}
          onOpenActivity={(a) => {
            p.setActiveActivityId(a.id);
            p.navigateTo('S12');
          }}
          stateMode={p.stateMode}
          onRetryState={() => p.setStateMode('normal')}
        />
      );
    case 'EXPLORE_TAB':
      return (
        <DiscoverScreen
          under18={p.under18}
          onOpenDm={() => p.navigateTo('DM_SCREEN')}
          stateMode={mappedStateMode}
        />
      );
    case 'COMMUNITY_TAB':
      return (
        <NutritionScreen
          activities={p.activities}
          stateMode={p.stateMode}
          onRetryState={() => p.setStateMode('normal')}
        />
      );
    case 'YOU_TAB':
      return (
        <ProfileScreen
          activities={p.activities}
          onOpenActivity={(a) => {
            p.setActiveActivityId(a.id);
            p.navigateTo('S12');
          }}
          onOpenFuelTab={() => p.switchRootTab('Nutrition', 'COMMUNITY_TAB')}
          onOpenAnalytics={() => p.navigateTo('ANALYTICS_SCREEN')}
          stateMode={p.stateMode}
          onRetryState={() => p.setStateMode('normal')}
        />
      );
    case 'S1':
    case 'S8':
      return (
        <WorkoutHomeScreen
          selectedSport={p.selectedSport}
          onSelectSport={p.setSelectedSport}
          focus={p.focus}
          workouts={p.workouts}
          difficultyFilter={p.difficultyFilter}
          onChangeDifficulty={p.setDifficultyFilter}
          onTapStart={() => p.navigateTo('S3')}
          onOpenSportSelector={p.onOpenSportSelector}
          onOpenFocusSheet={p.onOpenFocusSheet}
          onOpenWorkoutDetail={(w) => {
            p.setActiveWorkoutDetail(w);
            p.navigateTo('S9');
          }}
          onOpenHub={() => p.navigateTo('S8')}
          onSelectGoal={(goal) => {
            p.setSelectedGoalCard(goal);
            p.navigateTo('GOAL_DETAIL');
          }}
          onOpenAnalytics={() => p.navigateTo('ANALYTICS_SCREEN')}
          onOpenStrengthLogDemo={() => {
            p.setActiveActivityId('act_strength_demo');
            p.navigateTo('S12');
          }}
          stateMode={p.stateMode}
          onRetryState={() => p.setStateMode('normal')}
          under18={p.under18}
          activities={p.activities}
          fullHub={p.screen === 'S8'}
          onBackFromHub={() => p.goBack('S1')}
        />
      );
    case 'S9':
      return (
        <WorkoutDetailScreen
          workout={p.activeWorkoutDetail}
          onBack={() => p.goBack('S1')}
          onRecordNow={(w) => {
            const sp = SPORTS.find((s) => s.id === w.sportId) ?? SPORTS[0];
            p.setSelectedSport(sp);
            p.startLiveRecording(w);
          }}
          onRate={(id, r) =>
            p.setWorkouts((prev) => prev.map((w) => (w.id === id ? { ...w, rating: r } : w)))
          }
          stateMode={p.stateMode}
        />
      );
    case 'S3':
      return (
        <PreStartRecordScreen
          sport={p.selectedSport}
          selectedRoute={p.selectedRoute}
          onSelectRoute={p.setSelectedRoute}
          onOpenSportSelector={p.onOpenSportSelector}
          onClose={() => p.goBack('S1')}
          onStartRecording={() => p.startLiveRecording(undefined)}
          stateMode={p.stateMode}
        />
      );
    case 'S4':
      return (
        <LiveRecordSlot
          sport={p.selectedSport}
          guidedWorkout={p.guidedSessionWorkout}
          route={p.selectedRoute}
          sensors={p.sensors}
          onToggleSensor={(id) =>
            p.setSensors((prev) =>
              prev.map((s) => (s.id === id ? { ...s, connected: !s.connected } : s))
            )
          }
          onPause={p.onPauseTimer}
          onResume={p.onResumeTimer}
          onFinish={() => p.navigateTo('S7')}
          onDiscard={p.handleDiscardSession}
          controlsOpen={p.controlsSheetOpen}
          onSetControlsOpen={p.setControlsSheetOpen}
          stateMode={p.stateMode}
        />
      );
    case 'S7':
      return (
        <SaveActivitySlot
          sport={p.selectedSport}
          offline={p.offline}
          onSave={p.handleSaveActivity}
          onDiscard={p.handleDiscardSession}
        />
      );
    case 'SAVED_SCREEN':
      return (
        <SavedSuccessScreen
          activity={p.activeActivity}
          onShareCard={() => p.navigateTo('S13')}
          onOpenDetail={() => p.navigateTo('S12')}
          onOpenNutritionMeal={() => p.switchRootTab('Nutrition', 'COMMUNITY_TAB')}
          onDone={() => p.switchRootTab('Workout', 'S1')}
        />
      );
    case 'GOAL_DETAIL':
      return p.selectedGoalCard ? (
        <GoalDetailScreen
          goal={p.selectedGoalCard}
          savedProgress={p.goalProgress[p.selectedGoalCard.id]}
          onBack={() => p.goBack('S1')}
          onStartStrengthSession={(title, exercises, resume) => {
            p.setResumeGoalSession(Boolean(resume));
            p.setPendingPlayerSession({ title, sportId: 'weight_training', exercises, elapsedS: 0 });
            p.navigateTo('WORKOUT_PLAYER');
          }}
          onRestartStrengthSession={(title, exercises) => {
            const gid = p.selectedGoalCard!.id;
            p.setGoalProgress((prev) => {
              const next = { ...prev };
              delete next[gid];
              return next;
            });
            p.setResumeGoalSession(false);
            p.setPendingPlayerSession({ title, sportId: 'weight_training', exercises, elapsedS: 0 });
            p.navigateTo('WORKOUT_PLAYER');
          }}
          onEditGoalExercises={(title, exercises) => {
            p.setPendingPlayerSession({ title, sportId: 'weight_training', exercises, elapsedS: 0 });
            p.navigateTo('S11');
          }}
        />
      ) : null;
    case 'WORKOUT_PLAYER':
      return (
        <WorkoutPlayerScreen
          activity={p.playerPreviewActivity}
          initialProgress={
            p.resumeGoalSession && p.selectedGoalCard
              ? p.goalProgress[p.selectedGoalCard.id]
              : undefined
          }
          onBack={(progress) => {
            if (p.selectedGoalCard && progress.pct > 0) {
              const gid = p.selectedGoalCard.id;
              p.setGoalProgress((prev) => ({ ...prev, [gid]: progress }));
            }
            p.setPendingPlayerSession(null);
            p.goBack('S1');
          }}
          onEdit={() => p.navigateTo('S11')}
          onFinish={(elapsedSeconds) => {
            if (p.selectedGoalCard) {
              const gid = p.selectedGoalCard.id;
              p.setGoalProgress((prev) => {
                const next = { ...prev };
                delete next[gid];
                return next;
              });
            }
            const safeSecs = Math.max(1, elapsedSeconds);
            p.setPendingPlayerSession((prev) =>
              prev
                ? { ...prev, elapsedS: safeSecs }
                : {
                    title: p.activeActivity.title,
                    sportId: p.activeActivity.sportId,
                    exercises: p.activeActivity.exercises ?? [],
                    elapsedS: safeSecs,
                  }
            );
            p.setSelectedSport(
              SPORTS.find((s) => s.id === p.playerPreviewActivity.sportId) ?? SPORTS[1]
            );
            p.setRecordingOrigin('player');
            p.onSeedElapsed(safeSecs, 0, false);
            p.navigateTo('S7');
          }}
          onDiscard={p.handleDiscardSession}
        />
      );
    case 'S11':
      return (
        <StrengthLogScreen
          activity={p.s11Activity}
          unit={p.weightUnit}
          onToggleUnit={() => p.setWeightUnit((u) => (u === 'kg' ? 'lb' : 'kg'))}
          onSaveExercises={(exercises: ActivityExercise[]) => {
            if (p.pendingStrengthDraft) {
              if (exercises.length > 0) {
                const finalized: LoggedActivity = { ...p.pendingStrengthDraft, exercises };
                p.addActivity(finalized);
                p.setActiveActivityId(finalized.id);
                p.setPendingStrengthDraft(null);
                p.setScreen('SAVED_SCREEN');
              } else {
                p.setPendingStrengthDraft(null);
                p.switchRootTab('Workout', 'S1');
              }
              return;
            }
            if (p.pendingPlayerSession) {
              p.setPendingPlayerSession({ ...p.pendingPlayerSession, exercises });
              p.goBack('WORKOUT_PLAYER');
              return;
            }
            p.updateActivity(p.activeActivity.id, { exercises });
            if (p.history[p.history.length - 1] === 'S7') {
              p.setScreen('SAVED_SCREEN');
            } else {
              p.goBack('S12');
            }
          }}
          onBack={() => {
            if (p.pendingStrengthDraft) {
              p.setPendingStrengthDraft(null);
              p.switchRootTab('Workout', 'S1');
              return;
            }
            p.goBack('S12');
          }}
          stateMode={p.stateMode}
        />
      );
    case 'S12':
      return (
        <ActivityDetailScreen
          activity={p.activeActivity}
          unit={p.weightUnit}
          onBack={() => p.goBack('S1')}
          onEditStrength={() => p.navigateTo('S11')}
          onShare={() => p.navigateTo('S13')}
        />
      );
    case 'S13':
      return (
        <ShareablesScreen
          activity={p.activeActivity}
          unit={p.weightUnit}
          onBack={() => p.goBack('S12')}
        />
      );
    default:
      return null;
    }
  };

  return <Suspense fallback={<TabSkeleton />}>{renderScreen()}</Suspense>;
};
