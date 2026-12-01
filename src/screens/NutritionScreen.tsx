import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Utensils,
  Check,
  ArrowLeft,
  ArrowLeftRight,
  SlidersHorizontal,
  Play,
  X,
  Eye,
  EyeOff,
  Shield,
  Minus,
  Plus,
} from 'lucide-react';
import { LoggedActivity } from '../types';
import { ALLERGEN_OPTIONS, FUEL_MEALS, FuelGoal, FuelMeal } from '../data/fuelData';
import {
  BodyProfileInput,
  buildDayPlan,
  calculateDailyTarget,
  EngineDiet,
  PlannedSlot,
  Sex,
} from '../utils/nutritionEngine';
import { usePersistedState } from '../utils/storage';

export const NutritionScreen: React.FC<{
  activities: LoggedActivity[];
}> = ({ activities }) => {
  // Worked example default from PRD §8.4: Male, 28, 172 cm, 70 kg, Build muscle, 60 min training day
  const latestMins = activities[0]?.elapsedS
    ? Math.max(15, Math.min(180, Math.round(activities[0].elapsedS / 60)))
    : 60;

  const [profile, setProfile] = usePersistedState<BodyProfileInput>('nutrition_profile', {
    sex: 'male',
    age: 28,
    heightCm: 172,
    weightKg: 70,
    goal: 'Build muscle',
    diet: 'Vegetarian',
    allergens: [],
    dayType: 'training',
    sessionMinutes: latestMins,
  });

  const [showNumbers, setShowNumbers] = usePersistedState<boolean>('nutrition_show_numbers', true);
  const [swapRanks, setSwapRanks] = usePersistedState<Record<PlannedSlot['slot'], number>>('nutrition_swap_ranks', {
    Breakfast: 0,
    Lunch: 0,
    Snack: 0,
    Dinner: 0,
  });
  const [eatenSlots, setEatenSlots] = usePersistedState<Record<string, boolean>>('nutrition_eaten_slots', {});
  const [onboardingStep, setOnboardingStep] = usePersistedState<number | null>('nutrition_onboarding_step', 1); // 1: Goal, 2: Body, 3: Food, 4: Safety, null: Today
  const [riskScreenerFlag, setRiskScreenerFlag] = usePersistedState<boolean>('nutrition_risk_flag', false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<PlannedSlot | null>(null);
  const [cookMeal, setCookMeal] = useState<PlannedSlot | null>(null);
  const [cookStep, setCookStep] = useState(0);

  // Deterministic Target & Meal Plan Engines (§8 & §9)
  const target = useMemo(() => calculateDailyTarget(profile), [profile]);
  const plan = useMemo(
    () => buildDayPlan(FUEL_MEALS, target, profile, swapRanks),
    [target, profile, swapRanks]
  );

  // Plate chart calorie shares (Protein = Beetroot #FFD98A, Carbs = Turmeric #8AA0BD, Fats = Leaf Green #8DAA91)
  const pKcal = plan.totalProtein * 4;
  const cKcal = plan.totalCarbs * 4;
  const fKcal = plan.totalFat * 9;
  const sumMacroKcal = Math.max(1, pKcal + cKcal + fKcal);
  const pShare = (pKcal / sumMacroKcal) * 100;
  const cShare = (cKcal / sumMacroKcal) * 100;
  const fShare = Math.max(0, 100 - pShare - cShare);

  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const pLen = (pShare / 100) * circ;
  const cLen = (cShare / 100) * circ;
  const fLen = (fShare / 100) * circ;

  const handleSwapSlot = (slot: PlannedSlot['slot']) => {
    setSwapRanks((prev) => ({ ...prev, [slot]: (prev[slot] ?? 0) + 1 }));
  };

  /* ------------------------------------------------------------------------ */
  /* COOK MODE                                                                */
  /* ------------------------------------------------------------------------ */
  if (cookMeal) {
    const step = cookMeal.meal.steps[cookStep];
    const isLast = cookStep >= cookMeal.meal.steps.length - 1;
    return (
      <div className="flex flex-col h-full bg-[#0D0E10] text-[#ECE7DF]">
        <div className="px-4 py-3 border-b border-[#2A2B31] flex items-center justify-between shrink-0">
          <button
            onClick={() => setCookMeal(null)}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-[13px] font-bold truncate px-2">
            Cook Mode · {cookMeal.meal.name}
          </span>
          <span className="font-mono-num text-[11px] font-bold text-[#F0A31A]">
            {cookStep + 1}/{cookMeal.meal.steps.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between gap-4">
          <div className="bg-[#16171B] border border-[#2A2B31] rounded-2xl p-4 space-y-2">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              Scaled Portion · {cookMeal.portion}×
            </div>
            {cookMeal.meal.ingredients.map((ing) => (
              <div key={ing.item} className="flex justify-between text-[12.5px]">
                <span className="text-[#ECE7DF]">{ing.item}</span>
                <span className="font-mono-num text-[#A39D93]">{ing.qty}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#16171B] border border-[#2A2B31] rounded-3xl p-5 space-y-2 my-auto">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#F0A31A]">
              Step {cookStep + 1}
            </div>
            <p className="text-[18px] font-bold leading-snug">{step}</p>
          </div>

          <div className="flex gap-2.5">
            <button
              disabled={cookStep === 0}
              onClick={() => setCookStep((s) => Math.max(0, s - 1))}
              className="px-4 py-3 rounded-full bg-[#1F2025] disabled:opacity-30 text-[13px] font-bold cursor-pointer"
            >
              Prev
            </button>
            <button
              onClick={() => {
                if (!isLast) setCookStep((s) => s + 1);
                else {
                  setEatenSlots((p) => ({ ...p, [cookMeal.slot]: true }));
                  setCookMeal(null);
                  setActiveMeal(null);
                }
              }}
              className="flex-1 py-3 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[14px] cursor-pointer"
            >
              {isLast ? 'Done & Mark Eaten' : 'Next Step'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* MEAL DETAIL                                                              */
  /* ------------------------------------------------------------------------ */
  if (activeMeal) {
    return (
      <div className="flex flex-col h-full bg-[#0D0E10]">
        <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
          <button
            onClick={() => setActiveMeal(null)}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#1F2025] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-[#ECE7DF]" />
          </button>
          <span className="text-[13px] font-bold text-[#ECE7DF]">{activeMeal.label}</span>
          <span className="font-mono-num text-[12px] font-bold text-[#F0A31A]">
            {activeMeal.portion}×
          </span>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
            <div className="text-[11px] font-bold text-[#A39D93] flex justify-between">
              <span className="text-[#F0A31A]">{activeMeal.meal.cuisine}</span>
              <span>
                {activeMeal.meal.timeMin} min · ₹{activeMeal.meal.costInr}
              </span>
            </div>
            <h2 className="text-[19px] font-extrabold text-[#ECE7DF]">{activeMeal.meal.name}</h2>
            <p className="text-[13px] text-[#A39D93] leading-relaxed">{activeMeal.meal.story}</p>
            <div className="text-[11px] text-[#A39D93] pt-2 border-t border-[#2A2B31]">
              {activeMeal.meal.testedBy}
            </div>
          </div>

          {showNumbers && (
            <div className="grid grid-cols-4 gap-2">
              <StatChip label="Energy" val={`${activeMeal.scaledKcal}`} />
              <StatChip label="Protein" val={`${activeMeal.scaledProtein}g`} accent />
              <StatChip label="Carbs" val={`${activeMeal.scaledCarbs}g`} />
              <StatChip label="Fats" val={`${activeMeal.scaledFat}g`} />
            </div>
          )}

          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
            <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              Ingredients (Scaled {activeMeal.portion}×)
            </h3>
            {activeMeal.meal.ingredients.map((ing) => (
              <div
                key={ing.item}
                className="flex justify-between text-[13px] py-1 border-b border-[#F7F8FA] last:border-0"
              >
                <span className="font-medium text-[#ECE7DF]">{ing.item}</span>
                <span className="font-mono-num text-[#A39D93]">{ing.qty}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-2">
            <h3 className="text-[11.5px] font-bold uppercase tracking-wider text-[#A39D93]">
              Steps
            </h3>
            {activeMeal.meal.steps.map((st, i) => (
              <div key={i} className="flex gap-2.5 text-[13px] text-[#ECE7DF]">
                <span className="w-5 h-5 rounded-full bg-[#1F2025] text-[11px] font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p>{st}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] flex gap-2 shrink-0">
          <button
            onClick={() => {
              setEatenSlots((p) => ({ ...p, [activeMeal.slot]: !p[activeMeal.slot] }));
              setActiveMeal(null);
            }}
            className="px-4 py-3 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[13px] font-bold text-[#ECE7DF] cursor-pointer"
          >
            {eatenSlots[activeMeal.slot] ? 'Unmark Eaten' : 'Mark Eaten'}
          </button>
          <button
            onClick={() => {
              setCookStep(0);
              setCookMeal(activeMeal);
            }}
            className="flex-1 py-3 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-bold text-[14px] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Cook Mode
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* FIRST-VISIT ONBOARDING & SAFETY SCREEN (§6.2 & §6.3)                     */
  /* ------------------------------------------------------------------------ */
  if (onboardingStep !== null) {
    return (
      <div className="flex flex-col h-full bg-[#0D0E10]">
        <div className="px-4 py-3 bg-[#16171B] border-b border-[#2A2B31] flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-[18px] font-extrabold text-[#ECE7DF]">Fuel Setup</h1>
            <p className="text-[11px] text-[#A39D93]">Step {onboardingStep} of 4</p>
          </div>
          <button
            onClick={() => setOnboardingStep(null)}
            className="text-[12px] font-bold text-[#F0A31A] cursor-pointer"
          >
            Skip to Today →
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="px-4 pt-3 flex gap-1.5 shrink-0">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full ${
                s <= onboardingStep ? 'bg-[#F0A31A]' : 'bg-[#E6E8EC]'
              }`}
            />
          ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          {onboardingStep === 1 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#ECE7DF]">
                  What is your main goal?
                </h2>
                <p className="text-[12.5px] text-[#A39D93] mt-0.5">
                  This sets your calorie adjustment and protein target.
                </p>
              </div>
              <div className="space-y-2">
                {(
                  [
                    { g: 'Build muscle', desc: '+10% energy · 1.8 g/kg protein' },
                    { g: 'Lose fat', desc: 'Calm -15% deficit · 2.0 g/kg protein' },
                    { g: 'Perform better', desc: '+5% on training days · 1.6 g/kg protein' },
                    { g: 'Eat well, stay steady', desc: 'Maintenance · 1.4 g/kg protein' },
                  ] as const
                ).map(({ g, desc }) => (
                  <button
                    key={g}
                    onClick={() => setProfile((p) => ({ ...p, goal: g }))}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      profile.goal === g
                        ? 'bg-[#2A2B31] border-[#0D0E10] text-[#ECE7DF]'
                        : 'bg-[#16171B] border-[#2A2B31] text-[#ECE7DF]'
                    }`}
                  >
                    <div className="text-[14.5px] font-bold">{g}</div>
                    <div
                      className={`text-[11.5px] mt-0.5 ${
                        profile.goal === g ? 'text-[#A39D93]' : 'text-[#A39D93]'
                      }`}
                    >
                      {desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {onboardingStep === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#ECE7DF]">Body basics</h2>
                <p className="text-[12.5px] text-[#A39D93] mt-0.5">
                  Used for a starting Mifflin-St Jeor estimate only.
                </p>
              </div>

              <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#A39D93]">Sex</label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {(['male', 'female'] as Sex[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setProfile((p) => ({ ...p, sex: s }))}
                        className={`py-2.5 rounded-xl text-[13px] font-bold capitalize border cursor-pointer ${
                          profile.sex === s
                            ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                            : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#A39D93]">Age</label>
                    <input
                      type="number"
                      min={14}
                      max={90}
                      value={profile.age}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, age: Number(e.target.value) || 14 }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[14px] font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#A39D93]">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      min={120}
                      max={220}
                      value={profile.heightCm}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, heightCm: Number(e.target.value) || 120 }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[14px] font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-[#A39D93]">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      min={35}
                      max={200}
                      value={profile.weightKg}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 35 }))
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[14px] font-mono-num"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#ECE7DF]">Food &amp; Allergens</h2>
                <p className="text-[12.5px] text-[#A39D93] mt-0.5">
                  Hard filters — you will never see meals outside these rules.
                </p>
              </div>

              <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
                <div className="text-[11px] font-bold uppercase text-[#A39D93]">Diet Type</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['Vegetarian', 'Eggetarian', 'Non-Veg', 'Vegan'] as EngineDiet[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setProfile((p) => ({ ...p, diet: d }))}
                      className={`py-2.5 rounded-xl text-[13px] font-bold border cursor-pointer ${
                        profile.diet === d
                          ? 'bg-[#F0A31A] text-[#0D0E10] border-[#F0A31A]'
                          : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="text-[11px] font-bold uppercase text-[#A39D93] pt-2">
                  Allergens
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGEN_OPTIONS.map((al) => {
                    const active = profile.allergens.includes(al);
                    return (
                      <button
                        key={al}
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            allergens: active
                              ? p.allergens.filter((x) => x !== al)
                              : [...p.allergens, al],
                          }))
                        }
                        className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                            : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                        }`}
                      >
                        {al}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {onboardingStep === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#ECE7DF]">Safety &amp; Numbers</h2>
                <p className="text-[12.5px] text-[#A39D93] mt-0.5">
                  Fuel keeps goals safe and makes numbers optional.
                </p>
              </div>

              <div className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3">
                <button
                  onClick={() => {
                    const next = !riskScreenerFlag;
                    setRiskScreenerFlag(next);
                    if (next) {
                      setShowNumbers(false);
                      if (profile.goal === 'Lose fat') {
                        setProfile((p) => ({ ...p, goal: 'Eat well, stay steady' }));
                      }
                    }
                  }}
                  className="w-full p-3 rounded-xl bg-[#1F2025] border border-[#2A2B31] flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="pr-2">
                    <div className="text-[13px] font-bold text-[#ECE7DF]">
                      Hide numbers &amp; disable deficit goals
                    </div>
                    <div className="text-[11px] text-[#A39D93]">
                      Recommended if tracking calories feels stressful
                    </div>
                  </div>
                  <Check
                    className={`w-4.5 h-4.5 shrink-0 ${
                      riskScreenerFlag ? 'text-[#F0A31A]' : 'text-[#3A3B42]'
                    }`}
                  />
                </button>

                {target.safetyNotices.map((msg, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-[#F0A31A]/12 border border-[#F0A31A]/30 text-[12px] text-[#FFD98A]"
                  >
                    {msg}
                  </div>
                ))}

                <div className="p-3 rounded-xl bg-[#1F2025] text-[11.5px] text-[#A39D93] flex items-start gap-2">
                  <Shield className="w-4 h-4 text-[#ECE7DF] shrink-0 mt-0.5" />
                  <span>
                    Not medical advice. Minimum floors (1,500 kcal male / 1,200 kcal female) and under-18 protections are enforced automatically.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#16171B] border-t border-[#2A2B31] flex gap-2 shrink-0">
          {onboardingStep > 1 && (
            <button
              onClick={() => setOnboardingStep((s) => (s ? s - 1 : 1))}
              className="px-4 py-3 rounded-full bg-[#1F2025] border border-[#2A2B31] text-[13px] font-bold text-[#ECE7DF] cursor-pointer"
            >
              Back
            </button>
          )}
          <button
            onClick={() => {
              if (onboardingStep < 4) setOnboardingStep((s) => (s ? s + 1 : 2));
              else setOnboardingStep(null);
            }}
            className="flex-1 py-3 rounded-full bg-[#F0A31A] hover:bg-[#D99114] text-[#0D0E10] font-extrabold text-[14px] cursor-pointer"
          >
            {onboardingStep < 4 ? 'Continue' : 'See My Fuel Plan'}
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* TODAY SCREEN (§6.4)                                                      */
  /* ------------------------------------------------------------------------ */
  return (
    <div className="relative flex flex-col h-full bg-[#0D0E10]">
      {/* Top Bar */}
      <div className="px-4 pt-3 pb-2.5 bg-[#16171B] border-b border-[#2A2B31] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-[20px] font-extrabold tracking-tight text-[#ECE7DF]">Fuel</h1>
            <p className="text-[11px] text-[#A39D93]">
              {profile.diet} · {profile.goal}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setProfileOpen(true)}
              className="px-2.5 py-1.5 rounded-full bg-[#ECE7DF] text-[#0D0E10] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3 text-[#F0A31A]" />
              Body &amp; Goal
            </button>
          </div>
        </div>

        {/* Training Day | Rest Day Toggle + Minutes */}
        <div className="flex items-center gap-2">
          <div className="flex-1 grid grid-cols-2 gap-1 bg-[#1F2025] p-1 rounded-xl border border-[#2A2B31]">
            <button
              onClick={() => setProfile((p) => ({ ...p, dayType: 'training' }))}
              className={`py-1.5 rounded-lg text-[12px] font-bold cursor-pointer ${
                profile.dayType === 'training'
                  ? 'bg-[#2A2B31] text-[#ECE7DF]'
                  : 'text-[#A39D93]'
              }`}
            >
              Training day
            </button>
            <button
              onClick={() => setProfile((p) => ({ ...p, dayType: 'rest' }))}
              className={`py-1.5 rounded-lg text-[12px] font-bold cursor-pointer ${
                profile.dayType === 'rest' ? 'bg-[#2A2B31] text-[#ECE7DF]' : 'text-[#A39D93]'
              }`}
            >
              Rest day
            </button>
          </div>

          {profile.dayType === 'training' && (
            <div className="flex items-center gap-1 bg-[#1F2025] border border-[#2A2B31] rounded-xl px-2 py-1">
              <button
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    sessionMinutes: Math.max(15, p.sessionMinutes - 15),
                  }))
                }
                className="p-1 text-[#A39D93] hover:text-[#ECE7DF] cursor-pointer"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-mono-num text-[11.5px] font-bold text-[#ECE7DF] min-w-11 text-center">
                {profile.sessionMinutes}m
              </span>
              <button
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    sessionMinutes: Math.min(180, p.sessionMinutes + 15),
                  }))
                }
                className="p-1 text-[#A39D93] hover:text-[#ECE7DF] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Today Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4 pb-6">
        {/* Safety Notices (§11) */}
        {target.safetyNotices.map((msg, idx) => (
          <div
            key={idx}
            className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-3 flex items-start gap-2.5 text-[12px] text-[#ECE7DF]"
          >
            <Shield className="w-4 h-4 text-[#F0A31A] shrink-0 mt-0.5" />
            <span>{msg}</span>
          </div>
        ))}

        {/* Plate Chart + Daily Brief Card (§6.4) */}
        <section className="bg-[#16171B] rounded-2xl border border-[#2A2B31] p-4 space-y-3.5 shadow-[0_1px_2px_rgba(15,20,25,0.04)]">
          <div className="flex items-center gap-4">
            {/* SVG Plate Chart: Beetroot (Protein), Turmeric (Carbs), Leaf Green (Fats) */}
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r={radius} fill="none" stroke="#F1F3F6" strokeWidth="10" />
                {/* Protein: Beetroot #FFD98A */}
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  fill="none"
                  stroke="#FFD98A"
                  strokeWidth="10"
                  strokeDasharray={`${pLen} ${circ}`}
                  strokeDashoffset={0}
                />
                {/* Carbs: Turmeric #8AA0BD */}
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  fill="none"
                  stroke="#8AA0BD"
                  strokeWidth="10"
                  strokeDasharray={`${cLen} ${circ}`}
                  strokeDashoffset={-pLen}
                />
                {/* Fats: Leaf Green #8DAA91 */}
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  fill="none"
                  stroke="#8DAA91"
                  strokeWidth="10"
                  strokeDasharray={`${fLen} ${circ}`}
                  strokeDashoffset={-(pLen + cLen)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                {showNumbers ? (
                  <>
                    <span className="font-mono-num text-[14px] font-extrabold text-[#ECE7DF] leading-none">
                      {plan.totalKcal}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-[#A39D93] mt-0.5">
                      kcal
                    </span>
                  </>
                ) : (
                  <Utensils className="w-5 h-5 text-[#ECE7DF]" />
                )}
              </div>
            </div>

            {/* Daily Brief */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#F0A31A]">
                <Sparkles className="w-3 h-3" />
                Daily Brief
              </div>
              <p className="text-[12.5px] text-[#ECE7DF] leading-relaxed">
                {profile.dayType === 'training'
                  ? `Training day, ${profile.sessionMinutes} minutes. ${
                      showNumbers
                        ? `Your body needs around ${target.proteinG} g protein and ${target.kcal.toLocaleString()} kcal.`
                        : 'Anchor protein across each meal and keep carbs steady around your session.'
                    }`
                  : `Rest day. ${
                      showNumbers
                        ? `Muscles rebuild today, so protein stays steady around ${target.proteinG} g with a lighter ${target.kcal.toLocaleString()} kcal plate.`
                        : 'Muscles rebuild today, so protein stays steady while portions ease back.'
                    }`}
              </p>
            </div>
          </div>

          {/* Macro Legend (with optional numbers) */}
          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#2A2B31] text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFD98A] shrink-0" />
              <div>
                <div className="font-bold text-[#ECE7DF]">Protein</div>
                {showNumbers && (
                  <div className="font-mono-num text-[#A39D93]">
                    {plan.totalProtein}/{target.proteinG}g
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8AA0BD] shrink-0" />
              <div>
                <div className="font-bold text-[#ECE7DF]">Carbs</div>
                {showNumbers && (
                  <div className="font-mono-num text-[#A39D93]">
                    {plan.totalCarbs}/{target.carbsG}g
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8DAA91] shrink-0" />
              <div>
                <div className="font-bold text-[#ECE7DF]">Fats</div>
                {showNumbers && (
                  <div className="font-mono-num text-[#A39D93]">
                    {plan.totalFat}/{target.fatG}g
                  </div>
                )}
              </div>
            </div>
          </div>

          {showNumbers && (
            <div className="text-[11px] font-semibold text-[#A39D93] flex items-center justify-between pt-1">
              <span>
                Target range: around {target.kcalMin.toLocaleString()}–{target.kcalMax.toLocaleString()} kcal
              </span>
              <span className="font-mono-num font-bold text-[#ECE7DF]">
                {plan.matchPct}% match
              </span>
            </div>
          )}

          {plan.qualityNote && (
            <div className="p-2.5 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[11.5px] text-[#ECE7DF]">
              {plan.qualityNote}
            </div>
          )}
        </section>

        {/* 4 Planned & Portion-Scaled Meal Slots (§6.4 & §9) */}
        <section className="space-y-2.5">
          {plan.slots.map((slotItem) => {
            const eaten = !!eatenSlots[slotItem.slot];
            return (
              <div
                key={slotItem.slot}
                className={`bg-[#16171B] rounded-2xl border p-3.5 space-y-2 transition-colors ${
                  eaten ? 'border-[#0D0E10]/30 bg-[#1F2025]' : 'border-[#2A2B31]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    onClick={() => setActiveMeal(slotItem)}
                    className="min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#F0A31A]">
                        {slotItem.label}
                      </span>
                      <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#1F2025] text-[#ECE7DF]">
                        {slotItem.portion}×
                      </span>
                      {eaten && (
                        <span className="text-[10px] font-bold text-[#8DAA91] flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Eaten
                        </span>
                      )}
                    </div>
                    <h3 className="text-[14.5px] font-bold text-[#ECE7DF] mt-0.5">
                      {slotItem.meal.name}
                    </h3>
                    <p className="text-[11.5px] text-[#A39D93] mt-0.5">
                      Why: {slotItem.meal.reason}
                    </p>
                  </div>

                  {showNumbers && (
                    <div className="text-right shrink-0">
                      <div className="font-mono-num text-[13px] font-bold text-[#ECE7DF]">
                        {slotItem.scaledKcal}
                      </div>
                      <div className="font-mono-num text-[10.5px] font-semibold text-[#A39D93]">
                        {slotItem.scaledProtein}g P
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-[#2A2B31] flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleSwapSlot(slotItem.slot)}
                    className="text-[11.5px] font-bold text-[#A39D93] hover:text-[#ECE7DF] flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#F0A31A]" />
                    Swap this meal
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setEatenSlots((p) => ({ ...p, [slotItem.slot]: !p[slotItem.slot] }))
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        eaten
                          ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                          : 'bg-[#1F2025] text-[#ECE7DF] border-[#2A2B31]'
                      }`}
                    >
                      {eaten ? 'Eaten' : 'Mark eaten'}
                    </button>
                    <button
                      onClick={() => setActiveMeal(slotItem)}
                      className="text-[11.5px] font-bold text-[#F0A31A] cursor-pointer"
                    >
                      Recipe →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <p className="text-[10.5px] text-[#5B6472] text-center leading-relaxed px-2">
          Estimates via Mifflin-St Jeor &amp; ISSN anchors. Not medical advice.
        </p>
      </div>

      {/* Body Stats, Goal & Diet Onboarding/Editor Sheet (§6.3 & §7 FR-1) */}
      {profileOpen && (
        <div className="absolute inset-0 z-50 bg-black/45 flex items-end">
          <div className="w-full max-h-[88%] bg-[#16171B] rounded-t-3xl flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-[#2A2B31] flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-[15px] font-bold text-[#ECE7DF]">Body, Goal &amp; Diet</h2>
                <p className="text-[11px] text-[#A39D93]">Targets &amp; meals recalculate live</p>
              </div>
              <button onClick={() => setProfileOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-[#A39D93]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
              {/* Goal */}
              <div>
                <div className="text-[11px] font-bold uppercase text-[#A39D93] mb-1.5">Goal</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      'Build muscle',
                      'Lose fat',
                      'Perform better',
                      'Eat well, stay steady',
                    ] as FuelGoal[]
                  ).map((g) => (
                    <button
                      key={g}
                      onClick={() => setProfile((p) => ({ ...p, goal: g }))}
                      className={`py-2 px-2.5 rounded-xl text-[12px] font-bold border text-left cursor-pointer ${
                        profile.goal === g
                          ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                          : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sex + Body Stats */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#A39D93]">Sex</label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {(['male', 'female'] as Sex[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setProfile((p) => ({ ...p, sex: s }))}
                        className={`py-2 rounded-xl text-[12px] font-bold capitalize border cursor-pointer ${
                          profile.sex === s
                            ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                            : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#A39D93]">
                    Age (14–90)
                  </label>
                  <input
                    type="number"
                    min={14}
                    max={90}
                    value={profile.age}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, age: Number(e.target.value) || 14 }))
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] font-mono-num"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#A39D93]">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    min={120}
                    max={220}
                    value={profile.heightCm}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, heightCm: Number(e.target.value) || 120 }))
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] font-mono-num"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-[#A39D93]">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={200}
                    value={profile.weightKg}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 35 }))
                    }
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-[#1F2025] border border-[#2A2B31] text-[13px] font-mono-num"
                  />
                </div>
              </div>

              {/* Diet Hard Filter */}
              <div>
                <div className="text-[11px] font-bold uppercase text-[#A39D93] mb-1.5">
                  Diet Type (Hard Filter)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Vegetarian', 'Eggetarian', 'Non-Veg', 'Vegan'] as EngineDiet[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => setProfile((p) => ({ ...p, diet: d }))}
                      className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer ${
                        profile.diet === d
                          ? 'bg-[#F0A31A] text-[#0D0E10] border-[#F0A31A]'
                          : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allergens */}
              <div>
                <div className="text-[11px] font-bold uppercase text-[#A39D93] mb-1.5">
                  Allergens
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGEN_OPTIONS.map((al) => {
                    const active = profile.allergens.includes(al);
                    return (
                      <button
                        key={al}
                        onClick={() =>
                          setProfile((p) => ({
                            ...p,
                            allergens: active
                              ? p.allergens.filter((x) => x !== al)
                              : [...p.allergens, al],
                          }))
                        }
                        className={`px-3 py-1 rounded-full text-[12px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[#2A2B31] text-[#ECE7DF] border-[#0D0E10]'
                            : 'bg-[#1F2025] text-[#A39D93] border-[#2A2B31]'
                        }`}
                      >
                        {al}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#2A2B31] bg-[#16171B] shrink-0">
              <button
                onClick={() => setProfileOpen(false)}
                className="w-full py-3 rounded-full bg-[#ECE7DF] text-[#0D0E10] font-bold text-[14px] cursor-pointer"
              >
                Apply &amp; Update Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatChip: React.FC<{ label: string; val: string; accent?: boolean }> = ({
  label,
  val,
  accent,
}) => (
  <div className="bg-[#16171B] rounded-xl border border-[#2A2B31] p-2.5 text-center">
    <div className="text-[10px] font-bold uppercase text-[#A39D93]">{label}</div>
    <div
      className={`font-mono-num text-[13px] font-bold mt-0.5 ${
        accent ? 'text-[#F0A31A]' : 'text-[#ECE7DF]'
      }`}
    >
      {val}
    </div>
  </div>
);
