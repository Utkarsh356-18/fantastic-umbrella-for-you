import React, { useEffect, useState } from 'react';
import {
  Home,
  Compass,
  PlayCircle,
  Utensils,
  User,
  Wifi,
  WifiOff,
  RotateCcw,
  AlertOctagon,
  Shield,
  Sliders,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  ActivityExercise,
  BleSensor,
  BottomTab,
  Difficulty,
  GuidedWorkout,
  LoggedActivity,
  PrivacyLevel,
  RoutePreview,
  ScreenId,
  ScreenStateMode,
  SportType,
} from './types';
import {
  GUIDED_WORKOUTS,
  INITIAL_ACTIVITIES,
  MOCK_SENSORS,
  ROUTES,
  SPORTS,
} from './data/mockData';
import {
  FocusSheet,
  SportSelectorSheet,
  WorkoutDetailScreen,
  WorkoutHomeScreen,
} from './screens/WorkoutHomeAndHub';
import {
  LiveRecordScreen,
  PreStartRecordScreen,
  SaveActivityScreen,
  SavedSuccessScreen,
} from './screens/RecordFlowScreens';
import {
  ActivityDetailScreen,
  ShareablesScreen,
  StrengthLogScreen,
  WorkoutPlayerScreen,
} from './screens/StrengthAndShareScreens';
import { HomeScreen } from './screens/HomeScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { NutritionScreen } from './screens/NutritionScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { DmScreen } from './screens/DmScreen';
import { AnalyticsScreen } from './screens/AnalyticsScreen';
import { GoalCardItem, GoalDetailScreen } from './components/StrengthSwipeDeck';
import { clearAllPersistedState } from './utils/storage';
import {
  KinetaProvider,
  RecordingTimerProvider,
  useActivities,
  useRecordingTimer,
  useRecordingTimerActions,
  useUser,
} from './store';

const SCREEN_LABELS: Record<ScreenId, string> = {
  S1: 'S1 · Workout Home',
  S2: 'S2 · Sport Selector',
  S3: 'S3 · Pre-Start Record',
  S4: 'S4 · Live Record',
  S5: 'S5 · Controls Sheet',
  S6: 'S6 · Paused / Finish',
  S7: 'S7 · Review & Save',
  SAVED_SCREEN: 'Saved & Share',
  S8: 'S8 · Guided Hub',
  S9: 'S9 · Workout Detail',
  S10: 'S10 · Focus Sheet',
  S11: 'S11 · Strength Log',
  WORKOUT_PLAYER: 'Active Workout Player',
  GOAL_DETAIL: 'Goal Workout Detail',
  S12: 'S12 · Activity Detail',
  S13: 'S13 · Shareables',
  HOME_TAB: 'Home',
  EXPLORE_TAB: 'Discover',
  COMMUNITY_TAB: 'Nutrition · Fuel',
  YOU_TAB: 'Profile · You',
  DM_SCREEN: 'Direct Messages',
  ANALYTICS_SCREEN: 'Activity Analytics',
};

interface CreateActivityOptions {
  sportId: string;
  title: string;
  description?: string;
  elapsedS: number;
  distanceKm?: number;
  elevGainM?: number;
  avgHr?: number;
  calories?: number;
  privacy?: PrivacyLevel;
  hideStartEnd?: boolean;
  hideStats?: boolean;
  effort?: number;
  tags?: string[];
  pendingUpload?: boolean;
  route?: RoutePreview;
  exercises?: ActivityExercise[];
  guidedWorkoutId?: string;
}

function createLoggedActivity(opts: CreateActivityOptions): LoggedActivity {
  const now = Date.now();
  const safeElapsed = Math.max(opts.elapsedS, 60);
  return {
    id: `act_${now}`,
    uuid: `uuid-${now}`,
    sportId: opts.sportId,
    title: opts.title,
    description: opts.description ?? '',
    startedAt: new Date(now).toISOString(),
    elapsedS: safeElapsed,
    distanceKm: opts.distanceKm ?? 0,
    elevGainM: opts.elevGainM ?? 0,
    avgHr: opts.avgHr,
    calories: opts.calories ?? Math.max(85, Math.round(safeElapsed * 0.16)),
    privacy: opts.privacy ?? 'Followers',
    hideStartEnd: opts.hideStartEnd ?? false,
    hideStats: opts.hideStats ?? false,
    effort: opts.effort ?? 7,
    tags: opts.tags ?? ['Workout'],
    photos: [],
    pendingUpload: opts.pendingUpload,
    route: opts.route,
    exercises: opts.exercises,
    guidedWorkoutId: opts.guidedWorkoutId,
  };
}

