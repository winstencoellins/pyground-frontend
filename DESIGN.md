---
name: Pyground
description: An interactive Python course in Indonesian, phone first, where every lesson is a tick on the way.
colors:
  primary: "#0f766e"
  primary-foreground: "#ffffff"
  primary-text: "#0f766e"
  highlight: "#a3e635"
  highlight-foreground: "#1a2e05"
  highlight-text: "#4d7c0f"
  band: "#0b2421"
  band-foreground: "#ecfdf5"
  band-muted: "#a7c4bd"
  ink: "#0a1f1c"
  ink-foreground: "#d7f0ea"
  ink-muted: "#8fb3ab"
  ink-accent: "#bef264"
  background: "#f8fafc"
  card: "#ffffff"
  foreground: "#0f172a"
  muted: "#f1f5f9"
  muted-foreground: "#556070"
  border: "#e2e8f0"
  success: "#137333"
  warning: "#b45309"
  destructive: "#b42318"
  code-keyword: "#0f766e"
  code-string: "#9a4a12"
  code-number: "#b42318"
  code-comment: "#64748b"
  background-dark: "#0a1413"
  card-dark: "#101e1c"
  foreground-dark: "#e6f2ef"
  muted-dark: "#162926"
  muted-foreground-dark: "#94aca7"
  border-dark: "#223a36"
  primary-dark: "#2dd4bf"
  primary-foreground-dark: "#042f2e"
  primary-text-dark: "#5eead4"
  highlight-dark: "#bef264"
  band-dark: "#134a44"
  band-foreground-dark: "#f0fdf9"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    letterSpacing: "-0.02em"
  figure:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
  caption:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 400
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "liga 0, calt 0"
rounded:
  tick-sm: "3px"
  tick-md: "5px"
  control: "12px"
  field: "16.8px"
  stat: "18px"
  card: "22px"
  pill: "9999px"
spacing:
  gutter-phone: "16px"
  gutter: "24px"
  stack: "20px"
  grid-gap: "12px"
  card-pad: "20px"
  card-pad-wide: "24px"
  page-max: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.foreground}"
    textColor: "{colors.background}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "0 20px"
  button-band:
    backgroundColor: "{colors.band-foreground}"
    textColor: "{colors.band}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 20px"
  button-teal:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 20px"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 20px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.field}"
    height: "44px"
    padding: "0 14px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  stat-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.stat}"
    padding: "16px 20px"
  band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-foreground}"
    rounded: "{rounded.card}"
    padding: "20px 28px"
  nav-link-active:
    textColor: "{colors.primary-text}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  avatar:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    size: "40px"
  tick-done:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.tick-md}"
    size: "20px"
  chip-free:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.highlight-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 6px"
---

# Design System: Pyground

## Overview

**Creative North Star: "The Tick Sheet"**

Pyground reads like a student's own progress sheet: a slate-tinted page, white cards on hairline borders, and every lesson drawn as a small square that fills teal when it is done. The system is flat, plain and honest. Information density is moderate and earned: a page shows the real numbers it has, one dark teal band for the single next step, and then the full map of lessons as ticks. Nothing on a page is decorative filler; the color is spent on state (done, next, checkpoint) and on the one action that matters.

One sans family carries everything, from the 2rem page title to the 0.68rem day initials under the week spark, with tight negative tracking on headings and tabular figures on every number. JetBrains Mono appears only where the learner reads or types code, with ligatures switched off so `>=` and `==` look exactly as typed. Light and dark themes are both first-class; the dark theme is a deep green-black, not inverted slate.

The layout is built on a 390px phone first and grows: KPI cards in a two-column grid that widens to four, the resume band moved above the numbers on phones so the next lesson is the first tap, and code that wraps instead of scrolling sideways.

**Key Characteristics:**
- Slate ground, white cards, 1px borders, no shadows inside the app.
- Teal for done and active, lime for checkpoints, streaks and the week spark; never decoration.
- One teal band per page, carrying that page's single next action.
- Every control is a pill; every container is a softly rounded card (22px).
- Lessons are ticks everywhere they appear: dashboard, curriculum, lesson sidebar, sign-in panel.
- Numbers shown are real stored data, in tabular figures.

## Colors

Teal & Lime on cool slate: a deep teal that does the work, a bright lime that marks achievement, and a near-black teal for the one dark band. The palette is pinned by the owner.

### Primary
- **Workbench Teal** (primary): done ticks, the active nav pill tint, the profile initial avatar, focus rings, the caret, links. `primary-text` is the same teal reserved for text and links, and lifts to a lighter aqua in dark mode for contrast.

### Secondary
- **Checkpoint Lime** (highlight): fills only, with Lime Ink (highlight-foreground) on top: the checkpoint tick ring, the week spark bars, the "Gratis" chip, text selection, check marks on the band. Lime is too light for text on light surfaces.
- **Lime Text** (highlight-text): lime as text or icon on light surfaces (the "14% of the course" line, an active streak flame).

