# Role E Report — Fuel Tab (`wave1-fuel`)

## Summary
- Decomposed `src/screens/NutritionScreen.tsx` (1,060 lines → 250 lines) into 7 focused components under `src/screens/fuel/`:
  - `Onboarding.tsx` (336 lines)
  - `TodayPlan.tsx` (223 lines)
  - `BodyGoalSheet.tsx` (212 lines)
  - `PlateRing.tsx` (169 lines)
  - `MealDetail.tsx` (103 lines)
  - `MealCard.tsx` (95 lines)
  - `CookMode.tsx` (74 lines)
- Synced Fuel with `KinetaContext` (`useUser()` + `useNutrition()`):
  - Derived `age` from `ageDerivedFromUnder18` when `under18` is enabled, triggering `nutritionEngine.ts` under-18 deficit lock (`age < 18`).
  - Synced `dayType` (`setDayType`) and `sessionMinutes` (`setSessionMinutes`) so `sessionMinutes` follows the latest logged activity via `useNutrition()`.
  - Published computed `target` to the store via `setTarget` so Home's fuel brief reads the real plan.
- Decluttered `TodayPlan`: ring + daily brief on top, 4 meal slots below, safety notices collapsed into one dismissible line, `Training`/`Rest` and `±15m` controls in one compact row, and `ToastBanner` feedback via `useToast()`.
- Fixed theme, semantics, and accessibility:
  - Replaced all leftover light-theme colors (`border-[#F7F8FA]`, `bg-[#E6E8EC]`, `stroke="#F1F3F6"`, `border-[#0D0E10]`) with `@theme` tokens from `src/index.css`.
  - Converted `NutritionScreen.tsx:790` clickable `<div>` to `<button>` with `min-h-[44px]` touch targets and `aria-label`s on all icon-only/stepper/close buttons.
  - Removed unused `Eye`/`EyeOff` imports and used `BottomSheet`, `Button`, `Card`, `Pill`, `ScreenHeader`, `StatTile`, `EmptyState`, `ErrorBanner`, `ToastBanner`.
  - Honored `stateMode` (`normal`, `loading`, `empty`, `error`) with optional `stateMode` and `onRetryState` props.
- Installed `vitest`, added `"test": "vitest"` to `package.json`, and wrote `src/utils/nutritionEngine.test.ts` (9 passing tests covering `calculateDailyTarget` and `buildDayPlan`, including under-18 rule, low-BMI rule, calorie floors, allergen filtering, Vegan filtering, portion scaling, and slot swapping).
- Fixed a bug uncovered by the allergen test: added an allergen-free Vegan/Vegetarian breakfast (`fm_idli_sambar`) to `src/data/fuelData.ts` and updated `buildDayPlan` fallback in `src/utils/nutritionEngine.ts` to prefer diet/allergen-safe meals.

## Commits
- `85ec493` — `[E] feature: split NutritionScreen into fuel/*, sync store, declutter & fix theme/a11y (audit §3, §5, §6)`
- `4455c49` — `[E] feature: add vitest and nutritionEngine unit tests, fix allergen fallback (audit §6, §8)`

## Verification (`./scripts/verify.ps1 -Wave 1 -Only "NutritionScreen|nutritionEngine|fuelData|\\screens\\fuel\\"`)
- `PASS  tsc -b`
- `PASS  npm run build`
- `PASS  tests` (`src/utils/nutritionEngine.test.ts` — 9/9 passed)
- `PASS  no 'fixed inset-0' modals`
- `PASS  no invalid '/120' opacity`
- `PASS  no leftover light-theme colors`
- `PASS  no 'Just now' startedAt`
- `PASS  localStorage only in storage/store`
- `PASS  ContextTabs.tsx deleted`
- `PASS  no UI file over 600 lines`

## Requests to Other Roles
- **To Wave 2 / App.tsx integrator:** `NutritionScreen` now accepts optional `stateMode?: ScreenStateMode` and `onRetryState?: () => void` props. Wire `stateMode={stateMode}` and `onRetryState={() => setStateMode('normal')}` in `src/App.tsx` at `screen === 'COMMUNITY_TAB'` so the Prototype Inspector state switcher controls Fuel as well.
