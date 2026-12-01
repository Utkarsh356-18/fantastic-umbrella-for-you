# KINETA — Senior Staff Engineer & Product Designer Audit

> **Scope:** Read-only architectural, product, and UI/UX audit of `c:\Users\Lenovo\OneDrive\Desktop\SEN` (`kineta-workout-prototype`). All file paths, symbol names, line numbers, library versions, and behavior below are verified directly against the current files on disk.

---

## 1. App Overview

### What the App Does, Target Users, and Core Flows
- **Product:** **KINETA** (`kineta-workout-prototype`) is an interactive mobile-first web prototype combining **workout tracking (GPS + strength)**, **personalized Indian nutrition planning ("Fuel")**, a **calm social activity feed ("Home")**, **activity-based friend/builder/community discovery ("Discover")**, and **athlete progress/identity ("Profile")**.
- **Target Personas (from codebase data):** Endurance runners (Meera), strength lifters & meal-preppers (Rohan), beginners/returners (Priya, Aman), students/home cooks (Sana), and Pune-based athlete-builders (`Utkarsh`, `@utkarsh.pune`).
- **Core User Flows:**
  1. **Quick Record Cardio/Strength:** `Workout (S1)` → `Pre-Start GPS / Route Picker (S3)` → `Live Record + Controls (S4/S5/S6)` → `Review & Save (S7)` → `[Strength Log (S11) if strength]` → `Saved Celebration (SAVED_SCREEN)` → `Activity Detail (S12)` / `Shareables (S13)` or `Nutrition Fuel`.
  2. **Guided Workouts & Programs:** `Workout (S1)` → `StrengthSwipeDeck` (`Home Workout` / `Yoga` / `Weight Training`) → `GoalDetailScreen (GOAL_DETAIL)` → `WorkoutPlayerScreen (WORKOUT_PLAYER)` (20s Get Ready → Work → Rest countdown + Form Demo animations) → `S7` → `SAVED_SCREEN`. Also `Workout (S1)` → `Guided Hub (S8)` → `WorkoutDetail (S9)` → `S4`.
  3. **Nutrition ("Fuel"):** 4-step Onboarding (`Goal → Body → Food/Allergens → Safety & Numbers`) → `Today Fuel Plan` (Mifflin-St Jeor + ISSN deterministic targets, SVG macro plate ring, 4 portion-scaled slots, meal swapper) → `Meal Detail` → `Cook Mode`.
  4. **Social & Discovery:** `Home` (Today strip, Moments row, Personalized/Latest feed, polls, saved workouts, `+ Post` composer, Caught-up stop screen) ↔ `Discover` (4 spaces: For You, Friends + Sessions + Circles, Collaborate + Asks + Project Rooms, Communities + Events) ↔ `DmScreen`.
  5. **Progress & Identity:** `Workout` → `AnalyticsScreen` (`Today / Week / Month`) and `Profile` (`Overview`, `Progress`, `Activities`, `Achievements`, `Fuel`, `People`, `Edit Profile`, `Privacy & Settings`).

### Tech Stack & Styling
| Layer | Package / Version (`package.json`) | Notes |
| --- | --- | --- |
| UI Framework | `react` `^18.3.1`, `react-dom` `^18.3.1` | Functional components + local/persisted hooks; custom `ScreenId` state machine in `src/App.tsx` (no router library). |
| Language | `typescript` `~5.6.2` | Built via `tsc -b && vite build`. |
| Build Tool | `vite` `^6.0.1`, `@vitejs/plugin-react` `^4.3.4` | Single-page bundle; no `React.lazy` code-splitting. |
| Styling | `tailwindcss` `^4.0.0`, `@tailwindcss/vite` `^4.0.0` | Tailwind v4 (`@import "tailwindcss"` in `src/index.css`), Google Fonts `Inter` + `JetBrains Mono` in `index.html`, custom keyframes in `src/index.css:27-89`. |
| Icons | `lucide-react` `^0.460.0` | All UI icons. |
| Backend / API / Testing | **None** | Zero backend API calls, zero test runner/tests, zero global store library. Persistence uses `window.localStorage` (`src/utils/storage.ts`). |

