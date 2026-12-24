# Design

The look of tanishsen.com. New work follows this file. If something new needs to break a rule, change the rule here first.

## The idea

Code and design played like music. The page is a record at night: near-black ground, navy light, small amber accents.
One record runs through the whole site. It turns in the hero, comes out of its sleeves in Projects, rolls down the line
in Experience and is what the drawing in Approach turns into.

## The home page

Header with the "tanish" wordmark and its four sound bars, then:

1. Hero: "Canvas Meets Code" as large as the page, the record with my photo, the two italic lines, who I am, two buttons
2. The line of phrases. It moves when you scroll and stands still when you stop
3. About: "The Design Behind the Dev", with what is playing now and My Philosophy
4. Projects: "Digital Compositions", four sleeves in a crate and a list of the rest
5. Agents: "Agents in Concert"
6. Experience: "Experience Snapshot" and Achievements
7. Stories: "Recorded Live", one story as its cover with a second photo lying on it and what a company said about it, and
   the other stories as cards
8. Skills: "Technical Symphony", with where I used each tool
9. Approach: "From Rough Take to Record", one line drawn four times
10. Contact: "Let's Compose Together", and the footer

These titles and the hero's words stay. A section earns its place by saying something the others do not.

## Colour

| Use | Light | Dark |
|---|---|---|
| Ground | white | zinc-950 |
| Card | white, zinc-200 border | zinc-900, zinc-800 border |
| Text | zinc-900, zinc-700 | zinc-100, zinc-300 |
| Quiet text | zinc-600 | zinc-400 |
| Navy (`primary`, `secondary`) | #273281, #3d468b | the same, used as fills |
| Contact | #1e2866, white text | the same |
| Navy as text | `text-primary` | `text-indigo-300` |
| Amber (`accent`) | #e6a817 | #e6a817 |

- Navy text on zinc-950 is too dark to read. Use indigo-300 for text and indigo-400 for lines in dark mode.
- No gradient text and no glow. Color sits in one word, one line or one small mark.
- Amber is for one small thing at a time: the needle, a note, the line under the open section. Never a large fill. The
  bars at the end of the page are the one place with more of it.
- A flow step uses its own five colors, see below. Nothing else does.

## Type

Two voices. **Geist** says what a thing is. **Newsreader italic** (`font-voice`) is me talking: the hero's two lines, the
couplet in Experience, My Philosophy and the last line. Nothing else is set in it, and never one word inside a Geist line.

| Class | Where | Size |
|---|---|---|
| `.display` | The hero only | The first line fills the page |
| `.section-heading` | Section and page titles, left aligned | 2.5 to 5.25rem, tight |
| `.title` | A project, a job, a step | 1.5 to 2.25rem |
| `.lede` | The first words of a section | 1.25 to 1.625rem |
| body | Everything else | 1rem to 1.125rem, zinc-700 / zinc-300 |
| `.note` | Dates, labels, captions | 0.875rem, zinc-600 / zinc-400 |

Small text is never under 12px. Text people need to read is 14px or more. Labels are in sentence case.

## Stories

`/stories` is everything about me on one page, and `/stories/<name>` tells one thing that happened. The words and photos of
a story are in `lib/stories`, the files in `public/stories`.

- To add one: `node scripts/story-photos.mjs <name> <photos>`, write `lib/stories/<name>.ts` like the others, list it in
  `lib/stories/index.ts`. The home page, the sitemap, the search data and the page itself follow.
- Photos are shown as they were taken. They are cropped and made smaller, never retouched. People in them agreed to it.
  No strangers' faces.
- A quote is word for word, with the name of who wrote it and a link to it. It is set in Geist: `font-voice` is only me.
- The heart curve under the title of Cardiogram is the one drawing on a story page. Another story gets its own, or none.
- The first story in the list is shown large, with a second photo and a company's words. The others follow as cards, two in a row.
- A video stands next to the words like a photo: light gray frame, a picture from the app, a dark play button, title and
  length. Nothing is asked from YouTube before the press.
- A person's part is only written down where it is known. A name links to their own page if they shared one.

## Space and shape

- Content sits in `.wrap`: 96rem wide at most, with the same side padding as the header.
- A section has `.section` space above and below (6 to 11rem). Space and a change of layout part two sections. No divider,
  no pill above a title, no bar under it.
- Two sections in a row never share a layout.
- Hairlines before cards. A card is for a thing you can pick up: a sleeve, a flow, the player.
- Corners: `rounded-lg` for sleeves and pictures, `rounded-2xl` for flow cards, pills for buttons and tags only.
- Buttons: the main one is solid navy, the second an outline. See `components/ui/button.tsx`. Every target is 44px or more.

