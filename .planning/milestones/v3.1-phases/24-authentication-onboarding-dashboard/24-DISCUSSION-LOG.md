# Phase 24: Authentication, Onboarding & Dashboard - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-26
**Phase:** 24-Authentication, Onboarding & Dashboard
**Areas discussed:** Auth form modes & magic link flow, Onboarding stepper flow & store selection, Dashboard card layout & empty states, Primary FAB interaction & action menu

---

## Auth form modes & magic link flow

### Question 1: Mode Switching
| Option | Description | Selected |
|--------|-------------|----------|
| Prominent M3 Tabs (mat-tab-group) | "Password" and "Magic Link" tabs across the top of the 440px card | |
| Mode toggle link below email field | Single form with a text button that toggles password field and CTA | |
| You decide | Select the cleanest MD3 pattern aligned with existing card styles | ✓ |

**User's choice:** You decide (Agent discretion: clean mode toggle / segmented button below email to avoid vertical tab jump).

### Question 2: 6-Character OTP Verification Presentation
| Option | Description | Selected |
|--------|-------------|----------|
| In-place card transition | Card smoothly transitions to "Code sent to [email]", monospace 6-char input, resend timer, "Change email" link | |
| Separate verification step card | Replaces auth card with a distinct verification card and back button | |
| You decide | Choose the most fluid in-card transition | ✓ |

**User's choice:** You decide (Agent discretion: in-place card transition with monospace 6-char input, resend countdown timer, auto-submit on 6th digit, and change email back link).

### Question 3: Sign Up Handling
| Option | Description | Selected |
|--------|-------------|----------|
| Unified card with "Don't have an account? Sign up" toggle | Switches card heading and CTA between Sign In and Create Account (auto-provisions user on verification) | ✓ |
| Magic-link auto-provisioning only | Any valid email entered receives a code; new users are auto-created; password mode is sign-in only | |
| You decide | Implement the most streamlined onboarding-friendly pattern | |

**User's choice:** Unified card with "Don't have an account? Sign up" toggle.

### Question 4: Error Presentation
| Option | Description | Selected |
|--------|-------------|----------|
| Inline M3 error banner inside card + mat-error on inputs | Persistent error alert inside card (error-container background) with shake animation and input focus | ✓ |
| Global MatSnackBar error toast only | Route all auth failure notices through existing SnackbarService queue | |
| You decide | Persistent inline errors for auth failure, toast for network disconnects | |

**User's choice:** Inline M3 error banner inside card + mat-error on inputs.

---

## Onboarding stepper flow & store selection

### Question 1: Onboarding Location
| Option | Description | Selected |
|--------|-------------|----------|
| Isolated distraction-free route (/onboarding) | Clean standalone layout with centered M3 stepper card, branded header, no shell navigation chrome | ✓ |
| In-shell view with disabled navigation | Renders inside normal TopBar and shell, with navigation items disabled or hidden | |
| You decide | Follow the cleanest flow for new user initialization | |

**User's choice:** Isolated distraction-free route (/onboarding).

### Question 2: Household Create vs Join in Step 1
| Option | Description | Selected |
|--------|-------------|----------|
| Two selectable M3 option cards | Two cards ("Create a new household" vs "Join an existing household"); selecting reveals input field | ✓ |
| Segmented button toggle | A mat-button-toggle at top of step switching between Create and Join | |
| You decide | Implement the most intuitive choice pattern | |

**User's choice:** Two selectable M3 option cards.

### Question 3: Favorite Grocery Store Selection in Step 2
| Option | Description | Selected |
|--------|-------------|----------|
| Selectable M3 filter chips (mat-chip-set) | Multi-select chips with store icons and checkmarks for popular banners, search filter, and "Skip for now" | ✓ |
| Visual store card grid | 2 to 3 column grid of elevated cards with store logos and checkmarks | |
| You decide | Choose the most responsive and accessible selection UI | |

**User's choice:** Selectable M3 filter chips (mat-chip-set).

### Question 4: Stepper Completion
| Option | Description | Selected |
|--------|-------------|----------|
| 3-step stepper with Step 3 "All set!" summary & PWA prompt | Confirms household creation, selected stores, optional PWA install/notification prompt, primary "Enter Dashboard" button | ✓ |
| 2-step stepper with immediate completion | Finishes directly after Step 2, setting active household and navigating straight to /dashboard | |
| You decide | Implement the smoothest onboarding conclusion | |

**User's choice:** 3-step stepper with Step 3 "All set!" summary & PWA prompt.

---

## Dashboard card layout & empty states