### Repository & `src/` Structure
| Path | Lines | Purpose |
| --- | ---: | --- |
| `index.html` | 18 | HTML shell, Google Fonts (`Inter`, `JetBrains Mono`), root mount. |
| `src/main.tsx` | 9 | React 18 `createRoot` entry point. |
| `src/index.css` | 89 | Tailwind v4 import, `.font-mono-num`, `.no-scrollbar`, CSS keyframe animations for GPS halo & exercise demos. |
| `src/types.ts` | 145 | Core TypeScript types (`ScreenId`, `BottomTab`, `SportType`, `FocusState`, `GuidedWorkout`, `LoggedActivity`, `ActivityExercise`, `BleSensor`). |
| `src/App.tsx` | 958 | Root shell: 390px device frame, custom navigation/history stack, live GPS/elapsed timer, Prototype Inspector, all modal/screen routing. |
| `src/utils/storage.ts` | 43 | `localStorage` JSON helpers (`readStoredJson`, `writeStoredJson`, `usePersistedState`, `clearAllPersistedState`). |
| `src/utils/formatters.ts` | 121 | Duration formatting, strength volume/muscle-score calculation, free-text workout import parser, time-of-day title, focus moderation check. |
| `src/utils/nutritionEngine.ts` | 197 | Deterministic BMR/TDEE/macro target calculator (`calculateDailyTarget`) + slot meal scaler/ranker (`buildDayPlan`). |
| `src/data/mockData.ts` | 311 | Static seed data: 15 `SPORTS`, 3 `ROUTES`, 5 `GUIDED_WORKOUTS`, `EXERCISE_LIBRARY`, 2 `INITIAL_ACTIVITIES`, `MOCK_SENSORS`, `FOCUS_LABELS`. |
| `src/data/fuelData.ts` | 333 | Static Indian meal catalog (`FUEL_MEALS`) with nutrition, diet tags, allergens, ingredients, and cooking steps. |
| `src/components/SportIcon.tsx` | 43 | Maps `sportId` strings to `lucide-react` icons. |
| `src/components/RouteMapSvg.tsx` | 118 | Stylized SVG street/park map, route polyline, optional start/end blur circle, animated GPS dot. |
| `src/components/MuscleMapSvg.tsx` | 130 | Front/back anatomical SVG silhouette coloring muscle groups by workout set intensity. |
| `src/components/ExerciseAnimation.tsx` | 307 | SVG stick-figure animations (`squat`, `pushup`, `pull`, `press`, `plank`, `cardio`, `yoga`) with pause and `1x`/`0.5x` toggle. |
| `src/components/ExerciseDetailSheet.tsx` | 546 | Bottom sheet for exercise form instructions, targeted muscles, and `ReplaceExerciseModal`. |
| `src/components/StrengthSwipeDeck.tsx` | 659 | Horizontal swipe decks (`Home Workout`, `Yoga`, `Weight Training`) + `GoalDetailScreen` hero/sheet & exercise list. |
| `src/screens/HomeScreen.tsx` | 1097 | Home tab: Today strip, Moments row, Personalized/Latest feed, post cards (activity, workout, video, text/poll), Caught-up screen, Post composer. |
| `src/screens/DiscoverScreen.tsx` | 2206 | Discover tab: 4 spaces (`For You`, `Friends`, `Collaborate`, `Groups`), filters, chat, "Plan it" templates, sessions, circles, asks, project rooms, communities, moderation/report modals. |
| `src/screens/WorkoutHomeAndHub.tsx` | 1001 | Workout tab (`S1`), Guided Hub (`S8`), Sport Selector (`S2`), Workout Detail (`S9`), Focus Sheet (`S10`), 7-day habit hook, `CircularSportCarousel`. |
| `src/screens/RecordFlowScreens.tsx` | 985 | Recording flow: Pre-Start (`S3`), Live Record (`S4`), Controls Sheet (`S5`), Paused/Finish (`S6`), Review & Save (`S7`), Saved Celebration (`SAVED_SCREEN`). |
| `src/screens/StrengthAndShareScreens.tsx` | 1255 | Strength Log + Import (`S11`), Activity Detail (`S12`), Shareables Composer (`S13`), active `WorkoutPlayerScreen` (`WORKOUT_PLAYER`). |
| `src/screens/NutritionScreen.tsx` | 1008 | Fuel tab: 4-step onboarding, Training/Rest toggle, SVG macro plate ring, 4 meal cards, Meal Detail, full-screen Cook Mode, Body & Goal editor sheet. |
| `src/screens/ProfileScreen.tsx` | 724 | Profile ("You") tab: Header, 6 sub-tabs (`Overview`, `Progress`, `Activities`, `Achievements`, `Fuel`, `People`), Edit Profile & Privacy/Settings modals. |
| `src/screens/AnalyticsScreen.tsx` | 249 | `Today / Week / Month` KPI grid, minutes bar chart, sport breakdown, matching sessions list. |
| `src/screens/DmScreen.tsx` | 346 | Inbox list with search + 1:1 message thread view with shared workout cards. |
| `src/screens/ContextTabs.tsx` | 160 | **Legacy/orphaned** tab prototypes (`HomeFeedTab`, `ExploreRoutesTab`, `CommunityTab`, `YouProgressTab`) — none imported anywhere. |
| `public/banners/` | 3 `.jpg` | `home-workout.jpg` (593 KB), `weight-training.jpg` (682 KB), `yoga.jpg` (642 KB). |

---

## 2. Screen & Feature Inventory

*(UI Element Counts reflect distinct interactive controls, cards, panels, charts, and modals visible/reachable per screen.)*

