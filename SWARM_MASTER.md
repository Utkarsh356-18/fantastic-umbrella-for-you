# KINETA SWARM MASTER

> Single source of instructions for fixing the KINETA app with a multi-agent swarm in Antigravity.
> Drop this file in the repo root next to `KINETA_Audit_Report.md`.
> The audit report is the source of truth for WHAT is broken. This file defines HOW to fix it.

---

## 0. HOW TO START (human does this once)

**Project facts (already confirmed):**
- Repo: `https://github.com/Utkarsh356-18/tryin.git` (private) | Branch: `main` | Node: v20 | Location: `D:\dev\tryin`
- Worktrees are created as siblings: `D:\dev\tryin-0a`, `tryin-0b`, `tryin-A` ... `tryin-G`.

**One-time commit of the swarm files** (PowerShell, in `D:\dev\tryin`):
```powershell
# 1. copy these into the repo root / scripts folder first:
#    KINETA_Audit_Report.md, SWARM_MASTER.md, scripts\setup.ps1, scripts\verify.ps1, scripts\merge.ps1
git checkout main
git pull origin main
git add KINETA_Audit_Report.md SWARM_MASTER.md scripts
git commit -m "chore: add swarm master, audit report, automation scripts"
git push origin main
```
Because the repo is private, make sure `git push` works without a password prompt (sign in once via the
browser popup / Git Credential Manager). Agents run git in the same terminal, so they inherit this login.

**Start the swarm:** open `D:\dev\tryin` in Antigravity, start ONE agent (the Orchestrator), and paste:

```
You are the ORCHESTRATOR. Read SWARM_MASTER.md and KINETA_Audit_Report.md completely.
Execute SWARM_MASTER.md from Section 2 onward, autonomously, wave by wave.
Use the scripts in /scripts exactly as the file describes. Maintain SWARM_STATUS.md.
Stop only at the HUMAN GATES. Never skip a verification gate.
If a gate fails, fix it or re-run the responsible role.
```

**Resume after any interruption:** start a new agent and paste the same prompt. The orchestrator reads
`SWARM_STATUS.md` and continues from the last unfinished step.

---

## 1. GLOBAL RULES (apply to every agent, every wave)

```
R1  Read KINETA_Audit_Report.md fully before doing any work.
R2  FILE OWNERSHIP: edit only files in your OWNED FILES list. Never touch another role's files.
    If you need a change elsewhere, write it under "Requests to other roles" in your report.
R3  Do not change existing exported prop signatures. Add new props as OPTIONAL only.
R4  No hardcoded hex colors. Use Tailwind @theme tokens from src/index.css.
R5  Modals/sheets use <BottomSheet> or absolute inset-0 only. Never `fixed inset-0`.
R6  Use only shared primitives from src/components/ui/ and state from src/store/.
    Never touch localStorage outside src/utils/storage.ts.
R7  Work FEATURE BY FEATURE. After each feature: run `npx tsc -b`, fix errors, then commit:
    "[role] feature: what changed (audit §X)".
R8  DECLUTTER: one primary action per card, max one meta pill per card, secondary info goes
    behind an expand, info icon, or overflow menu.
R9  Every interactive element is a <button> (not a clickable div), min 44x44px touch target,
    aria-label on icon-only buttons, visible focus ring.
R10 No fake functionality. If a feature is a stub, label it honestly ("Coming soon" / "Preview").
R11 Launch the app, visit every screen you changed, capture before/after screenshots.
R12 Never run destructive commands outside your own worktree. Never force-push. Never delete
    branches you did not create.
R13 Finish with the FINAL REPORT format in Section 9.
```

---

## 2. ORCHESTRATOR PROTOCOL

### 2.1 State file
Create and maintain `SWARM_STATUS.md` at the repo root. Update it after EVERY step. Format:

```
# SWARM STATUS
Last updated: <ISO time>
Current wave: <0|1|2|done>

| Role | Branch | Worktree | Status | Gate result | Notes |
|------|--------|----------|--------|-------------|-------|
| 0A design   | wave0-design   | ../tryin-0a | todo/running/done/failed | pass/fail | |
| 0B store    | wave0-store    | ../tryin-0b | | | |
| A workout   | wave1-workout  | ../tryin-A  | | | |
| B record    | wave1-record   | ../tryin-B  | | | |
| C home      | wave1-home     | ../tryin-C  | | | |
| D discover  | wave1-discover | ../tryin-D  | | | |
| E fuel      | wave1-fuel     | ../tryin-E  | | | |
| F profile   | wave1-profile  | ../tryin-F  | | | |
| G polish    | wave2-polish   | ../tryin-G  | | | |
| H qa        | (read-only)    | main         | | | |

## Open requests between roles
(list here)

## Decisions log
(list here)
```

