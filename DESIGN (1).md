---
name: Filmic Financial
colors:
  surface: '#fcf9f2'
  surface-dim: '#dcdad3'
  surface-bright: '#fcf9f2'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ec'
  surface-container: '#f1eee7'
  surface-container-high: '#ebe8e1'
  surface-container-highest: '#e5e2db'
  on-surface: '#1c1c18'
  on-surface-variant: '#424849'
  inverse-surface: '#31312c'
  inverse-on-surface: '#f3f0e9'
  outline: '#73787a'
  outline-variant: '#c2c7c9'
  surface-tint: '#4f6167'
  primary: '#16282d'
  on-primary: '#ffffff'
  primary-container: '#2c3e43'
  on-primary-container: '#95a9af'
  inverse-primary: '#b6cad0'
  secondary: '#625e55'
  on-secondary: '#ffffff'
  secondary-container: '#e8e2d6'
  on-secondary-container: '#68645b'
  tertiary: '#17291d'
  on-tertiary: '#ffffff'
  tertiary-container: '#2d3f31'
  on-tertiary-container: '#96aa99'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d2e6ec'
  primary-fixed-dim: '#b6cad0'
  on-primary-fixed: '#0b1e23'
  on-primary-fixed-variant: '#384a4f'
  secondary-fixed: '#e8e2d6'
  secondary-fixed-dim: '#cbc6ba'
  on-secondary-fixed: '#1e1c14'
  on-secondary-fixed-variant: '#4a473e'
  tertiary-fixed: '#d3e8d5'
  tertiary-fixed-dim: '#b7ccb9'
  on-tertiary-fixed: '#0e1f13'
  on-tertiary-fixed-variant: '#394b3d'
  background: '#fcf9f2'
  on-background: '#1c1c18'
  surface-variant: '#e5e2db'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  title-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1200px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

## Brand & Style

This design system is built on a "Filmic Tactile" philosophy, merging the reliability of modern banking with the aesthetic warmth of analog photography. The brand personality is sophisticated, calm, and intentional, targeting users who value quality and a less-clinical approach to their finances. 

The style utilizes **Minimalism** as a structural foundation but overlays it with **Tactile** textures. Unlike standard digital interfaces, this system treats the screen as a physical surface. By utilizing a static 8–18% opacity noise grain, the UI avoids the sterility of flat pixels, creating an emotional response akin to reading a premium printed journal. The interface should feel "developed" rather than "rendered."

## Colors

The palette is composed of low-saturation earth tones designed to harmonize with grain textures. 
- **Primary (Slate Blue):** Used for primary actions and high-contrast typography to ensure banking functions remain authoritative.
- **Secondary (Warm Cream):** The foundational surface color. It provides a "paper-like" warmth that differentiates the experience from standard white digital backgrounds.
- **Tertiary (Muted Forest):** Used for positive indicators (savings growth, deposits) and secondary accents.
- **Neutral:** A slightly cooler off-white for subtle containment and background layering.

Apply a static SVG noise filter or a repeating PNG grain texture at 8–18% opacity over all primary and secondary surfaces. The grain should be global and fixed to the viewport to prevent flickering or "swimming" effects during scroll or interaction.

## Typography

Typography balances the editorial feel of a journal with the functional requirements of finance. 

**Manrope** is used for headings and numeric displays to provide a refined, modern, and balanced look. Large headings should use tighter letter spacing to mimic high-end print layouts. 

**Work Sans** is the workhorse for body copy and labels. Its grounded and professional character ensures that fine print and complex transaction data remain perfectly legible against the textured backgrounds. Use high contrast (Slate Blue on Warm Cream) for all critical information.

## Layout & Spacing

The layout philosophy follows a **Fixed Grid** model for desktop to maintain a composed, editorial feel, while transitioning to a fluid margin-based system for mobile. 

A 12-column grid is used for desktop layouts, favoring wide margins (40px) to give the content "room to breathe." Spacing follows an 8px rhythmic scale. Vertical stacks should be generous, using `stack-lg` (48px) between major sections to prevent the interface from feeling cluttered, reinforcing the sense of calm and professional control.

## Elevation & Depth

This design system avoids extreme shadows, opting instead for **Tonal Layers** and **Subtle Strokes**.

Depth is created by stacking slightly darker or lighter earth tones. When a physical lift is required (such as on a primary card or modal), use an ambient shadow: a very soft, multi-layered "drop" with a 15% opacity tint of the Slate Blue primary color. 

Subtle 1px strokes in a slightly darker shade than the background (e.g., 10% darkness increment) are preferred over heavy shadows for defining input fields and buttons. This maintains the "flat" physical feel of a photography book.

## Shapes

The shape language is strictly **Soft (0.25rem)**. 

While the interface feels modern, sharp corners would be too aggressive and fully rounded "pill" shapes would feel too playful for a professional banking context. Simple geometry—rectangles with subtle softening—reinforces the "journal" aesthetic. This applies to buttons, input fields, and card containers. Larger components like modals may use `rounded-lg` (0.5rem) to signify their distinct layer.

## Components

- **Buttons:** Primary buttons use a solid Slate Blue fill with high-contrast cream text. No gradients. Hover states should simply shift the opacity of the fill or slightly darken the tone.
- **Cards:** Cards are the primary container. Use the Secondary (Warm Cream) color with a 1px subtle stroke. The grain texture must be visible on the card surface.
- **Inputs:** Fields should have a light-neutral fill and a bottom-border or subtle 4-sided stroke. Use `label-caps` for field headers to maintain an archival look.
- **Lists:** Transaction lists should be separated by thin, low-opacity horizontal rules (10% primary color). Avoid heavy alternating row colors.
- **Chips/Tags:** Used for transaction categories (e.g., "Groceries", "Utilities"). These should be low-contrast (Neutral background with Slate Blue text) to keep them secondary to the main financial data.
- **Progress Bars:** Use the Tertiary (Muted Forest) color for "filling" actions, rendered as a solid block with no rounding on the inner progress indicator, creating a clean geometric look.