| Screen (`ScreenId`) | File & Component | Features Implemented | Reads / Writes | UI Elements (approx.) |
| --- | --- | --- | --- | --- |
| **Root Shell & Inspector** | `src/App.tsx` (`App`) | Status bar clock, offline banner, undo-discard toast, crash recovery modal, 5-tab bottom nav, collapsible Prototype Inspector (state override, scenarios, reset, jump S1–S13). | Reads/writes `selected_sport`, `focus_state`, `guided_workouts`, `logged_activities`, `goal_progress`, `weight_unit`, `scenario_offline`, `scenario_under18`. | ~25 controls (incl. inspector) |
| **Home** (`HOME_TAB`) | `src/screens/HomeScreen.tsx` (`HomeScreen`) | Header (Search, Notifications popover); collapsible **Today** strip (plan, weekly ring copy, fuel brief, open-loop Move/Dismiss); **Moments** row (1-tap kudos); `Personalized`/`Latest` toggle; Feed cards (own activity, friend activity, workout + Save, video w/ captions, text + live poll); `"Why am I seeing this?"`, mute sport, block, kudos, inline comments + presets + "Leave thread", "Do it together"; Caught-up end card; floating `+ Post` composer. | Reads `activities`; persists `home_feed_order`, `home_data_saver`, `home_mute_pr`, `home_muted_sports`, `home_muted_authors`, `home_blocked_authors`, `home_today_collapsed`, `home_open_loop_*`, `home_moments`, `home_posts`. Writes `discover_sessions/space/friends_mode` on "Do it together"; updates `workouts` via callback. | ~38–45 elements across header, strip, 4 moment circles, 4+ cards, 3+ modals |
| **Discover** (`EXPLORE_TAB`) | `src/screens/DiscoverScreen.tsx` (`DiscoverScreen`) | Header (Search, DM button w/ dot); 4 space tabs (`For You`, `Friends`, `Collaborate`, `Groups`); Weekly Intros (`Say hi`, `Not for me`, `Fewer`, `Report`), 8-card daily cap + Caught-up card; Friends modes (`Weekly Intros`, `Nearby Now`, `Sessions 2–6`, `Friend Circles`); Mutual-consent Chat w/ Core Loop strip, Video call toast, `Plan it` modal, post-meet `Showed up`; Collaborate (`Your Builder Profile`, `Asks & Builders` w/ note+scam validation+daily cap, `Project Rooms`, `Co-work & Mentors`); Communities (`Recommended/Health/Interests/Local/My`, health score, >500 Circle nudge, 3 events RSVP, Start Community modal). | Persists 20 `discover_*` keys in `localStorage`; reads `under18`. Calls `onOpenDm`. | ~55+ elements across 4 spaces & 10 modals |
| **Direct Messages** (`DM_SCREEN`) | `src/screens/DmScreen.tsx` (`DmScreen`) | Inbox search, unread counts, thread detail w/ shared workout summary cards, Enter-to-send composer. | Persists `dm_threads` in `localStorage`. | ~12 elements |
| **Workout Home** (`S1`) | `src/screens/WorkoutHomeAndHub.tsx` (`WorkoutHomeScreen` `fullHub=false`) + `StrengthSwipeDeck.tsx` | Header (`Analytics` button); **7-Day Habit Hook** (streak count, 1 Shield, 7-day chain, `"I'm in"` micro-commit); **Quick Record** card (`GPS Ready` status, `All` link, `Start [Sport]`, `CircularSportCarousel`); 3 horizontal swipe rows (`Home Workout`, `Yoga`, `Weight Training`, 12+ cards total). *(Note: `Guided Hub` button on S1 is no longer rendered.)* | Reads `activities`, `selectedSport`, `under18`; persists `workout_today_committed`. | ~32+ elements |
| **Sport Selector** (`S2`) | `WorkoutHomeAndHub.tsx` (`SportSelectorSheet`) | Searchable modal list of 15 sports grouped by `Recent` and category, plus `"Request a sport"` fallback. | Reads `SPORTS`, writes `selectedSport`. | ~20 elements |
| **Focus Sheet** (`S10`) | `WorkoutHomeAndHub.tsx` (`FocusSheet`) | Category selector, details textarea (300 char, safety moderation warning), target date picker (2 yr max), U18 lock. | Reads/writes `focus` (`focus_state`). | ~12 elements |
| **Guided Hub** (`S8`) | `WorkoutHomeAndHub.tsx` (`WorkoutHomeScreen` `fullHub=true`) | **Only reachable via Prototype Inspector `Jump to Screen -> S8`** (no in-app button on `S1`). Difficulty chips, loading/error/empty states, workout cards, inline `"Why?"` disclosure, Focus prompt. | Reads `workouts`, `focus`, `stateMode`. | ~18 elements |
| **Workout Detail** (`S9`) | `WorkoutHomeAndHub.tsx` (`WorkoutDetailScreen`) | Thumbs up/down rating, why banner, `RouteMapSvg`, step list, `Record Now`, `Send to Device (V1.5)`. | Reads `activeWorkoutDetail`, writes `workouts.rating`, starts recording. | ~14 elements |
| **Analytics** (`ANALYTICS_SCREEN`) | `src/screens/AnalyticsScreen.tsx` (`AnalyticsScreen`) | `Today / Week / Month` switcher, 4 KPI cards, Training Minutes bar chart, By Sport breakdown, clickable session rows. | Reads `activities`. | ~18 elements |
| **Goal Detail** (`GOAL_DETAIL`) | `StrengthSwipeDeck.tsx` (`GoalDetailScreen`) + `ExerciseDetailSheet.tsx` | Hero banner image, meta row, Start / Continue (`%`) / Restart CTA (plus sticky scroll CTA), Edit link, exercise rows w/ `ExerciseAnimation`, swap modal (`ReplaceExerciseModal`), form guide (`ExerciseDetailSheet`). | Reads `selectedGoalCard`, `goalProgress`; creates `LoggedActivity` and routes to `WORKOUT_PLAYER` or `S11`. | ~22 elements |
| **Workout Player** (`WORKOUT_PLAYER`) | `StrengthAndShareScreens.tsx` (`WorkoutPlayerScreen`) | Full-screen (hides status bar), Top Back + Title + `Edit`, Total timer, `GET READY`/`REST` 2s splash, `ExerciseAnimation`, 20s Get Ready / Rest countdown (`+25s`, `Skip`), Prev / Play-Pause / Complete-Set transport, Next jump, tap/hold `Finish` sheet w/ `<60s` check & discard confirm. | Reads `activeActivity`, `goalProgress`; writes `goalProgress` on back, routes to `S7` on finish. | ~18 elements |
| **Pre-Start (`S3`) / Live (`S4`/`S5`/`S6`)** | `RecordFlowScreens.tsx` (`PreStartRecordScreen`, `LiveRecordScreen`) | `S3`: GPS pill, route map, route picker sheet, Add Sport, Start Recording, GPS error recovery. `S4`: GPS lost banner, expandable guided steps, map collapse/expand, 48px Elapsed Timer, 4 metric tiles (HR sensor, Pace/Speed, Dist, Elev/Cal), Pause/Resume/Controls/Finish, BLE sensor pairing & 5 toggles (`S5`), Discard confirmation. | Reads `selectedSport`, `selectedRoute`, `sensors`, `elapsedS`, `distanceKm`, `elevGainM`, `stateMode`; toggles `sensors` (volatile). | ~24 elements |
| **Save (`S7`) & Saved (`SAVED_SCREEN`)** | `RecordFlowScreens.tsx` (`SaveActivityScreen`, `SavedSuccessScreen`) | `S7`: Offline banner, Feed Preview card, Title, Effort slider (1–10), Add Photos counter (mock), Privacy pills, collapsible Description / More Privacy (`hideStartEnd`, `hideStats`) / Tags, sticky Save. `SAVED_SCREEN`: Saved card, Share buttons, Copy link, Recovery Fuel next-step CTA → `Nutrition`. | Creates/updates `LoggedActivity` in `logged_activities`. | ~22 elements |
| **Strength Log (`S11`), Detail (`S12`), Share (`S13`)** | `StrengthAndShareScreens.tsx` | `S11`: `kg`/`lb` toggle, accordion exercises, inline weight/reps inputs, Add Set, `Exercise Library` modal, text `Import` parser (`parseStrengthImportText`). `S12`: 6-stat grid, `MuscleMapSvg` or `RouteMapSvg`, set pills or splits. `S13`: 5 visual templates respecting `hideStartEnd`/`hideStats`, Export toast. | Reads/writes `activeActivity.exercises` & `weight_unit`. | ~25 elements across S11–S13 |
| **Nutrition ("Fuel")** (`COMMUNITY_TAB`) | `src/screens/NutritionScreen.tsx` (`NutritionScreen`) | 4-step Onboarding (`Skip to Today` or step-by-step w/ Risk Screener); Header (`Body & Goal`, `Training`/`Rest` toggle, `±15m` stepper); Safety notices; SVG Donut Plate Chart + Daily Brief + Macro Legend; 4 Meal Slots (`Swap`, `Mark eaten`, `Recipe →`); Meal Detail + Cook Mode (step-by-step); Body & Goal sheet. | Reads `activities[0]?.elapsedS` (initial default only); persists 6 `nutrition_*` keys. | ~30 elements across Today + modals |
| **Profile ("You")** (`YOU_TAB`) | `src/screens/ProfileScreen.tsx` (`ProfileScreen`) | Header (`@utkarsh.pune`, Edit, Share toast, Settings, identity, counts, 6 sub-tabs); `Overview` (This Week bar, Milestone, Story Insight, 28-day heatmap); `Progress` (1W–1Y chart, Weekly Rhythm + Rest Week, Pauseable Goal); `Activities` (search + sport chips); `Achievements` (Segment opt-in + 4 trophies); `Fuel` (static story + Jump to Fuel); `People` (Clubs + Friends Mute/Block); Edit Profile & Settings modals. | Reads `activities`; persists 14 `profile_*` keys; navigates to `S12` or `COMMUNITY_TAB`. | ~40 elements across 6 sub-tabs & 2 modals |

---

## 3. State & Data Flow

