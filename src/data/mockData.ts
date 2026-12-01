import {
  SportType,
  GuidedWorkout,
  RoutePreview,
  ExerciseDefinition,
  LoggedActivity,
  BleSensor,
} from '../types';

export const SPORTS: SportType[] = [
  { id: 'run', name: 'Run', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: false, recent: true },
  { id: 'weight_training', name: 'Weight Training', category: 'Strength', isGps: false, isStrength: true, hasLiveElevation: false, recent: true },
  { id: 'ride', name: 'Ride', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: false, recent: true },
  { id: 'trail_run', name: 'Trail Run', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: true },
  { id: 'hike', name: 'Hike', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: true },
  { id: 'walk', name: 'Walk', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: false },
  { id: 'mtb', name: 'Mountain Bike', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: true },
  { id: 'ski', name: 'Backcountry Ski', category: 'Outdoor', isGps: true, isStrength: false, hasLiveElevation: true },
  { id: 'treadmill', name: 'Treadmill Run', category: 'Indoor', isGps: false, isStrength: false, hasLiveElevation: false },
  { id: 'indoor_ride', name: 'Indoor Ride', category: 'Indoor', isGps: false, isStrength: false, hasLiveElevation: false },
  { id: 'rowing', name: 'Rowing', category: 'Indoor', isGps: false, isStrength: false, hasLiveElevation: false },
  { id: 'hiit', name: 'HIIT / Conditioning', category: 'Strength', isGps: false, isStrength: true, hasLiveElevation: false },
  { id: 'bodyweight', name: 'Bodyweight', category: 'Strength', isGps: false, isStrength: true, hasLiveElevation: false },
  { id: 'yoga', name: 'Yoga & Mobility', category: 'Other', isGps: false, isStrength: false, hasLiveElevation: false },
  { id: 'swim', name: 'Pool Swim', category: 'Other', isGps: false, isStrength: false, hasLiveElevation: false },
];

export const ROUTES: RoutePreview[] = [
  {
    id: 'rt_cubbon',
    name: 'Lakeside Tempo Loop',
    distanceKm: 6.4,
    elevGainM: 42,
    surface: 'Paved · Flat',
    svgPath: 'M 40 130 C 45 70, 95 35, 165 40 C 235 45, 290 85, 275 135 C 260 175, 170 165, 115 155 C 70 148, 38 155, 40 130 Z',
  },
  {
    id: 'rt_ridge',
    name: 'North Ridge Climb',
    distanceKm: 11.2,
    elevGainM: 285,
    surface: 'Mixed Trail · Rolling',
    svgPath: 'M 30 150 Q 85 135, 110 85 T 195 55 T 295 45 L 285 95 Q 220 120, 160 130 T 30 150 Z',
  },
  {
    id: 'rt_river',
    name: 'Riverfront Recovery Path',
    distanceKm: 4.0,
    elevGainM: 14,
    surface: 'Gravel · Flat',
    svgPath: 'M 25 110 C 80 95, 140 135, 200 100 C 245 75, 280 95, 305 80',
  },
];

