export type ProfileSubTab =
  | 'Overview'
  | 'Progress'
  | 'Activities'
  | 'Achievements'
  | 'Fuel'
  | 'People';

export const PROFILE_TABS: ProfileSubTab[] = [
  'Overview',
  'Progress',
  'Activities',
  'Achievements',
  'Fuel',
  'People',
];

export interface TrophyItem {
  id: string;
  title: string;
  story: string;
  earned: string;
}

export const TROPHIES: TrophyItem[] = [
  {
    id: 'tr_1',
    title: 'Consistency Streak',
    story: 'Completed qualifying sessions across consecutive active weeks.',
    earned: 'Nov 24, 2026',
  },
  {
    id: 'tr_2',
    title: 'First 5K Under 25:00',
    story: 'Clocked 24:10 on Lakeside Tempo Loop.',
    earned: 'Nov 12, 2026',
  },
  {
    id: 'tr_3',
    title: 'Upper Body Milestone',
    story: 'Logged 3,840 kg total volume in one session.',
    earned: 'Nov 20, 2026',
  },
  {
    id: 'tr_4',
    title: 'First Recovery Meal Cooked',
    story: 'Cooked Dal, Rice & Ghee after a 10+ km effort.',
    earned: 'Nov 18, 2026',
  },
];

export interface ClubItem {
  id: string;
  name: string;
  members: string;
}

export const PROFILE_CLUBS: ClubItem[] = [
  { id: 'club_1', name: 'Morning Runners Club', members: '142 members · Pune' },
  { id: 'club_2', name: 'Pune Strength Collective', members: '86 members · Gym' },
];

export interface CommunitySyncItem {
  id: string;
  name: string;
  meta: string;
}

export const DISCOVER_COMMUNITIES_SYNC: CommunitySyncItem[] = [
  { id: 'com_1', name: 'Pune Sunrise Runners', meta: '540 members · Health' },
  { id: 'com_2', name: 'Vegetarian Muscle & Home Cooking', meta: '184 members · Health' },
];