### Where State Lives
- **Global/Lifted App State (`src/App.tsx`):** Navigation (`bottomTab`, `screen`, `history`), scenario flags (`offline`, `under18`), domain state (`selectedSport`, `focus`, `workouts`, `activities`, `goalProgress`, `weightUnit`) persisted via `usePersistedState` (`kineta_v1_*` in `localStorage`), plus volatile live recording state (`isRecording`, `isPaused`, `recordingOrigin`, `elapsedS`, `distanceKm`, `elevGainM`, `sensors`).
- **Tab-Local + Persisted `localStorage` State:** `HomeScreen`, `DiscoverScreen`, `NutritionScreen`, `ProfileScreen`, `WorkoutHomeAndHub`, and `DmScreen` each manage isolated slices in `localStorage` under separate prefixes (`home_*`, `discover_*`, `nutrition_*`, `profile_*`, `dm_*`, `workout_*`).
- **Cross-Tab Storage Backdoor (`HomeScreen.tsx:933-944`):** `"Do it together"` bypasses React props and directly mutates `localStorage` keys `'discover_sessions'`, `'discover_space'`, and `'discover_friends_mode'` before switching tabs.
- **No URL State, No React Context, No Backend/API Calls.** (All "SQLite", "WhatsApp", "Export", and "Video Call" references in UI copy are simulated.)

### Data Flow Map
```text
Workout Start (S1 / S8 / S9 / GOAL_DETAIL)
  ├── Quick Record: S1/S3 -> startLiveRecording() -> App.tsx 1s interval -> S4/S5/S6 -> S7 -> handleSaveActivity()
  │     ├── If strength -> S11 (add/edit sets) -> SAVED_SCREEN
  │     └── If cardio   -> SAVED_SCREEN -> S12 / S13 / Fuel tab
  └── Strength Player: GOAL_DETAIL -> creates LoggedActivity immediately -> WORKOUT_PLAYER -> onFinish() -> S7 -> handleSaveActivity('player') -> SAVED_SCREEN

Home "Save this workout" -> onSaveGuidedWorkout(w) -> App.tsx `workouts` state -> Workout S8 (unreachable from S1)
Home "Do it together"    -> direct localStorage write (`discover_sessions`) -> switchRootTab('Discover') -> Discover reads on mount
Nutrition Onboarding/Edits -> NutritionScreen `nutrition_profile` -> calculateDailyTarget() & buildDayPlan() -> local render only
```

### Duplicated State (Same Data Stored in Multiple Places)
1. **Blocked / Muted Users (4 separate copies):**
   - `HomeScreen.tsx:266-267` (`home_muted_authors`, `home_blocked_authors`)
   - `DiscoverScreen.tsx:490` (`discover_blocked`)
   - `ProfileScreen.tsx:108` (`profile_blocked_users`)
   - *(DmScreen has none — blocked users stay chat-active.)*
2. **User Identity & Location (3 separate copies):**
   - `ProfileScreen.tsx:80-83` (`Utkarsh`, `Pune`, `142 Followers`)
   - `DiscoverScreen.tsx:1487` (`You`, hardcoded `Pune`, builder profile string `"Stage: Early · 4 hrs/wk"`)
   - `NutritionScreen.tsx:36-46` (`sex`, `age`, `heightCm`, `weightKg`, `goal`, `diet`)
3. **Personas / Friends Social Graph (4 incompatible arrays):**
   - `HomeScreen.tsx:100-238` (`Meera K.`, `Rohan S.`, `Priya`, `Sana M.`, `Coach Vikram`)
   - `DiscoverScreen.tsx:113-455` (`Meera`, `Rohan`, `Priya`, `Sana`, `Aman`, `Neha`)
   - `DmScreen.tsx:34-113` (`Aarav Mehta`, `Coach Priya`, `Rohan Verma`)
   - `ProfileScreen.tsx:632-633` (`Meera Kulkarni`, `Aarav Mehta`)
4. **Weekly Goals, Streaks & Activity Charts (4 disconnected representations):**
   - `WorkoutHomeAndHub.tsx:117-126` (`6-Day Streak` + hardcoded `M–S` levels `[3,2,1,3,2,2]`)
   - `HomeScreen.tsx:528,608,617` (hardcoded `"2 of 3 sessions · 4-wk rhythm"`, `"Evening Upper & Core (25 min)"`, `"Fuel brief: 25g protein + slow carbs 90m prior"`)
   - `ProfileScreen.tsx:40-43,92-94,114-119` (`HEATMAP_DAYS` static array, `weeklyGoalKm`, hardcoded `chartData`)
   - `AnalyticsScreen.tsx:62-84` (hardcoded `Mon–Fri` minutes `[32, 45, 0, 38, 25]`)
5. **Under-18 Status (2 disconnected flags):**
   - `App.tsx:135` (`scenario_under18`) vs `NutritionScreen.tsx:38` (`profile.age = 28`).
6. **Saved / Planned Workouts:**
   - `App.tsx:109` (`GUIDED_WORKOUTS` / `workouts`) vs `StrengthSwipeDeck.tsx:47-298` (`HOME_WORKOUT_CARDS`, `YOGA_CARDS`, `WEIGHT_TRAINING_CARDS`).

### Broken Sync (Features That Fail to React to Each Other)
1. **Home "Save this workout" → Workout Tab:** Saving a workout on `HomeScreen.tsx:802-826` pushes into `App.tsx`'s `workouts` (`S8` Guided Hub), **but `S8` has no entry button on `S1`**, so saved workouts never appear in `S1` or `StrengthSwipeDeck`.
2. **Blocking a User Anywhere:** Blocking `Meera` or `Rohan` in `DiscoverScreen` (`discover_blocked`), `HomeScreen` (`home_blocked_authors`), or `ProfileScreen` (`profile_blocked_users`) never hides them in the other tabs or `DmScreen`.
3. **Discover Chat → `DmScreen` Inbox:** Accepting/starting a chat in `DiscoverScreen.tsx:605-626` appends to `discover_chats` (modal inside Discover), completely separate from `DmScreen.tsx`'s `dm_threads`, even though the Discover header DM icon opens `DmScreen`.
4. **Nutrition `sessionMinutes` vs Newly Logged Workouts:** `NutritionScreen.tsx:32-34,45` computes `latestMins` **only once** as the default initial value of `usePersistedState('nutrition_profile', ...)`. Logging a new 90-min run never updates `nutrition_profile.sessionMinutes`, and `HomeScreen`'s Fuel brief never reflects `NutritionScreen`'s `target` or `dayType`.
5. **Under-18 Toggle → Nutrition Safety Rule:** Turning on `Under-18: ON` in `App.tsx` disables Guided Workouts in `WorkoutHomeAndHub` and adult matching in `DiscoverScreen`, **but does NOT trigger `NutritionScreen`'s `age < 18` deficit lock** (`nutritionEngine.ts:85`), because `NutritionScreen` reads only `profile.age` (28).
6. **Profile `People` Joined Clubs ↔ Discover `Communities`:** Joining `"Morning Runners Club"` or `"Pune Sunrise Runners"` in one screen has zero effect on the other.
7. **Profile `28-Day Activity Map` & `Weekly Rhythm` ↔ Logged Activities:** Completing workouts updates `activities.length` and `totalDistKm`, but `HEATMAP_DAYS` day 28 (`ProfileScreen.tsx:40-43,313`) and `"4 weeks"` (`ProfileScreen.tsx:401`) are static literals.
8. **Offline Mode Flag (`App.tsx:134`) vs Home/Discover/Dm Actions:** Toggling `Offline: ON` only marks new `LoggedActivity` items `pendingUpload`; Home posts, comments, polls, Discover chats, and DMs succeed silently with no offline queue/warning.
9. **Workout `FocusSheet` (`S10`) Save → Guided Workouts & Workout Home:** Saving `FocusSheet` updates `focus` state, **but the `Focus Strip` was removed from `S1`, `FocusSheet` is unreachable from normal UI**, and `workouts` never re-rank or filter when `focus.category` changes.

