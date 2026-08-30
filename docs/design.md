# Premium Orange Design Specification

## Product framing

> **A premium digital product with orange as its signature energy: warm, confident, modern, and memorable without becoming visually overwhelming.**

This design direction is intended for a sophisticated app that needs warmth and momentum while maintaining clarity, trust, and a sense of restraint. Orange is the recognizable brand signal, but it is supported by deep ink, warm cream, graphite, muted stone, and cool balancing tones.

The visual goal is **premium warmth**, not loudness. The interface should feel like a beautifully designed product studio: tactile, editorial, confident, and slightly optimistic.

| Brand attribute | Intended expression |
|---|---|
| Premium | Precise spacing, controlled contrast, high-quality typography, restrained gradients, and considered surfaces. |
| Warm | Orange accents, ivory backgrounds, soft shadows, and human-centered microcopy. |
| Confident | Strong headlines, clear calls to action, deliberate alignment, and decisive interactions. |
| Balanced | Orange appears as a meaningful signal, not as the default fill for every element. |

## Chosen design direction: Ember Atelier

**Ember Atelier** blends contemporary editorial design, luxury packaging, and modern product interfaces. It uses orange like a signature material: present in important moments, repeated through small details, but never allowed to flatten the entire visual hierarchy.

The interface should feel as if it has been assembled from premium materials: matte ivory paper, burnt-orange ink, charcoal type, soft clay dividers, and occasional metallic apricot highlights.

### Design principles

1. **Orange is the signature, not the wallpaper.** Use it to focus attention, establish identity, and mark primary actions; use neutrals for most structural surfaces.
2. **Warmth with discipline.** Pair orange with dark ink and quiet cream rather than stacking multiple warm hues everywhere.
3. **Editorial confidence.** Let typography and composition carry as much personality as color.
4. **Material depth.** Create richness through surface tone, subtle texture, tonal layering, and soft shadows rather than excessive gradients.
5. **Every highlight has a job.** Orange should mean action, momentum, selected state, progress, or brand recognition.

## Brand essence

**A premium app for people who value clarity, craft, and forward motion—designed to feel energetic without feeling noisy.**

**Personality:** warm, assured, crafted.

### Brand voice

Headlines should sound decisive and composed. Calls to action should describe the next useful step rather than use generic conversion language. Supporting text should feel human, specific, and quietly optimistic.

> “Move the important work forward.”

> “See the next clear step.”

Avoid filler such as “Welcome to our app,” “Unlock your potential,” or “The future is here.” Prefer language that names the actual user benefit or action.

## Logo and wordmark

The mark should be a simple geometric symbol built around a **rounded ember shape**: an abstract flame, rising tab, orbit, or folded ribbon. It should work as a solid mark at small sizes and as a line-art stamp in larger editorial placements.

The mark should not be a generic flame icon. Give it one ownable construction rule, such as:

- a rounded square with a diagonal cut that creates a rising ember;
- three nested arcs forming a forward-moving spark;
- a single asymmetric loop that suggests both a flame and an open pathway.

The wordmark should use deliberate tracking and custom spacing. A refined grotesk or humanist sans can be paired with a small editorial serif detail in campaign or landing contexts. The logo should feel designed, not typed in a default font.

## Color system

Orange should be surrounded by quieter colors so it retains visual authority. The recommended system uses one primary orange, one deep burnt variation, one pale orange tint, and a neutral field.

| Token | Hex | Purpose |
|---|---:|---|
| **Ember orange** | `#F26A2E` | Signature brand color, primary CTA, active navigation, progress, and focal highlights. |
| **Burnt orange** | `#C94C24` | Hover state, dark accent, selected borders, and editorial emphasis. |
| **Apricot wash** | `#FFE3D1` | Soft selection backgrounds, callout panels, badges, and low-intensity emphasis. |
| **Deep ink** | `#1D252C` | Primary text, navigation, headings, and high-contrast structure. |
| **Warm charcoal** | `#454A4D` | Secondary text and content hierarchy. |
| **Stone** | `#8C8983` | Supporting metadata, disabled labels, and quiet annotations. |
| **Cream canvas** | `#FAF7F1` | Main application background. |
| **Paper white** | `#FFFDFC` | Elevated cards, sheets, dialogs, and content surfaces. |
| **Clay rule** | `#E6DED5` | Hairline borders, separators, and layout rhythm. |
| **Sage balance** | `#7C9A88` | Positive confirmation, completed states, and calm system feedback. |
| **Blue-gray balance** | `#6C8190` | Secondary information, neutral analytics, and non-orange system states. |

### Orange usage ratios

A good default ratio is approximately **65% neutral surfaces, 25% dark ink and charcoal structure, and 10% orange-oriented accents**. The ratio is a guide, not a literal pixel count. The more important rule is that the user should notice orange because it is meaningful, not because it is everywhere.

### Semantic rules