interface PendingPlayerSession {
  title: string;
  sportId: string;
  exercises: ActivityExercise[];
  elapsedS: number;
}

const LiveRecordSlot: React.FC<{
  sport: SportType;
  guidedWorkout?: GuidedWorkout;
  route?: RoutePreview;
  sensors: BleSensor[];
  onToggleSensor: (id: string) => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  onDiscard: () => void;
  controlsOpen: boolean;
  onSetControlsOpen: (open: boolean) => void;
  stateMode: ScreenStateMode;
}> = (props) => {
  const { elapsedS, distanceKm, elevGainM, isPaused } = useRecordingTimer();
  return (
    <LiveRecordScreen
      {...props}
      elapsedS={elapsedS}
      distanceKm={distanceKm}
      elevGainM={elevGainM}
      isPaused={isPaused}
    />
  );
};

const SaveActivitySlot: React.FC<{
  sport: SportType;
  offline: boolean;
  onSave: (payload: {
    title: string;
    description: string;
    privacy: PrivacyLevel;
    hideStartEnd: boolean;
    hideStats: boolean;
    effort: number;
    tags: string[];
  }) => void;
  onDiscard: () => void;
}> = (props) => {
  const { elapsedS, distanceKm, elevGainM } = useRecordingTimer();
  return (
    <SaveActivityScreen
      {...props}
      elapsedS={elapsedS}
      distanceKm={distanceKm}
      elevGainM={elevGainM}
    />
  );
};

