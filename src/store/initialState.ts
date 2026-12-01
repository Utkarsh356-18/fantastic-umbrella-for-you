import {
  DmThread,
  FocusState,
  GoalProgressEntry,
  GuidedWorkout,
  LoggedActivity,
  NutritionState,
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
import { resolveCanonicalUserId } from '../data/people';
import { migrateLegacyStartedAt } from '../utils/formatters';
import {
  readRawStoreV2,
  readStoredJson,
} from '../utils/storage';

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

export function normalizeActivities(list: LoggedActivity[]): LoggedActivity[] {
  return list.map((a) => ({
    ...a,
    startedAt: migrateLegacyStartedAt(a.startedAt),
  }));
}

export function buildInitialState(): KinetaStoreState {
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
