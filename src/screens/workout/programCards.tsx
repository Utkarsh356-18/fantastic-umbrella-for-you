import React from 'react';
import {
  Flame,
  Dumbbell,
  Zap,
  Shield,
  TrendingUp,
  Sparkles,
  Sun,
  Moon,
  Wind,
  HeartPulse,
  Layers,
} from 'lucide-react';

export interface GoalCardItem {
  id: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  duration: string;
  levelTag: string;
  icon: React.ReactNode;
  accentBg: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    rest: string;
    exerciseId?: string;
  }[];
}

export const HOME_WORKOUT_CARDS: GoalCardItem[] = [
  {
    id: 'hw_beginner',
    sectionLabel: 'Home Workout',
    title: 'Beginner',
    subtitle: 'Full-body basics',
    duration: '20 min',
    levelTag: 'No equipment',
    icon: <Shield className="w-4 h-4 text-success" />,
    accentBg: 'bg-success/12',
    exercises: [
      { name: 'Jumping Jacks', sets: 2, reps: '30 sec', rest: '20s' },
      { name: 'Incline Push-Ups', sets: 3, reps: '10 reps', rest: '45s' },
      { name: 'Bodyweight Squats', sets: 3, reps: '12 reps', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Reverse Lunges', sets: 3, reps: '10 / leg', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Glute Bridges', sets: 3, reps: '12 reps', rest: '45s' },
      { name: 'Standing Calf Raises', sets: 3, reps: '15 reps', rest: '30s', exerciseId: 'ex_calf' },
      { name: 'Forearm Plank', sets: 3, reps: '30 sec', rest: '30s', exerciseId: 'ex_plank' },
      { name: 'Child’s Pose Stretch', sets: 1, reps: '45 sec', rest: '0s' },
    ],
  },
  {
    id: 'hw_intermediate',
    sectionLabel: 'Home Workout',
    title: 'Intermediate',
    subtitle: 'Balanced strength',
    duration: '30 min',
    levelTag: 'Bodyweight / DB',
    icon: <TrendingUp className="w-4 h-4 text-info" />,
    accentBg: 'bg-info/12',
    exercises: [
      { name: 'Jumping Jacks', sets: 2, reps: '40 sec', rest: '15s' },
      { name: 'Standard Push-Ups', sets: 4, reps: '12–15 reps', rest: '45s', exerciseId: 'ex_bench' },
      { name: 'Bulgarian Split Squats', sets: 3, reps: '10 / leg', rest: '60s', exerciseId: 'ex_squat' },
      { name: 'Dumbbell Bent-Over Row', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 3, reps: '10 reps', rest: '60s', exerciseId: 'ex_ohp' },
      { name: 'Romanian Deadlift', sets: 3, reps: '12 reps', rest: '60s', exerciseId: 'ex_deadlift' },
      { name: 'Mountain Climbers', sets: 3, reps: '35 sec', rest: '30s', exerciseId: 'ex_plank' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '30s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_advanced',
    sectionLabel: 'Home Workout',
    title: 'Advanced',
    subtitle: 'High-tension power',
    duration: '40 min',
    levelTag: 'Intense',
    icon: <Zap className="w-4 h-4 text-accent" />,
    accentBg: 'bg-accent/12',
    exercises: [
      { name: 'Burpees Warm-Up', sets: 2, reps: '10 reps', rest: '30s' },
      { name: 'Pike / Handstand Push-Ups', sets: 4, reps: '8–10 reps', rest: '75s', exerciseId: 'ex_ohp' },
      { name: 'Pistol Squat Progressions', sets: 4, reps: '6 / leg', rest: '75s', exerciseId: 'ex_squat' },
      { name: 'Explosive Push-Ups', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Explosive Burpee Pull-Ups', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_pulldown' },
      { name: 'Single-Leg Romanian Deadlift', sets: 3, reps: '10 / leg', rest: '60s', exerciseId: 'ex_deadlift' },
      { name: 'Jump Squats', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_squat' },
      { name: 'Hollow Body Hold', sets: 4, reps: '50 sec', rest: '40s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_weight_loss',
    sectionLabel: 'Home Workout',
    title: 'Weight Loss',
    subtitle: 'Fat-burn circuit',
    duration: '25 min',
    levelTag: 'High burn',
    icon: <Flame className="w-4 h-4 text-danger-text" />,
    accentBg: 'bg-danger-soft',
    exercises: [
      { name: 'Jumping Jacks', sets: 4, reps: '45 sec', rest: '15s' },
      { name: 'High Knees', sets: 4, reps: '40 sec', rest: '20s' },
      { name: 'Mountain Climbers', sets: 4, reps: '40 sec', rest: '20s', exerciseId: 'ex_plank' },
      { name: 'Squat Jumps', sets: 4, reps: '15 reps', rest: '25s', exerciseId: 'ex_squat' },
      { name: 'Push-Up to Shoulder Tap', sets: 3, reps: '12 reps', rest: '30s', exerciseId: 'ex_bench' },
      { name: 'Reverse Lunge Jumps', sets: 3, reps: '12 / leg', rest: '30s', exerciseId: 'ex_squat' },
      { name: 'Burpees', sets: 4, reps: '12 reps', rest: '30s' },
      { name: 'Forearm Plank Jacks', sets: 3, reps: '35 sec', rest: '30s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'hw_muscle_build',
    sectionLabel: 'Home Workout',
    title: 'Muscle Build',
    subtitle: 'Hypertrophy focus',
    duration: '35 min',
    levelTag: 'Volume',
    icon: <Dumbbell className="w-4 h-4 text-info" />,
    accentBg: 'bg-info/12',
    exercises: [
      { name: 'Tempo Push-Ups (3s down)', sets: 4, reps: '12 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Bulgarian Split Squats', sets: 4, reps: '10 / leg', rest: '60s', exerciseId: 'ex_squat' },
      { name: 'Bent-Over Barbell Row', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 4, reps: '10 reps', rest: '60s', exerciseId: 'ex_ohp' },
      { name: 'Romanian Deadlift', sets: 4, reps: '10 reps', rest: '75s', exerciseId: 'ex_deadlift' },
      { name: 'Dumbbell Bicep Curl', sets: 4, reps: '12 reps', rest: '45s', exerciseId: 'ex_curl' },
      { name: 'Standing Calf Raise', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_calf' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
];

export const YOGA_CARDS: GoalCardItem[] = [
  {
    id: 'yoga_morning',
    sectionLabel: 'Yoga',
    title: 'Morning Flow',
    subtitle: 'Energise spine & hips',
    duration: '15 min',
    levelTag: 'All levels',
    icon: <Sun className="w-4 h-4 text-accent" />,
    accentBg: 'bg-accent/12',
    exercises: [
      { name: 'Cat–Cow Warm-Up', sets: 2, reps: '60 sec', rest: '15s' },
      { name: 'Sun Salutation A', sets: 4, reps: '1 flow', rest: '20s' },
      { name: 'Low Lunge Twist', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Downward Dog Pedal', sets: 2, reps: '45 sec', rest: '15s' },
    ],
  },
  {
    id: 'yoga_mobility',
    sectionLabel: 'Yoga',
    title: 'Flexibility',
    subtitle: 'Hamstrings & shoulders',
    duration: '25 min',
    levelTag: 'Deep stretch',
    icon: <Wind className="w-4 h-4 text-success" />,
    accentBg: 'bg-success/12',
    exercises: [
      { name: 'Seated Forward Fold', sets: 3, reps: '60 sec', rest: '20s' },
      { name: 'Pigeon Pose', sets: 2, reps: '60s / side', rest: '20s' },
      { name: 'Thread the Needle', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Reclined Butterfly', sets: 1, reps: '90 sec', rest: '0s' },
    ],
  },
  {
    id: 'yoga_recovery',
    sectionLabel: 'Yoga',
    title: 'Runner Recovery',
    subtitle: 'Calves, quads & IT band',
    duration: '20 min',
    levelTag: 'Post-run',
    icon: <HeartPulse className="w-4 h-4 text-danger-text" />,
    accentBg: 'bg-danger-soft',
    exercises: [
      { name: 'Half Splits Stretch', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Lizard Lunge', sets: 2, reps: '45s / side', rest: '15s' },
      { name: 'Supine Figure-4', sets: 2, reps: '60s / side', rest: '15s' },
      { name: 'Legs-Up-the-Wall', sets: 1, reps: '3 min', rest: '0s' },
    ],
  },
  {
    id: 'yoga_core',
    sectionLabel: 'Yoga',
    title: 'Core & Balance',
    subtitle: 'Stability & breath',
    duration: '25 min',
    levelTag: 'Intermediate',
    icon: <Sparkles className="w-4 h-4 text-info" />,
    accentBg: 'bg-info/12',
    exercises: [
      { name: 'Boat Pose Hold', sets: 3, reps: '40 sec', rest: '25s', exerciseId: 'ex_plank' },
      { name: 'Warrior III Balance', sets: 2, reps: '35s / side', rest: '20s' },
      { name: 'Side Plank', sets: 2, reps: '40s / side', rest: '20s', exerciseId: 'ex_plank' },
      { name: 'Tree Pose', sets: 2, reps: '45s / side', rest: '15s' },
    ],
  },
  {
    id: 'yoga_sleep',
    sectionLabel: 'Yoga',
    title: 'Evening Unwind',
    subtitle: 'Parasympathetic reset',
    duration: '15 min',
    levelTag: 'Restorative',
    icon: <Moon className="w-4 h-4 text-muted" />,
    accentBg: 'bg-elevated',
    exercises: [
      { name: 'Child’s Pose Breathing', sets: 1, reps: '2 min', rest: '0s' },
      { name: 'Supine Spinal Twist', sets: 2, reps: '60s / side', rest: '15s' },
      { name: 'Happy Baby Pose', sets: 1, reps: '90 sec', rest: '0s' },
      { name: 'Savasana', sets: 1, reps: '3 min', rest: '0s' },
    ],
  },
];

export const WEIGHT_TRAINING_CARDS: GoalCardItem[] = [
  {
    id: 'wt_push',
    sectionLabel: 'Weight Training',
    title: 'Push Day',
    subtitle: 'Chest · Shoulders · Tri',
    duration: '45 min',
    levelTag: 'Barbell & DB',
    icon: <Dumbbell className="w-4 h-4 text-accent" />,
    accentBg: 'bg-accent/12',
    exercises: [
      { name: 'Barbell Bench Press', sets: 4, reps: '8 reps', rest: '90s', exerciseId: 'ex_bench' },
      { name: 'Overhead Press', sets: 4, reps: '8–10 reps', rest: '75s', exerciseId: 'ex_ohp' },
      { name: 'Incline Dumbbell Press', sets: 3, reps: '10 reps', rest: '60s', exerciseId: 'ex_bench' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'wt_pull',
    sectionLabel: 'Weight Training',
    title: 'Pull Day',
    subtitle: 'Back · Lats · Biceps',
    duration: '45 min',
    levelTag: 'Barbell & Cable',
    icon: <Layers className="w-4 h-4 text-info" />,
    accentBg: 'bg-info/12',
    exercises: [
      { name: 'Bent-Over Barbell Row', sets: 4, reps: '8–10 reps', rest: '90s', exerciseId: 'ex_row' },
      { name: 'Lat Pulldown', sets: 4, reps: '10 reps', rest: '75s', exerciseId: 'ex_pulldown' },
      { name: 'Dumbbell Bicep Curl', sets: 3, reps: '12 reps', rest: '45s', exerciseId: 'ex_curl' },
      { name: 'Romanian Deadlift', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_deadlift' },
    ],
  },
  {
    id: 'wt_legs',
    sectionLabel: 'Weight Training',
    title: 'Leg Day',
    subtitle: 'Quads · Hams · Calves',
    duration: '50 min',
    levelTag: 'Heavy compound',
    icon: <TrendingUp className="w-4 h-4 text-success" />,
    accentBg: 'bg-success/12',
    exercises: [
      { name: 'Barbell Back Squat', sets: 4, reps: '6–8 reps', rest: '120s', exerciseId: 'ex_squat' },
      { name: 'Romanian Deadlift', sets: 4, reps: '8–10 reps', rest: '90s', exerciseId: 'ex_deadlift' },
      { name: 'Standing Calf Raise', sets: 4, reps: '15 reps', rest: '45s', exerciseId: 'ex_calf' },
      { name: 'Weighted Plank', sets: 3, reps: '45 sec', rest: '45s', exerciseId: 'ex_plank' },
    ],
  },
  {
    id: 'wt_full',
    sectionLabel: 'Weight Training',
    title: 'Full Body',
    subtitle: '3-day strength split',
    duration: '40 min',
    levelTag: 'Compound',
    icon: <Zap className="w-4 h-4 text-info" />,
    accentBg: 'bg-info/12',
    exercises: [
      { name: 'Barbell Back Squat', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_squat' },
      { name: 'Barbell Bench Press', sets: 3, reps: '8 reps', rest: '90s', exerciseId: 'ex_bench' },
      { name: 'Bent-Over Barbell Row', sets: 3, reps: '10 reps', rest: '75s', exerciseId: 'ex_row' },
      { name: 'Overhead Press', sets: 3, reps: '10 reps', rest: '75s', exerciseId: 'ex_ohp' },
    ],
  },
];
