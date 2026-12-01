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
  DmThread,
  FocusState,
  GoalProgressEntry,
  GuidedWorkout,
  LoggedActivity,
  NutritionState,
  NutritionTargetSummary,
  SocialCircle,
  SocialSession,
  SportType,
  UserProfile,
} from '../types';
import {
  GUIDED_WORKOUTS,
  INITIAL_ACTIVITIES,
  SPORTS,
} from '../data/mockData';
import { resolveCanonicalUserId, usersById } from '../data/people';
import { migrateLegacyStartedAt } from '../utils/formatters';
import {
  readRawStoreV2,
  readStoredJson,
  writeRawStoreV2,
} from '../utils/storage';
import { latestSessionMinutes } from './selectors';

export const STORE_VERSION = 2;

export interface KinetaStoreState {
  version: number;
  user: UserProfile;
  selectedSport: SportType;
  focus: FocusState;
  workouts: GuidedWorkout[];
  activities: LoggedActivity[];
  goalProgress: Record<string, GoalProgressEntry>;
  weightUnit: 'kg' | 'lb';
  offline: boolean;
  dmThreads: DmThread[];
  social: {
    sessions: SocialSession[];
    circles: SocialCircle[];
    joinedCommunities: string[];
    joinedClubs: string[];
  };
  nutrition: NutritionState;
}

const INITIAL_USER: UserProfile = {
  id: 'u_self',
  name: 'Utkarsh',
  handle: '@utkarsh.pune',
  age: 28,
  under18: false,
  city: 'Pune',
  tagline: 'Runner · Builder · Home Cook',
  bio: 'Training for a sub-1:50 half marathon while keeping weekday strength and Indian home cooking simple.',
  visibility: 'Followers',
  blockedUserIds: [],
  mutedUserIds: [],
  mutedSports: [],
};

const INITIAL_DM_THREADS: DmThread[] = [
  {
    id: 'dm_1',
    userId: 'u_aarav',
    name: 'Aarav Mehta',
    initials: 'AM',
    role: 'Running Partner',
    online: true,
    unread: 2,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Are we still doing the Lakeside tempo loop at 6:30 AM?',
        time: '18:10',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Yes! Planning 3 × 6 min threshold.',
        time: '18:14',
        read: true,
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Nice, here is my split pace from Tuesday for reference.',
        time: '18:22',
        sharedWorkout: {
          title: 'Lakeside Tempo Loop',
          meta: '6.40 km · 4:46 /km · +42m',
          sport: 'run',
        },
      },
    ],
  },
  {
    id: 'dm_2',
    userId: 'u_coach_priya',
    name: 'Coach Priya',
    initials: 'PK',
    role: 'Strength & Conditioning',
    online: true,
    unread: 0,
    messages: [
      {
        id: 'm4',
        sender: 'them',
        text: 'Great consistency on bench press this week. Keep RPE around 8 on top sets.',
        time: 'Yesterday',
      },
      {
        id: 'm5',
        sender: 'me',
        text: 'Got it, logged 70 kg × 8 cleanly.',
        time: 'Yesterday',
        read: true,
        sharedWorkout: {
          title: 'Evening Upper & Core Strength',
          meta: '48 min · 3,840 kg volume · 8 sets',
          sport: 'strength',
        },
      },
    ],
  },
  {
    id: 'dm_3',
    userId: 'u_rohan_verma',
    name: 'Rohan Verma',
    initials: 'RV',
    role: 'Morning Runners Club',
    online: false,
    unread: 0,
    messages: [
      {
        id: 'm6',
        sender: 'them',
        text: 'Long run route for Sunday is posted in Discover.',
        time: 'Nov 23',
      },
    ],
  },
];