### 2.2 Execution mode
Choose automatically:

- **MODE A, PARALLEL (preferred):** If the Agent Manager lets you spawn additional agents, spawn one per role in a wave, each with its own worktree as workspace. Give each its role prompt from Sections 5 to 7 plus Section 1.
- **MODE B, SEQUENTIAL (fallback):** If you cannot spawn agents, perform each role yourself one at a time, each on its own branch in its own worktree, strictly obeying that role's OWNED FILES. Complete and commit a role fully before starting the next.

Write the chosen mode in `SWARM_STATUS.md` decisions log.

### 2.3 Preflight (do first)
1. Run `./scripts/setup.ps1 -Step preflight`. It verifies: not in OneDrive, Node >= 18, required files present,
   on `main`, GitHub reachable (private repo login), working tree clean, `npm install`, baseline
   `tsc` + build pass, and tags `baseline`.
2. If it fails on OneDrive, trigger **HUMAN GATE 0**. If it fails on GitHub login, ask the human to sign in
   (HUMAN GATE 0). If the baseline build is broken, fix the minimal cause on `main`, commit, push, re-run.
3. Create `SWARM_STATUS.md`, commit and push it.

### 2.4 Per-wave loop
For each wave N (0, 1, 2):
1. `./scripts/setup.ps1 -Step waveN` creates the worktrees + branches and runs `npm install` in each.
2. Run the roles (Mode A or B) in their worktrees.
3. Inside each role's worktree run `./scripts/verify.ps1 -Wave N` (Wave 1 roles add their own `-Only` scope from the
   Section 4 table, so they are judged only on files they own). Must pass. If it fails, send the failures
   back to that role and repeat. Max 3 retries, then mark `failed` and trigger **HUMAN GATE 2**.
4. Each role commits and pushes its branch: `git push -u origin <branch>`, and writes `reports/<role>.md` (Section 9).
5. From the MAIN repo root run `./scripts/merge.ps1 -Wave N`. It merges in order, verifies after each merge,
   reverts a merge that fails verification, aborts on conflicts, then tags `waveN-done` and pushes.
6. Update `SWARM_STATUS.md`, handle "Requests to other roles", then proceed to the next wave.

### 2.5 HUMAN GATES (only places to stop and ask)
- **GATE 0:** Project is inside OneDrive. Ask the human to move it to `C:\dev\kineta` and re-open.
- **GATE 1:** After Wave 0 merges. Show the running app summary and ask: "Wave 0 done. Continue to Wave 1?"
- **GATE 2:** A role failed 3 retries or two roles conflict on a decision. Show the problem and options.
- **GATE 3:** After Wave 1 merges. Ask: "Wave 1 done. Continue to Wave 2?"
- **GATE 4:** After Wave 2 and QA. Present the final acceptance report (Section 10).

Never stop anywhere else.

---

## 3. VERIFICATION GATE

The gate is `scripts/verify.ps1` (already in the repo). Do not rewrite it. Usage: `./scripts/verify.ps1 -Wave 0|1|2`.

| Check | Wave 0 | Wave 1 | Wave 2 |
|---|---|---|---|
| `tsc -b` | required | required | required |
| `npm run build` | required | required | required |
| tests (if `test` script exists) | n/a | required | required |
| lint (if `lint` script exists) | n/a | informational | required |
| no `fixed inset-0` outside `components/ui` | info | required | required |
| no `/120` opacity classes | info | required | required |
| no leftover light-theme colors | info | required | required |
| no `startedAt: 'Just now'` | info | required | required |
| `localStorage` only in `utils/storage.ts` and `store/` | info | required | required |
| `ContextTabs.tsx` deleted | info | required | required |
| no UI file over 600 lines | info | required | required |

During Wave 1, each role must clear the greps for ITS OWN files before reporting done. Leftovers in other roles'
files go under "Requests to other roles". The full gate must be clean after the Wave 1 merge.

---

## 4. WORKTREES AND BRANCHES

Created automatically by `./scripts/setup.ps1 -Step waveN` (run from `D:\dev\tryin`).

