import { usersById } from '../../data/people';
import { PersonRecord } from '../../types';

export type DiscoverSpace = 'for_you' | 'friends' | 'collaborate' | 'communities';
export type FriendsMode = 'intros' | 'nearby' | 'sessions' | 'circles';
export type CollaborateMode = 'builders' | 'asks' | 'rooms' | 'cowork';
export type CommunityCategory =
  | 'Recommended'
  | 'Health'
  | 'Interests'
  | 'Local'
  | 'My Communities';

export interface PersonCard {
  id: string;
  name: string;
  initials: string;
  ageBand: string;
  gender: 'woman' | 'man' | 'other';
  area: string;
  interests: string[];
  vibe: string;
  languages: string[];
  availability: string;
  promptQuestion: string;
  promptAnswer: string;
  verification: ('Phone' | 'Selfie' | 'ID' | 'Pro')[];
  showedUpCount: number;
  reason: string;
  sportTag: string;
  paceBand: string;
  prefilledOpener: string;
  isWeeklyIntro?: boolean;
}

export interface BuilderAsk {
  id: string;
  authorUserId: string;
  author: string;
  initials: string;
  area: string;
  kind: 'Ask' | 'Offer';
  building: string;
  stage: 'Idea' | 'Early' | 'Live';
  title: string;
  lookingFor: string;
  offers: string;
  timeCommit: string;
  expiresInDays: number;
  verifiedLink?: string;
  reason: string;
  requested?: boolean;
}

export interface ProjectRoomItem {
  id: string;
  title: string;
  goal: string;
  members: string[];
  cadence: string;
  nextCheckIn: string;
  weeksRemaining: number;
  notes: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  when: string;
  spotsLeft: number;
  rsvped?: boolean;
}

export interface CommunityItem {
  id: string;
  name: string;
  category: 'Health' | 'Interests' | 'Local';
  area: string;
  membersCount: number;
  healthScore: number;
  replyRate: string;
  moderators: string[];
  rules: string[];
  weeklyRitual: string;
  upcomingEvents: CommunityEvent[];
  isPrivate?: boolean;
  requested?: boolean;
  reason?: string;
  isHealth?: boolean;
}

export interface PlannedSessionMeta {
  type: 'Run' | 'Walk' | 'Coffee' | 'Cook-along';
  place: string;
  time: string;
  trustedShared: boolean;
  confirmed: boolean;
}