### Missing States, Stale Data & Race Conditions
- **Missing Loading/Error/Empty States:** Only `WorkoutHomeAndHub` (`S8`), `WorkoutDetailScreen` (`S9`), `PreStartRecordScreen` (`S3`), `LiveRecordScreen` (`S5`), and `StrengthLogScreen` (`S11`) implement `stateMode` overrides. `HomeScreen`, `DiscoverScreen`, `NutritionScreen`, `ProfileScreen`, `AnalyticsScreen`, and `DmScreen` ignore `stateMode` completely.
- **Toast Timer Leak & Overlap (`HomeScreen.tsx:287-289`, `DiscoverScreen.tsx:536-539`):** Uncleaned `setTimeout` calls can overwrite newer toasts prematurely or fire after unmount.
- **Fragile `localStorage` Coupling:** `HomeScreen` writes `discover_sessions` directly to `localStorage` without an event/subscription; it only works today because `DiscoverScreen` unmounts when inactive.

### API Calls
- **Not applicable:** No `fetch`, Axios, GraphQL, or WebSocket client exists anywhere in the repository; all data is local mock state and `localStorage`.

---

## 4. Bugs & Broken Behavior

| Severity | File & Line | Exact Bug / Broken Behavior |
| --- | --- | --- |
| **Critical** | `src/App.tsx:230,561,592,617` vs `src/screens/AnalyticsScreen.tsx:26-39,77` | **Non-parseable `startedAt` strings & wrong analytics math:** New activities store `startedAt: 'Just now'` instead of ISO timestamps. In `AnalyticsScreen.tsx:30-37`, `'Week'` only matches `'Just now'`, `'today'`, `'yesterday'`, or `'Nov'` — any real date in **December** fails `'Week'`. `chartBars` (`lines 70-78`) hardcodes Mon–Fri (`32, 45, 0, 38, 25`) and uses `totalSeconds/60 - 90` on Sat instead of aggregating actual session dates. |
| **Critical** | `src/screens/WorkoutHomeAndHub.tsx:142-323` & `src/App.tsx:434-466` | **Guided Hub (`S8`), Workout Detail (`S9`), Focus Sheet (`S10`), and Home Saved Workouts are orphaned/unreachable:** `WorkoutHomeAndHub.tsx` hides `S8` behind `fullHub === true`, and `onOpenHub` (`App.tsx:449`) + `onOpenFocusSheet` (`App.tsx:444`) are never called on `S1`. Users cannot reach `S8`, `S9`, `S10`, or workouts saved from Home without opening the dev Prototype Inspector. |
| **Critical** | `src/components/StrengthSwipeDeck.tsx:583` & `src/components/ExerciseDetailSheet.tsx:331` | **Invisible dark-on-dark exercise animations:** `<ExerciseAnimation exerciseName={ex.name} size="sm" />` omits the `dark` prop on `bg-[#16171B]` cards, rendering stick figures in `#0D0E10` (near-black on near-black). |
| **High** | `src/screens/HomeScreen.tsx:1032-1076` & `src/screens/DiscoverScreen.tsx:808-830,1949-2075` | **Unreachable Dead Modals / Features:** `HomeScreen` still renders `controlsOpen` modal (`dataSaver`, `mutePrBadges`, `Reset mutedSports`, `Unblock`) even though its header trigger button was removed (`lines 452-474`). Likewise, `DiscoverScreen` retains `safetyOpen` modal (`lines 2039-2075`) and `notificationsOpen` panel (`lines 808-830`) with zero UI triggers. |
| **High** | `src/screens/RecordFlowScreens.tsx:397` & `312` | **Invalid Tailwind CSS class breaks styling:** `bg-[#F0A31A]/120/20` (`line 397`) and `bg-[#F0A31A]/120` (`line 312`) are invalid opacity modifiers (`/120`), causing Tailwind v4 to emit no background color for the GPS Lost banner and `PAUSED` pill. |
| **High** | `src/screens/RecordFlowScreens.tsx:357` | **Low-contrast invisible active step text:** Active guided step row uses `bg-[#F0A31A]/20 text-[#0D0E10]` inside `bg-[#16171B]`, yielding dark text on a dark gold/charcoal background. |
| **High** | `src/App.tsx:244,251-285` | **Canceling `S11` Strength Log leaves empty phantom activity:** Saving a Quick-Record `Weight Training` session prepends `newAct` (`exercises: []`) and opens `S11`; tapping `Back` (`App.tsx:737`, routes to `S12`) leaves an empty 0-exercise activity in `activities`. |
| **High** | `src/App.tsx:561-633` | **Opening `GoalDetailScreen` (`GOAL_DETAIL`) pollutes `activities` BEFORE starting/finishing:** Clicking `"Start"`, `"Restart"`, or `"Edit"` on `GoalDetailScreen` immediately prepends a completed `elapsedS: 2700, calories: 310` `LoggedActivity` to `activities` (`lines 574, 605, 630`). Backing out without finishing leaves a bogus 45-min completed workout in `activities`, inflates Profile counts, and falsely marks `hasWorkoutToday` complete. |
| **High** | `src/screens/StrengthAndShareScreens.tsx:1080-1120` vs `1156-1162` | **Workout Player `Play/Pause` & Finish hold paradox:** Pressing Play (`lines 1156-1162`) during `phase === 'ready'` starts the 20s `"GET READY"` countdown AND simultaneously sets `running = true`, counting Total workout time during Get Ready. Additionally, a brief tap on Finish (`lines 1235-1237`) opens `Finish` immediately, bypassing press-and-hold safety. |
| **High** | `src/screens/HomeScreen.tsx:1034,1080` & `src/screens/DiscoverScreen.tsx:1671,1699,1879,1950,2040,2079,2131,2184,2227,2277` | **Modals escape the 390px phone frame:** Home and Discover modals use `fixed inset-0` instead of `absolute inset-0`, breaking out across the entire desktop browser window. |
| **High** | `src/screens/DiscoverScreen.tsx:850-950` | **8-Card Daily Cap only hides `Weekly Intros`:** PRD states *"After eight cards in a day, an 'all caught up' screen replaces more cards."* `DiscoverScreen` only hides `Weekly Intros` (`line 850`), leaving Sessions, Communities, and Builder Asks visible above the Caught-up card, and `cardsSeenToday` has no daily reset. |
| **Medium** | `src/components/StrengthSwipeDeck.tsx:388` | **Stale `exercises` state in `GoalDetailScreen`:** `useState(goal.exercises)` never resets if `goal.id` changes while mounted, and exercise replacements live only in volatile local state (lost on Back). |
| **Medium** | `src/screens/StrengthAndShareScreens.tsx:65` | **Stale `exercises` state in `StrengthLogScreen` (`S11`):** `useState(activity.exercises ?? [])` is not keyed by `activity.id`, and edits/imports are discarded if Back is tapped before Save Log. |
| **Medium** | `src/screens/RecordFlowScreens.tsx:800-807`, `StrengthAndShareScreens.tsx:829-844`, `WorkoutHomeAndHub.tsx:802-811` | **Simulated stub buttons:** `Add Photos` only increments a counter; `Export Image / Share to Feed`, `WhatsApp`, and `Send to Device (V1.5)` only flip toast booleans; `LiveRecordScreen` toggles (`audioCues`, `autoPause`, `offRouteAlert`, `keepScreenOn`) have no runtime effect. |
| **Medium** | `src/screens/HomeScreen.tsx:813-845` | **Video Post ignores `dataSaver` and lacks playback/loop logic:** Tapping Play only toggles text `'Playing (Muted · Captions On)'` without a `<video>` element or 3-loop auto-stop. |
| **Low** | Multiple screens (`HomeScreen.tsx`, `NutritionScreen.tsx`, `DiscoverScreen.tsx`) | **Unused imports & orphaned variables:** e.g., `SlidersHorizontal`, `Flame`, `ShieldCheck`, `Flag`, `EyeOff`, `Lock`, `Dumbbell`, `Utensils`, `Clock` in `HomeScreen.tsx`; `Eye`/`EyeOff` in `NutritionScreen.tsx`; `Calendar`, `Compass`, `ChevronRight`, `ShieldCheck`, `Bell` in `DiscoverScreen.tsx` (unflagged only because `noUnusedLocals` is off). |

