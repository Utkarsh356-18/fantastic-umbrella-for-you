import React, { useEffect, useMemo, useState } from 'react';
import { useToast } from '../components/ui';
import { FUEL_MEALS } from '../data/fuelData';
import { useNutrition, useUser } from '../store';
import { LoggedActivity, ScreenStateMode } from '../types';
import {
  BodyProfileInput,
  buildDayPlan,
  calculateDailyTarget,
  PlannedSlot,
} from '../utils/nutritionEngine';
import { usePersistedState } from '../utils/storage';
import { BodyGoalSheet } from './fuel/BodyGoalSheet';
import { CookMode } from './fuel/CookMode';
import { MealDetail } from './fuel/MealDetail';
import { Onboarding } from './fuel/Onboarding';
import { TodayPlan } from './fuel/TodayPlan';

export interface NutritionScreenProps {
  activities: LoggedActivity[];
  stateMode?: ScreenStateMode;
  onRetryState?: () => void;
}

export const NutritionScreen: React.FC<NutritionScreenProps> = ({
  stateMode = 'normal',
  onRetryState,
}) => {
  const { under18 } = useUser();
  const {
    dayType,
    sessionMinutes,
    ageDerivedFromUnder18,
    target: storeTarget,
    setDayType,
    setSessionMinutes,
    setTarget,
  } = useNutrition();
  const { toast, showToast, dismissToast } = useToast();

  // Worked example default from PRD §8.4: Male, 28, 172 cm, 70 kg, Build muscle
  const [profile, setProfile] = usePersistedState<BodyProfileInput>('nutrition_profile', {
    sex: 'male',
    age: 28,
    heightCm: 172,
    weightKg: 70,
    goal: 'Build muscle',
    diet: 'Vegetarian',
    allergens: [],
    dayType: 'training',
    sessionMinutes: 60,
  });

  const [showNumbers, setShowNumbers] = usePersistedState<boolean>(
    'nutrition_show_numbers',
    true
  );
  const [swapRanks, setSwapRanks] = usePersistedState<Record<PlannedSlot['slot'], number>>(
    'nutrition_swap_ranks',
    {
      Breakfast: 0,
      Lunch: 0,
      Snack: 0,
      Dinner: 0,
    }
  );
  const [eatenSlots, setEatenSlots] = usePersistedState<Record<string, boolean>>(
    'nutrition_eaten_slots',
    {}
  );
  const [onboardingStep, setOnboardingStep] = usePersistedState<number | null>(
    'nutrition_onboarding_step',
    1
  );
  const [riskScreenerFlag, setRiskScreenerFlag] = usePersistedState<boolean>(
    'nutrition_risk_flag',
    false
  );

  const [profileOpen, setProfileOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<PlannedSlot | null>(null);
  const [cookMeal, setCookMeal] = useState<PlannedSlot | null>(null);
  const [cookStep, setCookStep] = useState(0);

  // Sync age from store under18 flag and dayType/sessionMinutes from useNutrition()
  const effectiveAge = under18 ? ageDerivedFromUnder18 : profile.age;

  const effectiveProfile = useMemo<BodyProfileInput>(
    () => ({
      ...profile,
      age: effectiveAge,
      dayType,
      sessionMinutes,
    }),
    [profile, effectiveAge, dayType, sessionMinutes]
  );

  // Deterministic Target & Meal Plan Engines (§8 & §9)
  const target = useMemo(
    () => calculateDailyTarget(effectiveProfile),
    [effectiveProfile]
  );
  const plan = useMemo(
    () => buildDayPlan(FUEL_MEALS, target, effectiveProfile, swapRanks),
    [target, effectiveProfile, swapRanks]
  );

  // Publish target to store so Home's fuel brief reads the real plan
  useEffect(() => {
    const unchanged =
      storeTarget !== null &&
      storeTarget.kcal === target.kcal &&
      storeTarget.kcalMin === target.kcalMin &&
      storeTarget.kcalMax === target.kcalMax &&
      storeTarget.proteinG === target.proteinG &&
      storeTarget.carbsG === target.carbsG &&
      storeTarget.fatG === target.fatG &&
      storeTarget.safetyNotices.length === target.safetyNotices.length &&
      storeTarget.safetyNotices.every((msg, idx) => msg === target.safetyNotices[idx]);

    if (!unchanged) {
      setTarget({
        kcal: target.kcal,
        kcalMin: target.kcalMin,
        kcalMax: target.kcalMax,
        proteinG: target.proteinG,
        carbsG: target.carbsG,
        fatG: target.fatG,
        safetyNotices: target.safetyNotices,
      });
    }
  }, [target, storeTarget, setTarget]);

  const handleSwapSlot = (slot: PlannedSlot['slot']) => {
    setSwapRanks((prev) => ({ ...prev, [slot]: (prev[slot] ?? 0) + 1 }));
    showToast(`Swapped ${slot.toLowerCase()} option`, { tone: 'info' });
  };

  const handleToggleEaten = (slot: PlannedSlot['slot']) => {
    const next = !eatenSlots[slot];
    setEatenSlots((p) => ({ ...p, [slot]: next }));
    showToast(next ? `${slot} marked eaten` : `${slot} unmarked`, {
      tone: next ? 'success' : 'info',
    });
  };

  const handleAdjustSessionMinutes = (delta: number) => {
    const next = Math.max(15, Math.min(180, sessionMinutes + delta));
    setSessionMinutes(next);
  };

  if (cookMeal) {
    const isLast = cookStep >= cookMeal.meal.steps.length - 1;
    return (
      <CookMode
        meal={cookMeal}
        stepIndex={cookStep}
        onPrev={() => setCookStep((s) => Math.max(0, s - 1))}
        onNext={() => {
          if (!isLast) {
            setCookStep((s) => s + 1);
          } else {
            setEatenSlots((p) => ({ ...p, [cookMeal.slot]: true }));
            setCookMeal(null);
            setActiveMeal(null);
            showToast(`${cookMeal.slot} marked eaten`, { tone: 'success' });
          }
        }}
        onClose={() => setCookMeal(null)}
      />
    );
  }

  if (activeMeal) {
    return (
      <MealDetail
        meal={activeMeal}
        eaten={!!eatenSlots[activeMeal.slot]}
        showNumbers={showNumbers}
        onBack={() => setActiveMeal(null)}
        onToggleEaten={() => {
          handleToggleEaten(activeMeal.slot);
          setActiveMeal(null);
        }}
        onStartCookMode={() => {
          setCookStep(0);
          setCookMeal(activeMeal);
        }}
      />
    );
  }

  if (onboardingStep !== null) {
    return (
      <Onboarding
        step={onboardingStep}
        profile={effectiveProfile}
        under18={under18}
        effectiveAge={effectiveAge}
        riskScreenerFlag={riskScreenerFlag}
        target={target}
        onChangeStep={setOnboardingStep}
        onChangeProfile={setProfile}
        onToggleRiskScreener={() => {
          const next = !riskScreenerFlag;
          setRiskScreenerFlag(next);
          if (next) {
            setShowNumbers(false);
            if (profile.goal === 'Lose fat') {
              setProfile((p) => ({ ...p, goal: 'Eat well, stay steady' }));
            }
          }
        }}
      />
    );
  }

  return (
    <div className="relative h-full">
      <TodayPlan
        profile={effectiveProfile}
        dayType={dayType}
        sessionMinutes={sessionMinutes}
        target={target}
        plan={plan}
        eatenSlots={eatenSlots}
        showNumbers={showNumbers}
        stateMode={stateMode}
        toast={toast}
        onDismissToast={dismissToast}
        onRetryState={onRetryState}
        onChangeDayType={setDayType}
        onAdjustSessionMinutes={handleAdjustSessionMinutes}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenMeal={setActiveMeal}
        onSwapSlot={handleSwapSlot}
        onToggleEaten={handleToggleEaten}
      />

      <BodyGoalSheet
        open={profileOpen}
        profile={effectiveProfile}
        under18={under18}
        effectiveAge={effectiveAge}
        onChangeProfile={setProfile}
        onClose={() => setProfileOpen(false)}
      />
    </div>
  );
};
