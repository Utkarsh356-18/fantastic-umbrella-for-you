# KINETA Store (`src/store/`)

Single source of truth for KINETA's client state, persisted under `kineta_store_v2` in `localStorage` with one-time automatic migration from legacy `kineta_v1_*` keys.

## Architecture

- **`KinetaContext.tsx`**: React `Context + useReducer` store wrapped around `<App />` via `<KinetaProvider>`.
- **`RecordingTimerContext.tsx`**: Isolated 1-second recording timer (`<RecordingTimerProvider>`) split into `RecordingTimerStateContext` and `RecordingTimerActionsContext` so `AppShell` and inactive tabs do not re-render every second during live recording.
- **`selectors.ts`**: Pure date-aware selectors derived from `activities` (ISO `startedAt` timestamps).
- **`../data/people.ts`**: Canonical `usersById` map merging all personas across Home, Discover, DM, and Profile, plus `resolveCanonicalUserId()`.

## Store Shape (`KinetaStoreState`)

| Slice | Fields |
| --- | --- |
| `user` | `id`, `name`, `handle`, `age`, `under18`, `city`, `tagline`, `bio`, `visibility`, `blockedUserIds`, `mutedUserIds`, `mutedSports` |
| `activities` | `LoggedActivity[]` with ISO 8601 `startedAt` |
| `selectedSport` | `SportType` |
| `focus` | `FocusState` (`category`, `details`, `targetDate`) |
| `workouts` | `GuidedWorkout[]` |
| `goalProgress` | `Record<string, GoalProgressEntry>` |
| `weightUnit` | `'kg' \| 'lb'` |
| `offline` | `boolean` |
| `dmThreads` | `DmThread[]` shared between Discover chat and `DmScreen` |
| `social` | `sessions`, `circles`, `joinedCommunities`, `joinedClubs` |
| `nutrition` | `dayType` (`'training' \| 'rest'`), `manualSessionMinutes`, `target` (`kcal`, `proteinG`, `carbsG`, `fatG`, `safetyNotices`) |

## Typed Hooks (`src/store/index.ts`)

- **`useUser()`**: `{ user, offline, under18, updateUser, setUnder18, setOffline }`
- **`useActivities()`**: `{ activities, selectedSport, focus, workouts, goalProgress, weightUnit, setActivities, addActivity, updateActivity, setSelectedSport, setFocus, setWorkouts, setGoalProgress, setWeightUnit }`
- **`useSocial()`**: `{ sessions, circles, joinedCommunities, joinedClubs, usersById, addSession, joinSession, joinCircle, joinCommunity, toggleClub }`
- **`useDm()`**: `{ threads, unreadTotal, sendMessage, markRead, startOrOpenThread }`
- **`useBlocks()`**: `{ blockedUserIds, mutedUserIds, mutedSports, blockUser, unblockUser, muteUser, unmuteUser, muteSport, unmuteSport, isBlocked, isMuted }`
  - `blockUser(idOrName)` resolves canonical IDs, adds to `blockedUserIds`, and removes any matching `dmThreads` entry.
- **`useNutrition()`**: `{ dayType, sessionMinutes, derivedLatestMinutes, ageDerivedFromUnder18, target, setDayType, setSessionMinutes, setTarget }`
  - `ageDerivedFromUnder18` clamps age to `<= 17` when `user.under18` is enabled.
  - `sessionMinutes` defaults to `latestSessionMinutes(activities)` unless manually overridden.
- **`useRecordingTimer()`** / **`useRecordingTimerActions()`**: Subscribe to live 1s ticks only inside `LiveRecordSlot` (`S4`) and `SaveActivitySlot` (`S7`).

## Pure Selectors (`src/store/selectors.ts`)

| Selector | Description |
| --- | --- |
| `hasWorkoutToday(activities, now?)` | `true` if any activity's local calendar date matches today |
| `streak(activities, now?)` | Consecutive active days ending today or yesterday |
| `last7Days(activities, now?)` | Rolling 7-day `DaySummary[]` with `minutes`, `sessions`, `distanceKm`, `level` (`0..3`) |
| `heatmap28d(activities, now?)` | Rolling 28-day `DaySummary[]` for Profile activity map |
| `weeklyMinutes(activities, now?)` | Current calendar week `Mon–Sun` minutes array from real dates |
| `weeklyGoalKm(activities, goalKm?, now?)` | `{ completedKm, goalKm, pct }` for current week |
| `sessionsThisWeek(activities, now?)` | Activities in the current `Mon–Sun` calendar week |
| `latestSessionMinutes(activities, fallback?)` | Duration in minutes (clamped `15..180`) of `activities[0]` |