---

## 5. UI/UX Problems

### 1. Visual Theme Corruption (Incomplete Dark-Mode Conversion)
A bulk migration to Obsidian & Gold (`#0D0E10`, `#16171B`, `#2A2B31`, `#ECE7DF`, `#F0A31A`) left **dozens of bright white/light-theme tokens** inside dark screens:
- **White dividers & borders on dark cards:** `divide-[#F1F3F6]` (`ExerciseDetailSheet.tsx:322`, `StrengthSwipeDeck.tsx:575`, `DmScreen.tsx:314`, `RecordFlowScreens.tsx:833`), `border-[#F7F8FA]` (`NutritionScreen.tsx:210`), `border-[#EEF1F5]` (`StrengthAndShareScreens.tsx:624`), `border-[#0D0E10]` active pill borders that disappear on dark backgrounds.
- **Bright light-gray / pastel chips on dark surfaces:** `bg-orange-50`, `bg-rose-50`, `bg-violet-50` (`StrengthSwipeDeck.tsx:96,116,136,191,242,290`), `bg-[#E6E8EC]` (`WorkoutHomeAndHub.tsx:354-357,808,1049`, `NutritionScreen.tsx:283`), `bg-red-50` (`WorkoutHomeAndHub.tsx:684`), `bg-amber-100` (`StrengthAndShareScreens.tsx:228,532`, `ContextTabs.tsx:53`).
- **`index.html:14` still sets light body colors:** `<body class="bg-[#ECEEF2] text-[#0F1419] ...">`.
- **Broken SVG contrast:** `RouteMapSvg.tsx:25,85,110` draws bright `#FFFFFF` roads and strokes on `#1F2025` dark map; `MuscleMapSvg.tsx:21,84` defaults to `#F1F3F6` light body when `dark` prop is omitted.

### 2. Overcrowded Screens & Weak Hierarchy
- **Discover (`2,206` lines):** 4 top spaces × multiple sub-modes (`14` views) + 10 modals in one file, stacking repeated pills (`area`, `showed up`, `verification`, `why seeing this`, `weekly ritual`, `health score`, `guidelines`, `3 upcoming events`) that visually compete with primary CTAs (`Say hi` / `Join`).
- **Home Feed:** Single feed cards stack up to 6 distinct vertical blocks (author + privacy + info/block + title/note + PR badge + 3-stat grid + exercises/video/poll + kudos line + 3 action buttons + comments), exceeding half the 820px viewport height per post.
- **Workout (`S1`):** Stacks 5 major sections on entry (`Header` + `7-Day Streak Card` + `Quick Record Card` + `CircularSportCarousel` + `3 Horizontal Swipe Decks`) while hiding `Guided Hub (S8)` completely.

### 3. Design & Interaction Inconsistencies
- **Button Radius Chaos:** `rounded-full` pills (`GoalDetail`, `SaveActivity`, `Nutrition`, `Analytics` switchers) vs `rounded-xl` (`Discover` CTAs, `WorkoutDetail`) vs `rounded-2xl` (`Start [Sport]` on `S1`).
- **Modal Containment Mismatch:** `absolute inset-0` (inside 390px phone) vs `fixed inset-0` (desktop full-screen overlay in `HomeScreen` and `DiscoverScreen`).
- **Redundant Functional Surfaces:** Workout analytics live in two separate places with conflicting charts (`AnalyticsScreen` vs `ProfileScreen > Progress`), and 1:1 messaging is split between `DiscoverScreen` chat modal and `DmScreen`.

### 4. Accessibility & Touch Targets
- **Undersized Touch Targets (<44×44px):** `ProfileScreen.tsx:433-446` (`-`/`+` goal buttons are `24×24px`), `HomeScreen.tsx:704-720`, `DiscoverScreen.tsx:885`, `NutritionScreen.tsx:601-625`, `RecordFlowScreens.tsx:336-346` (`24–32px`).
- **Missing Semantics & Labels:** Clickable `<div>` elements instead of `<button>` (`WorkoutHomeAndHub.tsx:419`, `StrengthSwipeDeck.tsx:578`, `NutritionScreen.tsx:790`, `HomeScreen.tsx:761`, `StrengthAndShareScreens.tsx:218`, `RecordFlowScreens.tsx:322`); missing `aria-label` on icon-only close/delete buttons (`StrengthAndShareScreens.tsx:151,241,310,374`, `NutritionScreen.tsx:98,167,875`); native `<select>`/`<input type="checkbox">` lacking focus-visible and dark-mode styling.

