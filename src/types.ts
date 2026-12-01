export type ScreenId =
  | 'S1' // Workout tab home
  | 'S2' // Sport selector
  | 'S3' // Pre-start record
  | 'S4' // Live record
  | 'S5' // Controls sheet
  | 'S6' // Paused / Finish
  | 'S7' // Save activity (Review screen)
  | 'SAVED_SCREEN' // Saved celebration + Share + Nutrition Next step
  | 'S8' // Guided workouts hub
  | 'S9' // Workout detail
  | 'S10' // Focus sheet
  | 'S11' // Strength log (add/edit)
  | 'WORKOUT_PLAYER' // Active exercise player with top-right Edit button
  | 'GOAL_DETAIL' // Full-screen Home Workout / Yoga / Weight Training detail
  | 'S12' // Activity detail for strength (or cardio)
  | 'S13' // Shareables
  | 'HOME_TAB'
  | 'EXPLORE_TAB'
  | 'COMMUNITY_TAB'
  | 'YOU_TAB'
  | 'DM_SCREEN'
  | 'ANALYTICS_SCREEN';

export type BottomTab = 'Home' | 'Discover' | 'Workout' | 'Nutrition' | 'Profile';

export type ScreenStateMode = 'normal' | 'empty' | 'loading' | 'error';

export type SportCategory = 'Outdoor' | 'Indoor' | 'Strength' | 'Other';

export interface SportType {
  id: string;
  name: string;
  category: SportCategory;
  isGps: boolean;
  isStrength: boolean;
  hasLiveElevation: boolean;
  recent?: boolean;
}

export type FocusCategory =
  | 'none'
  | 'build_fitness'
  | 'train_event'
  | 'stay_active'
  | 'recover';

export interface FocusState {
  category: FocusCategory;
  details: string;
  targetDate: string; // YYYY-MM-DD or ''
}

export type Difficulty = 'Easier' | 'Steady' | 'Harder' | 'Variety';

export interface WorkoutStep {
  id: string;
  type: 'Warm-up' | 'Main Set' | 'Recovery' | 'Cool-down';
  title: string;
  duration: string;
  target: string;
}

export interface RoutePreview {
  id: string;
  name: string;
  distanceKm: number;
  elevGainM: number;
  surface: string;
  svgPath: string;
}

export interface GuidedWorkout {
  id: string;
  title: string;
  sportId: string;
  difficulty: Difficulty;
  estDurationMin: number;
  purpose: string;
  whyText: string;
  steps: WorkoutStep[];
  route?: RoutePreview;
  rating: 'up' | 'down' | null;
}

export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'lats'
  | 'traps'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves';

export interface ExerciseDefinition {
  id: string;
  name: string;
  equipment: string;
  isTimed?: boolean;
  muscles: { group: MuscleGroup; weight: number }[];
}

export interface ExerciseSet {
  id: string;
  reps: number;
  weightKg: number | null; // null shows N/A
  durationS?: number;
  rpe?: number;
}

export interface ActivityExercise {
  id: string;
  exerciseId: string | null; // null if Unknown
  name: string;
  muscles: { group: MuscleGroup; weight: number }[];
  sets: ExerciseSet[];
}

export type PrivacyLevel = 'Everyone' | 'Followers' | 'Only me';

export interface SplitRow {
  km: number;
  pace: string;
  elev: string;
}

export interface LoggedActivity {
  id: string;
  uuid: string;
  sportId: string;
  title: string;
  description: string;
  startedAt: string;
  elapsedS: number;
  distanceKm: number;
  elevGainM: number;
  avgHr?: number;
  calories: number;
  privacy: PrivacyLevel;
  hideStartEnd: boolean;
  hideStats: boolean;
  effort?: number;
  tags: string[];
  photos: string[];
  pendingUpload?: boolean;
  route?: RoutePreview;
  splits?: SplitRow[];
  exercises?: ActivityExercise[];
  guidedWorkoutId?: string;
}

export interface BleSensor {
  id: string;
  name: string;
  type: 'Heart Rate';
  battery: number;
  connected: boolean;
}