### Tertiary
- **Resume Band** (band, with `--gradient-band` running from band through deep teal to a mossy green): the next-action surface. Band Foreground is its text and the fill of its pill; Band Muted is its secondary text.
- **Ink Panel** (ink, ink-foreground, ink-muted, ink-accent, `--gradient-ink`): panels that look the same in both themes: the sign-in aside, the terminal block, the landing CTA.

### Neutral
- **Slate Ground** (background): page background.
- **Paper Card** (card): every card and the outline pill fill.
- **Slate Ink** (foreground): body text and the solid primary pill.
- **Mist** (muted): todo ticks, hover fills, table headers.
- **Quiet Slate** (muted-foreground): labels, meta lines, captions.
- **Hairline** (border): the 1px border on every card, row divider and outline pill.

### Status and code
- **Success / Warning / Destructive**: order status chips at 10-12% tinted fills with full-strength text.
- **Code keyword / string / number / comment**: syntax colors in the playground, recolored per theme.

### Named Rules
**The State Not Decoration Rule.** Teal and lime appear only to say something: done, next, checkpoint, streak, active. If a teal or lime element carries no state or action, remove it.

**The One Band Rule.** A page gets at most one band surface (band color with `--gradient-band`), and it holds that page's single next action: resume on the dashboard, the 30-day pass on billing. A second band on one page means one of them is not the next action.

**The Lime Never Writes Rule.** Lime as a fill takes Lime Ink text; lime as text on a light surface is always highlight-text.

## Typography

**Display Font:** Plus Jakarta Sans (with ui-sans-serif, system-ui)
**Body Font:** Plus Jakarta Sans
**Label/Mono Font:** JetBrains Mono, code only

**Character:** One friendly geometric sans doing every job, tightened on headings so titles feel compact rather than loud; a crisp mono that appears only where Python is.

### Hierarchy
- **Display** (600, 2rem, 1.25, -0.03em): the page title (Halo, Rani!; Akses & pembayaran; auth form titles). One per page.
- **Headline** (600, 1.45rem, 1.25, -0.02em): the band's title: next lesson, pass name.
- **Title** (600, 1.1-1.3rem, -0.02em): section headings (Progres per tahap, Riwayat pembayaran), profile card titles.
- **Figure** (600, 1.9rem, 1, -0.02em, tabular): KPI values, with the "/ 66" denominator at 1rem in Quiet Slate.
- **Body** (400, 1rem, 1.5): page descriptions and running text; lesson prose stays in the content column.
- **Label** (400, 0.85rem): the Stat label, in Quiet Slate, sentence case.
- **Caption** (400-600, 0.78-0.82rem): meta lines, stage counts, legends, the KPI sub-line.
- **Code** (JetBrains Mono, 0.82-0.85rem, relaxed, ligatures off): playground, terminal, examples.

### Named Rules
**The Heading Speaks First Rule.** No label, kicker or eyebrow above a heading. The heading names the section; meta goes beside or below it.

**The Tabular Figure Rule.** Every number that can change (counts, percents, rupiah, days) is tabular, so columns and KPI cards do not jitter.

**The Literal Code Rule.** Code is set with ligatures off. Learners must see the characters they type.

## Layout

Phone first at 390px, then up. The page is a single centered column, 1200px max, with 16px gutters on phones and 24px from the sm breakpoint. The app header is 64px and sticky; on phones the nav drops to its own row below it, outside the sticky bar, so only the 64px bar stays on screen while reading.

Pages stack in a single grid with 20px gaps (32px on billing between major blocks). KPI cards sit in a two-column grid with 12px gaps on phones, widening to three (billing) or four (dashboard) columns. On phones the band is reordered above the KPIs so the next lesson is the first thing under the greeting. Stage rows are a two-column label/percent grid on phones with ticks spanning beneath, and a fixed three-column label | ticks | percent grid from sm.

Tables become one card per row on phones (billing orders); the table is a tablet-and-up layout.

### Named Rules
**The Thumb First Rule.** Design and check every surface at 390px first. Touch targets are 40-48px tall; the next action sits in the first viewport on a phone.

**The No Sideways Scroll Rule.** Lesson code wraps (`white-space: pre-wrap` plus word breaking; the editor uses line wrapping). Nothing on a lesson page scrolls horizontally.

## Elevation & Depth

The app is flat. Depth comes from tonal layering: Slate Ground, Paper Card on a 1px Hairline, Mist for insets and hover. The band and ink panels sit on the same plane and read as depth through color alone. Shadows exist only on the marketing and sign-in surfaces (soft, teal-black drop shadows under product mockups and the ink CTA pill) and on the admin chart tooltip.

### Shadow Vocabulary
- **Mockup drop** (`0 40px 80px -40px rgb(10 31 28 / 0.45)`): landing product mockups only.
- **Pill lift** (`0 12px 24px -12px rgb(0 0 0 / 0.35)`): the landing PillLink only.

