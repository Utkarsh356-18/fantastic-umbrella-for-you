# SWARM STATUS
Last updated: 2026-12-01T12:33:00+05:30
Current wave: 0 (merged, awaiting Gate 1)

| Role | Branch | Worktree | Status | Gate result | Notes |
|------|--------|----------|--------|-------------|-------|
| 0A design   | wave0-design   | D:\sen1\tofu-0a | done | pass | `31daa7f`, pushed |
| 0B store    | wave0-store    | D:\sen1\tofu-0b | done | pass | `53356bd`, pushed |
| A workout   | wave1-workout  | D:\sen1\tofu-A  | todo | pending | |
| B record    | wave1-record   | D:\sen1\tofu-B  | todo | pending | |
| C home      | wave1-home     | D:\sen1\tofu-C  | todo | pending | |
| D discover  | wave1-discover | D:\sen1\tofu-D  | todo | pending | |
| E fuel      | wave1-fuel     | D:\sen1\tofu-E  | todo | pending | |
| F profile   | wave1-profile  | D:\sen1\tofu-F  | todo | pending | |
| G polish    | wave2-polish   | D:\sen1\tofu-G  | todo | pending | |
| H qa        | (read-only)    | main            | todo | pending | |

## Open requests between roles
- **0A -> Wave 1 UI roles (A-E):** Use `@theme` token classes (`bg-canvas`, `bg-surface`, `bg-elevated`, `bg-active`, `border-border`, `text-ink`, `text-muted`, `bg-accent`, `text-on-accent`, `text-success`, `text-info`, `bg-danger-soft`, `text-danger-text`) and import shared primitives from `src/components/ui`.
- **0B -> Role A (workout):** `src/screens/WorkoutHomeAndHub.tsx`: Replace local `hasWorkoutToday` and hardcoded `M-S` streak levels with `hasWorkoutToday(activities)`, `streak(activities)`, and `last7Days(activities)` from `src/store`.
- **0B -> Role B (record):** `src/screens/StrengthAndShareScreens.tsx`: Use `formatActivityDate(activity.startedAt)` from `src/utils/formatters.ts` instead of rendering raw ISO strings.
- **0B -> Role C (home):** `src/screens/HomeScreen.tsx`: Read `target`/`dayType` from `useNutrition()`, `blockedUserIds`/`mutedUserIds`/`mutedSports` from `useBlocks()`, and `addSession` from `useSocial()` instead of direct `localStorage` writes.
- **0B -> Role D (discover):** `src/screens/DiscoverScreen.tsx` & `src/screens/DmScreen.tsx`: Migrate to `useDm()`, `useSocial()`, `useBlocks()`, and `usersById` from `src/data/people.ts`.
- **0B -> Role E (fuel):** `src/screens/NutritionScreen.tsx`: Sync `age` from `ageDerivedFromUnder18`, `sessionMinutes` from `useNutrition()`, and publish `target` + `dayType` via `setTarget`/`setDayType`.
- **0B -> Role F (profile):** `src/screens/AnalyticsScreen.tsx` & `src/screens/ProfileScreen.tsx`: Use `heatmap28d`, `weeklyMinutes`, `weeklyGoalKm`, `sessionsThisWeek` from `src/store`, `formatActivityDate(a.startedAt)`, and `useSocial().toggleClub` / `useBlocks()` / `useUser()`.

## Decisions log
- 2026-12-01T12:14:30+05:30: Repo root is `D:\sen1\tofu`. Worktrees are siblings (`D:\sen1\tofu-0a`, `D:\sen1\tofu-0b`, etc.).
- 2026-12-01T12:14:30+05:30: Chosen execution mode: Mode A (Parallel via subagents) for Wave 0 and Wave 1, Mode B / sequential for Wave 2.
- 2026-12-01T12:31:45+05:30: Note on `merge.ps1`: Vite emits a >500kB chunk warning to stderr during `npm run build`, which triggers `NativeCommandError` under `$ErrorActionPreference = "Stop"` in `merge.ps1`. Verified `tsc -b`, `npm run build` (exit 0), and `./scripts/verify.ps1 -Wave 0` directly, then tagged `wave0-done` and pushed `main`.
