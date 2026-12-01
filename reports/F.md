# Role F — Profile and Analytics Report

## 1. Scope & Owned Files
- `src/screens/AnalyticsScreen.tsx`
- `src/screens/ProfileScreen.tsx`
- `src/screens/profile/types.ts`
- `src/screens/profile/Header.tsx`
- `src/screens/profile/Overview.tsx`
- `src/screens/profile/Progress.tsx`
- `src/screens/profile/Activities.tsx`
- `src/screens/profile/Achievements.tsx`
- `src/screens/profile/FuelSummary.tsx`
- `src/screens/profile/People.tsx`
- `src/screens/profile/EditProfileSheet.tsx`
- `src/screens/profile/SettingsSheet.tsx`

## 2. Summary of Changes
1. **Decomposed `ProfileScreen.tsx` (764 -> 163 lines):** Split into focused sub-modules under `src/screens/profile/` (`Header`, `Overview`, `Progress`, `Activities`, `Achievements`, `FuelSummary`, `People`, `EditProfileSheet`, `SettingsSheet`, `types`).
2. **Store-Backed Identity & Settings (`useUser()`):** Replaced hardcoded `Utkarsh`, `Pune`, `@utkarsh.pune`, `142 Followers`, `98 Following`, and `"4 weeks"` with `useUser()` identity, dynamic initials, real `activities.length` / `sessionsThisWeek` / `streak` counts, and `EditProfileSheet` / `SettingsSheet` using `<BottomSheet>`.
3. **Real Date Selectors in `Overview` & `Progress`:** Replaced static `HEATMAP_DAYS`, `chartData`, and `weeklyGoalKm` with `heatmap28d`, `weeklyMinutes`, `weeklyGoalKm`, `sessionsThisWeek`, and `streak` from `src/store`. Removed the conflicting second chart from `Profile > Progress` and added a `"View analytics"` button.
4. **Rewrote `AnalyticsScreen.tsx` on ISO Dates:** Replaced `'Just now'` / `'Nov'` string matching and hardcoded `Mon–Fri` bars with `migrateLegacyStartedAt`, `sessionsThisWeek`, `weeklyMinutes`, `heatmap28d`, and `formatActivityDate` across `Today`, `Week`, and `Month`.
5. **Unified People, Clubs, Communities & Blocks:** `Profile > People` uses `useSocial().toggleClub`, `useSocial().joinCommunity` (syncing with Discover Communities), canonical `usersById`, and `useBlocks()` (`blockUser` / `unblockUser`) so blocking applies across Home, Discover, and DM. Removed all direct `localStorage` / `usePersistedState` usage.
6. **Live Fuel Summary (`Profile > Fuel`):** Reads `dayType`, `sessionMinutes`, `ageDerivedFromUnder18`, and `target` (`kcal`, `proteinG`, `carbsG`, `fatG`, `safetyNotices`) from `useNutrition()`.
7. **UI Primitives, Accessibility & `stateMode`:** Adopted `@theme` token classes and `src/components/ui` primitives (`ScreenHeader`, `BottomSheet`, `Button`, `Card`, `Pill`, `StatTile`, `EmptyState`, `ErrorBanner`, `ToastBanner`/`useToast`). Enforced `>= 44px` touch targets (including `-`/`+` weekly goal buttons) and added optional `stateMode` / `onRetryState` support to both `ProfileScreen` and `AnalyticsScreen`.

## 3. Verification
Command:
```powershell
./scripts/verify.ps1 -Wave 1 -Only "ProfileScreen|AnalyticsScreen|\\screens\\profile\\"
```
Output:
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

## 4. Commits (`wave1-profile`)
- `b93c297` `[F] feature: rewrite AnalyticsScreen with ISO date selectors and UI primitives (audit §4)`
- `4264ade` `[F] feature: add Profile Header, EditProfileSheet, SettingsSheet using useUser and BottomSheet (audit §3, §5)`
- `f1432c5` `[F] feature: add Profile Overview and Progress with store selectors and 44px touch targets (audit §3, §4, §5)`
- `7d6bc66` `[F] feature: add Profile Activities, Achievements, FuelSummary, and People using store hooks (audit §3, §5)`
- `5effb98` `[F] feature: refactor ProfileScreen into thin shell with stateMode and ToastBanner (audit §5, §6)`

## 5. Requests to Other Roles
- **To Wave 2 / App Integration (`src/App.tsx`):** Pass optional `onOpenAnalytics={() => navigateTo('ANALYTICS_SCREEN')}`, `stateMode={stateMode}`, and `onRetryState={() => setStateMode('normal')}` to `<ProfileScreen />`, and `stateMode={stateMode}` / `onRetryState={() => setStateMode('normal')}` to `<AnalyticsScreen />`.
