import { usersById } from '../../data/people';

export type FeedOrder = 'personalized' | 'latest';
export type PostKind = 'activity' | 'workout' | 'video' | 'text' | 'achievement' | 'fuel';
export type PrivacyScope = 'Everyone' | 'Followers' | 'Only me';

export interface CommentItem {
  id: string;
  author: string;
  text: string;
  time: string;
  pendingSync?: boolean;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  isOwn?: boolean;
  isFavourite?: boolean;
  verifiedCoach?: boolean;
  timeLabel: string;
  timestampMs: number;
  privacy: PrivacyScope;
  kind: PostKind;
  sport: string;
  title: string;
  note?: string;
  reason: string;
  stats?: { label: string; value: string }[];
  exercises?: { name: string; sets: string }[];
  videoDurationSec?: number;
  videoCaption?: string;
  pollOptions?: { id: string; label: string; votes: number }[];
  votedOptionId?: string;
  prBadge?: string;
  kudosByMe: boolean;
  kudosCount: number;
  kudosNamed: string[];
  comments: CommentItem[];
  saved?: boolean;
  threadMuted?: boolean;
  pendingSync?: boolean;
}

export interface MomentPerson {
  id: string;
  authorId: string;
  name: string;
  initials: string;
  sport: string;
  summary: string;
  justFinished: boolean;
  isFavourite?: boolean;
  kudosSent: boolean;
  postId: string;
}

const meera = usersById.u_meera;
const rohan = usersById.u_rohan;
const priya = usersById.u_priya;
const sana = usersById.u_sana;
const coachVikram = usersById.u_coach_vikram;

export const INITIAL_MOMENTS: MomentPerson[] = [
  {
    id: 'mom_1',
    authorId: meera.id,
    name: meera.name,
    initials: meera.initials,
    sport: meera.sportTag,
    summary: meera.note ?? '6.2 km Easy Loop · Koregaon Park',
    justFinished: true,
    isFavourite: true,
    kudosSent: false,
    postId: 'post_meera_1',
  },
  {
    id: 'mom_2',
    authorId: rohan.id,
    name: rohan.name,
    initials: rohan.initials,
    sport: rohan.sportTag,
    summary: rohan.note ?? 'Upper Body & Core · 45 min',
    justFinished: true,
    isFavourite: true,
    kudosSent: false,
    postId: 'post_rohan_1',
  },
  {
    id: 'mom_3',
    authorId: priya.id,
    name: priya.name,
    initials: priya.initials,
    sport: priya.sportTag,
    summary: priya.note ?? '4.1 km Morning Park Walk',
    justFinished: false,
    kudosSent: true,
    postId: 'post_priya_1',
  },
  {
    id: 'mom_4',
    authorId: sana.id,
    name: sana.name,
    initials: sana.initials,
    sport: 'Nutrition',
    summary: sana.note ?? '25g Protein Paneer Bowl',
    justFinished: false,
    kudosSent: false,
    postId: 'post_sana_1',
  },
];

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post_meera_1',
    authorId: meera.id,
    authorName: meera.displayName,
    authorInitials: meera.initials,
    isFavourite: true,
    timeLabel: 'Just finished · 18m ago',
    timestampMs: Date.now() - 18 * 60000,
    privacy: 'Followers',
    kind: 'activity',
    sport: meera.sportTag,
    title: 'Saturday 6 km Koregaon Park Loop',
    note: 'Kept effort conversational and relaxed — legs felt springy after yesterday’s rest day.',
    reason: 'Favourite friend · Just finished in your sport (Run)',
    stats: [
      { label: 'Distance', value: '6.2 km' },
      { label: 'Time', value: '35:10' },
      { label: 'Pace', value: '5:40 /km' },
    ],
    prBadge: 'Best 5K Split this month',
    kudosByMe: false,
    kudosCount: 12,
    kudosNamed: [rohan.name, priya.name],
    comments: [
      { id: 'c1', author: rohan.name, text: 'Smooth pacing! Same loop next Saturday?', time: '10m ago' },
    ],
  },
  {
    id: 'post_rohan_1',
    authorId: rohan.id,
    authorName: rohan.displayName,
    authorInitials: rohan.initials,
    isFavourite: true,
    timeLabel: '1h ago',
    timestampMs: Date.now() - 60 * 60000,
    privacy: 'Everyone',
    kind: 'workout',
    sport: rohan.sportTag,
    title: 'Upper Body & Core (45 min)',
    note: 'Focused on controlled 3-second eccentrics. Tap Save workout to copy sets into My Workouts.',
    reason: 'Matches your Weight Training focus · Favourite friend',
    exercises: [
      { name: 'Incline Dumbbell Press', sets: '3 × 10 @ 22.5 kg' },
      { name: 'Chest-Supported Row', sets: '3 × 12 @ 45 kg' },
      { name: 'Dead Bug + Pallof Press', sets: '3 × 12 / side' },
    ],
    kudosByMe: false,
    kudosCount: 9,
    kudosNamed: [meera.name, usersById.u_aman.name],
    comments: [],
  },
  {
    id: 'post_coach_1',
    authorId: coachVikram.id,
    authorName: coachVikram.displayName,
    authorInitials: coachVikram.initials,
    verifiedCoach: coachVikram.verifiedCoach,
    timeLabel: '3h ago',
    timestampMs: Date.now() - 3 * 3600000,
    privacy: 'Everyone',
    kind: 'video',
    sport: coachVikram.sportTag,
    title: '60-Second Ankle & Hip Opener Before You Run',
    videoDurationSec: 58,
    videoCaption: '“Two slow ankle rocks per side before your first km saves your calves.”',
    reason: 'Relevant to your Saturday running rhythm',
    kudosByMe: true,
    kudosCount: 30,
    kudosNamed: [meera.name, sana.name],
    comments: [],
  },
  {
    id: 'post_sana_1',
    authorId: sana.id,
    authorName: sana.displayName,
    authorInitials: sana.initials,
    timeLabel: '5h ago',
    timestampMs: Date.now() - 5 * 3600000,
    privacy: 'Followers',
    kind: 'text',
    sport: 'Cooking',
    title: 'Quick 20-min Sunday cook-along — which one should we make?',
    note: 'Keeping it simple, budget-friendly, and 25g+ protein.',
    reason: 'From your Vegetarian Muscle & Home Cooking community',
    pollOptions: [
      { id: 'opt_1', label: 'Spiced Paneer & Quinoa Bowl', votes: 14 },
      { id: 'opt_2', label: 'Crispy Chickpea & Curd Wrap', votes: 9 },
    ],
    kudosByMe: false,
    kudosCount: 6,
    kudosNamed: [priya.name],
    comments: [],
  },
];
