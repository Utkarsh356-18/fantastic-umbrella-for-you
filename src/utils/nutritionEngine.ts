import { FuelGoal, FuelMeal } from '../data/fuelData';

export type Sex = 'male' | 'female';
export type DayType = 'training' | 'rest';
export type EngineDiet = 'Vegan' | 'Vegetarian' | 'Eggetarian' | 'Non-Veg';

export interface BodyProfileInput {
  sex: Sex;
  age: number; // 14-90
  heightCm: number; // 120-220
  weightKg: number; // 35-200
  goal: FuelGoal;
  diet: EngineDiet;
  allergens: string[];
  dayType: DayType;
  sessionMinutes: number;
}

export interface DailyTargetResult {
  kcal: number;
  kcalMin: number;
  kcalMax: number;
  proteinG: number;
  proteinMin: number;
  proteinMax: number;
  carbsG: number;
  fatG: number;
  bmi: number;
  safetyNotices: string[];
  rationale: string;
}

export interface PlannedSlot {
  slot: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  label: string;
  meal: FuelMeal;
  portion: number;
  scaledKcal: number;
  scaledProtein: number;
  scaledCarbs: number;
  scaledFat: number;
  candidateCount: number;
}

export interface DayPlanResult {
  slots: PlannedSlot[];
  totalKcal: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  matchPct: number;
  qualityNote: string | null;
}

const SLOT_SHARES: { slot: PlannedSlot['slot']; share: number }[] = [
  { slot: 'Breakfast', share: 0.25 },
  { slot: 'Lunch', share: 0.32 },
  { slot: 'Snack', share: 0.13 },
  { slot: 'Dinner', share: 0.30 },
];

export function calculateDailyTarget(input: BodyProfileInput): DailyTargetResult {
  const age = Math.min(90, Math.max(14, input.age));
  const heightCm = Math.min(220, Math.max(120, input.heightCm));
  const weightKg = Math.min(200, Math.max(35, input.weightKg));
  const bmi = +(weightKg / ((heightCm / 100) ** 2)).toFixed(1);

  const safetyNotices: string[] = [];

  // 1. Mifflin-St Jeor BMR (§8.1)
  const bmr =
    10 * weightKg + 6.25 * heightCm - 5 * age + (input.sex === 'male' ? 5 : -161);

  // 2. Daily living energy
  const living = bmr * 1.3;

  // 3. Training energy (training day only)
  const trainingEnergy =
    input.dayType === 'training' ? 7 * weightKg * (input.sessionMinutes / 60) : 0;

  const baseTotal = living + trainingEnergy;

  // 4. Goal adjustment + §11 Safety Enforcement
  let effectiveGoal = input.goal;
  if (effectiveGoal === 'Lose fat' && (age < 18 || bmi < 18.5)) {
    effectiveGoal = 'Eat well, stay steady';
    safetyNotices.push(
      age < 18
        ? 'Under-18 safety rule: fat-loss deficit is disabled; holding at maintenance.'
        : `BMI is ${bmi} (< 18.5): fat-loss deficit is disabled; holding at maintenance.`
    );
  }

  let adj = 0;
  if (effectiveGoal === 'Build muscle') adj = 0.10;
  else if (effectiveGoal === 'Lose fat') adj = -0.15;
  else if (effectiveGoal === 'Perform better') adj = input.dayType === 'training' ? 0.05 : 0;

  let kcal = Math.round(baseTotal * (1 + adj));

  // 5. Calorie floor (§8.1 & §11)
  const floor = input.sex === 'male' ? 1500 : 1200;
  if (kcal < floor) {
    kcal = floor;
    safetyNotices.push(
      `Minimum safe energy floor (${floor.toLocaleString()} kcal) applied.`
    );
  }

  // Macronutrients (§8.2)
  const proteinPerKg =
    effectiveGoal === 'Build muscle'
      ? 1.8
      : effectiveGoal === 'Lose fat'
      ? 2.0
      : effectiveGoal === 'Perform better'
      ? 1.6
      : 1.4;

  const proteinG = Math.round(proteinPerKg * weightKg);
  const fatFromPct = (kcal * 0.25) / 9;
  const fatFromKg = 0.6 * weightKg;
  const fatG = Math.round(Math.max(fatFromPct, fatFromKg));
  const carbsG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4));

  return {
    kcal,
    kcalMin: Math.round(kcal * 0.95),
    kcalMax: Math.round(kcal * 1.05),
    proteinG,
    proteinMin: Math.round(proteinG * 0.9),
    proteinMax: Math.round(proteinG * 1.1),
    carbsG,
    fatG,
    bmi,
    safetyNotices,
    rationale:
      input.dayType === 'training'
        ? `Training day (${input.sessionMinutes} min) · ${effectiveGoal}`
        : `Rest day · ${effectiveGoal}`,
  };
}

