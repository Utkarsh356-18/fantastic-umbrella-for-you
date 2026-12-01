import React from 'react';
import { Check, Shield } from 'lucide-react';
import { Button, Card, Pill } from '../../components/ui';
import { ALLERGEN_OPTIONS, FuelGoal } from '../../data/fuelData';
import {
  BodyProfileInput,
  DailyTargetResult,
  EngineDiet,
  Sex,
} from '../../utils/nutritionEngine';

export interface OnboardingProps {
  step: number;
  profile: BodyProfileInput;
  under18: boolean;
  effectiveAge: number;
  riskScreenerFlag: boolean;
  target: DailyTargetResult;
  onChangeStep: (next: number | null) => void;
  onChangeProfile: (updater: (prev: BodyProfileInput) => BodyProfileInput) => void;
  onToggleRiskScreener: () => void;
}

const GOAL_OPTIONS: { g: FuelGoal; desc: string }[] = [
  { g: 'Build muscle', desc: '+10% energy · 1.8 g/kg protein' },
  { g: 'Lose fat', desc: 'Calm -15% deficit · 2.0 g/kg protein' },
  { g: 'Perform better', desc: '+5% on training days · 1.6 g/kg protein' },
  { g: 'Eat well, stay steady', desc: 'Maintenance · 1.4 g/kg protein' },
];

const DIET_OPTIONS: EngineDiet[] = ['Vegetarian', 'Eggetarian', 'Non-Veg', 'Vegan'];

export const Onboarding: React.FC<OnboardingProps> = ({
  step,
  profile,
  under18,
  effectiveAge,
  riskScreenerFlag,
  target,
  onChangeStep,
  onChangeProfile,
  onToggleRiskScreener,
}) => {
  return (
    <div className="flex flex-col h-full bg-canvas">
      <div className="px-4 py-2.5 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-title text-ink">Fuel Setup</h1>
          <p className="text-body-sm text-muted">Step {step} of 4</p>
        </div>
        <button
          type="button"
          onClick={() => onChangeStep(null)}
          className="min-h-[44px] px-2 text-body-sm font-bold text-accent hover:text-accent-hover cursor-pointer"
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
              s <= step ? 'bg-accent' : 'bg-active'
            }`}
          />
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {step === 1 && (
          <div className="space-y-3">
            <div>
              <h2 className="text-title text-ink">What is your main goal?</h2>
              <p className="text-body text-muted mt-0.5">
                This sets your calorie adjustment and protein target.
              </p>
            </div>
            <div className="space-y-2">
              {GOAL_OPTIONS.map(({ g, desc }) => {
                const active = profile.goal === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeProfile((p) => ({ ...p, goal: g }))}
                    aria-pressed={active}
                    className={`w-full min-h-[44px] p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-active border-accent text-ink'
                        : 'bg-surface border-border text-ink'
                    }`}
                  >
                    <div className="text-card font-bold">{g}</div>
                    <div className="text-body-sm text-muted mt-0.5">{desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-title text-ink">Body basics</h2>
              <p className="text-body text-muted mt-0.5">
                Used for a starting Mifflin-St Jeor estimate only.
              </p>
            </div>

            <Card variant="surface" padding="md" className="space-y-3">
              <div>
                <span className="text-micro font-bold uppercase text-muted">Sex</span>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {(['male', 'female'] as Sex[]).map((s) => {
                    const active = profile.sex === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onChangeProfile((p) => ({ ...p, sex: s }))}
                        aria-pressed={active}
                        className={`min-h-[44px] py-2.5 rounded-xl text-body font-bold capitalize border cursor-pointer transition-colors ${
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

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label
                    htmlFor="fuel-ob-age"
                    className="text-micro font-bold uppercase text-muted block"
                  >
                    Age {under18 ? '(U18)' : ''}
                  </label>
                  <input
                    id="fuel-ob-age"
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
                    htmlFor="fuel-ob-height"
                    className="text-micro font-bold uppercase text-muted block"
                  >
                    Height (cm)
                  </label>
                  <input
                    id="fuel-ob-height"
                    type="number"
                    min={120}
                    max={220}
                    value={profile.heightCm}
                    onChange={(e) =>
                      onChangeProfile((p) => ({
                        ...p,
                        heightCm: Number(e.target.value) || 120,
                      }))
                    }
                    className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fuel-ob-weight"
                    className="text-micro font-bold uppercase text-muted block"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="fuel-ob-weight"
                    type="number"
                    min={35}
                    max={200}
                    value={profile.weightKg}
                    onChange={(e) =>
                      onChangeProfile((p) => ({
                        ...p,
                        weightKg: Number(e.target.value) || 35,
                      }))
                    }
                    className="w-full min-h-[44px] mt-1 px-3 py-2 rounded-xl bg-elevated border border-border text-body font-mono-num"
                  />
                </div>
              </div>
            </Card>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-title text-ink">Food &amp; Allergens</h2>
              <p className="text-body text-muted mt-0.5">
                Hard filters — you will never see meals outside these rules.
              </p>
            </div>

            <Card variant="surface" padding="md" className="space-y-3">
              <div className="text-micro font-bold uppercase text-muted">Diet Type</div>
              <div className="grid grid-cols-2 gap-2">
                {DIET_OPTIONS.map((d) => {
                  const active = profile.diet === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onChangeProfile((p) => ({ ...p, diet: d }))}
                      aria-pressed={active}
                      className={`min-h-[44px] py-2.5 rounded-xl text-body font-bold border cursor-pointer transition-colors ${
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

              <div className="text-micro font-bold uppercase text-muted pt-2">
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
            </Card>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-title text-ink">Safety &amp; Numbers</h2>
              <p className="text-body text-muted mt-0.5">
                Fuel keeps goals safe and makes numbers optional.
              </p>
            </div>

            <Card variant="surface" padding="md" className="space-y-3">
              <button
                type="button"
                onClick={onToggleRiskScreener}
                aria-pressed={riskScreenerFlag}
                className="w-full min-h-[44px] p-3 rounded-xl bg-elevated border border-border flex items-center justify-between text-left cursor-pointer"
              >
                <div className="pr-2">
                  <div className="text-body font-bold text-ink">
                    Hide numbers &amp; disable deficit goals
                  </div>
                  <div className="text-body-sm text-muted">
                    Recommended if tracking calories feels stressful
                  </div>
                </div>
                <Check
                  className={`w-5 h-5 shrink-0 ${
                    riskScreenerFlag ? 'text-accent' : 'text-muted/40'
                  }`}
                />
              </button>

              {target.safetyNotices.map((msg, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-accent/15 border border-accent/30 text-body-sm text-ink"
                >
                  {msg}
                </div>
              ))}

              <div className="p-3 rounded-xl bg-elevated text-body-sm text-muted flex items-start gap-2">
                <Shield className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                <span>
                  Not medical advice. Minimum floors (1,500 kcal male / 1,200 kcal female) and under-18 protections are enforced automatically.
                </span>
              </div>
            </Card>
          </div>
        )}
      </div>

      <div className="p-4 bg-surface border-t border-border flex gap-2 shrink-0">
        {step > 1 && (
          <Button variant="secondary" onClick={() => onChangeStep(step - 1)}>
            Back
          </Button>
        )}
        <Button
          variant="primary"
          fullWidth
          onClick={() => onChangeStep(step < 4 ? step + 1 : null)}
        >
          {step < 4 ? 'Continue' : 'See My Fuel Plan'}
        </Button>
      </div>
    </div>
  );
};