## Motifs

For the page itself, not for graphs or the orb: the record, its needle, the amber bars. Starting the record lets three notes
out. There are no other music signs.

**The record is a real player, and the only switch for its music.** It stands still until someone presses it. Then it turns,
the needle comes down and the music starts with it. A second press lifts the needle and the record runs out. A hand can turn
it, and the music follows the hand. The bars beside my name show what is playing. The music gets quieter down the page and
while the orb talks, is silent while the orb listens, and ends when the page is left. `scripts/side-a.py` makes the music, so
nobody else has a right to it.

## Motion

Movement explains something or answers someone. If it does neither, it goes.

- **Timing.** 160 to 240ms for an answer to a press or a pointer, 700 to 1100ms for an entrance. Everything enters with
  `--ease-out` and moves on screen with `--ease-in-out`.
- **Page load** is CSS alone, so it starts with the first paint: the words rise line by line and the record arrives.
- **Scroll** is GSAP, in `components/motion`. Titles rise out of a mask, blocks follow, pictures open. Each scene is a
  function that finds its elements by a `data-` attribute. Sections stay server components.
- What is on screen when the script arrives is never hidden. Without JavaScript the whole page is there.
- **Nothing loops** except the record and its bars, and only while it plays. Loops off screen are paused.
- Transform, opacity and clip-path only. No scroll listeners: ScrollTrigger or IntersectionObserver.
- With reduced motion, show the end state. The record still turns when it is pressed, and the bars stay still.
- Sound never starts by itself.

## Flow graphs

`components/flow` draws every graph, and the studio uses the same shapes. It started from
[Agent Graph](https://21st.dev/@algorizetech/components/avara-agent-graph) by algorizetech: the badges, the light along a
line, the tools in a card and the list for phones. The bar to go through a run takes its idea from
[Agent Trace](https://21st.dev/@n1m4mz/components/agent-trace) by n1m4mz.

- **The shape says what a step is.** What someone asks is a speech bubble in black or white, and what comes out is a navy
  one. A router is as wide as the ways it can pick, and each way is a tab under it. A step that thinks is a card, with
  its tools as rows. A check has a point on both sides, a person is round, and plain code or data is a slim gray pill.
- A flow runs from top to bottom around the middle of a plain canvas. Only the studio has dots, because cards snap to them.
- The icon shows what the step is about: a train, a plane, a stamp (`lib/flow/icons.ts`). No robots, no sparkles.
- Colors have one meaning each and only fill the tile of the icon: violet for people, blue for agents, amber for decisions,
  gray for plain code. Navy is the request on its way and what it becomes.
- Lines are 2px and gray. They never run behind a card or across each other, and nothing is written over a card.
  `lib/flow/layout.test.ts` checks that. Only a line that goes back has an arrow head.
- **A run shows what is handed over.** A packet runs along the line, the line fills with navy, and a label stays on it that
  says what the next step got (`out` in the flow). These are examples and the page says so. The result is an empty outline
  until the request arrives.
- The bar under the play button has one piece for each step. Press or drag to go to any of them.
- On a wide screen the words, the button and the bar stay in view beside the graph. Under 724px the graph is a list with a
  rail on the left. Steps that others pass hang on the rail.
- No notes and no sound bars here.

**The studio** is one frame that fits the first screen: the graphs as tabs, the canvas, the steps to add in a dock on it, and
the run under it.

## The orb

A glass ball with colored smoke inside and a face on the front (`components/orb/shader.ts`). It has its own colors: sky and
indigo above, rose and amber below. No music on it.

- **The face says what it does.** At rest it breathes, blinks and looks around. Listening: wide eyes and rings that go out.
  Thinking: it looks up, the smoke turns fast and two lights run round it. Speaking: the mouth. Failed: pale and sad.
- **The mouth follows the voice.** The recording, or the browser, says when each word starts, and `lib/orb/mouth.ts` turns its letters into
  mouth shapes. If a voice does not report words, they are worked out from its pace.
- **It reacts.** The eyes follow the pointer, the finger and what is typed. It gives way when pressed, stretches when
  pulled and blushes when stroked. A pull is play and does not press the button.
- All of this moves on springs in `lib/orb/face.ts`. With reduced motion each state is one still picture.

## Words

First person, plain English, short sentences. Section titles may use a music word. Everything below the title says plainly
what a thing does. No invented numbers, clients or results.
