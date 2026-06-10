---
name: Urban Connectivity System
colors:
  surface: '#fcf9f8'
  surface-dim: '#dcd9d9'
  surface-bright: '#fcf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f2'
  surface-container: '#f0eded'
  surface-container-high: '#eae7e7'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#3e4947'
  inverse-surface: '#313030'
  inverse-on-surface: '#f3f0ef'
  outline: '#6f7977'
  outline-variant: '#bec9c6'
  surface-tint: '#0a6a62'
  primary: '#004c46'
  on-primary: '#ffffff'
  primary-container: '#00665e'
  on-primary-container: '#92e1d6'
  inverse-primary: '#86d5ca'
  secondary: '#615e58'
  on-secondary: '#ffffff'
  secondary-container: '#e7e2da'
  on-secondary-container: '#67645e'
  tertiary: '#7b2600'
  on-tertiary: '#ffffff'
  tertiary-container: '#9c3c13'
  on-tertiary-container: '#ffc6b2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#a2f1e6'
  primary-fixed-dim: '#86d5ca'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#e7e2da'
  secondary-fixed-dim: '#cac6be'
  on-secondary-fixed: '#1d1c17'
  on-secondary-fixed-variant: '#494741'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59b'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#812900'
  background: '#fcf9f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  headline-xl:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Montserrat
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-margin-mobile: 16px
  container-margin-desktop: 32px
  gutter: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system is built to convey **Reliability, Progressiveness, and Sincerity**. It facilitates urban navigation and digital identity management with a "Modern Corporate" aesthetic that feels both institutional and accessible.

The visual style is **Clean and Professional**, prioritizing high legibility for mobile-first usage in diverse lighting conditions. To differentiate from generic SaaS products, the design incorporates subtle organic motifs—branching growth patterns and topographic grid watermarks—to ground the digital experience in the physical geography of Africa. The emotional response should be one of "Informed Confidence," ensuring users feel their location data is precise, verified, and secure.

## Colors

The palette uses a **60/30/10 ratio** to maintain a grounded, professional atmosphere. 

- **Primary (Deep Teal):** Used for structural brand elements, active headers, and primary navigation. It represents stability and professional authority.
- **Secondary (Warm Sand):** The dominant canvas color. Unlike pure white, this creates a softer, more sustainable, and premium feel that reduces eye strain in outdoor environments.
- **Accent (Terracotta):** Reserved strictly for high-priority CTAs, alerts, and urgent map markers. Its warmth contrasts sharply against the Teal.
- **Surfaces:** Pure white is used for elevated cards and input fields to separate content from the sand-colored background.

## Typography

This design system utilizes a high-contrast typographic pairing. **Montserrat** provides an authoritative, geometric structure for headings, while **Inter** ensures maximum legibility for data-heavy body text and labels.

Headlines should use tight letter-spacing to maintain a modern feel. For mobile views, large headlines are stepped down to ensure text fits comfortably within narrow viewports without excessive wrapping.

## Layout & Spacing

The layout follows a **fluid grid model** with an 8px base spacing unit. 

- **Mobile:** A 4-column grid with 16px margins.
- **Desktop:** A 12-column grid centered at a maximum width of 1280px.
- **Reflow:** On mobile, side-by-side card elements should stack vertically. List items utilize the full width of the viewport minus the container margins.

Spacing is used to create visual groups: use 8px for internal component spacing (icon to text) and 24px-32px to separate distinct content blocks.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and soft shadows. 

1. **Background Layer:** Warm Sand (#F5F0E8).
2. **Surface Layer:** White (#FFFFFF) cards and containers.
3. **Elevation:** Use very subtle, diffused shadows (Blur: 12px, Y: 4px, Opacity: 4%) for interactive cards. 

Backgrounds should occasionally feature low-opacity (2-3%) topographic map watermarks in the Primary color to add depth and brand character without interfering with content legibility.

## Shapes

The design system uses a **Rounded** shape language to appear approachable and modern. 

- **Standard Elements:** 8px (0.5rem) radius for buttons and input fields.
- **Large Elements:** 16px (1rem) for cards and bottom sheets.
- **Special Elements:** Circular (full-round) for status indicators and profile avatars.

This moderate roundedness balances the geometric nature of the Montserrat headers with the soft, organic theme of the brand.

## Components

- **Buttons:** 
  - *Primary:* Deep Teal background with White text. Bold/Medium weight.
  - *Action:* Terracotta background for "Create Address" or "Emergency" actions.
  - *Secondary:* Transparent background with Deep Teal outline (2px).
- **Input Fields:** Pure white background, 1px charcoal border at 20% opacity. Focused state uses a 2px Deep Teal border.
- **Chips/Badges:** Small, rounded-pill indicators for "Verified" (Green tint) or "Pending" (Blue tint).
- **Cards:** White surfaces with a 1px border (#E5E0D8) and 8px padding. Used for address summaries and search results.
- **Icons:** Linear/Outline style with a 2px stroke. Icons should always be the same color as the text they accompany to maintain visual harmony.
- **Navigation:** A clean bottom navigation bar for mobile with active states indicated by the Deep Teal color and a small dot indicator.