const INITIAL_SESSIONS: SocialSession[] = [
  {
    id: 'ses_1',
    title: 'Saturday 6 km Easy Loop',
    type: 'Run',
    hostUserId: 'u_meera',
    hostName: 'Meera',
    place: 'Osho Teerth Park Gate (Public)',
    time: 'Sat · 6:30 AM (45 min)',
    capacity: 6,
    attendees: 4,
    joined: false,
    womenOnly: false,
  },
  {
    id: 'ses_2',
    title: 'Women-Only Morning Walk & Coffee',
    type: 'Walk',
    hostUserId: 'u_priya',
    hostName: 'Priya',
    place: 'Balewadi High Street Plaza (Public)',
    time: 'Sun · 7:15 AM (50 min)',
    capacity: 5,
    attendees: 3,
    joined: false,
    womenOnly: true,
  },
  {
    id: 'ses_3',
    title: 'Veg High-Protein Meal Prep Cook-Along',
    type: 'Cook-along',
    hostUserId: 'u_rohan',
    hostName: 'Rohan',
    place: 'Live Video + Kitchen Check-in',
    time: 'Sun · 5:30 PM (45 min)',
    capacity: 6,
    attendees: 4,
    joined: true,
    confirmedShowedUp: false,
    trustedContactShared: true,
  },
];

const INITIAL_CIRCLES: SocialCircle[] = [
  {
    id: 'cir_1',
    name: 'KP Saturday Sunrise Runners',
    focus: '4-week 5–7 km consistent Saturday loop',
    cadence: 'Every Sat · 6:30 AM',
    membersCount: 5,
    maxMembers: 6,
    weeksLeft: 3,
    joined: false,
  },
  {
    id: 'cir_2',
    name: 'Pune Evening Strength Crew',
    focus: '3x/week check-in + form feedback',
    cadence: 'Tue & Thu · 7:00 PM',
    membersCount: 4,
    maxMembers: 6,
    weeksLeft: 4,
    joined: true,
  },
];

const DEFAULT_FOCUS: FocusState = {
  category: 'build_fitness',
  details: 'Half marathon in March, 4 runs/week + 2 strength',
  targetDate: '2027-03-15',
};

const DEFAULT_NUTRITION: NutritionState = {
  dayType: 'training',
  manualSessionMinutes: null,
  target: {
    kcal: 2420,
    kcalMin: 2299,
    kcalMax: 2541,
    proteinG: 132,
    carbsG: 300,
    fatG: 72,
    safetyNotices: [],
  },
};

function normalizeActivities(list: LoggedActivity[]): LoggedActivity[] {
  return list.map((a) => ({
    ...a,
    startedAt: migrateLegacyStartedAt(a.startedAt),
  }));
}

