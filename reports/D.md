# Role D Report — Discover & Direct Messages

**Branch:** `wave1-discover`
**Worktree:** `D:\sen1\tofu-D`
**Wave:** 1

## Summary of Changes

1. **Decomposed `DiscoverScreen.tsx` (2,310 lines → 141-line thin shell) into `src/screens/discover/`:**
   - `types.ts` (307 lines) — shared types, canonical `usersById` persona mapping, and `todayIsoDate()` helper
   - `useDiscoverState.ts` (444 lines) — state, store hooks (`useUser`, `useSocial`, `useDm`, `useBlocks`), filters, and action handlers
   - `DiscoverBody.tsx` (140 lines) — `stateMode` handling (`loading`/`empty`/`error`) and active space routing
   - `ForYouTab.tsx` (365 lines) — For You feed with true 8-card daily cap across all 4 sections
   - `FriendsTab.tsx` (284 lines) — Friends space (`Weekly Intros`, `Nearby Now`, `Sessions (2–6)`, `Friend Circles`)
   - `CollaborateTab.tsx` (213 lines) — Collaborate space (`Asks & Builders`, `Project Rooms`, `Co-work & Mentors`) using `useUser()` identity
   - `GroupsTab.tsx` (197 lines) — Communities space synced with `useSocial().joinedCommunities`
   - `ChatSheet.tsx` (214 lines) & `PlanItSheet.tsx` (91 lines) — `SayHiSheet`, `ChatSheet`, and `PlanItSheet` synced with `useDm()`
   - `ModerationSheets.tsx` (289 lines) — `FiltersSheet`, `SafetySheet`, `ReportSheet`, `InfoDetailSheet`
   - `CreateModals.tsx` (302 lines) — `CreateSessionSheet`, `CollabRequestSheet`, `CreateRoomSheet`, `CreateCommunitySheet`
   - `DiscoverModals.tsx` (164 lines) — unified modal/sheet host
2. **Store & Cross-Tab Sync (`src/store/` & `src/data/people.ts`):**
   - Migrated `DmScreen.tsx` (329 lines) and `DiscoverScreen` to `useDm()`, `useSocial()`, `useBlocks()`, and `useUser()`.
   - Removed all direct `localStorage` usage from both screens.
   - Blocking a user via `useBlocks().blockUser()` removes their threads, sessions, asks, and cards across Discover and `DmScreen`.
   - Joined communities and sessions sync via `useSocial()`.
3. **Declutter, True 8-Card Cap & Dead Modals:**
   - One visible sub-mode at a time; max one meta pill and one primary CTA per card; secondary details (verification, "why seeing this", health score, guidelines) moved behind an `Info` button + `InfoDetailSheet`.
   - Enforced the true 8-card daily cap across all For You sections (Weekly Intros, Sessions, Communities, Builder Asks) with an ISO-date daily reset.
   - Restored Safety & Verification via header `OverflowMenu` (`"..."`); removed the unreachable `notificationsOpen` panel.
4. **UI Primitives, Containment, Tokens & A11y:**
   - Converted all 10 `fixed inset-0` overlays to `<BottomSheet>` (`absolute inset-0`).
   - Replaced leftover light-theme colors (`divide-[#F1F3F6]`, hardcoded hex) with `@theme` tokens.
   - Ensured `>= 44×44px` touch targets, `<button>` semantics, `aria-label`s, `under18` enforcement, and `stateMode` support.

## Commits

- `a79c5ea` — `[D] feature: migrate DmScreen to useDm, useBlocks, tokens, and UI primitives (audit §3, §5)`
- `b0c26ef` — `[D] feature: decompose DiscoverScreen into src/screens/discover/* with store sync, 8-card cap, BottomSheets, and decluttered cards (audit §3-§6)`

## Verification (`./scripts/verify.ps1 -Wave 1 -Only "DiscoverScreen|DmScreen|\\screens\\discover\\"`)

- `tsc -b`: PASS
- `npm run build`: PASS
- `no 'fixed inset-0' modals`: PASS
- `no invalid '/120' opacity`: PASS
- `no leftover light-theme colors`: PASS
- `no 'Just now' startedAt`: PASS
- `localStorage only in storage/store`: PASS
- `ContextTabs.tsx deleted`: PASS
- `no UI file over 600 lines`: PASS (max: `useDiscoverState.ts` at 444 lines; `DiscoverScreen.tsx` at 141 lines)

## Requests to Other Roles

- **Wave 2 / App.tsx:** `DiscoverScreen` and `DmScreen` now accept an optional `stateMode?: 'default' | 'loading' | 'empty' | 'error'` prop (existing props unchanged). `App.tsx` can pass `stateMode` to both screens during Wave 2 integration so the Prototype Inspector's state override works on Discover & DM.
