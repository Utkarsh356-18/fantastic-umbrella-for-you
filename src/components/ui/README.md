# KINETA UI Primitives (`src/components/ui`)

Shared design-system primitives built on Tailwind v4 `@theme` tokens (`src/index.css`).
All interactive controls enforce `<button>` semantics, `>= 44px` touch targets, visible focus rings, and phone-frame containment (`absolute inset-0` for overlays).

```tsx
import {
  ScreenHeader,
  BottomSheet,
  ModalDialog,
  Card,
  Button,
  Pill,
  EmptyState,
  ErrorBanner,
  StatTile,
  ToastBanner,
  useToast,
  OverflowMenu,
} from '@/components/ui';
```

---

## `ScreenHeader`
Sticky top header with optional back button, subtitle, and right-aligned actions.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — | Screen title (`text-title`). |
| `subtitle` | `string` | — | Optional muted subtitle. |
| `onBack` | `() => void` | — | Renders a 44×44 back `<button>`. |
| `backLabel` | `string` | `'Go back'` | `aria-label` for back button. |
| `leftSlot` | `ReactNode` | — | Custom slot after back button. |
| `rightSlot` | `ReactNode` | — | Right-side action buttons/menus. |
| `sticky` | `boolean` | `true` | Sticks to top of scroll container. |

```tsx
<ScreenHeader
  title="Workout"
  subtitle="Ready to move"
  onBack={goBack}
  rightSlot={<OverflowMenu items={menuItems} />}
/>
```

---

## `BottomSheet` & `ModalDialog`
Containment-safe overlays (`absolute inset-0`) with focus trapping, `Escape` key dismissal, and backdrop-click dismissal.

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controls visibility. |
| `onClose` | `() => void` | — | Called on Esc, close button, or backdrop click. |
| `title` | `string` | — | Header title. |
| `subtitle` | `string` | — | Header subtitle. |
| `ariaLabel` | `string` | `title` | Accessible dialog label. |
| `footer` | `ReactNode` | — | Sticky footer actions. |
| `closeOnBackdrop` | `boolean` | `true` | Close when clicking outside panel. |
| `maxHeightClass` (`BottomSheet`) | `string` | `'max-h-[88%]'` | Max height inside phone frame. |

```tsx
<BottomSheet
  open={open}
  onClose={() => setOpen(false)}
  title="Select Sport"
  footer={<Button fullWidth onClick={save}>Apply</Button>}
>
  {/* sheet body */}
</BottomSheet>
```

---

## `Card`
Surface container with `rounded-2xl` radius and `border-border`.

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'surface' \| 'elevated' \| 'outline'` | `'surface'` | Background/border treatment. |
| `padding` | `'none' \| 'sm' \| 'md'` | `'md'` | Inner padding (`md` = `px-4 py-3.5`). |

```tsx
<Card variant="surface" padding="md">
  <h2 className="text-card font-bold">Quick Record</h2>
</Card>
```

---

## `Button`
Accessible `<button>` with `min-h-[44px]` touch target.

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | Visual style (`primary`/`danger` are `rounded-full`; `secondary`/`ghost` are `rounded-xl`). |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Padding & font size (`lg` = `min-h-[48px]`). |
| `fullWidth` | `boolean` | `false` | Stretches to `w-full`. |
| `leftIcon` / `rightIcon` | `ReactNode` | — | Optional icons. |

```tsx
<Button variant="primary" fullWidth onClick={start}>
  Start Run
</Button>
```

---

## `Pill`
Status badge (`<span>`) when static, or 44px filter chip (`<button>`) when `onClick` is provided.

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `'neutral' \| 'accent' \| 'success' \| 'info' \| 'danger'` | `'neutral'` | Semantic color treatment. |
| `active` | `boolean` | `false` | Solid accent highlight + `aria-pressed`. |
| `onClick` | `() => void` | — | Turns the pill into an interactive 44px `<button>`. |
| `ariaLabel` | `string` | — | Accessible label for interactive pills. |

```tsx
<Pill tone="success">GPS Ready</Pill>
<Pill active={filter === 'week'} onClick={() => setFilter('week')}>Week</Pill>
```

---

## `EmptyState`
Centered placeholder card for empty lists or filtered results.

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `ReactNode` | — | Optional icon in circular badge. |
| `title` | `string` | — | Primary heading. |
| `description` | `string` | — | Supporting copy. |
| `action` | `{ label: string; onClick: () => void }` | — | Optional secondary CTA button. |

```tsx
<EmptyState
  title="No workouts yet"
  description="Record your first session to see trends here."
  action={{ label: 'Start Workout', onClick: onStart }}
/>
```

---

## `ErrorBanner`
Inline `role="alert"` banner using `danger-soft` / `danger-text` tokens.

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — | Optional bold heading. |
| `message` | `string` | — | Error description. |
| `onRetry` | `() => void` | — | Renders a Retry `<Button>`. |
| `retryLabel` | `string` | `'Retry'` | Label for retry button. |
| `onDismiss` | `() => void` | — | Renders a 44×44 dismiss `<button>`. |

```tsx
<ErrorBanner message="GPS signal lost." onRetry={retryGps} />
```

---

## `StatTile`
Compact metric tile with micro uppercase label and tabular-numeral value.

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Micro uppercase label. |
| `value` | `string \| number` | — | Main metric value. |
| `unit` | `string` | — | Optional unit suffix (`km`, `kcal`). |
| `hint` | `string` | — | Optional muted sub-label. |
| `tone` | `'default' \| 'accent' \| 'success' \| 'info'` | `'default'` | Value color. |
| `mono` | `boolean` | `true` | Applies `.font-mono-num`. |

```tsx
<StatTile label="Distance" value="6.4" unit="km" tone="accent" />
```

---

## `ToastBanner` & `useToast`
Single-slot toast notification (`absolute bottom-20 left-4 right-4`) that replaces prior toasts instead of stacking and clears its timeout on unmount.

```tsx
const { toast, showToast, dismissToast } = useToast();

showToast('Workout saved', { tone: 'success', actionLabel: 'View', onAction: openDetail });

<ToastBanner toast={toast} onDismiss={dismissToast} />
```

---

## `OverflowMenu`
44×44 `"..."` trigger button with keyboard-accessible (`Escape` + outside-click) dropdown menu.

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `OverflowMenuItem[]` | — | `{ id, label, icon?, onSelect, danger?, disabled? }`. |
| `ariaLabel` | `string` | `'More actions'` | Trigger button label. |
| `align` | `'left' \| 'right'` | `'right'` | Menu alignment. |

```tsx
<OverflowMenu
  items={[
    { id: 'mute', label: 'Mute sport', onSelect: handleMute },
    { id: 'block', label: 'Block user', onSelect: handleBlock, danger: true },
  ]}
/>
```