function roundToQuarter(val: number): number {
  return Math.round(val * 4) / 4;
}

export function buildDayPlan(
  meals: FuelMeal[],
  target: DailyTargetResult,
  input: BodyProfileInput,
  swapRanks: Record<PlannedSlot['slot'], number>
): DayPlanResult {
  const isAllowedDiet = (m: FuelMeal): boolean => {
    if (input.diet === 'Vegan') return m.diet.includes('Vegan');
    if (input.diet === 'Vegetarian') return m.diet.includes('Vegetarian');
    if (input.diet === 'Eggetarian') return m.diet.includes('Eggetarian');
    return true;
  };

  const hasAllergen = (m: FuelMeal): boolean =>
    m.allergens.some((a) => input.allergens.includes(a));

  const safeMeals = meals.filter((m) => isAllowedDiet(m) && !hasAllergen(m));

  const slots: PlannedSlot[] = SLOT_SHARES.map(({ slot, share }) => {
    const slotKcalTarget = target.kcal * share;
    const slotProteinTarget = Math.max(1, target.proteinG * share);

    const candidates = safeMeals
      .filter((m) => m.slot === slot)
      .map((meal) => {
        const rawScale = slotKcalTarget / Math.max(1, meal.kcal);
        const portion = Math.min(2.0, Math.max(0.5, roundToQuarter(rawScale)));
        const score =
          Math.abs(meal.proteinG * portion - slotProteinTarget) / slotProteinTarget +
          0.4 * Math.abs(1 - portion);
        return { meal, portion, score };
      })
      .sort((a, b) => a.score - b.score);

    const fallback = candidates[0] ?? {
      meal: safeMeals[0] ?? meals[0],
      portion: 1,
      score: 0,
    };
    const rankIdx = (swapRanks[slot] ?? 0) % Math.max(1, candidates.length);
    const chosen = candidates[rankIdx] ?? fallback;

    return {
      slot,
      label: slot === 'Snack' && input.dayType === 'training' ? 'Around training' : slot,
      meal: chosen.meal,
      portion: chosen.portion,
      scaledKcal: Math.round(chosen.meal.kcal * chosen.portion),
      scaledProtein: Math.round(chosen.meal.proteinG * chosen.portion),
      scaledCarbs: Math.round(chosen.meal.carbsG * chosen.portion),
      scaledFat: Math.round(chosen.meal.fatG * chosen.portion),
      candidateCount: candidates.length,
    };
  });

  const totalKcal = slots.reduce((s, x) => s + x.scaledKcal, 0);
  const totalProtein = slots.reduce((s, x) => s + x.scaledProtein, 0);
  const totalCarbs = slots.reduce((s, x) => s + x.scaledCarbs, 0);
  const totalFat = slots.reduce((s, x) => s + x.scaledFat, 0);

  const kcalGapPct = Math.abs(totalKcal - target.kcal) / Math.max(1, target.kcal);
  const proteinGapPct = Math.abs(totalProtein - target.proteinG) / Math.max(1, target.proteinG);
  const matchPct = Math.max(0, Math.min(100, Math.round(100 - kcalGapPct * 100)));

  let qualityNote: string | null = null;
  if (totalProtein < target.proteinG * 0.85) {
    const underPct = Math.round(((target.proteinG - totalProtein) / target.proteinG) * 100);
    qualityNote = `Protein is ${underPct}% under target with your current food filters. Consider adding a curd bowl or sattu.`;
  } else if (kcalGapPct > 0.1) {
    qualityNote = `Plan calories differ by ${Math.round(kcalGapPct * 100)}% from target; swap a slot or adjust portions.`;
  }

  return {
    slots,
    totalKcal,
    totalProtein,
    totalCarbs,
    totalFat,
    matchPct,
    qualityNote,
  };
}