export interface InfoDetailPayload {
  title: string;
  subtitle?: string;
  items: { label: string; value: string }[];
  bullets?: string[];
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function fromPerson(
  person: PersonRecord,
  extra: Pick<PersonCard, 'promptQuestion' | 'promptAnswer' | 'reason' | 'prefilledOpener' | 'isWeeklyIntro'>
): PersonCard {
  return {
    id: person.id,
    name: person.name,
    initials: person.initials,
    ageBand: person.ageBand ?? '25–30',
    gender: person.gender === 'woman' ? 'woman' : person.gender === 'man' ? 'man' : 'other',
    area: person.area,
    interests: person.interests,
    vibe: person.vibe ?? '',
    languages: person.languages ?? ['English'],
    availability: person.availability ?? 'Weekends',
    verification: (person.verification as PersonCard['verification']) ?? ['Phone'],
    showedUpCount: person.showedUpCount ?? 0,
    sportTag: person.sportTag,
    paceBand: person.paceBand ?? 'All levels',
    ...extra,
  };
}

export const INITIAL_PEOPLE: PersonCard[] = [
  fromPerson(usersById.u_meera, {
    promptQuestion: 'A perfect weekend is…',
    promptAnswer: 'An easy 6 km loop along Lane 7 followed by South Indian breakfast.',
    reason: 'You both run 6 km on Saturday mornings in Koregaon Park (~5:40/km)',
    prefilledOpener:
      'Hey Meera! Saw we both do 6 km Saturday morning loops around Koregaon Park — want to pace one together this weekend?',
    isWeeklyIntro: true,
  }),
  fromPerson(usersById.u_rohan, {
    promptQuestion: 'Currently building…',
    promptAnswer: 'Consistency on compound lifts and quick 25g-protein vegetarian dinners.',
    reason: 'You both log evening upper-body strength and vegetarian protein goals',
    prefilledOpener:
      'Hi Rohan! Looks like we share the evening strength + veg protein routine. Down for a spotter/gym session this week?',
    isWeeklyIntro: true,
  }),
  fromPerson(usersById.u_priya, {
    promptQuestion: 'What helps me show up…',
    promptAnswer: 'Knowing someone is waiting at the park gate at 7 AM sharp.',
    reason: 'Both prefer early-morning low-pressure park walks & consistency',
    prefilledOpener:
      'Hey Priya! I also love calm 7 AM walks to start the day — fancy a 40-min walk at Aundh Botanical Park?',
    isWeeklyIntro: true,
  }),
  fromPerson(usersById.u_sana, {
    promptQuestion: 'A perfect weekend is…',
    promptAnswer: 'Reading in a quiet courtyard and trying one new 20-minute recipe.',
    reason: 'You both saved high-protein quick recipes and Sunday yoga sessions',
    prefilledOpener:
      'Hi Sana! Saw you’re into quiet Sunday cook-alongs and yoga — would love to swap a quick recipe or join a session.',
  }),
];

export const INITIAL_ASKS: BuilderAsk[] = [
  {
    id: 'ask_1',
    authorUserId: 'u_aman',
    author: usersById.u_aman.name,
    initials: usersById.u_aman.initials,
    area: usersById.u_aman.area,
    kind: 'Ask',
    building: 'Habit-first strength tracker for Indian home cooks',
    stage: 'Early',
    title: 'Looking for a Product Designer for a 4-week MVP sprint',
    lookingFor: 'Design partner (UI/UX)',
    offers: 'Full-stack engineering + user research with 40 runners',
    timeCommit: '6 hrs/week · evenings',
    expiresInDays: 24,
    verifiedLink: 'LinkedIn & GitHub verified',
    reason: 'Complements your fitness + nutrition product interest',
  },
  {
    id: 'ask_2',
    authorUserId: 'u_neha',
    author: usersById.u_neha.name,
    initials: usersById.u_neha.initials,
    area: usersById.u_neha.area,
    kind: 'Offer',
    building: 'Independent nutrition & sports science writer',
    stage: 'Live',
    title: 'Can review pitch decks & onboarding copy for health founders',
    lookingFor: 'Accountability partner for weekly writing',
    offers: 'Product copy & nutrition accuracy review',
    timeCommit: '2 hrs/week',
    expiresInDays: 18,
    verifiedLink: 'Portfolio verified',
    reason: 'Matches your Collaborate accountability preference',
  },
];

export const INITIAL_ROOMS: ProjectRoomItem[] = [
  {
    id: 'room_1',
    title: '4-Week Half Marathon + Fuel Playbook',
    goal: 'Ship a clean 28-day training & vegetarian fueling guide',
    members: ['You', 'Aman'],
    cadence: 'Check-in every Wed · 8:00 PM',
    nextCheckIn: 'Wed · 8:00 PM',
    weeksRemaining: 3,
    notes: 'Week 1 milestone: finalize 5 pre-run snack templates.',
  },
];

export const INITIAL_COMMUNITIES: CommunityItem[] = [
  {
    id: 'com_1',
    name: 'Pune Sunrise Runners',
    category: 'Health',
    area: 'Pune · Citywide',
    membersCount: 540,
    healthScore: 96,
    replyRate: '88% replies < 4h',
    moderators: ['Meera K.', 'Vikram D.'],
    rules: [
      'All paces welcome; no pace-shaming.',
      'Public meeting spots only for first runs.',
      'No medical advice or extreme-diet promotion.',
    ],
    weeklyRitual: 'Monday 7 AM: Drop your 1-line weekly run intention',
    upcomingEvents: [
      { id: 'ev_1', title: 'Saturday 6 km Koregaon Park Loop', when: 'Sat · 6:30 AM', spotsLeft: 4 },
      { id: 'ev_2', title: 'Beginner 3 km Walk-Jog', when: 'Sun · 7:00 AM', spotsLeft: 6 },
      { id: 'ev_3', title: 'Monday Intention Thread', when: 'Mon · 7:00 AM', spotsLeft: 25 },
    ],
    reason: 'Matches your Saturday morning running rhythm',
    isHealth: true,
  },
  {
    id: 'com_2',
    name: 'Vegetarian Muscle & Home Cooking',
    category: 'Health',
    area: 'Pune & Online',
    membersCount: 184,
    healthScore: 94,
    replyRate: '82% replies < 6h',
    moderators: ['Rohan S.'],
    rules: [
      'Share realistic, budget-friendly whole-food meals.',
      'No supplement spam or extreme restriction claims.',
    ],
    weeklyRitual: 'Sunday 5 PM: 20-minute protein meal prep photo thread',
    upcomingEvents: [
      { id: 'ev_4', title: 'Paneer & Lentil Bowl Cook-Along', when: 'Sun · 5:30 PM', spotsLeft: 3 },
      { id: 'ev_5', title: 'Post-Workout Smoothie Swap', when: 'Tue · 8:00 PM', spotsLeft: 8 },
      { id: 'ev_6', title: 'Weekly Grocery List Share', when: 'Thu · 7:00 PM', spotsLeft: 12 },
    ],
    reason: 'Aligned with your daily protein target in Fuel',
    isHealth: true,
  },
  {
    id: 'com_3',
    name: 'Pune Quiet Books & Coffee',
    category: 'Interests',
    area: 'Koregaon Park & Viman Nagar',
    membersCount: 92,
    healthScore: 91,
    replyRate: '79% replies < 8h',
    moderators: ['Sana M.'],
    rules: [
      'Small tables (max 8 per meetup) so everyone speaks.',
      'Phones away during the 45-min reading block.',
    ],
    weeklyRitual: 'Thursday: Share 1 paragraph you loved this week',
    upcomingEvents: [
      { id: 'ev_7', title: 'Silent Reading + Tea (Max 8)', when: 'Sun · 4:00 PM', spotsLeft: 2 },
      { id: 'ev_8', title: 'Thursday Paragraph Thread', when: 'Thu · 8:00 PM', spotsLeft: 15 },
      { id: 'ev_9', title: 'Book Swap Walk', when: 'Next Sat · 9:00 AM', spotsLeft: 5 },
    ],
    reason: 'Great low-pressure weekend social ritual near you',
  },
  {
    id: 'com_4',
    name: 'Pune Indie Builders & Side Projects',
    category: 'Local',
    area: 'Baner & Kothrud',
    membersCount: 128,
    healthScore: 93,
    replyRate: '85% replies < 5h',
    moderators: ['Aman P.', 'Neha R.'],
    rules: [
      'No cold pitching, MLM, or crypto/investment spam.',
      'Show what you shipped this week.',
    ],
    weeklyRitual: 'Friday 6 PM: 3-line Demo & Blocker check-in',
    upcomingEvents: [
      { id: 'ev_10', title: '60-Min Focus Co-Working', when: 'Wed · 7:00 PM', spotsLeft: 3 },
      { id: 'ev_11', title: 'Friday Demo Thread', when: 'Fri · 6:00 PM', spotsLeft: 20 },
      { id: 'ev_12', title: 'Coffee & Feedback Table', when: 'Sat · 11:00 AM', spotsLeft: 4 },
    ],
    isPrivate: true,
    reason: 'Active local builders meeting weekly in person',
  },
];