### Question 1: Desktop vs Mobile Card Arrangement
| Option | Description | Selected |
|--------|-------------|----------|
| Responsive 2x2 grid on desktop, single-column feed on mobile | Two balanced columns on >=600px (Meals & Chores top row; Bills & Groceries bottom row) stacking to vertical stream on <600px | ✓ |
| Asymmetric two-column priority lanes | Left column: high-frequency daily items; Right column: due items | |
| You decide | Select the cleanest balanced responsive layout | |

**User's choice:** Responsive 2x2 grid on desktop, single-column feed on mobile.

### Question 2: Summary Card Header Elements
| Option | Description | Selected |
|--------|-------------|----------|
| Outlined M3 cards with category icon, status chip & "View all" link | Header includes Material Symbol in tonal circle, section title, active count chip, and link to full screen | ✓ |
| Compact card format | Clean header with title only; interaction happens inside preview list or footer action button | |
| You decide | Follow established Hestia card styling | |

**User's choice:** Outlined M3 cards with category icon, status chip & "View all" link.

### Question 3: Zero/Empty State Display
| Option | Description | Selected |
|--------|-------------|----------|
| Calm illustrative empty state with inline action button | Tonal icon, reassuring copy, and actionable button keeping grid balanced | |
| Collapsed mini-status banner | Collapse cards with zero items to a single line item, only expanding cards with active pending tasks | ✓ |
| You decide | Maintain balanced 2x2 grid with reassuring empty states | |

**User's choice:** Collapsed mini-status banner.

### Question 4: Inline Interactivity
| Option | Description | Selected |
|--------|-------------|----------|
| Direct interactive actions in cards | Allow quick completion of chores directly via checkbox (with persistent Undo toast) and check-off of grocery items | ✓ |
| Read-only summary with deep navigation | Tapping any item or section navigates immediately to dedicated feature screen | |
| You decide | Support quick checkbox toggle on chores, navigation on meals and bills | |

**User's choice:** Direct interactive actions in cards.

---

## Primary FAB interaction & action menu

### Question 1: FAB Action Trigger
| Option | Description | Selected |
|--------|-------------|----------|
| Quick Action Bottom Sheet / Speed Dial | Tapping FAB opens an M3 action menu with icons for quick household actions | |
| Single direct action (Quick Add Grocery Item) | FAB directly launches the Add Grocery Item modal/sheet | |
| You decide | Implement the most ergonomic multi-action trigger for DASH-02 | ✓ |

**User's choice:** You decide (Agent discretion: quick action menu trigger).

### Question 2: Responsive Action Menu Presentation
| Option | Description | Selected |
|--------|-------------|----------|
| Responsive menu pattern (MatBottomSheet on mobile, mat-menu on desktop) | Aligns with Phase 23 D-03; fully accessible, keyboard-navigable, and thumb-friendly on mobile | ✓ |
| Floating Speed Dial | Animated vertical expansion of mini-FABs above the main FAB with backdrop overlay | |
| You decide | Use the responsive bottom sheet / menu pattern | |

**User's choice:** Responsive menu pattern (MatBottomSheet on mobile, mat-menu on desktop).

### Question 3: Quick Action Menu Items
| Option | Description | Selected |
|--------|-------------|----------|
| 3 high-frequency actions | "Add Grocery Item" (shopping_cart), "Log Chore" (task_alt), "Plan a Meal" (restaurant) | |
| 4 actions including bills | Add "Record Bill Payment" (receipt_long) alongside the grocery, chore, and meal actions | ✓ |
| You decide | Keep it to the top 3 high-frequency daily household actions | |

**User's choice:** 4 actions including bills.

### Question 4: Visual Form & Scroll Behavior
| Option | Description | Selected |
|--------|-------------|----------|
| Circular primary FAB with 'add' icon; stays fixed without auto-hiding | Reliable, calm touch target elevated at bottom-right adhering to Phase 23 D-12 placement | ✓ |
| Extended FAB on desktop, circular FAB on mobile | Explicit label on desktop (>=600px) and standard circular FAB on mobile (<600px) | |
| You decide | Maintain circular primary FAB with smooth icon transition | |

**User's choice:** Circular primary FAB with 'add' icon; stays fixed without auto-hiding.

---

## the agent's Discretion

- Clean mode switcher below email field for auth mode toggle.
- Fluid in-place card step transition for OTP 6-digit code verification.
- Quick action menu trigger for multi-action FAB support.

## Deferred Ideas

None — discussion remained strictly within the boundaries of Phase 24.
