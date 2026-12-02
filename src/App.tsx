import { Suspense, lazy, useEffect, useState } from 'react';
import {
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
const FocusSheet = lazy(() =>
  import('./screens/WorkoutHomeAndHub').then((m) => ({ default: m.FocusSheet }))
);
const SportSelectorSheet = lazy(() =>
  import('./screens/WorkoutHomeAndHub').then((m) => ({ default: m.SportSelectorSheet }))
);
import { GoalCardItem } from './components/StrengthSwipeDeck';
import { PrototypeInspector } from './components/PrototypeInspector';
import {
  BottomNavBar,
  CrashRecoveryModal,
  DiscardUndoToast,
  OfflineBanner,
  StatusBar,
} from './components/AppShellChrome';
import {
  AppScreenRouter,
  PendingPlayerSession,
} from './components/AppScreenRouter';
import { createLoggedActivity } from './utils/activityFactory';
import {
  KinetaProvider,
  RecordingTimerProvider,
  useActivities,
  useRecordingTimerActions,
  useUser,
} from './store';

function AppShell() {
  const [bottomTab, setBottomTab] = useState<BottomTab>('Home');
  const [screen, setScreen] = useState<ScreenId>('HOME_TAB');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [stateMode, setStateMode] = useState<ScreenStateMode>('normal');

  const [sportSheetOpen, setSportSheetOpen] = useState(false);
  const [focusSheetOpen, setFocusSheetOpen] = useState(false);
  const [controlsSheetOpen, setControlsSheetOpen] = useState(false);
  const [crashModalOpen, setCrashModalOpen] = useState(false);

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

  const [clockStr, setClockStr] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => window.clearInterval(id);
  }, []);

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
    if (target === 'S4' || target === 'S5' || target === 'S6') {
      const snap = timerActions.getSnapshot();
      timerActions.startTimer({
        isGps: selectedSport.isGps,
        initialElapsedS:
          snap.elapsedS === 0 ? (target === 'S4' ? 184 : target === 'S6' ? 425 : 0) : snap.elapsedS,
        initialDistanceKm:
          target === 'S4' && snap.distanceKm === 0 && selectedSport.isGps ? 0.62 : snap.distanceKm,
        paused: target === 'S6',
      });
      navigateTo('S4');
      if (target === 'S5') setControlsSheetOpen(true);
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
    <div className="min-h-screen w-full bg-canvas flex flex-col lg:flex-row items-center justify-center gap-5 p-0 min-[430px]:p-3 sm:p-6">
      <div className="relative w-full h-screen rounded-none border-0 min-[430px]:max-w-[390px] min-[430px]:h-[820px] min-[430px]:max-h-[94vh] min-[430px]:rounded-[42px] min-[430px]:shadow-[0_24px_60px_rgba(15,20,25,0.18)] min-[430px]:border-[8px] min-[430px]:border-border bg-surface flex flex-col overflow-hidden shrink-0">
        {screen !== 'WORKOUT_PLAYER' && <StatusBar clockStr={clockStr} offline={offline} />}

        <div className="relative flex-1 overflow-hidden">
          {offline && <OfflineBanner onReconnect={() => setOffline(false)} />}

          {recoverableDiscard && (
            <DiscardUndoToast
              sportName={recoverableDiscard.sport.name}
              onUndo={() => {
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
              onDismiss={() => setRecoverableDiscard(null)}
            />
          )}

          <AppScreenRouter
            screen={screen}
            history={history}
            stateMode={stateMode}
            setStateMode={setStateMode}
            offline={offline}
            under18={under18}
            activities={activities}
            activeActivity={activeActivity}
            s11Activity={s11Activity}
            playerPreviewActivity={playerPreviewActivity}
            selectedSport={selectedSport}
            setSelectedSport={setSelectedSport}
            focus={focus}
            workouts={workouts}
            setWorkouts={setWorkouts}
            difficultyFilter={difficultyFilter}
            setDifficultyFilter={setDifficultyFilter}
            activeWorkoutDetail={activeWorkoutDetail}
            setActiveWorkoutDetail={setActiveWorkoutDetail}
            guidedSessionWorkout={guidedSessionWorkout}
            selectedRoute={selectedRoute}
            setSelectedRoute={setSelectedRoute}
            sensors={sensors}
            setSensors={setSensors}
            controlsSheetOpen={controlsSheetOpen}
            setControlsSheetOpen={setControlsSheetOpen}
            selectedGoalCard={selectedGoalCard}
            setSelectedGoalCard={setSelectedGoalCard}
            goalProgress={goalProgress}
            setGoalProgress={setGoalProgress}
            resumeGoalSession={resumeGoalSession}
            setResumeGoalSession={setResumeGoalSession}
            pendingPlayerSession={pendingPlayerSession}
            setPendingPlayerSession={setPendingPlayerSession}
            pendingStrengthDraft={pendingStrengthDraft}
            setPendingStrengthDraft={setPendingStrengthDraft}
            weightUnit={weightUnit}
            setWeightUnit={setWeightUnit}
            setActiveActivityId={setActiveActivityId}
            addActivity={addActivity}
            updateActivity={updateActivity}
            navigateTo={navigateTo}
            goBack={goBack}
            switchRootTab={switchRootTab}
            setScreen={setScreen}
            setRecordingOrigin={setRecordingOrigin}
            startLiveRecording={startLiveRecording}
            handleSaveActivity={handleSaveActivity}
            handleDiscardSession={handleDiscardSession}
            onOpenSportSelector={() => setSportSheetOpen(true)}
            onOpenFocusSheet={() => setFocusSheetOpen(true)}
            onPauseTimer={timerActions.pauseTimer}
            onResumeTimer={timerActions.resumeTimer}
            onSeedElapsed={timerActions.seedElapsed}
          />

          {sportSheetOpen && (
            <Suspense fallback={null}>
              <SportSelectorSheet
                selectedSportId={selectedSport.id}
                onSelect={(s) => {
                  setSelectedSport(s);
                  setSportSheetOpen(false);
                }}
                onClose={() => setSportSheetOpen(false)}
                stateMode={stateMode}
              />
            </Suspense>
          )}

          {focusSheetOpen && (
            <Suspense fallback={null}>
              <FocusSheet
                focus={focus}
                onSave={(next) => {
                  setFocus(next);
                  setFocusSheetOpen(false);
                }}
                onClose={() => setFocusSheetOpen(false)}
                under18={under18}
              />
            </Suspense>
          )}

          {crashModalOpen && (
            <CrashRecoveryModal
              onSaveNow={() => {
                setCrashModalOpen(false);
                setSelectedSport(SPORTS[0]);
                timerActions.seedElapsed(1458, 4.32, true);
                navigateTo('S7');
              }}
              onResume={() => {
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
            />
          )}
        </div>

        {showBottomBar && <BottomNavBar activeTab={bottomTab} onSelectTab={switchRootTab} />}
      </div>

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