function buildInitialState(): KinetaStoreState {
  const existing = readRawStoreV2<KinetaStoreState>();
  if (existing && existing.version === STORE_VERSION) {
    return {
      ...existing,
      activities: normalizeActivities(existing.activities ?? INITIAL_ACTIVITIES),
    };
  }

  // One-time migration from legacy kineta_v1_* keys
  const legacySport = readStoredJson<SportType>('selected_sport', SPORTS[0]);
  const legacyFocus = readStoredJson<FocusState>('focus_state', DEFAULT_FOCUS);
  const legacyWorkouts = readStoredJson<GuidedWorkout[]>('guided_workouts', GUIDED_WORKOUTS);
  const legacyActivities = normalizeActivities(
    readStoredJson<LoggedActivity[]>('logged_activities', INITIAL_ACTIVITIES)
  );
  const legacyGoalProgress = readStoredJson<Record<string, GoalProgressEntry>>(
    'goal_progress',
    {}
  );
  const legacyWeightUnit = readStoredJson<'kg' | 'lb'>('weight_unit', 'kg');
  const legacyOffline = readStoredJson<boolean>('scenario_offline', false);
  const legacyUnder18 = readStoredJson<boolean>('scenario_under18', false);

  const legacyName = readStoredJson<string>('profile_name', INITIAL_USER.name);
  const legacyCity = readStoredJson<string>('profile_city', INITIAL_USER.city);
  const legacyTagline = readStoredJson<string>('profile_tagline', INITIAL_USER.tagline);
  const legacyBio = readStoredJson<string>('profile_bio', INITIAL_USER.bio);
  const legacyVis = readStoredJson<UserProfile['visibility']>(
    'profile_visibility',
    INITIAL_USER.visibility
  );
  const legacyHomeBlocked = readStoredJson<string[]>('home_blocked_authors', []);
  const legacyDiscoverBlocked = readStoredJson<string[]>('discover_blocked', []);
  const legacyProfileBlocked = readStoredJson<Record<string, boolean>>(
    'profile_blocked_users',
    {}
  );
  const legacyMutedAuthors = readStoredJson<string[]>('home_muted_authors', []);
  const legacyMutedSports = readStoredJson<string[]>('home_muted_sports', []);

  const blockedSet = new Set<string>([
    ...legacyHomeBlocked.map(resolveCanonicalUserId),
    ...legacyDiscoverBlocked.map(resolveCanonicalUserId),
    ...Object.entries(legacyProfileBlocked)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => resolveCanonicalUserId(k)),
  ]);

  const mutedSet = new Set<string>(legacyMutedAuthors.map(resolveCanonicalUserId));

  const legacyDm = readStoredJson<DmThread[]>('dm_threads', INITIAL_DM_THREADS).map((t) => ({
    ...t,
    userId: t.userId || resolveCanonicalUserId(t.name),
  }));

  const legacySessions = readStoredJson<SocialSession[]>(
    'discover_sessions',
    INITIAL_SESSIONS
  ).map((s) => ({
    ...s,
    hostUserId: s.hostUserId || resolveCanonicalUserId(s.hostName),
  }));
  const legacyCircles = readStoredJson<SocialCircle[]>('discover_circles', INITIAL_CIRCLES);
  const legacyCommunities = readStoredJson<{ id: string; joined?: boolean }[]>(
    'discover_communities',
    []
  );
  const joinedCommunities =
    legacyCommunities.length > 0
      ? legacyCommunities.filter((c) => c.joined).map((c) => c.id)
      : ['com_1'];

  const legacyClubs = readStoredJson<Record<string, boolean>>('profile_joined_clubs', {
    club_1: true,
    club_2: false,
  });
  const joinedClubs = Object.entries(legacyClubs)
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k);

  const legacyNutrition = readStoredJson<{
    age?: number;
    dayType?: 'training' | 'rest';
  } | null>('nutrition_profile', null);

  return {
    version: STORE_VERSION,
    user: {
      ...INITIAL_USER,
      name: legacyName,
      city: legacyCity,
      tagline: legacyTagline,
      bio: legacyBio,
      visibility: legacyVis,
      age: legacyNutrition?.age ?? INITIAL_USER.age,
      under18: legacyUnder18,
      blockedUserIds: Array.from(blockedSet),
      mutedUserIds: Array.from(mutedSet),
      mutedSports: legacyMutedSports,
    },
    selectedSport: legacySport,
    focus: legacyFocus,
    workouts: legacyWorkouts,
    activities: legacyActivities,
    goalProgress: legacyGoalProgress,
    weightUnit: legacyWeightUnit,
    offline: legacyOffline,
    dmThreads: legacyDm.filter((t) => !blockedSet.has(t.userId)),
    social: {
      sessions: legacySessions,
      circles: legacyCircles,
      joinedCommunities,
      joinedClubs,
    },
    nutrition: {
      ...DEFAULT_NUTRITION,
      dayType: legacyNutrition?.dayType ?? DEFAULT_NUTRITION.dayType,
    },
  };
}

type SetStateAction<T> = T | ((prev: T) => T);

function applyUpdater<T>(current: T, updater: SetStateAction<T>): T {
  return typeof updater === 'function' ? (updater as (prev: T) => T)(current) : updater;
}

