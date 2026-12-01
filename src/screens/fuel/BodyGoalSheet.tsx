import React from 'react';
import { BottomSheet, Button, Pill } from '../../components/ui';
import { ALLERGEN_OPTIONS, FuelGoal } from '../../data/fuelData';
import { BodyProfileInput, EngineDiet, Sex } from '../../utils/nutritionEngine';

export interface BodyGoalSheetProps {
  open: boolean;
  profile: BodyProfileInput;
  under18: boolean;
  effectiveAge: number;
  onChangeProfile: (updater: (prev: BodyProfileInput) => BodyProfileInput) => void;
  onClose: () => void;
}

const GOALS: FuelGoal[] = [
  'Build muscle',
  'Lose fat',
  'Perform better',
  'Eat well, stay steady',
];

const DIETS: EngineDiet[] = ['Vegetarian', 'Eggetarian', 'Non-Veg', 'Vegan'];

export const BodyGoalSheet: React.FC<BodyGoalSheetProps> = ({
  open,
  profile,
  under18,
  effectiveAge,
  onChangeProfile,
  onClose,
}) => {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Body, Goal & Diet"
      subtitle="Targets & meals recalculate live"
      footer={
        <Button variant="primary" fullWidth onClick={onClose}>
          Apply &amp; Update Plan
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Goal */}
        <div>
          <div className="text-micro font-bold uppercase text-muted mb-1.5">Goal</div>
          <div className="grid grid-cols-2 gap-1.5">
            {GOALS.map((g) => {
              const active = profile.goal === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeProfile((p) => ({ ...p, goal: g }))}
                  aria-pressed={active}
                  className={`min-h-[44px] py-2 px-2.5 rounded-xl text-body-sm font-bold border text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-active text-ink border-accent'
                      : 'bg-elevated text-muted border-border'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sex + Body Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <span className="text-micro font-bold uppercase text-muted">Sex</span>
            <div className="grid grid-cols-2 gap-1 mt-1">
              {(['male', 'female'] as Sex[]).map((s) => {
                const active = profile.sex === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChangeProfile((p) => ({ ...p, sex: s }))}
                    aria-pressed={active}
                    className={`min-h-[44px] py-2 rounded-xl text-body-sm font-bold capitalize border cursor-pointer transition-colors ${
                      active
                        ? 'bg-active text-ink border-accent'
                        : 'bg-elevated text-muted border-border'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label
              htmlFor="fuel-sheet-age"
              className="text-micro font-bold uppercase text-muted block"
            >
              Age {under18 ? '(U18 lock)' : '(14–90)'}
            </label>
            <input
              id="fuel-sheet-age"
              type="number"
              min={14}
              max={90}
              disabled={under18}
              value={effectiveAge}
              onChange={(e) =>
                onChangeProfile((p) => ({ ...p, age: Number(e.target.value) || 14 }))
              }
              className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body font-mono-num disabled:opacity-60"
            />
          </div>
          <div>
            <label
              htmlFor="fuel-sheet-height"
              className="text-micro font-bold uppercase text-muted block"
            >
              Height (cm)
            </label>
            <input
              id="fuel-sheet-height"
              type="number"
              min={120}
              max={220}
              value={profile.heightCm}
              onChange={(e) =>
                onChangeProfile((p) => ({ ...p, heightCm: Number(e.target.value) || 120 }))
              }
              className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body font-mono-num"
            />
          </div>
          <div>
            <label
              htmlFor="fuel-sheet-weight"
              className="text-micro font-bold uppercase text-muted block"
            >
              Weight (kg)
            </label>
            <input
              id="fuel-sheet-weight"
              type="number"
              min={35}
              max={200}
              value={profile.weightKg}
              onChange={(e) =>
                onChangeProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 35 }))
              }
              className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body font-mono-num"
            />
          </div>
        </div>

        {/* Diet Hard Filter */}
        <div>
          <div className="text-micro font-bold uppercase text-muted mb-1.5">
            Diet Type (Hard Filter)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DIETS.map((d) => {
              const active = profile.diet === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChangeProfile((p) => ({ ...p, diet: d }))}
                  aria-pressed={active}
                  className={`min-h-[44px] py-2 rounded-xl text-body-sm font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-accent text-on-accent border-accent'
                      : 'bg-elevated text-muted border-border'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        {/* Allergens */}
        <div>
          <div className="text-micro font-bold uppercase text-muted mb-1.5">
            Allergens
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGEN_OPTIONS.map((al) => {
              const active = profile.allergens.includes(al);
              return (
                <Pill
                  key={al}
                  active={active}
                  onClick={() =>
                    onChangeProfile((p) => ({
                      ...p,
                      allergens: active
                        ? p.allergens.filter((x) => x !== al)
                        : [...p.allergens, al],
                    }))
                  }
                >
                  {al}
                </Pill>
              );
            })}
          </div>
        </div>
      </div>
    </BottomSheet>
  );
};
