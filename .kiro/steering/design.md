# Design System

## Color Tokens

All colors are defined as CSS custom properties in `css/variables.css`. Direction: night sky and parchment. Gold is used sparingly (logo, rating stars, primary button, links, active nav). Token names keep the original "black / gold / cream" vocabulary. Never hardcode these values in `css/modules/*.css`.

### Brand Colors (dark theme, default)
| Token | Value | Usage |
|---|---|---|
| `--color-black-primary` | #12101C | Midnight ink: page background |
| `--color-black-secondary` | #231E33 | Dusk plum: raised surfaces, inputs |
| `--color-black-tertiary` | #322B47 | Borders and dividers |
| `--color-gold-primary` | #C9A24A | Foil gold: accent, links, primary button |
| `--color-gold-rgb` | 201, 162, 74 | For `rgba(var(--color-gold-rgb), alpha)` |
| `--color-gold-light` | #E6CB86 | Hover states |
| `--color-cream-primary` | #EFE6D3 | Parchment: primary text |
| `--color-cream-secondary` | #E4DAC4 | Secondary light text |
| `--color-neutral-warm-1` | #B9B6C9 | Moon silver: secondary text |
| `--color-neutral-warm-2` | #9C98B0 | Muted text, captions |

### Semantic Aliases
| Token | Maps to | Purpose |
|---|---|---|
| `--color-text-primary` | #EFE6D3 | Body text |
| `--color-text-secondary` | #B9B6C9 | Subtitles, metadata |
| `--color-text-muted` | #9C98B0 | Captions, hints |
| `--color-background-primary` | #12101C | Page background |
| `--color-background-secondary` | #231E33 | Card/section background |
| `--color-section-bg`, `-alt`, `-strong` | translucent plum/ink | Section backgrounds over the starfield |
| `--color-accent` | #C9A24A | Interactive elements |
| `--color-error` | #E07A83 | Error states (ember rose), always paired with a leading icon |
| `--color-success` | #C9A24A | Success states, always paired with a leading icon |

### Light theme (`[data-theme="light"]`, parchment)
Same token names, light values, defined in `css/modules/base.css`: page #EFE6D3, surfaces #E4D9C0, text #1A1726, gold #6F5614, error #A8323F. The footer and cover/image overlays re-scope the dark tokens so they stay dark.

## Typography

| Token | Value | Usage |
|---|---|---|
| `--font-primary` | 'Fraunces', Georgia, serif | Headings, book titles (italic) |
| `--font-secondary` | 'Source Sans 3', 'Helvetica Neue', Arial, sans-serif | Body and interface text |

Both families are self-hosted in `assets/fonts/` (SIL OFL, see `FONT-LICENSES.txt`) and declared in `css/fonts.css`. No all-caps labels; keep body lines under about 65 characters (`max-width` in `ch`).

### Heading Scale (mobile → tablet → desktop → large)
| Level | Mobile | 768px+ | 1024px+ | 1440px+ |
|---|---|---|---|---|
| H1 | 2rem | 3rem | 3.5rem | 4rem |
| H2 | 1.75rem | 2.5rem | 3rem | — |
| H3 | 1.5rem | 2rem | 2.25rem | — |
| H4 | 1.25rem | 1.5rem | — | — |

## Spacing Scale

| Token | Value |
|---|---|
| `--spacing-xs` | 0.5rem (8px) |
| `--spacing-sm` | 1rem (16px) |
| `--spacing-md` | 1.5rem (24px) |
| `--spacing-lg` | 2rem (32px) |
| `--spacing-xl` | 3rem (48px) |
| `--spacing-2xl` | 4rem (64px) |
| `--spacing-3xl` | 6rem (96px, 8rem at 1024px+) |

## Breakpoints

| Name | Value | Usage |
|---|---|---|
| Tablet | 768px | Two-column layouts, larger type |
| Desktop | 1024px | Full layouts, max spacing |
| Large | 1440px | Max heading sizes, wider padding |

## Shadows

| Token | Value |
|---|---|
| `--shadow-sm` | `0 2px 4px rgba(0,0,0,0.3)` |
| `--shadow-md` | `0 4px 8px rgba(0,0,0,0.4)` |
| `--shadow-lg` | `0 8px 16px rgba(0,0,0,0.5)` |
| `--shadow-gold` | `0 4px 12px rgba(var(--color-gold-rgb),0.3)` |

## Z-Index Scale

| Token | Value | Usage |
|---|---|---|
| `--z-index-dropdown` | 100 | Dropdowns, menus |
| `--z-index-sticky` | 200 | Sticky elements |
| `--z-index-fixed` | 300 | Fixed header |
| `--z-index-modal-backdrop` | 400 | Modal overlay |
| `--z-index-modal` | 500 | Modal content |
| `--z-index-tooltip` | 600 | Tooltips |

## Transitions

| Token | Value |
|---|---|
| `--transition-speed-fast` | 0.15s |
| `--transition-speed` | 0.3s |
| `--transition-speed-slow` | 0.5s |
| `--transition-easing` | ease-in-out |
| `--transition-easing-smooth` | cubic-bezier(0.4, 0, 0.2, 1) |

## Form Elements

- Input height: 48px (`--input-height`)
- Input background: `--input-background` (midnight ink)
- Focus border: `--input-focus-border-color` (foil gold)
- Button height: 48px, padding: `0.75rem 2rem`, border-radius: 4px