| Wave | Role | Branch | Worktree |
|---|---|---|---|
| 0 | 0A design | `wave0-design` | `D:\dev\tryin-0a` |
| 0 | 0B store | `wave0-store` | `D:\dev\tryin-0b` |
| 1 | A workout | `wave1-workout` | `D:\dev\tryin-A` |
| 1 | B record | `wave1-record` | `D:\dev\tryin-B` |
| 1 | C home | `wave1-home` | `D:\dev\tryin-C` |
| 1 | D discover | `wave1-discover` | `D:\dev\tryin-D` |
| 1 | E fuel | `wave1-fuel` | `D:\dev\tryin-E` |
| 1 | F profile | `wave1-profile` | `D:\dev\tryin-F` |
| 2 | G polish | `wave2-polish` | `D:\dev\tryin-G` |

Wave 1 worktrees MUST be created only after Wave 0 is merged (the script branches from the current `main`).

**Verify scope per Wave 1 role.** Run `./scripts/verify.ps1 -Wave 1 -Only "<regex>"` with that role's regex:

```
A: WorkoutHomeAndHub|StrengthSwipeDeck|ExerciseDetailSheet|ExerciseAnimation|MuscleMapSvg|SportIcon
B: RecordFlowScreens|StrengthAndShareScreens|RouteMapSvg
C: HomeScreen|\\screens\\home\\
D: DiscoverScreen|DmScreen|\\screens\\discover\\
E: NutritionScreen|nutritionEngine|fuelData|\\screens\\fuel\\
F: ProfileScreen|AnalyticsScreen|\\screens\\profile\\
```

Each role pushes its own branch: `git push -u origin <branch>`. Never push to `main` from a role worktree.

---

## 5. WAVE 0, FOUNDATION (roles 0A and 0B, parallel)

### ROLE 0A: DESIGN SYSTEM
```
OWNED FILES: index.html, src/index.css, src/components/ui/* (new),
             src/screens/ContextTabs.tsx (delete)
DO NOT TOUCH: any other screen/component/store file.

Features, one at a time (commit after each):
1. src/index.css: Tailwind v4 @theme tokens.
   Colors: canvas #0D0E10, surface #16171B, elevated #1F2025, active #2A2B31, border #2A2B31,
   ink #ECE7DF, muted #A39D93, accent #F0A31A (hover #D99114, on-accent #0D0E10),
   success #8DAA91, info #8AA0BD, danger #EF4444 (soft bg rgba(239,68,68,0.14), text #FCA5A5).
   Type scale: timer 48 mono-bold, title 20 extrabold, section 15 bold, card 14 bold,
   body 13/12, micro 10.5 uppercase tracking-wider.
   Radii: cards rounded-2xl, inputs/secondary rounded-xl, primary CTAs + chips rounded-full.
   Spacing: page 16px, section gap 16px, card padding 14/16px.
   Add global focus-visible ring (accent) and dark styling for native select/checkbox/input.
2. index.html: fix body colors to dark tokens (audit §5.1).
3. src/components/ui/: ScreenHeader, BottomSheet (absolute inset-0, focus trap, Esc to close,
   backdrop click closes), ModalDialog, Card, Button (primary/secondary/ghost/danger, min-h 44px),
   Pill, EmptyState, ErrorBanner, StatTile, ToastBanner + useToast hook (clears timeout on
   unmount, replaces rather than stacks toasts), OverflowMenu (the "..." menu).
4. Delete src/screens/ContextTabs.tsx after confirming nothing imports it.
5. src/components/ui/README.md: document every primitive's props with a usage example.
Gate: tsc + build pass.
```