### Named Rules
**The Flat App Rule.** Inside the signed-in app and the lesson pages, cards carry a border, not a shadow.

## Shapes

Soft and round. Controls are full pills; containers are gently rounded cards. The radius steps by role: ticks 3px (small) and 5px (medium), small controls 12px, form fields 16.8px, KPI Stat cards 18px, cards and the band 22px, buttons and chips full pill. The "py" mark and the profile initial are circles.

### Named Rules
**The Pill Control Rule.** Anything you press is a pill: primary, band, teal, outline, nav links, language switcher, theme toggle, sign out, status chips.

## Components

### Buttons
- **Shape:** full pill (9999px).
- **Primary (Slate Ink pill):** foreground fill, background text, 48px tall in forms and full width there; 40px in the header (Mulai gratis, Dashboard).
- **Band pill:** Band Foreground fill, band text, 44px, arrow icon after the label; the only button on a band.
- **Teal pill:** primary fill, for a page-level action outside the band (continue an unfinished payment).
- **Outline pill:** card fill, 1px border, 44px, border darkens to 40% foreground on hover (Lihat kurikulum, Keluar, admin shortcut).
- **Focus:** a 4px ring at 50% ring color on every pill.

### Chips
- **Gratis:** lime fill, Lime Ink text, 0.72rem semibold, beside the stage meta.
- **Order status:** pill, 0.78rem semibold, tinted fill (success 12%, destructive 10%, muted) with full-strength text.

### Cards / Containers
- **Corner Style:** 22px.
- **Background:** Paper Card on Slate Ground.
- **Shadow Strategy:** none (see The Flat App Rule).
- **Border:** 1px Hairline.
- **Internal Padding:** 20px on phones, 24px from sm. Rows inside a card divide with a 1px top border.

### Stat (KPI card)
Flat, 18px radius, card fill, border, 16px padding (20px horizontal from sm). A Quiet Slate label (0.85rem) on top, then a Figure value, then an optional caption. Used on the dashboard, billing and admin. A Stat with no real value shows an em dash, never a placeholder number.

### Band
The resume bar. Band color under `--gradient-band`, 22px radius, Band Foreground text, Headline title with Band Muted meta (stage, module, minutes), and the band pill aligned right from sm, below the text on phones.

### Inputs / Fields
- **Style:** 44px tall, 16.8px radius, 1px input border, 14px horizontal padding, 0.95rem text.
- **Focus:** border shifts to ring teal with a 3px ring at 50%.
- **Error:** destructive border with a 20% destructive ring; form errors in a bordered 16.8px-radius note.

### Navigation
- **App header:** 64px, sticky, background at 85% with backdrop blur, bottom border. Left: the "py" circle mark (Slate Ink, mono) and the wordmark (hidden on phones), then pill nav links (Dashboard, Kurikulum, Akses). Right: language switcher, theme toggle, the profile initial, sign out.
- **Nav links:** 0.9rem medium pills; current page is a 10% teal tint with primary-text, others Quiet Slate with a Mist hover.
- **Profile:** a 40px teal circle with the user's initial links to the profile; it gets a 2px teal ring with offset when on /profile. There is no Profil nav item.
- **Skip link:** a Slate Ink pill, hidden until focused, fixed top-left.
- **Landing header:** 72px, same mark at 36px, anchor links centered on desktop, signed-out buttons right.

### Lesson Tick (signature)
A lesson as a square: 12px with 3px corners in lists and legends, 20px with 5px corners on the dashboard map. Done is a teal fill; a done checkpoint adds a 3px inset lime ring; next is a 2px inset teal outline on card (lime-tinted for a checkpoint); todo is Mist with a 1px Hairline ring (lime-text ring for a checkpoint); locked todo drops to 55% opacity. On the dashboard each tick links to its lesson, grouped by module with a 12px gap between groups, and scales to 110% on hover. The same component marks lessons in the curriculum, the lesson sidebar and the sign-in aside.

## Do's and Don'ts

### Do:
- **Do** draw lessons as ticks with the shared Tick component, in all four states.
- **Do** put each page's single next action on the teal band, with the band pill.
- **Do** use the flat Stat card (18px, border, label then figure) for KPIs.
- **Do** make every control a pill and every card 22px with a 1px border.
- **Do** set figures tabular and code with ligatures off.
- **Do** wrap lesson code; check every page at 390px before desktop.
- **Do** show only numbers that come from stored data, and an em dash when there is none.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** invent numbers: no user counts, testimonials, ratings or placeholder figures.
- **Don't** let lesson code scroll horizontally.
- **Don't** use a second band on a page, or use the band for anything but the next action.
- **Don't** put lime text on a light surface; use highlight-text.
- **Don't** add shadows to app cards.
- **Don't** add a Profil item to the nav; the initial avatar is the way to the profile.
