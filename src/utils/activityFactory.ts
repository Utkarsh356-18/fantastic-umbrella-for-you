import {
  ActivityExercise,
  LoggedActivity,
  PrivacyLevel,
  RoutePreview,
} from '../types';

export interface CreateActivityOptions {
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

export function createLoggedActivity(opts: CreateActivityOptions): LoggedActivity {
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