type KinetaAction =
  | { type: 'UPDATE_USER'; patch: Partial<UserProfile> }
  | { type: 'SET_UNDER18'; under18: boolean }
  | { type: 'BLOCK_USER'; userId: string }
  | { type: 'UNBLOCK_USER'; userId: string }
  | { type: 'MUTE_USER'; userId: string }
  | { type: 'UNMUTE_USER'; userId: string }
  | { type: 'MUTE_SPORT'; sport: string }
  | { type: 'UNMUTE_SPORT'; sport: string }
  | { type: 'SET_SELECTED_SPORT'; sport: SportType }
  | { type: 'SET_FOCUS'; focus: FocusState }
  | { type: 'SET_WORKOUTS'; updater: SetStateAction<GuidedWorkout[]> }
  | { type: 'SET_ACTIVITIES'; updater: SetStateAction<LoggedActivity[]> }
  | { type: 'ADD_ACTIVITY'; activity: LoggedActivity }
  | { type: 'UPDATE_ACTIVITY'; id: string; patch: Partial<LoggedActivity> }
  | { type: 'SET_GOAL_PROGRESS'; updater: SetStateAction<Record<string, GoalProgressEntry>> }
  | { type: 'SET_WEIGHT_UNIT'; updater: SetStateAction<'kg' | 'lb'> }
  | { type: 'SET_OFFLINE'; offline: boolean }
  | { type: 'SEND_DM'; threadId: string; text: string; sharedWorkout?: DmMessage['sharedWorkout'] }
  | { type: 'MARK_DM_READ'; threadId: string }
  | { type: 'START_OR_OPEN_DM'; userId: string; reason?: string; initialText?: string }
  | { type: 'ADD_SESSION'; session: SocialSession }
  | { type: 'TOGGLE_JOIN_SESSION'; sessionId: string }
  | { type: 'TOGGLE_JOIN_CIRCLE'; circleId: string }
  | { type: 'TOGGLE_JOIN_COMMUNITY'; communityId: string }
  | { type: 'TOGGLE_JOIN_CLUB'; clubId: string }
  | { type: 'SET_NUTRITION_DAY_TYPE'; dayType: 'training' | 'rest' }
  | { type: 'SET_NUTRITION_SESSION_MINUTES'; minutes: number | null }
  | { type: 'SET_NUTRITION_TARGET'; target: NutritionTargetSummary };