### 5. Responsiveness
- **Hardcoded 390px Phone Frame (`App.tsx:375`):** On mobile screens `<390px` (or shorter `667px` viewports), the fake `8px` bezel + Dynamic Island wastes ~80px of height; on desktop (`1440px+`), 75% of the screen is empty `#0D0E10`.
- **`HorizontalCardRow` (`StrengthSwipeDeck.tsx:315`):** Lacks desktop arrow controls or mouse-wheel horizontal scroll (unlike `CircularSportCarousel`).

### 6. Primary vs. Secondary Feature Prioritization
- **Keep Front-and-Center:** `Workout` Quick Record + 1-tap Guided Programs/Swipe Deck; `Home` Today Plan + Posts + `+ Post`; `Nutrition` Today Plate + 4 Meal Slots; `Discover` Weekly Intros + Sessions (`Plan it`) + Communities.
- **Hide Behind Menus/Drawers/Settings:** Dev Prototype Inspector, verbose `"Why am I seeing this?"` / community moderation walls (collapse behind info icons), duplicate `Analytics` vs `Profile > Progress`, and `Profile > Fuel` stub.

---

## 6. Code Quality

- **Monolithic Files (>300 Lines):** 12 of 18 UI files exceed 300 lines, topped by `DiscoverScreen.tsx` (**2,206 lines**, 33 state hooks), `StrengthAndShareScreens.tsx` (**1,255**), `HomeScreen.tsx` (**1,097**), `NutritionScreen.tsx` (**1,008**), `WorkoutHomeAndHub.tsx` (**1,001**), `RecordFlowScreens.tsx` (**985**), `App.tsx` (**958**), `ProfileScreen.tsx` (**724**), `StrengthSwipeDeck.tsx` (**659**), and `ExerciseDetailSheet.tsx` (**546**).
- **Duplicated Logic & Markup:**
  - Bottom-sheet/modal backdrop JSX duplicated **15+ times** across 6 files.
  - `hasWorkoutToday` logic duplicated in `WorkoutHomeAndHub.tsx:103` and `AnalyticsScreen.tsx:28` (and missing in `ProfileScreen.tsx`).
  - `LoggedActivity` creation object repeated **3 times** in `App.tsx:554-630`.
  - Toast state + `setTimeout` repeated in `HomeScreen`, `DiscoverScreen`, and `ProfileScreen`.
- **Hardcoded Magic Tokens & Strings:** 950+ inline hex utilities instead of CSS variables / Tailwind `@theme` tokens; hardcoded `"Pune"`, `"@utkarsh.pune"`, `"4 weeks"`, `"142 Followers"`.
- **Dead Code & Missing Hygiene:**
  - `src/screens/ContextTabs.tsx` (`160` lines) is completely unused.
  - `any[]` cast in `HomeScreen.tsx:933`; missing shared types for Discover & Nutrition entities in `src/types.ts`.
  - **Zero unit/integration/e2e tests** and **no ESLint/Prettier config**.
- **Performance:**
  - `App.tsx:180` 1-second timer interval re-renders the entire `App` tree every second while recording.
  - Unoptimized banner images (`public/banners/*.jpg` = **1.92 MB total** across 3 files).
  - Single monolithic JS bundle (~497 KB) with zero `React.lazy` tab splitting.

---

## 7. Root Cause Summary

### Top 5 Underlying Reasons the App Feels Crowded & Unsynchronized
1. **Prompt-by-Prompt Feature Accretion Without a Unified Domain Store:** Each tab was authored as a standalone vertical mini-app with its own mock users, streaks, sessions, and blocklists rather than sharing a single normalized state store.
2. **Incomplete Theme Migration (`Light → Obsidian/Gold`):** A late palette conversion changed main container colors without semantic tokens, leaving light-mode borders (`#F1F3F6`), light skeletons (`#E6E8EC`), pastel chips (`bg-orange-50`), dark-on-dark SVGs, and invalid `/120` opacity classes.
3. **Zero Shared UI Primitives:** Without shared `<BottomSheet>`, `<Card>`, `<Button>`, `<Chip>`, or `<Toast>` components, screens duplicated modal/card markup and stacked excessive inline PRD metadata.
4. **Ad-Hoc Navigation & Unreachable Flows:** Header buttons (`Feed Controls`, `Safety`, `Notifications`, `Focus Strip`, `Guided Hub`) were removed without updating downstream state or routes, creating orphaned screens (`S8`, `S10`) and unreachable modals.
5. **Stringly-Typed Timestamps & Static Mock Metrics:** Storing `startedAt: 'Just now'` and hardcoded chart/heatmap arrays broke date math (`AnalyticsScreen`) and prevented logged workouts from updating streaks, heatmaps, Progress charts, or Fuel briefs.

### Architecture vs. Visual Design Attribution
- **Architecture:** Cross-tab state desync (blocks, personas, DMs vs Discover chat, Nutrition age/duration), `localStorage` backdoor writes, orphaned `S8`/`S10`, premature `LoggedActivity` creation on `GoalDetailScreen`, `1s` root timer re-renders, uncleaned toast timeouts, zero tests.
- **Visual Design:** Residual light-mode hex classes & broken `/120` Tailwind tokens, dark-on-dark `<ExerciseAnimation>`, `fixed` vs `absolute` modal breakout, tall card density, inconsistent radii, `<44px` touch targets.

---

## 8. Recommended Fix Plan

### Suggested Design System (Tailwind `@theme` Tokens in `src/index.css`)
- **Color Palette (Obsidian & Warm Gold):**
  - Canvas `#0D0E10` · Surface `#16171B` · Elevated `#1F2025` · Active `#2A2B31` · Border `#2A2B31`
  - Primary Ink `#ECE7DF` · Muted Ink `#A39D93` · Accent `#F0A31A` (hover `#D99114`, ink on accent `#0D0E10`)
  - Semantic: Success `#8DAA91`, Info `#8AA0BD`, Danger `#EF4444` (soft bg `rgba(239,68,68,0.14)`, text `#FCA5A5`)
- **Type Scale:** Display Timer `48px` mono-bold; Screen Title `20px` extrabold; Section Title `15px` bold; Card Title `14px` bold; Body `13px`/`12px`; Micro Label `10.5px` uppercase `tracking-wider`.
- **Spacing & Radii:** Page `16px`, section gap `16px`, card padding `14px`/`16px`; Cards `rounded-2xl`, Inputs/Secondary buttons `rounded-xl`, Primary CTAs & Filter Chips `rounded-full`.
- **Core UI Primitives (`src/components/ui/`):** `ScreenHeader`, `BottomSheet` (`absolute inset-0`), `ModalDialog`, `Card`, `Button`, `Pill`, `EmptyState`, `ErrorBanner`, `ToastBanner`, `StatTile`.