### ROLE 0B: STORE AND APP SHELL
```
OWNED FILES: src/store/* (new), src/types.ts, src/utils/storage.ts, src/utils/formatters.ts,
             src/App.tsx, src/data/mockData.ts
DO NOT TOUCH: src/screens/*, src/components/* (other than imports required by App.tsx).

Build src/store/KinetaContext.tsx (Context + useReducer, single versioned persisted key
kineta_store_v2, with one-time migration from old kineta_v1_* keys). Features, one at a time:
1. user slice: name, handle, age, under18, city, tagline, bio, visibility, blockedUserIds,
   mutedUserIds, mutedSports. One canonical `usersById` merging ALL personas across Home,
   Discover, Dm, Profile (Meera, Rohan, Priya, Sana, Aman, Neha, Coach Vikram, Aarav,
   Coach Priya...) with stable ids. Export in src/data/people.ts.
2. activities slice: real ISO startedAt; migrate legacy 'Just now'/'Yesterday'/'Nov ..' strings.
   Pure selectors in src/store/selectors.ts: hasWorkoutToday, streak, last7Days, heatmap28d,
   weeklyMinutes (Mon-Sun from real dates), weeklyGoalKm, sessionsThisWeek, latestSessionMinutes.
3. dmThreads slice: ONE shared thread list for Discover chat and DmScreen.
4. social slice: sessions, circles, joinedCommunities, joinedClubs, plus actions
   addSession, joinCommunity, blockUser (removes their DM thread + hides everywhere), muteUser.
5. nutrition slice: ageDerivedFromUnder18, sessionMinutes derived from latest activity,
   plus fields for published target/dayType so Home can read the fuel brief.
6. App.tsx fixes:
   - Remove phantom LoggedActivity creation on GoalDetail Start/Restart/Edit (create only on
     player finish/save). (audit §4, App.tsx:554-633)
   - Remove the empty 0-exercise activity when S11 is cancelled (App.tsx:244,251-285,737).
   - Collapse the 3 duplicated LoggedActivity builders into one factory.
   - Isolate the 1s recording timer into its own hook/provider so App stops re-rendering each second.
   - Wrap app in <KinetaProvider>; make offline/under18 scenario flags store-backed.
   - Keep ALL existing props passed to screens working (additive changes only).
7. Export typed hooks: useUser, useActivities, useSocial, useNutrition, useDm, useBlocks.
8. Write src/store/README.md documenting the store shape, actions, and selectors.
Gate: tsc + build pass; app runs; existing screens still render.
```

---

## 6. WAVE 1, TAB ROLES (A to F, parallel)

Each role also follows Section 1. Use `src/components/ui/*` and `src/store/*` (from Wave 0).

### ROLE A: WORKOUT TAB
```
OWNED FILES: src/screens/WorkoutHomeAndHub.tsx, src/components/StrengthSwipeDeck.tsx,
  src/components/ExerciseDetailSheet.tsx, src/components/ExerciseAnimation.tsx,
  src/components/MuscleMapSvg.tsx, src/components/SportIcon.tsx

1. S1 declutter to 3 zones: (a) Quick Record hero card, (b) one compact streak/habit strip fed by
   store selectors (real streak + 7-day chain; remove hardcoded levels [3,2,1,3,2,2]),
   (c) one "Programs" section with a segmented control (Home | Yoga | Strength) showing ONE
   swipe row at a time instead of three stacked rows.
2. Re-expose Guided Hub (S8) via "See all" in Programs; Focus (S10) via a small focus chip in the
   header. Workouts saved from Home appear in S8. Re-rank workouts when focus.category changes.
3. ExerciseAnimation dark-on-dark: make dark the default; fix StrengthSwipeDeck.tsx:583 and
   ExerciseDetailSheet.tsx:331. MuscleMapSvg defaults to dark.
4. Replace all light leftovers with tokens (audit §5.1 lines for these files).
5. GoalDetailScreen: reset exercises when goal.id changes; keep swaps across navigation;
   never create activities on open (use callbacks from App).
6. Replace duplicated hasWorkoutToday with the store selector.
7. HorizontalCardRow: desktop arrow buttons + wheel scroll. Convert clickable divs to buttons.
8. Add loading/empty/error states honoring stateMode where missing.
```

### ROLE B: RECORD AND STRENGTH FLOW
```
OWNED FILES: src/screens/RecordFlowScreens.tsx, src/screens/StrengthAndShareScreens.tsx,
  src/components/RouteMapSvg.tsx

1. RecordFlowScreens: fix invalid classes (lines 312, 397 '/120'), fix active guided step
   contrast (line 357), replace light dividers (line 833), fix touch targets (336-346).
2. RouteMapSvg: make roads/strokes readable on the dark map (lines 25, 85, 110).
3. WorkoutPlayerScreen: total timer must NOT run during Get Ready; Finish requires
   press-and-hold with a visible progress ring; a tap shows a "Hold to finish" hint.
4. S11 Strength Log: key state by activity.id; confirm-before-discard when Back with unsaved edits.
5. S7 Save: collapse Description / More Privacy / Tags into one "More options" accordion;
   Save stays sticky; keep Feed Preview, Title, Effort, Privacy pills visible.
6. S12/S13: honest labeling of stubs (Export, WhatsApp, Copy link, Add Photos, Send to Device,
   live toggles audioCues/autoPause/offRouteAlert/keepScreenOn): either implement or label
   "Preview / Coming soon". No pretend success toasts.
7. aria-labels on icon-only buttons (StrengthAndShareScreens 151, 241, 310, 374); convert
   clickable divs (RecordFlowScreens 322, StrengthAndShareScreens 218).
8. Replace light borders (StrengthAndShareScreens 624) and bg-amber-100 (228, 532).
```

