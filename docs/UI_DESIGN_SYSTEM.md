# Cipher Clash — UI Design System

> **Owner:** Claude Agent | **Consumers:** Codex (component tests), Gemini (awareness)

---

## Design Philosophy

**Modern spy / intelligence aesthetic.** The app should feel like you're operating inside a high-tech intelligence agency. Dark, dramatic, polished, and premium.

---

## Theme

| Property         | Value                          |
| ---------------- | ------------------------------ |
| Default mode     | Dark                           |
| Style            | Glassmorphism + clean edges    |
| Feel             | Premium, dramatic, minimal     |
| Typography       | Inter or Space Grotesk         |
| Icons            | Lucide React Native            |
| Animations       | Spring-based (Reanimated)      |

---

## Color Palette

### Core Colors

| Token              | Hex       | Usage                        |
| ------------------- | --------- | ---------------------------- |
| `background.dark`   | `#0A0A1A` | App background               |
| `background.light`  | `#F5F5F7` | Light mode background        |
| `surface.dark`      | `#1A1A2E` | Cards, panels, modals        |
| `surface.light`     | `#FFFFFF` | Light mode surfaces          |
| `surface.glass`     | `#1A1A2E80` | Glassmorphism surfaces     |

### Team Colors

| Token              | Hex         | Usage                      |
| ------------------- | ----------- | -------------------------- |
| `teamRed.primary`   | `#FF3B5C`   | Red team cards, badges     |
| `teamRed.glow`      | `#FF3B5C33` | Neon glow effect           |
| `teamRed.surface`   | `#FF3B5C1A` | Red team backgrounds       |
| `teamBlue.primary`  | `#3B82F6`   | Blue team cards, badges    |
| `teamBlue.glow`     | `#3B82F633` | Neon glow effect           |
| `teamBlue.surface`  | `#3B82F61A` | Blue team backgrounds      |

### Card Type Colors

| Card Type  | Unrevealed   | Revealed     |
| ---------- | ------------ | ------------ |
| Red        | `#2A2A3E`    | `#FF3B5C`    |
| Blue       | `#2A2A3E`    | `#3B82F6`    |
| Neutral    | `#2A2A3E`    | `#6B7280`    |
| Assassin   | `#2A2A3E`    | `#1F2937`    |

### Utility Colors

| Token             | Hex       | Usage                       |
| ------------------ | --------- | --------------------------- |
| `accent`           | `#A855F7` | Highlights, CTAs            |
| `success`          | `#10B981` | Correct guess, connected    |
| `warning`          | `#F59E0B` | Timer warning               |
| `error`            | `#EF4444` | Errors, destructive actions |
| `text.primary`     | `#F9FAFB` | Main text                   |
| `text.secondary`   | `#9CA3AF` | Subtle text, labels         |
| `text.muted`       | `#4B5563` | Disabled, placeholder       |
| `border`           | `#374151` | Subtle borders              |

---

## Typography

| Style     | Font           | Size  | Weight   | Line Height |
| --------- | -------------- | ----- | -------- | ----------- |
| H1        | Space Grotesk  | 32px  | Bold     | 40px        |
| H2        | Space Grotesk  | 24px  | SemiBold | 32px        |
| H3        | Space Grotesk  | 20px  | SemiBold | 28px        |
| H4        | Inter          | 16px  | SemiBold | 24px        |
| Body      | Inter          | 14px  | Regular  | 22px        |
| Body SM   | Inter          | 12px  | Regular  | 18px        |
| Caption   | Inter          | 11px  | Medium   | 16px        |
| Button    | Inter          | 14px  | SemiBold | 20px        |
| Card Word | Space Grotesk  | 13px  | Bold     | 16px        |

---

## Spacing Scale

Base unit: 4px

| Token | Value |
| ----- | ----- |
| xs    | 4px   |
| sm    | 8px   |
| md    | 12px  |
| lg    | 16px  |
| xl    | 24px  |
| 2xl   | 32px  |
| 3xl   | 48px  |
| 4xl   | 64px  |

---

## Border Radius

| Token    | Value |
| -------- | ----- |
| sm       | 6px   |
| md       | 10px  |
| lg       | 16px  |
| xl       | 24px  |
| full     | 9999px|

---

## Component Specifications

### Button