### Suggested State Architecture & Single Source of Truth (`src/store/KinetaContext.tsx`)
Persist one versioned `kineta_store_v2` store via React Context + `useReducer` (or Zustand):
- **`user`:** Identity (`name`, `handle`, `age`, `under18`, `city`, `tagline`, `bio`, `visibility`) + unified `blockedUserIds`, `mutedUserIds`, `mutedSports`.
- **`activities` & `liveSession`:** Always store real ISO `startedAt` strings; compute `hasWorkoutToday`, `heatmap28d`, `analyticsBars`, and `weeklyGoalKm` dynamically from `activities`. Keep the 1s recording timer inside an isolated hook/provider.
- **`workouts` & `goalProgress`:** Shared across `WorkoutHome`, `GuidedHub`, `HomeScreen` ("Save this workout"), and `GoalDetailScreen` (only create a `LoggedActivity` when the user completes/saves, never on open).
- **`nutrition`:** Syncs `age` from `user.under18` and `sessionMinutes` from the latest logged workout; feeds `HomeScreen`'s Today Fuel Brief.
- **`social`:** Canonical `usersById` map + unified `dmThreads` (shared between `Discover` chats and `DmScreen`) + `feedPosts`, `sessions`, `circles`, `communities`, `asks`, `rooms`.

### Phased Fix Plan

| Phase | Tasks | Key Files Affected | Risk | Est. Effort |
| --- | --- | --- | --- | --- |
| **Phase 1: Foundation** | Add Tailwind `@theme` tokens & fix `index.html`; purge all leftover light hex & `/120` classes; delete dead `ContextTabs.tsx`; build `<BottomSheet>` (`absolute inset-0`), `<ToastBanner>`, `<Button>`; unify `KinetaContext` (`usersById`, unified blocks, unified `dmThreads`, real ISO dates). | `index.html`, `src/index.css`, `src/types.ts`, `src/utils/formatters.ts`, `src/utils/storage.ts`, `src/store/*`, delete `ContextTabs.tsx` | Low–Medium | **3–4 days** |
| **Phase 2: Core Workout & Recording** | Re-expose `Guided Hub (S8)` & `Focus (S10)` on `S1`; fix `GoalDetailScreen` phantom activity creation; fix `WorkoutPlayerScreen` Get Ready vs Total timer & press-hold Finish; pass `dark` to `ExerciseAnimation` & `MuscleMapSvg`; isolate 1s timer; unify `Analytics` & `Profile > Progress` calculations. | `App.tsx`, `WorkoutHomeAndHub.tsx`, `StrengthSwipeDeck.tsx`, `ExerciseDetailSheet.tsx`, `RecordFlowScreens.tsx`, `StrengthAndShareScreens.tsx`, `AnalyticsScreen.tsx` | Medium | **3–4 days** |
| **Phase 3: Social, Discovery & Fuel** | Split `DiscoverScreen.tsx` (2,206 lines) and `HomeScreen.tsx` (1,097 lines) into focused sub-views + modal components; remove unreachable dead modals (`controlsOpen`, `safetyOpen`, `notificationsOpen`) or restore triggers; enforce true 8-card stop screen on `For You`; connect `Home` Fuel brief & `Under-18` to `NutritionScreen`; sync `dmThreads` & blocklist. | `HomeScreen.tsx` → `src/screens/home/*`, `DiscoverScreen.tsx` → `src/screens/discover/*`, `NutritionScreen.tsx`, `ProfileScreen.tsx`, `DmScreen.tsx` | Medium–High | **4–5 days** |
| **Phase 4: Polish, A11y, Perf & Tests** | Convert clickable `<div>`s to `<button>`, ensure `>=44px` touch targets, add `aria-label` & focus rings; compress `public/banners/*.jpg` to WebP; add `React.lazy` per root tab; add Vitest tests (`nutritionEngine`, `formatters`, reducers) + Playwright smoke test; add ESLint + `noUnusedLocals: true`. | All screens, `public/banners/*`, `tsconfig.json`, test suite | Low | **2–3 days** |

---

## Top 10 Priorities

1. **Fix broken color/contrast leftovers (`RecordFlowScreens.tsx:312,357,397`, `ExerciseAnimation` missing `dark` in `StrengthSwipeDeck.tsx:583`, and ~25 leftover `#F1F3F6` / `#E6E8EC` / `bg-*-50` classes).**
2. **Switch `HomeScreen` & `DiscoverScreen` modals from `fixed inset-0` to `absolute inset-0`** so every modal stays inside the 390px phone container.
3. **Restore in-app navigation to `Guided Hub (S8)` & `Focus Sheet (S10)`** so Home-saved workouts and Focus customization are reachable without the Prototype Inspector.
4. **Fix `GoalDetailScreen` phantom activity creation (`App.tsx:554-633`) & `startedAt: 'Just now'` date math (`AnalyticsScreen.tsx:26-84`, `WorkoutHomeAndHub.tsx:103`).**
5. **Clean up unreachable dead modals (`controlsOpen` in `HomeScreen`, `safetyOpen`/`notificationsOpen` in `DiscoverScreen`) & delete orphaned `ContextTabs.tsx`.**
6. **Build a single source of truth store (`KinetaContext`)** unifying `usersById`, `blockedUserIds`, `dmThreads`, `activities` → `HEATMAP_DAYS`/streaks, and `nutritionProfile` ← `under18`/`sessionMinutes`.
7. **Fix `WorkoutPlayerScreen` timer & Finish hold behavior (`StrengthAndShareScreens.tsx:1156,1235`)** so `totalElapsedS` pauses during Get Ready and Finish honors press-and-hold.
8. **Decompose `DiscoverScreen.tsx` (2,206 lines), `StrengthAndShareScreens.tsx` (1,255), `HomeScreen.tsx` (1,097), and `NutritionScreen.tsx` (1,008)** using shared `<BottomSheet>`, `<Card>`, and `<ToastBanner>` primitives.
9. **Enforce the true 8-card daily stop screen in `Discover > For You` (`DiscoverScreen.tsx:850`)** and connect `Home` Fuel brief & Video Data-Saver playback logic.
10. **Enable ESLint + `noUnusedLocals`, add Vitest coverage (`nutritionEngine.ts`, `formatters.ts`, store), optimize `public/banners/*.jpg` (1.92 MB → WebP), and fix `<button>` semantics / 44px touch targets.**
