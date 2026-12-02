import { describe, it, expect } from 'vitest';
import { kinetaReducer } from './reducer';
import { KinetaStoreState } from './initialState';
import { SPORTS } from '../data/mockData';
import { LoggedActivity } from '../types';

function makeBaseState(): KinetaStoreState {
  return {
    version: 2,
    user: {
      id: 'u_self',
      name: 'Utkarsh',
      handle: '@utkarsh.pune',
      age: 28,
      under18: false,
      city: 'Pune',
      tagline: 'Runner',
      bio: 'Bio',
      visibility: 'Followers',
      blockedUserIds: [],
      mutedUserIds: [],
      mutedSports: [],
    },
    selectedSport: SPORTS[0],
    focus: {
      category: 'build_fitness',
      details: '',
      targetDate: '',
    },
    workouts: [],
    activities: [],
    goalProgress: {},
    weightUnit: 'kg',
    offline: false,
    dmThreads: [
      {
        id: 'dm_meera',
        userId: 'u_meera',
        name: 'Meera Kulkarni',
        initials: 'MK',
        role: 'Runner',
        online: true,
        unread: 2,
        messages: [
          {
            id: 'm1',
            sender: 'them',
            text: 'Morning run?',
            time: '7:00 AM',
          },
        ],
      },
    ],
    social: {
      sessions: [],
      circles: [],
      joinedCommunities: ['comm_1'],
      joinedClubs: ['club_1'],
    },
    nutrition: {
      dayType: 'training',
      manualSessionMinutes: 45,
      target: {
        kcal: 2400,
        kcalMin: 2200,
        kcalMax: 2600,
        proteinG: 140,
        carbsG: 280,
        fatG: 70,
        safetyNotices: [],
      },
    },
  };
}

function makeActivity(overrides: Partial<LoggedActivity> = {}): LoggedActivity {
  return {
    id: 'act_1',
    uuid: 'uuid_1',
    sportId: 'run',
    title: 'Morning Run',
    description: '',
    startedAt: '2026-12-02T06:00:00.000Z',
    elapsedS: 1800,
    distanceKm: 5,
    elevGainM: 30,
    calories: 320,
    privacy: 'Followers',
    hideStartEnd: false,
    hideStats: false,
    effort: 6,
    tags: [],
    photos: [],
    ...overrides,
  };
}

describe('kinetaReducer', () => {
  it('updates user profile and under18 flag', () => {
    const s0 = makeBaseState();
    const s1 = kinetaReducer(s0, { type: 'UPDATE_USER', patch: { city: 'Mumbai' } });
    expect(s1.user.city).toBe('Mumbai');

    const s2 = kinetaReducer(s1, { type: 'SET_UNDER18', under18: true });
    expect(s2.user.under18).toBe(true);
  });

  it('blocks a user, removes their DM thread, and unblocks cleanly', () => {
    const s0 = makeBaseState();
    const s1 = kinetaReducer(s0, { type: 'BLOCK_USER', userId: 'meera' });
    expect(s1.user.blockedUserIds).toContain('u_meera');
    expect(s1.dmThreads).toHaveLength(0);

    // Idempotent second block
    const s2 = kinetaReducer(s1, { type: 'BLOCK_USER', userId: 'meera' });
    expect(s2).toBe(s1);

    const s3 = kinetaReducer(s2, { type: 'UNBLOCK_USER', userId: 'meera' });
    expect(s3.user.blockedUserIds).not.toContain('u_meera');
  });

  it('mutes and unmutes users and sports', () => {
    const s0 = makeBaseState();
    const s1 = kinetaReducer(s0, { type: 'MUTE_USER', userId: 'rohan' });
    expect(s1.user.mutedUserIds).toContain('u_rohan');
    const s2 = kinetaReducer(s1, { type: 'UNMUTE_USER', userId: 'rohan' });
    expect(s2.user.mutedUserIds).not.toContain('u_rohan');

    const s3 = kinetaReducer(s2, { type: 'MUTE_SPORT', sport: 'Cycling' });
    expect(s3.user.mutedSports).toContain('Cycling');
    const s4 = kinetaReducer(s3, { type: 'UNMUTE_SPORT', sport: 'Cycling' });
    expect(s4.user.mutedSports).not.toContain('Cycling');
  });

  it('adds and updates activities, migrating legacy startedAt', () => {
    const s0 = makeBaseState();
    const legacyTime = ['Just', 'now'].join(' ');
    const s1 = kinetaReducer(s0, {
      type: 'ADD_ACTIVITY',
      activity: makeActivity({ id: 'act_new', startedAt: legacyTime }),
    });
    expect(s1.activities).toHaveLength(1);
    expect(Number.isNaN(Date.parse(s1.activities[0].startedAt))).toBe(false);

    const s2 = kinetaReducer(s1, {
      type: 'UPDATE_ACTIVITY',
      id: 'act_new',
      patch: { title: 'Updated Run' },
    });
    expect(s2.activities[0].title).toBe('Updated Run');
  });

  it('handles DM sending, read marking, and starting new threads', () => {
    const s0 = makeBaseState();
    const s1 = kinetaReducer(s0, {
      type: 'SEND_DM',
      threadId: 'dm_meera',
      text: 'See you at 6!',
    });
    expect(s1.dmThreads[0].messages).toHaveLength(2);
    expect(s1.dmThreads[0].unread).toBe(0);

    const s2 = kinetaReducer(s0, { type: 'MARK_DM_READ', threadId: 'dm_meera' });
    expect(s2.dmThreads[0].unread).toBe(0);

    const s3 = kinetaReducer(s0, {
      type: 'START_OR_OPEN_DM',
      userId: 'rohan',
      initialText: 'Hey Rohan',
    });
    expect(s3.dmThreads.some((t) => t.userId === 'u_rohan')).toBe(true);
  });

  it('toggles communities and clubs and updates nutrition state', () => {
    const s0 = makeBaseState();
    const s1 = kinetaReducer(s0, { type: 'TOGGLE_JOIN_COMMUNITY', communityId: 'comm_1' });
    expect(s1.social.joinedCommunities).not.toContain('comm_1');
    const s2 = kinetaReducer(s1, { type: 'TOGGLE_JOIN_CLUB', clubId: 'club_2' });
    expect(s2.social.joinedClubs).toContain('club_2');

    const s3 = kinetaReducer(s2, { type: 'SET_NUTRITION_DAY_TYPE', dayType: 'rest' });
    expect(s3.nutrition.dayType).toBe('rest');
    const s4 = kinetaReducer(s3, { type: 'SET_NUTRITION_SESSION_MINUTES', minutes: 75 });
    expect(s4.nutrition.manualSessionMinutes).toBe(75);
  });
});
