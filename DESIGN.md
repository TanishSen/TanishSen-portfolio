# Design

The look of tanishsen.com. New work follows this file. If something new needs to break a rule, change the rule here first.

## The idea

Code and design played like music. The page is a record sleeve at night: near-black ground, navy light, small amber
accents, notes that drift. Every new part should look like it was on the page from the start.

## What stays as it is

The landing page is the base. These keep their words, order, layout and motion:

1. Header with the "tanish" wordmark and its four sound bars
2. Hero: "Canvas Meets Code", the two italic lines, the vinyl with the photo, the floating notes
3. The scrolling line of phrases
4. About: "The Design Behind the Dev", with The Developer, Currently Playing, the three traits and My Philosophy
5. Skills: "Technical Symphony"
6. Experience: "Experience Snapshot" and Achievements
7. Projects: "Digital Compositions"
8. Contact: "Let's Compose Together", and the footer

New sections go between these. They do not replace them.

## Colour

| Use | Light | Dark |
|---|---|---|
| Ground | white | zinc-950 |
| Card | white, zinc-200 border | zinc-900, zinc-800 border |
| Text | zinc-900, zinc-700 | zinc-100, zinc-300 |
| Quiet text | zinc-600 | zinc-400 |
| Navy (`primary`, `secondary`) | #273281, #3d468b | the same, used as fills |
| Navy as text | `text-primary` | `text-indigo-300` |
| Amber (`accent`) | #e6a817 | #e6a817 |

- Navy text on zinc-950 is too dark to read. Use indigo-300 for text and indigo-400 for lines in dark mode.
- Amber is for one small thing at a time: a note, a trophy, the end of the progress bar. Never a large fill.
- The skill card tints (blue, indigo, purple, amber, rose, emerald at 20%) mark kinds of things. A flow step uses the same set.

## Type

Geist for everything. The hero's italic serif lines are the only exception.

- Section title: `.section-heading`, bold, centred, 3xl to 5xl
- Page title (not the landing page): `.section-heading` one step larger, 4xl to 6xl
- Card title: `text-xl` or `text-2xl`, bold
- Body: `text-base` or `text-lg`, zinc-700 / zinc-300
- Small text is never under 12px. Text people need to read is 14px or more.

## Shape

- Cards: `rounded-xl`, 1px border, `shadow-sm`. The large About cards are `rounded-3xl` with a soft navy gradient edge.
- Buttons: pills. Main action is the navy gradient, the second one is an outline. See `components/ui/button.tsx`.
- Tags: small zinc pills.
- Icon badge: an icon in a tinted circle or a `rounded-xl` navy square.
- Sections sit in `max-w-screen-xl px-4` with the short vertical `SectionDivider` between them.

## Motifs

Use one or two in a new part, not all of them: five staff lines, the sound bars, vinyl grooves, a single drifting note, the
amber waveform.

## Motion

- Entrances: the spring already used in the sections (`stiffness: 100, damping: 10 to 12`), once, 0.1s apart.
- Cards tilt with `AnimatedCard`. Buttons go to 1.05 on hover and 0.95 on press.
- Flow runs and scroll scenes use GSAP through `lib/gsap.ts`. The rest uses `motion/react`. Never both on one element.
- Animate transform and opacity only. With reduced motion, show the end state.
- Sound never starts by itself.

## Flow graphs

`components/flow` draws every graph. Steps are small cards on a staff, edges are thin navy curves, and a request is an amber
note that travels from card to card. The card it reaches shows the sound bars. Phones get the same flow as a list with lanes.

## Words

First person, plain English, short sentences. Section titles may use a music word. Everything below the title says plainly
what a thing does. No invented numbers, clients or results.