### ROLE C: HOME TAB
```
OWNED FILES: src/screens/HomeScreen.tsx, src/screens/home/* (new)

1. Split into src/screens/home/: TodayStrip, MomentsRow, FeedList, PostCard (activity/workout/
   video/text variants), PostComposer, CaughtUp. HomeScreen.tsx becomes a thin shell (<200 lines).
2. Feed card declutter: collapsed card = author + one-line title + one stat line + kudos/comment/
   share row. The 3-stat grid, exercises, "Why am I seeing this", mute/block go behind expand
   or "..." menu (OverflowMenu). Target: under 40% viewport height per card.
3. Today strip reads plan, streak, weekly sessions, and fuel brief from store/nutrition
   selectors. Remove hardcoded "2 of 3 sessions", "Evening Upper & Core", fuel string.
4. Use canonical usersById and unified blocks/mutes. Remove home_muted_authors/home_blocked_authors.
5. Restore the dead controlsOpen modal as "Feed settings" behind a header "..." menu
   (data saver, mute PR badges, muted sports, unblock list from the store).
6. "Do it together" calls store addSession (no direct localStorage; remove any[] at line 933).
7. Video post: real <video> or a clearly labelled preview; honor dataSaver.
8. Modals -> BottomSheet (fixes fixed inset-0 at 1034, 1080); toasts -> useToast;
   offline flag from the store (show "Will post when online").
9. Remove unused imports (SlidersHorizontal, Flame, ShieldCheck, Flag, EyeOff, Lock, Dumbbell,
   Utensils, Clock if unused). Touch targets at 704-720; clickable div at 761.
```

### ROLE D: DISCOVER AND DM
```
OWNED FILES: src/screens/DiscoverScreen.tsx, src/screens/DmScreen.tsx, src/screens/discover/* (new)

1. Split into src/screens/discover/: ForYou, Friends, Collaborate, Groups, ChatSheet,
   PlanItSheet, ModerationSheets, modals. DiscoverScreen.tsx becomes a thin shell (<250 lines).
2. Declutter: one visible sub-mode at a time; each card has ONE primary CTA and at most one meta
   pill. Move verification, "why seeing this", health score, guidelines behind an info icon/sheet.
3. Enforce the true 8-card daily cap across ALL For You content (Weekly Intros, Sessions,
   Communities, Builder Asks) with a daily reset keyed by ISO date (audit line 850-950).
4. Merge discover_chats into store dmThreads; Discover chat and DmScreen show the same inbox.
   Blocking a user via the store removes their thread and cards everywhere.
5. Joined communities/sessions come from the store so Profile Clubs and Home "Do it together" sync.
6. Dead modals: restore Safety as a header "..." menu item (real safety feature); remove the
   unreachable notificationsOpen panel unless you add a real trigger.
7. Convert every `fixed inset-0` (lines 1671,1699,1879,1950,2040,2079,2131,2184,2227,2277) to
   BottomSheet. Identity from store user (no hardcoded "You"/"Pune"/builder string).
8. Honor under18 and stateMode loading/empty/error states. Touch targets at line 885.
9. Remove unused imports (Calendar, Compass, ChevronRight, ShieldCheck, Bell if unused).
```