export const GUIDED_WORKOUTS: GuidedWorkout[] = [
  {
    id: 'gw_1',
    title: 'Threshold Cruise Intervals',
    sportId: 'run',
    difficulty: 'Harder',
    estDurationMin: 42,
    purpose: 'Raise lactate clearance without redlining.',
    whyText: 'Because you logged 3 steady runs last week and your Build Fitness focus targets aerobic ceiling.',
    route: ROUTES[0],
    rating: null,
    steps: [
      { id: 'st1', type: 'Warm-up', title: 'Easy aerobic jog', duration: '10:00', target: '5:55–6:15 /km · Z2' },
      { id: 'st2', type: 'Main Set', title: '3 × 6 min Threshold', duration: '18:00', target: '4:35–4:45 /km · Z4' },
      { id: 'st3', type: 'Recovery', title: '2 min float jog between', duration: '04:00', target: '6:20 /km · Z1' },
      { id: 'st4', type: 'Cool-down', title: 'Relaxed stride-out', duration: '10:00', target: 'Easy · Z1–Z2' },
    ],
  },
  {
    id: 'gw_2',
    title: 'Upper Body Push + Pull',
    sportId: 'weight_training',
    difficulty: 'Steady',
    estDurationMin: 45,
    purpose: 'Balanced compound strength for posture & power.',
    whyText: 'You have not logged upper-body resistance in 6 days; complements your recent running volume.',
    rating: null,
    steps: [
      { id: 'st5', type: 'Warm-up', title: 'Band pull-aparts & scapular push-ups', duration: '06:00', target: '2 × 15 reps' },
      { id: 'st6', type: 'Main Set', title: 'Bench Press + Barbell Row', duration: '24:00', target: '4 × 8 @ RPE 7.5' },
      { id: 'st7', type: 'Main Set', title: 'Overhead Press + Lat Pulldown', duration: '10:00', target: '3 × 10 @ RPE 8' },
      { id: 'st8', type: 'Cool-down', title: 'Thoracic opener stretch', duration: '05:00', target: 'Controlled breathing' },
    ],
  },
  {
    id: 'gw_3',
    title: 'Aerobic Base Builder',
    sportId: 'run',
    difficulty: 'Easier',
    estDurationMin: 30,
    purpose: 'Low-impact capillarisation & recovery.',
    whyText: 'Scheduled as an easier day following yesterday’s higher-effort session.',
    route: ROUTES[2],
    rating: null,
    steps: [
      { id: 'st9', type: 'Warm-up', title: 'Brisk walk to easy jog', duration: '05:00', target: 'Z1' },
      { id: 'st10', type: 'Main Set', title: 'Conversational Zone 2', duration: '20:00', target: '5:50–6:10 /km · Z2' },
      { id: 'st11', type: 'Cool-down', title: 'Walk & calf stretch', duration: '05:00', target: 'Z1' },
    ],
  },
  {
    id: 'gw_4',
    title: 'Cadence Spin & Surges',
    sportId: 'ride',
    difficulty: 'Variety',
    estDurationMin: 50,
    purpose: 'Cross-train leg turnover with zero impact.',
    whyText: 'Variety pick: adds aerobic minutes while giving your running joints a rest.',
    route: ROUTES[1],
    rating: null,
    steps: [
      { id: 'st12', type: 'Warm-up', title: 'High-cadence spin', duration: '10:00', target: '90–95 rpm · Z1–Z2' },
      { id: 'st13', type: 'Main Set', title: '5 × 4 min Tempo Surges', duration: '25:00', target: 'Z3 · 2 min easy spin' },
      { id: 'st14', type: 'Cool-down', title: 'Easy spin home', duration: '15:00', target: 'Z1' },
    ],
  },
  {
    id: 'gw_5',
    title: 'Riverfront Recovery Walk',
    sportId: 'walk',
    difficulty: 'Easier',
    estDurationMin: 35,
    purpose: 'Active recovery & daylight movement.',
    whyText: 'Route-only guided walk tailored to your current location.',
    route: ROUTES[2],
    rating: null,
    steps: [], // Intentionally empty to satisfy S9 empty-steps state for walks/hikes!
  },
];

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  {
    id: 'ex_bench',
    name: 'Barbell Bench Press',
    equipment: 'Barbell',
    muscles: [
      { group: 'chest', weight: 1.0 },
      { group: 'triceps', weight: 0.5 },
      { group: 'shoulders', weight: 0.4 },
    ],
  },
  {
    id: 'ex_squat',
    name: 'Barbell Back Squat',
    equipment: 'Barbell',
    muscles: [
      { group: 'quads', weight: 1.0 },
      { group: 'glutes', weight: 0.8 },
      { group: 'hamstrings', weight: 0.4 },
      { group: 'core', weight: 0.3 },
    ],
  },
  {
    id: 'ex_deadlift',
    name: 'Romanian Deadlift',
    equipment: 'Barbell',
    muscles: [
      { group: 'hamstrings', weight: 1.0 },
      { group: 'glutes', weight: 0.9 },
      { group: 'lats', weight: 0.3 },
      { group: 'forearms', weight: 0.4 },
    ],
  },
  {
    id: 'ex_row',
    name: 'Bent-Over Barbell Row',
    equipment: 'Barbell',
    muscles: [
      { group: 'lats', weight: 1.0 },
      { group: 'traps', weight: 0.6 },
      { group: 'biceps', weight: 0.5 },
      { group: 'forearms', weight: 0.3 },
    ],
  },
  {
    id: 'ex_ohp',
    name: 'Overhead Press',
    equipment: 'Barbell',
    muscles: [
      { group: 'shoulders', weight: 1.0 },
      { group: 'triceps', weight: 0.5 },
      { group: 'core', weight: 0.3 },
    ],
  },
  {
    id: 'ex_pulldown',
    name: 'Lat Pulldown',
    equipment: 'Cable',
    muscles: [
      { group: 'lats', weight: 1.0 },
      { group: 'biceps', weight: 0.5 },
      { group: 'traps', weight: 0.3 },
    ],
  },
  {
    id: 'ex_curl',
    name: 'Dumbbell Bicep Curl',
    equipment: 'Dumbbell',
    muscles: [
      { group: 'biceps', weight: 1.0 },
      { group: 'forearms', weight: 0.4 },
    ],
  },
  {
    id: 'ex_plank',
    name: 'Weighted Plank',
    equipment: 'Bodyweight',
    isTimed: true,
    muscles: [{ group: 'core', weight: 1.0 }],
  },
  {
    id: 'ex_calf',
    name: 'Standing Calf Raise',
    equipment: 'Machine',
    muscles: [{ group: 'calves', weight: 1.0 }],
  },
];

