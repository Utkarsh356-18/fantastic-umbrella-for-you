import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import {
  DmMessage,
  FocusState,
  GoalProgressEntry,
  GuidedWorkout,
  LoggedActivity,
  NutritionTargetSummary,
  SocialSession,
  SportType,
  UserProfile,
} from '../types';
import { resolveCanonicalUserId, usersById } from '../data/people';
import { writeRawStoreV2 } from '../utils/storage';
import { latestSessionMinutes } from './selectors';
import {
  buildInitialState,
  KinetaStoreState,
  STORE_VERSION,
} from './initialState';
import { KinetaAction, kinetaReducer, SetStateAction } from './reducer';

export { STORE_VERSION };
export type { KinetaStoreState };

interface KinetaContextValue {
  state: KinetaStoreState;
  dispatch: React.Dispatch<KinetaAction>;
}

const KinetaContext = createContext<KinetaContextValue | null>(null);

export const KinetaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(kinetaReducer, undefined, buildInitialState);

  useEffect(() => {
    writeRawStoreV2(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <KinetaContext.Provider value={value}>{children}</KinetaContext.Provider>;
};

export function useKinetaStore(): KinetaContextValue {
  const ctx = useContext(KinetaContext);
  if (!ctx) {
    throw new Error('useKinetaStore must be used inside <KinetaProvider>');
  }
  return ctx;
}

export function useUser() {
  const { state, dispatch } = useKinetaStore();
  const updateUser = useCallback(
    (patch: Partial<UserProfile>) => dispatch({ type: 'UPDATE_USER', patch }),
    [dispatch]
  );
  const setUnder18 = useCallback(
    (under18: boolean) => dispatch({ type: 'SET_UNDER18', under18 }),
    [dispatch]
  );
  const setOffline = useCallback(
    (offline: boolean) => dispatch({ type: 'SET_OFFLINE', offline }),
    [dispatch]
  );
  return {
    user: state.user,
    offline: state.offline,
    under18: state.user.under18,
    updateUser,
    setUnder18,
    setOffline,
  };
}

export function useActivities() {
  const { state, dispatch } = useKinetaStore();
  const setActivities = useCallback(
    (updater: SetStateAction<LoggedActivity[]>) =>
      dispatch({ type: 'SET_ACTIVITIES', updater }),
    [dispatch]
  );
  const addActivity = useCallback(
    (activity: LoggedActivity) => dispatch({ type: 'ADD_ACTIVITY', activity }),
    [dispatch]
  );
  const updateActivity = useCallback(
    (id: string, patch: Partial<LoggedActivity>) =>
      dispatch({ type: 'UPDATE_ACTIVITY', id, patch }),
    [dispatch]
  );
  const setSelectedSport = useCallback(
    (sport: SportType) => dispatch({ type: 'SET_SELECTED_SPORT', sport }),
    [dispatch]
  );
  const setFocus = useCallback(
    (focus: FocusState) => dispatch({ type: 'SET_FOCUS', focus }),
    [dispatch]
  );
  const setWorkouts = useCallback(
    (updater: SetStateAction<GuidedWorkout[]>) =>
      dispatch({ type: 'SET_WORKOUTS', updater }),
    [dispatch]
  );
  const setGoalProgress = useCallback(
    (updater: SetStateAction<Record<string, GoalProgressEntry>>) =>
      dispatch({ type: 'SET_GOAL_PROGRESS', updater }),
    [dispatch]
  );
  const setWeightUnit = useCallback(
    (updater: SetStateAction<'kg' | 'lb'>) =>
      dispatch({ type: 'SET_WEIGHT_UNIT', updater }),
    [dispatch]
  );

  return {
    activities: state.activities,
    selectedSport: state.selectedSport,
    focus: state.focus,
    workouts: state.workouts,
    goalProgress: state.goalProgress,
    weightUnit: state.weightUnit,
    setActivities,
    addActivity,
    updateActivity,
    setSelectedSport,
    setFocus,
    setWorkouts,
    setGoalProgress,
    setWeightUnit,
  };
}

export function useSocial() {
  const { state, dispatch } = useKinetaStore();
  const addSession = useCallback(
    (session: SocialSession) => dispatch({ type: 'ADD_SESSION', session }),
    [dispatch]
  );
  const joinSession = useCallback(
    (sessionId: string) => dispatch({ type: 'TOGGLE_JOIN_SESSION', sessionId }),
    [dispatch]
  );
  const joinCircle = useCallback(
    (circleId: string) => dispatch({ type: 'TOGGLE_JOIN_CIRCLE', circleId }),
    [dispatch]
  );
  const joinCommunity = useCallback(
    (communityId: string) => dispatch({ type: 'TOGGLE_JOIN_COMMUNITY', communityId }),
    [dispatch]
  );
  const toggleClub = useCallback(
    (clubId: string) => dispatch({ type: 'TOGGLE_JOIN_CLUB', clubId }),
    [dispatch]
  );

  return {
    sessions: state.social.sessions,
    circles: state.social.circles,
    joinedCommunities: state.social.joinedCommunities,
    joinedClubs: state.social.joinedClubs,
    usersById,
    addSession,
    joinSession,
    joinCircle,
    joinCommunity,
    toggleClub,
  };
}

export function useDm() {
  const { state, dispatch } = useKinetaStore();
  const sendMessage = useCallback(
    (threadId: string, text: string, sharedWorkout?: DmMessage['sharedWorkout']) =>
      dispatch({ type: 'SEND_DM', threadId, text, sharedWorkout }),
    [dispatch]
  );
  const markRead = useCallback(
    (threadId: string) => dispatch({ type: 'MARK_DM_READ', threadId }),
    [dispatch]
  );
  const startOrOpenThread = useCallback(
    (userId: string, reason?: string, initialText?: string) =>
      dispatch({ type: 'START_OR_OPEN_DM', userId, reason, initialText }),
    [dispatch]
  );
  const unreadTotal = useMemo(
    () => state.dmThreads.reduce((sum, t) => sum + t.unread, 0),
    [state.dmThreads]
  );

  return {
    threads: state.dmThreads,
    unreadTotal,
    sendMessage,
    markRead,
    startOrOpenThread,
  };
}

export function useBlocks() {
  const { state, dispatch } = useKinetaStore();
  const blockUser = useCallback(
    (userId: string) => dispatch({ type: 'BLOCK_USER', userId }),
    [dispatch]
  );
  const unblockUser = useCallback(
    (userId: string) => dispatch({ type: 'UNBLOCK_USER', userId }),
    [dispatch]
  );
  const muteUser = useCallback(
    (userId: string) => dispatch({ type: 'MUTE_USER', userId }),
    [dispatch]
  );
  const unmuteUser = useCallback(
    (userId: string) => dispatch({ type: 'UNMUTE_USER', userId }),
    [dispatch]
  );
  const muteSport = useCallback(
    (sport: string) => dispatch({ type: 'MUTE_SPORT', sport }),
    [dispatch]
  );
  const unmuteSport = useCallback(
    (sport: string) => dispatch({ type: 'UNMUTE_SPORT', sport }),
    [dispatch]
  );
  const isBlocked = useCallback(
    (userIdOrName: string) =>
      state.user.blockedUserIds.includes(resolveCanonicalUserId(userIdOrName)),
    [state.user.blockedUserIds]
  );
  const isMuted = useCallback(
    (userIdOrName: string) =>
      state.user.mutedUserIds.includes(resolveCanonicalUserId(userIdOrName)),
    [state.user.mutedUserIds]
  );

  return {
    blockedUserIds: state.user.blockedUserIds,
    mutedUserIds: state.user.mutedUserIds,
    mutedSports: state.user.mutedSports,
    blockUser,
    unblockUser,
    muteUser,
    unmuteUser,
    muteSport,
    unmuteSport,
    isBlocked,
    isMuted,
  };
}

export function useNutrition() {
  const { state, dispatch } = useKinetaStore();
  const ageDerivedFromUnder18 = state.user.under18
    ? Math.min(17, state.user.age)
    : Math.max(18, state.user.age);
  const derivedLatestMinutes = latestSessionMinutes(state.activities);
  const sessionMinutes = state.nutrition.manualSessionMinutes ?? derivedLatestMinutes;

  const setDayType = useCallback(
    (dayType: 'training' | 'rest') =>
      dispatch({ type: 'SET_NUTRITION_DAY_TYPE', dayType }),
    [dispatch]
  );
  const setSessionMinutes = useCallback(
    (minutes: number | null) =>
      dispatch({ type: 'SET_NUTRITION_SESSION_MINUTES', minutes }),
    [dispatch]
  );
  const setTarget = useCallback(
    (target: NutritionTargetSummary) =>
      dispatch({ type: 'SET_NUTRITION_TARGET', target }),
    [dispatch]
  );

  return {
    dayType: state.nutrition.dayType,
    sessionMinutes,
    derivedLatestMinutes,
    ageDerivedFromUnder18,
    target: state.nutrition.target,
    setDayType,
    setSessionMinutes,
    setTarget,
  };
}