### ROLE E: FUEL TAB
```
OWNED FILES: src/screens/NutritionScreen.tsx, src/utils/nutritionEngine.ts,
  src/data/fuelData.ts, src/screens/fuel/* (new), src/utils/nutritionEngine.test.ts (new)

1. Split into src/screens/fuel/: Onboarding, TodayPlan, PlateRing, MealCard, MealDetail,
   CookMode, BodyGoalSheet. NutritionScreen.tsx becomes a thin shell.
2. Sync: age derived from store under18 (must trigger the age<18 deficit lock, nutritionEngine.ts:85);
   sessionMinutes follows the latest logged activity (not a one-time default).
3. Publish target and dayType to the store so Home's fuel brief reads the real plan.
4. Today screen declutter: ring + daily brief on top, 4 meal slots below, safety notices collapsed
   into one dismissible line, Training/Rest and ±15m controls in one compact row.
5. Fix NutritionScreen.tsx:210 and :283 light colors, touch targets 601-625, clickable div 790,
   aria-labels 98/167/875, unused imports (Eye/EyeOff).
6. Add Vitest tests (install vitest if missing, add "test" script) for calculateDailyTarget and
   buildDayPlan, including the under-18 rule, allergens, and portion scaling.
```

### ROLE F: PROFILE AND ANALYTICS
```
OWNED FILES: src/screens/ProfileScreen.tsx, src/screens/AnalyticsScreen.tsx, src/screens/profile/* (new)

1. Split into src/screens/profile/: Header, Overview, Progress, Activities, Achievements,
   FuelSummary, People, EditProfileSheet, SettingsSheet. ProfileScreen.tsx is a thin shell.
2. Identity from store user (remove hardcoded Utkarsh / Pune / 142 Followers / "4 weeks").
3. Replace HEATMAP_DAYS, chartData, weeklyGoalKm (lines 40-43, 92-94, 114-119, 313, 401) with
   store selectors. Completing a workout must visibly update heatmap, weekly rhythm, and counts.
4. AnalyticsScreen: rewrite Today/Week/Month on real ISO dates via the same selectors
   (audit §4 Critical: remove 'Just now' matching and hardcoded Mon-Fri bars). Make it the
   single analytics detail; Profile > Progress shows a summary + "View analytics" link, so
   there are not two conflicting charts.
5. Blocks/mutes/clubs from the store (blocking here blocks everywhere; joining clubs syncs with
   Discover communities). Use canonical usersById for friends list.
6. Profile > Fuel sub-tab reads the real nutrition target/plan (no static story).
7. Touch targets at 433-446 (24px -> 44px), dark native select/checkbox styling, clickable divs,
   Edit Profile / Settings as BottomSheet.
```

---

## 7. WAVE 2, POLISH AND QA (sequential)

### ROLE G: POLISH, A11Y, PERF, TESTS
```
OWNED FILES: all files (runs alone, after Wave 1 is merged).

1. Enable ESLint (flat config, react-hooks plugin) + tsconfig noUnusedLocals/noUnusedParameters;
   fix every finding. Add "lint" script.
2. React.lazy + Suspense per root tab (Home, Discover, Workout, Fuel, Profile) with a skeleton fallback.
3. Convert public/banners/*.jpg to WebP (<250 KB each), update all references.
4. Vitest tests: store reducers, selectors (streak, heatmap28d, weeklyMinutes across month/year
   boundaries), formatters, nutritionEngine. Target: all pass via `npm test`.
5. Playwright smoke test: record a workout -> save -> assert Profile heatmap updates, Analytics
   Week shows it, Fuel session minutes update, Home Today strip updates.
6. Responsive shell: below 430px width remove the fake bezel/Dynamic Island and use full viewport;
   keep the framed phone only on desktop.
7. A11y sweep: remaining clickable divs, missing aria-labels, focus order, contrast >= 4.5:1,
   prefers-reduced-motion for the custom keyframes.
8. Run the verify script with KINETA_WAVE=1. Everything must pass.
```

### ROLE H: VISUAL QA (read-only)
```
Do NOT edit files. Launch the app from main.
At 390px, 768px, and 1440px widths, visit EVERY screen: Home, Discover (all 4 spaces), DM,
Workout S1, S2, S3-S7, Saved, S8-S13, Goal Detail, Workout Player, Analytics, Fuel (onboarding +
today + meal detail + cook mode), Profile (6 sub-tabs + 2 modals), all sheets/modals.
Screenshot each. Check:
- leftover light-theme colors or unreadable contrast
- screens still crowded (> 5 competing elements above the fold)
- modals escaping the phone frame
- console errors/warnings
- the 6 sync scenarios in Section 10
Output a punch list ranked Critical / High / Medium / Low with screen, description, screenshot.
```

---

## 8. MERGE PROCEDURE

Run from the MAIN repo (`D:\dev\tryin`), never from a role worktree:

```powershell
./scripts/merge.ps1 -Wave 0     # wave0-design, then wave0-store
./scripts/merge.ps1 -Wave 1     # workout, record, home, discover, fuel, profile (in that order)
./scripts/merge.ps1 -Wave 2     # polish
```
The script verifies after every merge, reverts a merge that fails verification, aborts on conflicts, tags
`wave<N>-done`, and pushes `main` and the tag.

**Conflict rule:** a conflict means a role broke R2 (file ownership). Do not hand-resolve. Send the role a note
naming the conflicting files, re-run it in its worktree (rebase it on the latest `main` first), then re-run
`merge.ps1`. Only resolve manually if the conflict is in a shared generated file (e.g. `package-lock.json`):
keep both dependency sets and re-run `npm install`.

**After each wave:** update `SWARM_STATUS.md`, then (after Wave 2 only) run `./scripts/setup.ps1 -Step cleanup`
to remove all worktrees.

---

## 9. FINAL REPORT FORMAT (each role must produce `reports/<role>.md`)

```
# Role <X> report
## Features completed (mapped to audit)
- <feature>: audit §<n>, <file:line>: done / partial / not done (why)
## Audit items NOT fixed and why
## Requests to other roles
- To <role>: <file>: <exact change needed>
## Verification
- tsc -b: pass/fail   - build: pass/fail   - lint/tests: pass/fail/NA
- verify.ps1 output (paste)
## Screenshots
- before/after for each changed screen (paths under reports/screens/<role>/)
```

The orchestrator reads all reports, merges the "Requests to other roles" into `SWARM_STATUS.md`, and
assigns them as short follow-up tasks to the owning role before the wave is closed.

---

## 10. FINAL ACCEPTANCE (HUMAN GATE 4)

All must pass. The QA role verifies in the browser; the orchestrator presents results.

1. **Block sync:** block a user on Home -> gone from Discover, DM inbox, and Profile People.
2. **Workout sync:** record and save a workout -> Profile heatmap, Profile rhythm, Analytics Week,
   Home Today strip, Workout S1 streak, and Fuel session minutes all update.
3. **Under-18:** toggle ON -> Nutrition applies the under-18 deficit lock; Discover hides adult matching;
   Guided Workouts disabled.
4. **Chat sync:** start a chat in Discover -> same thread appears in the DM inbox.
5. **No phantom activity:** open a goal workout, press Back without finishing -> `activities`
   count unchanged; cancel S11 with no sets -> no empty activity.
6. **Reachability:** Guided Hub (S8), Focus (S10), Feed settings, and Safety are reachable from normal
   UI without any Prototype Inspector.
7. **Containment:** every modal stays inside the phone frame at 1440px.
8. **Crowding:** Workout S1 shows <= 3 zones; Home post cards < 40% viewport height; Discover shows
   one sub-mode at a time with <= 1 meta pill per card.
9. **Quality:** `scripts/verify.ps1` passes with KINETA_WAVE=2; no UI file > 600 lines; unit tests and
   the Playwright smoke test pass.

Present a summary table of 1-9 as pass/fail with evidence, then ask the human for approval.

---

## 11. RECOVERY PLAYBOOK

| Situation | Action |
|---|---|
| Role edited files outside its list | In its worktree: `git checkout main -- <path>`; restate R2; re-run |
| Role's branch is a mess | `git reset --hard <last-good-commit>` in its worktree, or remove the worktree and recreate from `main` |
| Verify fails after merge | `merge.ps1` already reverts it. Fix in the role's branch, push, re-run `merge.ps1` |
| Agent stopped mid-task | New agent: "Continue role <X> from its last commit. Re-read SWARM_MASTER.md Sections 1 and <role section>." |
| Rate limits / machine slow | Run Wave 1 in batches: A, C, E then B, D, F (Mode A), or use Mode B |
| Contradictory decisions between roles | Orchestrator decides using the audit report, logs it under "Decisions log", then triggers HUMAN GATE 2 only if still unresolved |
| Total disaster | `git checkout main`, `git reset --hard <tag>` (baseline tag `baseline` or `wave0-done` etc.) |

The baseline tag is created by `setup.ps1 -Step preflight`.

---

## 12. DEFINITION OF DONE

The swarm is finished when Section 10 passes, `SWARM_STATUS.md` shows every role `done`,
all worktrees are removed, `main` contains the merged result, and the tags
`wave0-done`, `wave1-done`, `wave2-done` exist.