const PrototypeInspector: React.FC<{
  screen: ScreenId;
  sportSheetOpen: boolean;
  focusSheetOpen: boolean;
  controlsSheetOpen: boolean;
  stateMode: ScreenStateMode;
  offline: boolean;
  under18: boolean;
  onChangeStateMode: (m: ScreenStateMode) => void;
  onToggleOffline: () => void;
  onToggleUnder18: () => void;
  onSimulateCrash: () => void;
  onJumpToScreen: (sid: ScreenId) => void;
}> = ({
  screen,
  sportSheetOpen,
  focusSheetOpen,
  controlsSheetOpen,
  stateMode,
  offline,
  under18,
  onChangeStateMode,
  onToggleOffline,
  onToggleUnder18,
  onSimulateCrash,
  onJumpToScreen,
}) => {
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const { isPaused } = useRecordingTimer();

  const currentInspectorKey: ScreenId = sportSheetOpen
    ? 'S2'
    : focusSheetOpen
    ? 'S10'
    : controlsSheetOpen
    ? 'S5'
    : screen === 'S4' && isPaused
    ? 'S6'
    : screen;

  return (
    <div className="flex flex-col items-start">
      <button
        onClick={() => setInspectorOpen(!inspectorOpen)}
        className="px-3.5 py-2 rounded-full bg-[#16171B] border border-[#2A2B31] shadow-sm text-[12px] font-bold text-[#ECE7DF] flex items-center gap-2 hover:bg-[#1F2025] cursor-pointer"
      >
        <Sliders className="w-3.5 h-3.5 text-[#F0A31A]" />
        <span>{SCREEN_LABELS[currentInspectorKey]}</span>
        {inspectorOpen ? (
          <ChevronLeft className="w-3.5 h-3.5 text-[#A39D93]" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-[#A39D93]" />
        )}
      </button>

      {inspectorOpen && (
        <aside className="mt-2.5 w-full max-w-[390px] lg:w-[320px] bg-[#16171B] rounded-3xl border border-[#2A2B31] p-4 shadow-sm space-y-3.5">
          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              Screen State Override
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['normal', 'empty', 'loading', 'error'] as ScreenStateMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => onChangeStateMode(m)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold capitalize border ${
                    stateMode === m
                      ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                      : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              System Scenarios
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={onToggleOffline}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 ${
                  offline
                    ? 'bg-[#F0A31A]/12 border-[#F0A31A]/35 text-[#FFD98A]'
                    : 'bg-[#1F2025] border-[#2A2B31] text-[#A39D93]'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" />
                {offline ? 'Offline: ON' : 'Offline: OFF'}
              </button>
              <button
                onClick={onToggleUnder18}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 ${
                  under18
                    ? 'bg-[#8AA0BD]/12 border-[#8AA0BD]/40 text-[#8AA0BD]'
                    : 'bg-[#1F2025] border-[#2A2B31] text-[#A39D93]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                {under18 ? 'Under-18: ON' : 'Under-18: OFF'}
              </button>
            </div>
            <button
              onClick={onSimulateCrash}
              className="w-full py-2 rounded-xl bg-[#1F2025] hover:bg-[#2A2B31] border border-[#2A2B31] text-[11.5px] font-bold text-[#ECE7DF]"
            >
              Simulate Crash Recovery (Flow D)
            </button>
            <button
              onClick={() => {
                clearAllPersistedState();
                window.location.reload();
              }}
              className="w-full py-2 rounded-xl bg-[#16171B] hover:bg-[#1F2025] border border-[#2A2B31] text-[11.5px] font-bold text-[#A39D93] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              Jump to Screen (S1–S13)
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
              {(
                [
                  'S1',
                  'S2',
                  'S3',
                  'S4',
                  'S5',
                  'S6',
                  'S7',
                  'S8',
                  'S9',
                  'S10',
                  'S11',
                  'S12',
                  'S13',
                ] as ScreenId[]
              ).map((sid) => {
                const active = currentInspectorKey === sid;
                return (
                  <button
                    key={sid}
                    onClick={() => onJumpToScreen(sid)}
                    className={`px-2.5 py-1.5 rounded-xl text-left text-[11px] font-semibold border transition-colors truncate ${
                      active
                        ? 'bg-[#F0A31A]/10 border-[#F0A31A] text-[#F0A31A] font-bold'
                        : 'bg-[#1F2025] border-[#2A2B31] text-[#ECE7DF] hover:bg-[#2A2B31]'
                    }`}
                  >
                    {SCREEN_LABELS[sid]}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};

function AppShell() {
  const [bottomTab, setBottomTab] = useState<BottomTab>('Home');
  const [screen, setScreen] = useState<ScreenId>('HOME_TAB');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [stateMode, setStateMode] = useState<ScreenStateMode>('normal');

  // Modals / Sheets
  const [sportSheetOpen, setSportSheetOpen] = useState(false);
  const [focusSheetOpen, setFocusSheetOpen] = useState(false);
  const [controlsSheetOpen, setControlsSheetOpen] = useState(false);
  const [crashModalOpen, setCrashModalOpen] = useState(false);

  // Store-backed Domain & Scenario State
  const { offline, under18, setOffline, setUnder18 } = useUser();
  const {
    activities,
    selectedSport,
    focus,
    workouts,
    goalProgress,
    weightUnit,
    setActivities,
    addActivity,
    updateActivity,
    setSelectedSport,
    setFocus,
    setWorkouts,
    setGoalProgress,
    setWeightUnit,
  } = useActivities();

  const timerActions = useRecordingTimerActions();

  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [activeWorkoutDetail, setActiveWorkoutDetail] = useState<GuidedWorkout>(GUIDED_WORKOUTS[0]);
  const [guidedSessionWorkout, setGuidedSessionWorkout] = useState<GuidedWorkout | undefined>(undefined);
  const [selectedRoute, setSelectedRoute] = useState<RoutePreview | undefined>(undefined);
  const [sensors, setSensors] = useState<BleSensor[]>(MOCK_SENSORS);

  // Recording / Strength Drafts (no phantom LoggedActivity created until saved)
  const [recordingOrigin, setRecordingOrigin] = useState<'quick' | 'player'>('quick');
  const [activeActivityId, setActiveActivityId] = useState<string>(
    activities[0]?.id ?? INITIAL_ACTIVITIES[0].id
  );
  const [selectedGoalCard, setSelectedGoalCard] = useState<GoalCardItem | null>(null);
  const [resumeGoalSession, setResumeGoalSession] = useState(false);
  const [pendingPlayerSession, setPendingPlayerSession] = useState<PendingPlayerSession | null>(null);
  const [pendingStrengthDraft, setPendingStrengthDraft] = useState<LoggedActivity | null>(null);

  const [recoverableDiscard, setRecoverableDiscard] = useState<{
    sport: SportType;
    elapsedS: number;
    distanceKm: number;
  } | null>(null);

  const navigateTo = (next: ScreenId, resetState = true) => {
    setHistory((prev) => [...prev, screen]);
    if (resetState) setStateMode('normal');
    setScreen(next);
  };

  const goBack = (fallback: ScreenId = 'S1') => {
    setStateMode('normal');
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(fallback);
        return prev;
      }
      const last = prev[prev.length - 1];
      setScreen(last);
      return prev.slice(0, -1);
    });
  };

  const switchRootTab = (tab: BottomTab, target: ScreenId) => {
    setBottomTab(tab);
    setHistory([]);
    setStateMode('normal');
    setScreen(target);
  };

  // Live Wall Clock (updates every 10s, separate from 1s recording timer)
  const [clockStr, setClockStr] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => window.clearInterval(id);
  }, []);

  // Sync offline pending activities when back online
  useEffect(() => {
    if (!offline) {
      setActivities((prev) =>
        prev.some((a) => a.pendingUpload)
          ? prev.map((a) => ({ ...a, pendingUpload: false }))
          : prev
      );
    }
  }, [offline, setActivities]);

  const activeActivity =
    activities.find((a) => a.id === activeActivityId) ??
    activities[0] ??
    INITIAL_ACTIVITIES[0];

  const playerPreviewActivity: LoggedActivity = pendingPlayerSession
    ? createLoggedActivity({
        sportId: pendingPlayerSession.sportId,
        title: pendingPlayerSession.title,
        elapsedS: pendingPlayerSession.elapsedS || 2700,
        calories: 310,
        exercises: pendingPlayerSession.exercises,
      })
    : activeActivity;

  const startLiveRecording = (guided?: GuidedWorkout) => {
    setRecordingOrigin('quick');
    setGuidedSessionWorkout(guided);
    if (guided?.route) setSelectedRoute(guided.route);
    timerActions.startTimer({
      isGps: selectedSport.isGps,
      initialElapsedS: guided ? 12 : 0,
      initialDistanceKm: guided && selectedSport.isGps ? 0.04 : 0,
      paused: false,
    });
    setControlsSheetOpen(false);
    navigateTo('S4');
  };

  const handleSaveActivity = (payload: {
    title: string;
    description: string;
    privacy: PrivacyLevel;
    hideStartEnd: boolean;
    hideStats: boolean;
    effort: number;
    tags: string[];
  }) => {
    const snap = timerActions.getSnapshot();
    const isPlayer =
      recordingOrigin === 'player' &&
      pendingPlayerSession !== null &&
      pendingPlayerSession.exercises.length > 0;

    const newAct = createLoggedActivity({
      sportId: isPlayer ? pendingPlayerSession.sportId : selectedSport.id,
      title:
        payload.title ||
        (isPlayer ? pendingPlayerSession.title : `${selectedSport.name} Session`),
      description: payload.description,
      elapsedS: isPlayer ? Math.max(pendingPlayerSession.elapsedS, 60) : snap.elapsedS,
      distanceKm: !isPlayer && selectedSport.isGps ? Math.max(snap.distanceKm, 1.2) : 0,
      elevGainM: !isPlayer && selectedSport.isGps ? snap.elevGainM : 0,
      avgHr: sensors.some((s) => s.connected) ? 151 : undefined,
      privacy: payload.privacy,
      hideStartEnd: payload.hideStartEnd,
      hideStats: payload.hideStats,
      effort: payload.effort,
      tags: payload.tags,
      pendingUpload: offline,
      route: !isPlayer && selectedSport.isGps ? selectedRoute ?? ROUTES[0] : undefined,
      exercises: isPlayer
        ? pendingPlayerSession.exercises
        : selectedSport.isStrength
        ? []
        : undefined,
      guidedWorkoutId: guidedSessionWorkout?.id,
    });

    timerActions.stopTimer();
    setGuidedSessionWorkout(undefined);

    if (isPlayer) {
      addActivity(newAct);
      setActiveActivityId(newAct.id);
      setPendingPlayerSession(null);
      setRecordingOrigin('quick');
      setHistory(['S1']);
      setScreen('SAVED_SCREEN');
      return;
    }

    if (selectedSport.isStrength) {
      // Defer committing to `activities` until exercises are saved on S11 (prevents 0-exercise phantom activity on cancel)
      setPendingStrengthDraft(newAct);
      setHistory(['S1', 'S7']);
      setScreen('S11');
      return;
    }

    addActivity(newAct);
    setActiveActivityId(newAct.id);
    setHistory(['S1']);
    setScreen('SAVED_SCREEN');
  };

  const handleDiscardSession = () => {
    const snap = timerActions.getSnapshot();
    setRecoverableDiscard({
      sport: selectedSport,
      elapsedS: snap.elapsedS,
      distanceKm: snap.distanceKm,
    });
    timerActions.stopTimer();
    setGuidedSessionWorkout(undefined);
    setPendingPlayerSession(null);
    setPendingStrengthDraft(null);
    switchRootTab('Workout', 'S1');
  };

  const jumpToScreen = (target: ScreenId) => {
    setSportSheetOpen(false);
    setFocusSheetOpen(false);
    setControlsSheetOpen(false);
    setStateMode('normal');

    if (target === 'S2') {
      switchRootTab('Workout', 'S1');
      setSportSheetOpen(true);
      return;
    }
    if (target === 'S10') {
      switchRootTab('Workout', 'S1');
      setFocusSheetOpen(true);
      return;
    }
    if (target === 'S4') {
      const snap = timerActions.getSnapshot();
      timerActions.startTimer({
        isGps: selectedSport.isGps,
        initialElapsedS: snap.elapsedS === 0 ? 184 : snap.elapsedS,
        initialDistanceKm:
          snap.distanceKm === 0 && selectedSport.isGps ? 0.62 : snap.distanceKm,
        paused: false,
      });
      navigateTo('S4');
      return;
    }
    if (target === 'S5') {
      const snap = timerActions.getSnapshot();
      timerActions.startTimer({
        isGps: selectedSport.isGps,
        initialElapsedS: snap.elapsedS,
        initialDistanceKm: snap.distanceKm,
        paused: false,
      });
      navigateTo('S4');
      setControlsSheetOpen(true);
      return;
    }
    if (target === 'S6') {
      const snap = timerActions.getSnapshot();
      timerActions.startTimer({
        isGps: selectedSport.isGps,
        initialElapsedS: snap.elapsedS === 0 ? 425 : snap.elapsedS,
        initialDistanceKm: snap.distanceKm,
        paused: true,
      });
      navigateTo('S4');
      return;
    }
    if (target === 'S7') {
      const snap = timerActions.getSnapshot();
      if (snap.elapsedS === 0) {
        timerActions.seedElapsed(
          1420,
          snap.distanceKm === 0 && selectedSport.isGps ? 4.65 : snap.distanceKm,
          selectedSport.isGps
        );
      }
      navigateTo('S7');
      return;
    }
    if (target === 'S11' || target === 'S12' || target === 'S13') {
      setPendingStrengthDraft(null);
      setActiveActivityId('act_strength_demo');
    }
    if (target === 'HOME_TAB') switchRootTab('Home', 'HOME_TAB');
    else if (target === 'EXPLORE_TAB') switchRootTab('Discover', 'EXPLORE_TAB');
    else if (target === 'COMMUNITY_TAB') switchRootTab('Nutrition', 'COMMUNITY_TAB');
    else if (target === 'YOU_TAB') switchRootTab('Profile', 'YOU_TAB');
    else {
      setBottomTab('Workout');
      navigateTo(target);
    }
  };

  const showBottomBar =
    screen === 'S1' ||
    screen === 'HOME_TAB' ||
    screen === 'EXPLORE_TAB' ||
    screen === 'COMMUNITY_TAB' ||
    screen === 'YOU_TAB';

  const s11Activity = pendingStrengthDraft ?? (pendingPlayerSession ? playerPreviewActivity : activeActivity);

  return (
    <div className="min-h-screen w-full bg-[#0D0E10] flex flex-col lg:flex-row items-center justify-center gap-5 p-3 sm:p-6">
      {/* MOBILE DEVICE FRAME */}
      <div className="relative w-full max-w-[390px] h-[820px] max-h-[94vh] bg-[#16171B] rounded-[42px] shadow-[0_24px_60px_rgba(15,20,25,0.18)] border-[8px] border-[#2A2B31] flex flex-col overflow-hidden shrink-0">
        {/* Status Bar + Dynamic Island (hidden on full-screen WORKOUT_PLAYER) */}
        {screen !== 'WORKOUT_PLAYER' && (
          <div className="h-11 bg-[#16171B] px-6 flex items-center justify-between shrink-0 select-none z-20 border-b border-[#2A2B31]">
            <span className="text-[12px] font-bold tabular-nums text-[#ECE7DF]">{clockStr}</span>
            <div className="w-24 h-6 bg-[#0D0E10] border border-[#2A2B31] rounded-full" />
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#ECE7DF]">
              {offline ? (
                <WifiOff className="w-3.5 h-3.5 text-[#F0A31A]" />
              ) : (
                <Wifi className="w-3.5 h-3.5" />
              )}
              <span>92%</span>
            </div>
          </div>
        )}

        {/* Active Screen Viewport */}
        <div className="relative flex-1 overflow-hidden">
          {offline && (
            <div className="bg-[#F0A31A]/12 border-b border-[#F0A31A]/30 px-3.5 py-1.5 text-[11px] font-semibold text-[#FFD98A] flex items-center justify-between z-30 shrink-0">
              <span>Offline mode · Activities queued locally</span>
              <button
                onClick={() => setOffline(false)}
                className="font-bold underline cursor-pointer"
              >
                Reconnect
              </button>
            </div>
          )}

          {recoverableDiscard && (
            <div className="absolute bottom-20 inset-x-4 z-40 bg-[#2A2B31] text-[#ECE7DF] rounded-2xl px-3.5 py-2.5 shadow-xl flex items-center justify-between gap-2 text-[12px]">
              <span className="truncate">
                Discarded {recoverableDiscard.sport.name} session
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setSelectedSport(recoverableDiscard.sport);
                    timerActions.restoreTimer({
                      isGps: recoverableDiscard.sport.isGps,
                      elapsedS: recoverableDiscard.elapsedS,
                      distanceKm: recoverableDiscard.distanceKm,
                      paused: true,
                    });
                    setRecoverableDiscard(null);
                    navigateTo('S4');
                  }}
                  className="font-bold text-[#F0A31A] cursor-pointer"
                >
                  Undo
                </button>
                <button
                  onClick={() => setRecoverableDiscard(null)}
                  className="text-[#A39D93] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {screen === 'HOME_TAB' && (
            <HomeScreen
              activities={activities}
              onOpenActivity={(a) => {
                setActiveActivityId(a.id);
                navigateTo('S12');
              }}
              onOpenDm={() => navigateTo('DM_SCREEN')}
              onStartWorkout={() => switchRootTab('Workout', 'S1')}
              onSaveGuidedWorkout={(w) =>
                setWorkouts((prev) => (prev.some((x) => x.id === w.id) ? prev : [w, ...prev]))
              }
              onOpenDiscoverSessions={() => switchRootTab('Discover', 'EXPLORE_TAB')}
              under18={under18}
            />
          )}

          {screen === 'DM_SCREEN' && (
            <DmScreen onBack={() => goBack('HOME_TAB')} />
          )}

          {screen === 'ANALYTICS_SCREEN' && (
            <AnalyticsScreen
              activities={activities}
              onBack={() => goBack('S1')}
              onOpenActivity={(a) => {
                setActiveActivityId(a.id);
                navigateTo('S12');
              }}
            />
          )}

          {screen === 'EXPLORE_TAB' && (
            <DiscoverScreen
              under18={under18}
              onOpenDm={() => navigateTo('DM_SCREEN')}
            />
          )}

          {screen === 'COMMUNITY_TAB' && <NutritionScreen activities={activities} />}

          {screen === 'YOU_TAB' && (
            <ProfileScreen
              activities={activities}
              onOpenActivity={(a) => {
                setActiveActivityId(a.id);
                navigateTo('S12');
              }}
              onOpenFuelTab={() => switchRootTab('Nutrition', 'COMMUNITY_TAB')}
            />
          )}

          {(screen === 'S1' || screen === 'S8') && (
            <WorkoutHomeScreen
              selectedSport={selectedSport}
              onSelectSport={setSelectedSport}
              focus={focus}
              workouts={workouts}
              difficultyFilter={difficultyFilter}
              onChangeDifficulty={setDifficultyFilter}
              onTapStart={() => navigateTo('S3')}
              onOpenSportSelector={() => setSportSheetOpen(true)}
              onOpenFocusSheet={() => setFocusSheetOpen(true)}
              onOpenWorkoutDetail={(w) => {
                setActiveWorkoutDetail(w);
                navigateTo('S9');
              }}
              onOpenHub={() => navigateTo('S8')}
              onSelectGoal={(goal) => {
                setSelectedGoalCard(goal);
                navigateTo('GOAL_DETAIL');
              }}
              onOpenAnalytics={() => navigateTo('ANALYTICS_SCREEN')}
              onOpenStrengthLogDemo={() => {
                setActiveActivityId('act_strength_demo');
                navigateTo('S12');
              }}
              stateMode={stateMode}
              onRetryState={() => setStateMode('normal')}
              under18={under18}
              activities={activities}
              fullHub={screen === 'S8'}
              onBackFromHub={() => goBack('S1')}
            />
          )}

          {screen === 'S9' && (
            <WorkoutDetailScreen
              workout={activeWorkoutDetail}
              onBack={() => goBack('S1')}
              onRecordNow={(w) => {
                const sp = SPORTS.find((s) => s.id === w.sportId) ?? SPORTS[0];
                setSelectedSport(sp);
                startLiveRecording(w);
              }}
              onRate={(id, r) =>
                setWorkouts((prev) =>
                  prev.map((w) => (w.id === id ? { ...w, rating: r } : w))
                )
              }
              stateMode={stateMode}
            />
          )}

          {screen === 'S3' && (
            <PreStartRecordScreen
              sport={selectedSport}
              selectedRoute={selectedRoute}
              onSelectRoute={setSelectedRoute}
              onOpenSportSelector={() => setSportSheetOpen(true)}
              onClose={() => goBack('S1')}
              onStartRecording={() => startLiveRecording(undefined)}
              stateMode={stateMode}
            />
          )}

          {screen === 'S4' && (
            <LiveRecordSlot
              sport={selectedSport}
              guidedWorkout={guidedSessionWorkout}
              route={selectedRoute}
              sensors={sensors}
              onToggleSensor={(id) =>
                setSensors((prev) =>
                  prev.map((s) =>
                    s.id === id ? { ...s, connected: !s.connected } : s
                  )
                )
              }
              onPause={timerActions.pauseTimer}
              onResume={timerActions.resumeTimer}
              onFinish={() => navigateTo('S7')}
              onDiscard={handleDiscardSession}
              controlsOpen={controlsSheetOpen}
              onSetControlsOpen={setControlsSheetOpen}
              stateMode={stateMode}
            />
          )}

          {screen === 'S7' && (
            <SaveActivitySlot
              sport={selectedSport}
              offline={offline}
              onSave={handleSaveActivity}
              onDiscard={handleDiscardSession}
            />
          )}

          {screen === 'SAVED_SCREEN' && (
            <SavedSuccessScreen
              activity={activeActivity}
              onShareCard={() => navigateTo('S13')}
              onOpenDetail={() => navigateTo('S12')}
              onOpenNutritionMeal={() => switchRootTab('Nutrition', 'COMMUNITY_TAB')}
              onDone={() => switchRootTab('Workout', 'S1')}
            />
          )}

          {screen === 'GOAL_DETAIL' && selectedGoalCard && (
            <GoalDetailScreen
              goal={selectedGoalCard}
              savedProgress={goalProgress[selectedGoalCard.id]}
              onBack={() => goBack('S1')}
              onStartStrengthSession={(title, exercises, resume) => {
                setResumeGoalSession(Boolean(resume));
                setPendingPlayerSession({
                  title,
                  sportId: 'weight_training',
                  exercises,
                  elapsedS: 0,
                });
                navigateTo('WORKOUT_PLAYER');
              }}
              onRestartStrengthSession={(title, exercises) => {
                setGoalProgress((prev) => {
                  const next = { ...prev };
                  delete next[selectedGoalCard.id];
                  return next;
                });
                setResumeGoalSession(false);
                setPendingPlayerSession({
                  title,
                  sportId: 'weight_training',
                  exercises,
                  elapsedS: 0,
                });
                navigateTo('WORKOUT_PLAYER');
              }}
              onEditGoalExercises={(title, exercises) => {
                setPendingPlayerSession({
                  title,
                  sportId: 'weight_training',
                  exercises,
                  elapsedS: 0,
                });
                navigateTo('S11');
              }}
            />
          )}

          {screen === 'WORKOUT_PLAYER' && (
            <WorkoutPlayerScreen
              activity={playerPreviewActivity}
              initialProgress={
                resumeGoalSession && selectedGoalCard
                  ? goalProgress[selectedGoalCard.id]
                  : undefined
              }
              onBack={(progress) => {
                if (selectedGoalCard && progress.pct > 0) {
                  setGoalProgress((prev) => ({
                    ...prev,
                    [selectedGoalCard.id]: progress,
                  }));
                }
                setPendingPlayerSession(null);
                goBack('S1');
              }}
              onEdit={() => navigateTo('S11')}
              onFinish={(elapsedSeconds) => {
                if (selectedGoalCard) {
                  setGoalProgress((prev) => {
                    const next = { ...prev };
                    delete next[selectedGoalCard.id];
                    return next;
                  });
                }
                const safeSecs = Math.max(1, elapsedSeconds);
                setPendingPlayerSession((prev) =>
                  prev
                    ? { ...prev, elapsedS: safeSecs }
                    : {
                        title: activeActivity.title,
                        sportId: activeActivity.sportId,
                        exercises: activeActivity.exercises ?? [],
                        elapsedS: safeSecs,
                      }
                );
                setSelectedSport(
                  SPORTS.find((s) => s.id === playerPreviewActivity.sportId) ?? SPORTS[1]
                );
                setRecordingOrigin('player');
                timerActions.seedElapsed(safeSecs, 0, false);
                navigateTo('S7');
              }}
              onDiscard={handleDiscardSession}
            />
          )}

          {screen === 'S11' && (
            <StrengthLogScreen
              activity={s11Activity}
              unit={weightUnit}
              onToggleUnit={() =>
                setWeightUnit((u) => (u === 'kg' ? 'lb' : 'kg'))
              }
              onSaveExercises={(exercises: ActivityExercise[]) => {
                if (pendingStrengthDraft) {
                  if (exercises.length > 0) {
                    const finalized: LoggedActivity = { ...pendingStrengthDraft, exercises };
                    addActivity(finalized);
                    setActiveActivityId(finalized.id);
                    setPendingStrengthDraft(null);
                    setScreen('SAVED_SCREEN');
                  } else {
                    setPendingStrengthDraft(null);
                    switchRootTab('Workout', 'S1');
                  }
                  return;
                }
                if (pendingPlayerSession) {
                  setPendingPlayerSession({ ...pendingPlayerSession, exercises });
                  goBack('WORKOUT_PLAYER');
                  return;
                }
                updateActivity(activeActivity.id, { exercises });
                if (history[history.length - 1] === 'S7') {
                  setScreen('SAVED_SCREEN');
                } else {
                  goBack('S12');
                }
              }}
              onBack={() => {
                if (pendingStrengthDraft) {
                  setPendingStrengthDraft(null);
                  switchRootTab('Workout', 'S1');
                  return;
                }
                goBack('S12');
              }}
              stateMode={stateMode}
            />
          )}

          {screen === 'S12' && (
            <ActivityDetailScreen
              activity={activeActivity}
              unit={weightUnit}
              onBack={() => goBack('S1')}
              onEditStrength={() => navigateTo('S11')}
              onShare={() => navigateTo('S13')}
            />
          )}

          {screen === 'S13' && (
            <ShareablesScreen
              activity={activeActivity}
              unit={weightUnit}
              onBack={() => goBack('S12')}
            />
          )}

          {/* S2: Sport Selector Sheet */}
          {sportSheetOpen && (
            <SportSelectorSheet
              selectedSportId={selectedSport.id}
              onSelect={(s) => {
                setSelectedSport(s);
                setSportSheetOpen(false);
              }}
              onClose={() => setSportSheetOpen(false)}
              stateMode={stateMode}
            />
          )}

          {/* S10: Focus Sheet */}
          {focusSheetOpen && (
            <FocusSheet
              focus={focus}
              onSave={(next) => {
                setFocus(next);
                setFocusSheetOpen(false);
              }}
              onClose={() => setFocusSheetOpen(false)}
              under18={under18}
            />
          )}

          {/* Flow D: Crash Recovery Prompt */}
          {crashModalOpen && (
            <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-5">
              <div className="bg-[#16171B] rounded-3xl p-5 w-full space-y-3 shadow-2xl">
                <div className="flex items-center gap-2 text-[#F0A31A] font-bold text-[13px]">
                  <AlertOctagon className="w-5 h-5" />
                  Unfinished Session Detected
                </div>
                <h3 className="text-[17px] font-extrabold text-[#ECE7DF]">
                  Resume or save what was recorded?
                </h3>
                <p className="text-[12.5px] text-[#A39D93] leading-relaxed">
                  Recovered 24:18 · 4.32 km Run from local SQLite store before the app closed.
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      setCrashModalOpen(false);
                      setSelectedSport(SPORTS[0]);
                      timerActions.seedElapsed(1458, 4.32, true);
                      navigateTo('S7');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] font-bold text-[#ECE7DF]"
                  >
                    Save Now
                  </button>
                  <button
                    onClick={() => {
                      setCrashModalOpen(false);
                      setSelectedSport(SPORTS[0]);
                      timerActions.startTimer({
                        isGps: true,
                        initialElapsedS: 1458,
                        initialDistanceKm: 4.32,
                        paused: false,
                      });
                      navigateTo('S4');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#F0A31A] text-[#0D0E10] text-[13px] font-bold"
                  >
                    Resume
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        {showBottomBar && (
          <nav className="h-16 bg-[#16171B] border-t border-[#2A2B31] px-2 flex items-center justify-around shrink-0">
            {(
              [
                { id: 'Home', icon: Home, target: 'HOME_TAB' },
                { id: 'Discover', icon: Compass, target: 'EXPLORE_TAB' },
                { id: 'Workout', icon: PlayCircle, target: 'S1' },
                { id: 'Nutrition', icon: Utensils, target: 'COMMUNITY_TAB' },
                { id: 'Profile', icon: User, target: 'YOU_TAB' },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = bottomTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchRootTab(tab.id, tab.target)}
                  className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl transition-colors cursor-pointer ${
                    active ? 'text-[#F0A31A]' : 'text-[#A39D93] hover:text-[#ECE7DF]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-bold">{tab.id}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* COMPACT COLLAPSIBLE PROTOTYPE INSPECTOR */}
      <PrototypeInspector
        screen={screen}
        sportSheetOpen={sportSheetOpen}
        focusSheetOpen={focusSheetOpen}
        controlsSheetOpen={controlsSheetOpen}
        stateMode={stateMode}
        offline={offline}
        under18={under18}
        onChangeStateMode={setStateMode}
        onToggleOffline={() => setOffline(!offline)}
        onToggleUnder18={() => setUnder18(!under18)}
        onSimulateCrash={() => setCrashModalOpen(true)}
        onJumpToScreen={jumpToScreen}
      />
    </div>
  );
}

export default function App() {
  return (
    <KinetaProvider>
      <RecordingTimerProvider>
        <AppShell />
      </RecordingTimerProvider>
    </KinetaProvider>
  );
}
