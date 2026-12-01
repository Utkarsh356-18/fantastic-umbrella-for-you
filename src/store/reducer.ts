import {
  DmMessage,
  DmThread,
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
import { migrateLegacyStartedAt } from '../utils/formatters';
import { KinetaStoreState, normalizeActivities } from './initialState';

export type SetStateAction<T> = T | ((prev: T) => T);

function applyUpdater<T>(current: T, updater: SetStateAction<T>): T {
  return typeof updater === 'function' ? (updater as (prev: T) => T)(current) : updater;
}

export type KinetaAction =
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

export function kinetaReducer(state: KinetaStoreState, action: KinetaAction): KinetaStoreState {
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