function relativeIso(daysAgo: number, hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const INITIAL_ACTIVITIES: LoggedActivity[] = [
  {
    id: 'act_strength_demo',
    uuid: 'uuid-str-01',
    sportId: 'weight_training',
    title: 'Evening Upper & Core Strength',
    description: 'Felt strong on top sets; controlled eccentric on bench.',
    startedAt: relativeIso(1, 18, 15),
    elapsedS: 2880,
    distanceKm: 0,
    elevGainM: 0,
    avgHr: 128,
    calories: 340,
    privacy: 'Followers',
    hideStartEnd: false,
    hideStats: false,
    effort: 7,
    tags: ['Workout'],
    photos: [],
    exercises: [
      {
        id: 'ae_1',
        exerciseId: 'ex_bench',
        name: 'Barbell Bench Press',
        muscles: EXERCISE_LIBRARY[0].muscles,
        sets: [
          { id: 's1', reps: 10, weightKg: 60, rpe: 7 },
          { id: 's2', reps: 8, weightKg: 70, rpe: 8 },
          { id: 's3', reps: 8, weightKg: 70, rpe: 8.5 },
        ],
      },
      {
        id: 'ae_2',
        exerciseId: 'ex_row',
        name: 'Bent-Over Barbell Row',
        muscles: EXERCISE_LIBRARY[3].muscles,
        sets: [
          { id: 's4', reps: 10, weightKg: 60, rpe: 7 },
          { id: 's5', reps: 10, weightKg: 65, rpe: 8 },
          { id: 's6', reps: 10, weightKg: 65, rpe: 8 },
        ],
      },
      {
        id: 'ae_3',
        exerciseId: 'ex_ohp',
        name: 'Overhead Press',
        muscles: EXERCISE_LIBRARY[4].muscles,
        sets: [
          { id: 's7', reps: 10, weightKg: 40, rpe: 7 },
          { id: 's8', reps: 9, weightKg: 42.5, rpe: 8.5 },
        ],
      },
    ],
  },
  {
    id: 'act_run_demo',
    uuid: 'uuid-run-01',
    sportId: 'run',
    title: 'Morning Lakeside Tempo',
    description: 'Crisp air, locked onto 4:45/km for the middle 3 km.',
    startedAt: relativeIso(3, 6, 40),
    elapsedS: 1945,
    distanceKm: 6.4,
    elevGainM: 42,
    avgHr: 156,
    calories: 465,
    privacy: 'Everyone',
    hideStartEnd: false,
    hideStats: false,
    effort: 8,
    tags: ['Workout'],
    photos: [],
    route: ROUTES[0],
    splits: [
      { km: 1, pace: '5:22', elev: '+4m' },
      { km: 2, pace: '4:48', elev: '+9m' },
      { km: 3, pace: '4:43', elev: '+12m' },
      { km: 4, pace: '4:46', elev: '-6m' },
      { km: 5, pace: '5:08', elev: '+11m' },
      { km: 6, pace: '5:15', elev: '-8m' },
    ],
  },
];

export const MOCK_SENSORS: BleSensor[] = [
  { id: 'hr_1', name: 'Polar H10 9A4B', type: 'Heart Rate', battery: 86, connected: false },
  { id: 'hr_2', name: 'Garmin HRM-Pro', type: 'Heart Rate', battery: 64, connected: false },
];

export const FOCUS_LABELS: Record<string, { label: string; desc: string }> = {
  build_fitness: { label: 'Build fitness', desc: 'Progressive aerobic & strength stimulus' },
  train_event: { label: 'Train for an event', desc: 'Target date readiness & pacing' },
  stay_active: { label: 'Stay active', desc: 'Consistent weekly movement habit' },
  recover: { label: 'Recover', desc: 'Lower intensity, mobility & easy volume' },
  none: { label: 'No focus set', desc: 'Set a focus to personalize your weekly batch' },
};
