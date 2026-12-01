# Role C Report — Home Tab (`wave1-home`)

## Summary of Changes

1. **Decomposed `HomeScreen.tsx` into `src/screens/home/`**
   - `src/screens/HomeScreen.tsx` (196 lines): thin shell using `ScreenHeader`, `ToastBanner`/`useToast`, `OverflowMenu`, `EmptyState`, `ErrorBanner`, and honoring `stateMode` (`loading`, `empty`, `error`, `normal`). Existing exported prop signatures preserved with optional `stateMode?: ScreenStateMode`.
   - `src/screens/home/types.ts` (209 lines): Home feed types and canonical initial data (`INITIAL_MOMENTS`, `INITIAL_POSTS`) sourced from `usersById` (`src/data/people.ts`).
   - `src/screens/home/useHomeFeed.ts` (175 lines): feed filtering, sorting, kudos, comments, poll voting, and open-loop state.
   - `src/screens/home/TodayStrip.tsx` (127 lines): reads `activities`, `focus`, `selectedSport` from `useActivities()`, `target` and `dayType` from `useNutrition()`, and `streak(activities)` / `sessionsThisWeek(activities)` from `src/store/selectors.ts`. Removed all hardcoded session counts, plan titles, and static fuel strings.
   - `src/screens/home/MomentsRow.tsx` (59 lines): filters by `useBlocks()` (`isBlocked`, `isMuted`) and renders 44px+ accessible 1-tap kudos buttons.
   - `src/screens/home/PostCard.tsx` (567 lines): decluttered collapsed card (author + max 1 meta pill + 1-line title + 1-line summary + primary action + kudos/comment/Do-it-together row). Secondary details (3-stat grid, full exercises, note, "Why am I seeing this?") live behind expand toggle or `OverflowMenu`. `"Do it together"` calls `useSocial().addSession()` directly (removed `localStorage` backdoor and `any[]`). Video post includes a `<video>` element, honors `dataSaver`, and labels preview playback honestly with 3-loop auto-stop. Offline mode (`useUser().offline`) labels queued comments with `"Will post when online"`.
   - `src/screens/home/FeedList.tsx` (98 lines): `Personalized`/`Latest` `Pill` switcher + `PostCard` list + `EmptyState`.
   - `src/screens/home/PostComposer.tsx` (168 lines): uses `<BottomSheet>` (`absolute inset-0`), honors `under18` and `offline` (`"Will post when online"`).
   - `src/screens/home/FeedSettingsSheet.tsx` (135 lines): restores the dead `controlsOpen` modal as `"Feed settings"` inside `<BottomSheet>`, reachable from the header `OverflowMenu`, backed by `useBlocks()` (`unblockUser`, `unmuteUser`, `unmuteSport`).
   - `src/screens/home/HomeTopPopovers.tsx` (67 lines): search bar and capped notifications popover.
   - `src/screens/home/CaughtUp.tsx` (23 lines): calm end-of-feed card using `<Card>` and `<Button>`.

2. **Cleanup & Accessibility**
   - Removed unused imports, `fixed inset-0` modals, direct `localStorage` usage, and clickable `<div>`s.
   - Converted all interactive controls to `<button>` with `min-h-[44px]` touch targets and `aria-label` on icon-only buttons.
   - Replaced all hardcoded hex utilities with `@theme` token classes.

## Verification (`./scripts/verify.ps1 -Wave 1 -Only "HomeScreen|\\screens\\home\\"`)

```text
PASS  tsc -b
PASS  npm run build
PASS  no 'fixed inset-0' modals
PASS  no invalid '/120' opacity
PASS  no leftover light-theme colors
PASS  no 'Just now' startedAt
PASS  localStorage only in storage/store
PASS  ContextTabs.tsx deleted
PASS  no UI file over 600 lines

All checks passed.
```

## Commits

- `921b4f2` `[C] feature: add home types, TodayStrip, MomentsRow, CaughtUp (audit §3, §5)`
- `921b55d` `[C] feature: add decluttered PostCard and FeedList (audit §5, §4)`
- `b8aff53` `[C] feature: add PostComposer and FeedSettingsSheet with BottomSheet (audit §4, §5)`
- `d2bfe29` `[C] feature: refactor HomeScreen into thin shell with store, ui primitives, stateMode (audit §2, §3, §5)`
- `f4b4304` `[C] feature: extract useHomeFeed hook to keep HomeScreen <200 lines (audit §6)`
- `003264a` `[C] feature: extract HomeTopPopovers so HomeScreen is <200 lines (audit §6)`

## Requests to Other Roles

- **App / Merge (`src/App.tsx`)**: `HomeScreen` now accepts an optional `stateMode?: ScreenStateMode` prop. Wire `stateMode={stateMode}` in `App.tsx` if Prototype Inspector state overrides should apply to `HOME_TAB`.
- **Discover (`Role D`)**: `"Do it together"` now dispatches `ADD_SESSION` via `useSocial().addSession()` into `kineta_store_v2` instead of writing `discover_sessions` to `localStorage`. Ensure `DiscoverScreen` reads `sessions` from `useSocial()`.
