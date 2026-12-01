# Role A Report — Workout Tab (`wave1-workout`)

## 1. Summary of Changes
- **S1 Declutter (3 Zones) & Navigation Restored:**
  - `src/screens/WorkoutHomeAndHub.tsx` (reduced from 1,067 → 493 lines) now renders 3 clean zones on `S1`:
    1. **Quick Record** hero card (`Card` + `Button` + `CircularSportCarousel` + `All` sport selector)
    2. **HabitStreakStrip** (`src/screens/workout/HabitStreakStrip.tsx`) fed by `hasWorkoutToday`, `streak`, and `last7Days` selectors from `src/store` (eliminating duplicated `hasWorkoutToday` and hardcoded `M–S` levels `[3,2,1,3,2,2]`)
    3. **Programs** section with segmented control (`Home | Yoga | Strength`) showing one swipe row at a time via `StrengthSwipeDeck` (`category` prop) and a `"See all"` button opening **Guided Hub (`S8`)**.
  - **Focus (`S10`)** is re-exposed via a compact Focus chip in the `S1` and `S8` headers.
  - **Focus Re-ranking:** `rankWorkoutsByFocus` in `WorkoutHomeAndHub.tsx` dynamically re-ranks `workouts` when `focus.category` changes, and workouts saved from Home appear in `S8`.
- **Dark-Mode & Theme Tokens:**
  - `ExerciseAnimation` (`src/components/ExerciseAnimation.tsx`) and `MuscleMapSvg` (`src/components/MuscleMapSvg.tsx`) now default to `dark = true`.
  - Fixed dark-on-dark exercise animations in `GoalDetailScreen` (`src/screens/workout/GoalDetailScreen.tsx`) and `ExerciseDetailSheet` (`src/components/ExerciseDetailSheet.tsx`).
  - Purged all leftover light-theme classes (`bg-[#E6E8EC]`, `divide-[#F1F3F6]`, `bg-orange-50`, `bg-rose-50`, `bg-violet-50`, `bg-teal-50`, `bg-indigo-50`, `bg-slate-100`, `bg-red-50`, etc.) and replaced hardcoded hex colors with `@theme` token classes (`bg-canvas`, `bg-surface`, `bg-elevated`, `bg-active`, `border-border`, `text-ink`, `text-muted`, `bg-accent`, `text-on-accent`, `text-success`, `text-info`, `bg-danger-soft`, `text-danger-text`).
- **`GoalDetailScreen` & `HorizontalCardRow`:**
  - Extracted `programCards.tsx`, `GoalDetailScreen.tsx`, `HabitStreakStrip.tsx`, `CircularSportCarousel.tsx`, `SportSelectorSheet.tsx`, `FocusSheet.tsx`, and `WorkoutDetailScreen.tsx` into `src/screens/workout/` so every UI file is `<= 600` lines.
  - `GoalDetailScreen` resets view state when `goal.id` changes and persists exercise swaps per `goal.id` via `usePersistedState` without creating premature `LoggedActivity` entries on open.
  - `HorizontalCardRow` (`src/components/StrengthSwipeDeck.tsx`) adds desktop left/right arrow `<button>`s (`44×44px`, `aria-label`) and mouse-wheel horizontal scrolling.
  - Converted clickable `<div>` elements in `S8`, `GoalDetailScreen`, and `ExerciseAnimation` to `<button type="button">` with `>= 44px` touch targets and `aria-label`s.
- **Loading / Empty / Error States:**
  - Honored `stateMode` (`loading`, `error`, `empty`) on `S1` Programs, `S2` SportSelectorSheet, `S8` Guided Hub, and `S9` WorkoutDetailScreen using `EmptyState` and `ErrorBanner` from `src/components/ui`.

## 2. Files Modified / Created
| File | Lines | Notes |
|---|---:|---|
| `src/screens/WorkoutHomeAndHub.tsx` | 493 | S1 3-zone layout, S8 Guided Hub, focus re-ranking, re-exports |
| `src/screens/workout/programCards.tsx` | 285 | Extracted `HOME_WORKOUT_CARDS`, `YOGA_CARDS`, `WEIGHT_TRAINING_CARDS` |
| `src/screens/workout/GoalDetailScreen.tsx` | 356 | Extracted `GoalDetailScreen` with persisted swaps per `goal.id` |
| `src/screens/workout/HabitStreakStrip.tsx` | 124 | Store-driven streak & 7-day chain |
| `src/screens/workout/CircularSportCarousel.tsx` | 108 | Extracted sport carousel with `@theme` tokens |
| `src/screens/workout/SportSelectorSheet.tsx` | 158 | `BottomSheet`-based S2 sport selector |
| `src/screens/workout/FocusSheet.tsx` | 158 | `BottomSheet`-based S10 focus sheet |
| `src/screens/workout/WorkoutDetailScreen.tsx` | 231 | `ScreenHeader` + `ToastBanner` S9 detail screen |
| `src/components/StrengthSwipeDeck.tsx` | 148 | `HorizontalCardRow` desktop arrows/wheel + `category` filter + re-exports |
| `src/components/ExerciseDetailSheet.tsx` | 582 | Dark animation default, `divide-border`, `@theme` tokens, 44px targets |
| `src/components/ExerciseAnimation.tsx` | 325 | `dark = true` default, CSS vars, 44px `<button>` controls |
| `src/components/MuscleMapSvg.tsx` | 157 | `dark = true` default, CSS vars |
| `src/components/SportIcon.tsx` | 45 | Unchanged (already clean) |

## 3. Verification Results
Command: `./scripts/verify.ps1 -Wave 1 -Only "WorkoutHomeAndHub|StrengthSwipeDeck|ExerciseDetailSheet|ExerciseAnimation|MuscleMapSvg|SportIcon|\\screens\\workout\\"`
- `PASS  tsc -b`
- `PASS  npm run build`
- `PASS  no 'fixed inset-0' modals`
- `PASS  no invalid '/120' opacity`
- `PASS  no leftover light-theme colors`
- `PASS  no 'Just now' startedAt`
- `PASS  localStorage only in storage/store`
- `PASS  ContextTabs.tsx deleted`
- `PASS  no UI file over 600 lines`

## 4. Commits
- `4f9bdc0` — `[A] feature: dark defaults for ExerciseAnimation & MuscleMapSvg and theme tokens in ExerciseDetailSheet (audit §4, §5)`
- `b49bb9b` — `[A] feature: split StrengthSwipeDeck & GoalDetailScreen with persisted swaps, desktop arrows, and theme tokens (audit §4, §5, §6)`
- `ea96ce1` — `[A] feature: extract HabitStreakStrip, CircularSportCarousel, SportSelectorSheet, FocusSheet, and WorkoutDetailScreen using store selectors & ui primitives (audit §5, §6)`
- `82f081a` — `[A] feature: declutter Workout S1 to 3 zones, re-expose S8 & S10, rank workouts by focus, and honor stateMode (audit §4, §5, §6)`
- `328a603` — `[A] fix: use FOCUS_LABELS[category].label string in WorkoutHomeAndHub header (audit §4)`

## 5. Requests to Other Roles
- None. All exported prop signatures in `WorkoutHomeAndHub.tsx`, `StrengthSwipeDeck.tsx`, `ExerciseDetailSheet.tsx`, `ExerciseAnimation.tsx`, and `MuscleMapSvg.tsx` remain 100% compatible with `src/App.tsx`.