function kinetaReducer(state: KinetaStoreState, action: KinetaAction): KinetaStoreState {
  switch (action.type) {
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.patch } };
    case 'SET_UNDER18':
      return { ...state, user: { ...state.user, under18: action.under18 } };
    case 'BLOCK_USER': {
      const uid = resolveCanonicalUserId(action.userId);
      if (state.user.blockedUserIds.includes(uid)) return state;
      return {
        ...state,
        user: {
          ...state.user,
          blockedUserIds: [...state.user.blockedUserIds, uid],
        },
        dmThreads: state.dmThreads.filter(
          (t) => t.userId !== uid && resolveCanonicalUserId(t.name) !== uid
        ),
      };
    }
    case 'UNBLOCK_USER': {
      const uid = resolveCanonicalUserId(action.userId);
      return {
        ...state,
        user: {
          ...state.user,
          blockedUserIds: state.user.blockedUserIds.filter((id) => id !== uid),
        },
      };
    }
    case 'MUTE_USER': {
      const uid = resolveCanonicalUserId(action.userId);
      if (state.user.mutedUserIds.includes(uid)) return state;
      return {
        ...state,
        user: { ...state.user, mutedUserIds: [...state.user.mutedUserIds, uid] },
      };
    }
    case 'UNMUTE_USER': {
      const uid = resolveCanonicalUserId(action.userId);
      return {
        ...state,
        user: {
          ...state.user,
          mutedUserIds: state.user.mutedUserIds.filter((id) => id !== uid),
        },
      };
    }
    case 'MUTE_SPORT':
      if (state.user.mutedSports.includes(action.sport)) return state;
      return {
        ...state,
        user: { ...state.user, mutedSports: [...state.user.mutedSports, action.sport] },
      };
    case 'UNMUTE_SPORT':
      return {
        ...state,
        user: {
          ...state.user,
          mutedSports: state.user.mutedSports.filter((s) => s !== action.sport),
        },
      };
    case 'SET_SELECTED_SPORT':
      return { ...state, selectedSport: action.sport };
    case 'SET_FOCUS':
      return { ...state, focus: action.focus };
    case 'SET_WORKOUTS':
      return { ...state, workouts: applyUpdater(state.workouts, action.updater) };
    case 'SET_ACTIVITIES': {
      const next = normalizeActivities(applyUpdater(state.activities, action.updater));
      return { ...state, activities: next };
    }
    case 'ADD_ACTIVITY': {
      const act: LoggedActivity = {
        ...action.activity,
        startedAt: migrateLegacyStartedAt(action.activity.startedAt),
      };
      return { ...state, activities: [act, ...state.activities] };
    }
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.map((a) =>
          a.id === action.id ? { ...a, ...action.patch } : a
        ),
      };
    case 'SET_GOAL_PROGRESS':
      return {
        ...state,
        goalProgress: applyUpdater(state.goalProgress, action.updater),
      };
    case 'SET_WEIGHT_UNIT':
      return {
        ...state,
        weightUnit: applyUpdater(state.weightUnit, action.updater),
      };
    case 'SET_OFFLINE':
      return { ...state, offline: action.offline };
    case 'SEND_DM': {
      const trimmed = action.text.trim();
      if (!trimmed && !action.sharedWorkout) return state;
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const msg: DmMessage = {
        id: `m_${Date.now()}`,
        sender: 'me',
        text: trimmed,
        time: nowTime,
        read: true,
        sharedWorkout: action.sharedWorkout,
      };
      return {
        ...state,
        dmThreads: state.dmThreads.map((t) =>
          t.id === action.threadId
            ? { ...t, unread: 0, messages: [...t.messages, msg] }
            : t
        ),
      };
    }
    case 'MARK_DM_READ':
      return {
        ...state,
        dmThreads: state.dmThreads.map((t) =>
          t.id === action.threadId ? { ...t, unread: 0 } : t
        ),
      };
    case 'START_OR_OPEN_DM': {
      const uid = resolveCanonicalUserId(action.userId);
      if (state.user.blockedUserIds.includes(uid)) return state;
      const existing = state.dmThreads.find((t) => t.userId === uid);
      if (existing) {
        if (!action.initialText) return state;
        const nowTime = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        return {
          ...state,
          dmThreads: state.dmThreads.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { id: `m_${Date.now()}`, sender: 'me', text: action.initialText!, time: nowTime, read: true },
                  ],
                }
              : t
          ),
        };
      }
      const person = usersById[uid];
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const newThread: DmThread = {
        id: `dm_${uid}`,
        userId: uid,
        name: person?.displayName ?? action.userId,
        initials: person?.initials ?? action.userId.slice(0, 2).toUpperCase(),
        role: person?.role ?? 'Kineta Member',
        online: person?.online ?? true,
        unread: 0,
        reason: action.reason,
        messages: action.initialText
          ? [{ id: `m_${Date.now()}`, sender: 'me', text: action.initialText, time: nowTime, read: true }]
          : [],
      };
      return { ...state, dmThreads: [newThread, ...state.dmThreads] };
    }
    case 'ADD_SESSION':
      return {
        ...state,
        social: { ...state.social, sessions: [action.session, ...state.social.sessions] },
      };
    case 'TOGGLE_JOIN_SESSION':
      return {
        ...state,
        social: {
          ...state.social,
          sessions: state.social.sessions.map((s) => {
            if (s.id !== action.sessionId) return s;
            const joined = !s.joined;
            return {
              ...s,
              joined,
              attendees: Math.max(0, s.attendees + (joined ? 1 : -1)),
            };
          }),
        },
      };
    case 'TOGGLE_JOIN_CIRCLE':
      return {
        ...state,
        social: {
          ...state.social,
          circles: state.social.circles.map((c) => {
            if (c.id !== action.circleId) return c;
            const joined = !c.joined;
            return {
              ...c,
              joined,
              membersCount: Math.max(0, c.membersCount + (joined ? 1 : -1)),
            };
          }),
        },
      };
    case 'TOGGLE_JOIN_COMMUNITY': {
      const exists = state.social.joinedCommunities.includes(action.communityId);
      return {
        ...state,
        social: {
          ...state.social,
          joinedCommunities: exists
            ? state.social.joinedCommunities.filter((id) => id !== action.communityId)
            : [...state.social.joinedCommunities, action.communityId],
        },
      };
    }
    case 'TOGGLE_JOIN_CLUB': {
      const exists = state.social.joinedClubs.includes(action.clubId);
      return {
        ...state,
        social: {
          ...state.social,
          joinedClubs: exists
            ? state.social.joinedClubs.filter((id) => id !== action.clubId)
            : [...state.social.joinedClubs, action.clubId],
        },
      };
    }
    case 'SET_NUTRITION_DAY_TYPE':
      return {
        ...state,
        nutrition: { ...state.nutrition, dayType: action.dayType },
      };
    case 'SET_NUTRITION_SESSION_MINUTES':
      return {
        ...state,
        nutrition: { ...state.nutrition, manualSessionMinutes: action.minutes },
      };
    case 'SET_NUTRITION_TARGET':
      return {
        ...state,
        nutrition: { ...state.nutrition, target: action.target },
      };
    default:
      return state;
  }
}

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