**Ember orange** is reserved for primary actions, selected states, progress, focus moments, and brand recognition. **Burnt orange** adds depth or signals a stronger interaction state. **Apricot wash** supports orange without competing with it. Errors should use a distinct red or rust tone rather than reusing the brand orange, so orange remains trustworthy and ownable.

## Typography system

Use three complementary roles instead of a single generic sans-serif family.

| Role | Suggested typeface | Usage |
|---|---|---|
| Display editorial | **DM Serif Display**, **Fraunces**, or **Newsreader** | Large page titles, campaign statements, product philosophy, and emotional emphasis. |
| Product interface | **Manrope**, **Plus Jakarta Sans**, or **Avenir Next** | Navigation, body copy, form labels, buttons, and everyday interaction text. |
| Technical annotation | **DM Mono** or **IBM Plex Mono** | IDs, timestamps, metadata, status stamps, data labels, and small system notes. |

Use the display face sparingly. Most product UI should remain in the sans-serif family for speed and clarity. Use mono only when precision or provenance matters.

### Hierarchy rules

Page titles should be large enough to establish confidence but not dominate the entire viewport. Section titles should combine a clear sans-serif label with an occasional serif word or line for personality. Metadata should be compact, uppercase, and tracked. Body text should use generous line height and should never be reduced to unreadable microcopy merely to create a “premium” look.

## Layout paradigm

The default layout is an **asymmetric studio workspace** rather than a perfectly centered dashboard. Use a refined top navigation system and let the main content move between a wide narrative column and a narrower utility column.

### Navigation rule: no sidebar menu

**Do not use a persistent left sidebar menu.** The app should feel lighter, more premium, and more open than a traditional admin dashboard. Use a polished **top navigation bar** instead, with the brand mark on the left, a small set of high-priority navigation links in the center or beside the brand, and user context plus one primary action on the right.

For larger apps, use a **command-style “More” menu** or a compact **workspace switcher** in the top bar rather than adding a sidebar. The menu should open as a clean anchored panel with grouped sections, short labels, generous spacing, keyboard support, and a clear active state. Keep the most important destinations visible in the top bar; place secondary items such as settings, help, and documentation inside the menu.

Recommended menu pattern:

| Area | Treatment |
|---|---|
| Brand area | Mark and wordmark with generous breathing room; clicking returns to the primary workspace. |
| Primary links | Three to five concise links such as Overview, Activity, Projects, or Insights. |
| Workspace menu | A refined “More” or “Explore” trigger with grouped destinations and short descriptions. |
| Right utility area | Search, notifications, account context, and one clear orange primary action. |
| Mobile menu | Compact top-bar menu or full-screen sheet; never reproduce a desktop sidebar. |

The navigation should feel like a **premium studio control bar**, not a dense enterprise navigation system. Use a subtle underline, apricot wash, or small ember indicator for the active destination. Avoid using orange fills on every link.

### Recommended shell

| Area | Design purpose |
|---|---|
| Premium top navigation bar | Product identity, primary navigation, workspace menu, account context, and status without a sidebar. |
| Context strip | Current workspace, breadcrumb, date, filter state, or data freshness. |
| Hero or lead block | A concise statement of the product value paired with a visual or action panel. |
| Main content field | Primary work area with asymmetric cards, lists, or timelines. |
| Utility docket | Supporting filters, progress, recent activity, or next-step controls. |
| Closing note | A small editorial statement, trust cue, or practical help path. |

Avoid stacking identical rounded cards in a uniform three-column grid. Vary card sizes, alignments, and densities while keeping a clear reading order.

### Spacing and proportions

Use a generous outer margin on desktop, 8px base spacing, and larger 24–40px section intervals. Use smaller gaps inside dense controls. Let one large element anchor each major viewport: a lead statement, an important chart, a feature illustration, or a work queue.

## Surface and material language

Surfaces should feel tactile but remain practical. Prefer:

- warm ivory backgrounds with very subtle paper grain;
- paper-white cards with soft, diffuse shadows;
- occasional dark ink panels for contrast;
- thin clay rules instead of heavy borders;
- orange top rules, side tabs, or corner marks for active sections;
- limited use of translucent apricot overlays.

Avoid glossy glassmorphism as the primary visual language. Avoid intense orange gradients behind long text. Avoid using the same shadow, border radius, or card treatment for every component.

### Radius and shadow guidance

Use 4–8px radius for operational panels and 10–16px radius for friendly consumer surfaces. Keep one radius family per app. Shadows should be broad and low-contrast, for example `0 16px 40px rgba(37, 28, 22, 0.08)`. Do not use heavy black shadows or glowing orange halos as a default.

## Component language

### Buttons

Primary buttons use ember orange with deep ink or white text depending on contrast. Secondary buttons use paper-white or transparent backgrounds with dark ink borders. Destructive actions use a separate rust-red system color.

Primary CTA example:

```text
Continue review →
```

Secondary CTA example:

```text
View details
```

Buttons should have a clear hover darkening or slight lift, a short press response, and a visible focus ring. Avoid making every button orange; one primary action per major area is usually enough.

### Navigation

The active navigation item can use a narrow orange rule, apricot background, or orange icon—not all three at once. In a dark navigation rail, orange may highlight the active icon and a small status mark while text remains cream or white.

### Cards

Cards should communicate hierarchy through placement and surface tone. Use orange only for an active card, a meaningful metric, a status rule, or a primary action. A premium look depends more on composition and typography than on decorating every card with color.

### Data and analytics

Orange is ideal for one primary series or a focal comparison line. Use charcoal, blue-gray, sage, and pale stone for supporting series. Do not use five orange shades in one chart. Make legends explicit and use labels alongside color wherever possible.

### Empty states

Empty states should feel like calm invitations, not loud onboarding screens. Use a small ember mark, one useful sentence, and a clear next action. Avoid oversized generic illustrations with orange backgrounds.

## Image and illustration art direction

Imagery should support the premium orange world without turning every image orange. Use:

- natural warm daylight with neutral shadows;
- terracotta, clay, apricot, and copper materials as occasional accents;
- cream architecture, charcoal objects, and restrained orange details;
- editorial still life compositions with generous negative space;
- abstract shapes that feel crafted, folded, printed, or cast.

Do not apply a heavy orange overlay to every image. Instead, choose images where orange appears in one meaningful object or lighting detail. Preserve skin tones, product colors, and natural contrast when people or real-world objects are shown.

## Motion and interaction

Motion should feel like a confident, physical interface rather than a theatrical animation system.

| Interaction | Motion rule |
|---|---|
| Button press | `scale(0.97)` over 120–160ms. |
| Hover state | Small lift or color shift over 160–200ms. |
| Card entrance | Opacity plus 4–8px vertical movement over 220–320ms. |
| Progress | Animate width or stroke once, with a short ease-out. |
| Page transition | Use a short directional slide or fade; never make users wait for utility navigation. |
| Focus state | Keep focus immediate and visually clear; never delay keyboard feedback. |

Use `cubic-bezier(0.23, 1, 0.32, 1)` for entrances and `cubic-bezier(0.77, 0, 0.175, 1)` for considered movement. Respect `prefers-reduced-motion` and remove decorative motion when requested.

## Accessibility and trust

Orange must not be the only way a user understands status. Pair active, warning, complete, and error states with text, iconography, or pattern. Check contrast carefully because bright orange can become low-contrast against white or cream backgrounds.

Use dark ink text on pale orange washes. Use white text on ember orange only when the contrast passes the required accessibility threshold; otherwise use deep ink text. Provide visible focus states, keyboard support, descriptive labels, and meaningful empty states.

## Responsive behavior

On mobile, preserve the hierarchy rather than simply shrinking the desktop layout. Collapse the navigation into a compact header or bottom navigation. Stack the narrative and utility columns. Keep primary orange actions visible without allowing them to dominate every viewport. Convert wide data tables into cards or horizontally scrollable evidence rows where necessary.

## Do and do not

| Do | Do not |
|---|---|
| Use orange for primary action and identity. | Turn every panel, header, and icon orange. |
| Use a spacious top navigation with an anchored command menu. | Add a persistent left sidebar menu by default. |
| Pair orange with deep ink and cream. | Pair orange with multiple competing neon colors. |
| Use dark text on pale orange surfaces. | Put small white text on light apricot backgrounds. |
| Use a quiet shadow and subtle texture. | Use constant glow, heavy gradients, or glossy glass effects. |
| Vary composition and card density. | Use identical rounded cards in a repetitive grid. |
| Keep error colors distinct from brand orange. | Reuse orange for warning, error, success, and selection simultaneously. |
| Use editorial type as a controlled accent. | Set the whole app in a decorative display font. |

## Implementation checklist

Before shipping a screen that follows this specification, verify the following:

- The brand mark and wordmark are visible in the primary product shell.
- Orange appears in meaningful places but does not dominate neutral content areas.
- Every primary action has clear contrast and a visible focus state.
- Errors use a distinct semantic color from the orange brand system.
- The page has at least one strong asymmetric composition rather than a generic centered grid.
- The navigation uses a polished top bar and a useful command/workspace menu, not a persistent sidebar.
- Typography uses a deliberate display/interface/metadata hierarchy.
- Image treatment preserves natural color and uses orange as an accent, not a blanket filter.
- Mobile preserves the same brand hierarchy and action clarity.
- Motion is subtle, fast, interruptible, and reduced when the user requests less motion.

## Signature quality question

> **Does this decision make the product feel warmer and more premium, or does it merely add more orange?**

Choose the option that improves hierarchy, clarity, tactility, and confidence—not the option that increases color saturation by itself.