Variants: `primary`, `secondary`, `ghost`, `danger`  
Sizes: `sm`, `md`, `lg`

```
Primary:   bg=#A855F7, text=white, shadow glow
Secondary: bg=#1A1A2E, border=#374151, text=white
Ghost:     bg=transparent, text=#9CA3AF
Danger:    bg=#EF4444, text=white

States: default, hover (brighten 10%), pressed (scale 0.97), disabled (opacity 0.5), loading (spinner)
```

### Game Card (5×5 grid)

```
Unrevealed: bg=#2A2A3E, border=#374151, text=white, uppercase
Revealed:   bg=card_type_color, text=white, flip animation
Hover:      slight scale up (1.02), border glow
Tap:        press animation (scale 0.95 → 1.0)
```

Card flip animation: 3D Y-axis rotation (180°) using Reanimated shared values.

### Modal

```
Backdrop:  bg=#00000080, blur(10px)
Container: bg=#1A1A2E, border=#374151, radius=16px
           glassmorphism (backdrop-filter: blur)
```

### Avatar

```
Sizes: sm (32px), md (40px), lg (56px), xl (80px)
Shape: Circle
Border: 2px solid team_color (in game context)
Fallback: Initials on gradient background
```

### Input

```
Background: #1A1A2E
Border:     #374151 (default), #A855F7 (focused), #EF4444 (error)
Text:       #F9FAFB
Placeholder: #4B5563
Label:      #9CA3AF, 12px, positioned above
```

### Badge (Team Indicator)

```
Red:  bg=#FF3B5C1A, border=#FF3B5C, text=#FF3B5C
Blue: bg=#3B82F61A, border=#3B82F6, text=#3B82F6
```

---

## Animation Specs

| Animation        | Type    | Duration | Easing                      |
| ---------------- | ------- | -------- | --------------------------- |
| Card flip        | Spring  | 500ms    | damping: 15, stiffness: 150 |
| Button press     | Spring  | 200ms    | damping: 20, stiffness: 300 |
| Modal enter      | Spring  | 400ms    | damping: 20, stiffness: 200 |
| Modal exit       | Timing  | 200ms    | ease-out                    |
| Screen transition| Spring  | 350ms    | damping: 25, stiffness: 200 |
| Score update     | Spring  | 300ms    | damping: 12, stiffness: 180 |
| Glow pulse       | Loop    | 2000ms   | ease-in-out                 |

---

## Screen Layouts

### Home Screen
```
┌──────────────────────────┐
│     🔒 CIPHER CLASH      │  ← Logo + tagline
│                          │
│   ┌──────────────────┐   │
│   │   ▶ PLAY NOW     │   │  ← Primary CTA
│   └──────────────────┘   │
│                          │
│   ┌────────┐ ┌────────┐  │
│   │ CREATE │ │  JOIN   │  │  ← Secondary actions
│   └────────┘ └────────┘  │
│                          │
│         ⚙️  👤            │  ← Settings, Profile
└──────────────────────────┘
```

### Game Board
```
┌──────────────────────────┐
│ 🔴 Red: 4/9  🔵 Blue: 3/8│  ← Score bar
├──────────────────────────┤
│ ┌───┐┌───┐┌───┐┌───┐┌───┐│
│ │   ││   ││   ││   ││   ││
│ ├───┤├───┤├───┤├───┤├───┤│
│ │   ││   ││   ││   ││   ││  ← 5×5 card grid
│ ├───┤├───┤├───┤├───┤├───┤│
│ │   ││   ││   ││   ││   ││
│ ├───┤├───┤├───┤├───┤├───┤│
│ │   ││   ││   ││   ││   ││
│ ├───┤├───┤├───┤├───┤├───┤│
│ │   ││   ││   ││   ││   ││
│ └───┘└───┘└───┘└───┘└───┘│
├──────────────────────────┤
│  Clue: "FRUIT" → 3       │  ← Clue display
│  Guesses remaining: 2    │
│  [END TURN]              │  ← Action bar
└──────────────────────────┘
```

---

## Accessibility

- Minimum contrast ratio: 4.5:1 (WCAG AA)
- Touch targets: minimum 44×44px
- Screen reader labels on all interactive elements
- Color is never the only indicator (use icons/text too)
- Support for reduced motion preference
