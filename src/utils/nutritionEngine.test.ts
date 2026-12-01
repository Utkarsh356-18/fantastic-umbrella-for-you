import { describe, expect, it } from 'vitest';
import { FUEL_MEALS } from '../data/fuelData';
import {
  BodyProfileInput,
  buildDayPlan,
  calculateDailyTarget,
} from './nutritionEngine';

const BASE_PROFILE: BodyProfileInput = {
  sex: 'male',
  age: 28,
  heightCm: 172,
  weightKg: 70,
  goal: 'Build muscle',
  diet: 'Vegetarian',
  allergens: [],
  dayType: 'training',
  sessionMinutes: 60,
};

describe('calculateDailyTarget', () => {
  it('computes higher kcal on training days than rest days', () => {
    const training = calculateDailyTarget(BASE_PROFILE);
    const rest = calculateDailyTarget({ ...BASE_PROFILE, dayType: 'rest' });

    expect(training.kcal).toBeGreaterThan(rest.kcal);
    expect(training.proteinG).toBe(Math.round(1.8 * 70));
    expect(training.kcalMin).toBe(Math.round(training.kcal * 0.95));
    expect(training.kcalMax).toBe(Math.round(training.kcal * 1.05));
    expect(training.safetyNotices).toHaveLength(0);
  });

  it('disables fat-loss deficit for under-18 athletes', () => {
    const u18Loss = calculateDailyTarget({
      ...BASE_PROFILE,
      age: 17,
      goal: 'Lose fat',
    });
    const u18Maintenance = calculateDailyTarget({
      ...BASE_PROFILE,
      age: 17,
      goal: 'Eat well, stay steady',
    });

    expect(u18Loss.kcal).toBe(u18Maintenance.kcal);
    expect(u18Loss.proteinG).toBe(u18Maintenance.proteinG);
    expect(u18Loss.safetyNotices.some((n) => n.includes('Under-18 safety rule'))).toBe(
      true
    );
  });

  it('disables fat-loss deficit when BMI is below 18.5', () => {
    const lowBmi = calculateDailyTarget({
      ...BASE_PROFILE,
      heightCm: 180,
      weightKg: 55, // BMI ~17.0
      goal: 'Lose fat',
    });

    expect(lowBmi.bmi).toBeLessThan(18.5);
    expect(lowBmi.safetyNotices.some((n) => n.includes('BMI is'))).toBe(true);
  });

  it('enforces minimum calorie floors for male (1500) and female (1200)', () => {
    const smallFemale = calculateDailyTarget({
      sex: 'female',
      age: 45,
      heightCm: 145,
      weightKg: 40,
      goal: 'Lose fat',
      diet: 'Vegetarian',
      allergens: [],
      dayType: 'rest',
      sessionMinutes: 30,
    });
    const smallMale = calculateDailyTarget({
      sex: 'male',
      age: 60,
      heightCm: 150,
      weightKg: 42,
      goal: 'Lose fat',
      diet: 'Vegetarian',
      allergens: [],
      dayType: 'rest',
      sessionMinutes: 30,
    });

    expect(smallFemale.kcal).toBeGreaterThanOrEqual(1200);
    expect(smallMale.kcal).toBeGreaterThanOrEqual(1500);
  });
});

describe('buildDayPlan', () => {
  const zeroSwaps = { Breakfast: 0, Lunch: 0, Snack: 0, Dinner: 0 };

  it('builds 4 slots and labels Snack as Around training on training days', () => {
    const target = calculateDailyTarget(BASE_PROFILE);
    const plan = buildDayPlan(FUEL_MEALS, target, BASE_PROFILE, zeroSwaps);

    expect(plan.slots).toHaveLength(4);
    expect(plan.slots.map((s) => s.slot)).toEqual([
      'Breakfast',
      'Lunch',
      'Snack',
      'Dinner',
    ]);
    expect(plan.slots[2].label).toBe('Around training');

    const restTarget = calculateDailyTarget({ ...BASE_PROFILE, dayType: 'rest' });
    const restPlan = buildDayPlan(
      FUEL_MEALS,
      restTarget,
      { ...BASE_PROFILE, dayType: 'rest' },
      zeroSwaps
    );
    expect(restPlan.slots[2].label).toBe('Snack');
  });

  it('excludes meals containing selected allergens', () => {
    const dairyFreeProfile: BodyProfileInput = {
      ...BASE_PROFILE,
      allergens: ['Dairy', 'Peanuts'],
    };
    const target = calculateDailyTarget(dairyFreeProfile);
    const plan = buildDayPlan(FUEL_MEALS, target, dairyFreeProfile, zeroSwaps);

    for (const slot of plan.slots) {
      expect(slot.meal.allergens).not.toContain('Dairy');
      expect(slot.meal.allergens).not.toContain('Peanuts');
    }
  });

  it('respects Vegan diet filter', () => {
    const veganProfile: BodyProfileInput = {
      ...BASE_PROFILE,
      diet: 'Vegan',
    };
    const target = calculateDailyTarget(veganProfile);
    const plan = buildDayPlan(FUEL_MEALS, target, veganProfile, zeroSwaps);

    for (const slot of plan.slots) {
      expect(slot.meal.diet).toContain('Vegan');
    }
  });

  it('scales portions between 0.5 and 2.0 in 0.25 increments', () => {
    const target = calculateDailyTarget(BASE_PROFILE);
    const plan = buildDayPlan(FUEL_MEALS, target, BASE_PROFILE, zeroSwaps);

    for (const slot of plan.slots) {
      expect(slot.portion).toBeGreaterThanOrEqual(0.5);
      expect(slot.portion).toBeLessThanOrEqual(2.0);
      expect((slot.portion * 4) % 1).toBe(0);
      expect(slot.scaledKcal).toBe(Math.round(slot.meal.kcal * slot.portion));
      expect(slot.scaledProtein).toBe(Math.round(slot.meal.proteinG * slot.portion));
    }
  });

  it('swaps to a different candidate meal when swapRanks increments', () => {
    const target = calculateDailyTarget(BASE_PROFILE);
    const plan0 = buildDayPlan(FUEL_MEALS, target, BASE_PROFILE, zeroSwaps);
    const plan1 = buildDayPlan(FUEL_MEALS, target, BASE_PROFILE, {
      ...zeroSwaps,
      Breakfast: 1,
    });

    if (plan0.slots[0].candidateCount > 1) {
      expect(plan1.slots[0].meal.id).not.toBe(plan0.slots[0].meal.id);
    }
  });
});
