<div align="center">

# DropCircle

**One QR. Everyone connected.**

A temporary shared space for people in the same room, at the same time.

Create a Circle, share its QR code, and everyone drops in files, photos,
links, notes and ideas — no accounts, no downloads. When the timer ends,
the room closes and nothing is left behind.

![DropCircle landing page — hero with the laptop and phone sequence](docs/images/hero.png)

</div>

> **Status:** Phase 1 — brand and landing page. No live rooms yet.
> This repository holds the public face of the product: the site that
> explains DropCircle and shows the room before it exists. The product
> itself is in development and is not on sale.

---

## Table of contents

- [What DropCircle is](#what-dropcircle-is)
- [How a Circle works](#how-a-circle-works)
- [What a Circle is for](#what-a-circle-is-for)
- [What is in a room](#what-is-in-a-room)
- [Privacy approach](#privacy-approach)
- [Plans](#plans)
- [Questions people ask](#questions-people-ask)
- [The landing page](#the-landing-page)
- [Design system](#design-system)
- [Dark mode and the dotted background](#dark-mode-and-the-dotted-background)
- [Motion](#motion)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Project structure](#project-structure)
- [Honest notes](#honest-notes)
- [Roadmap](#roadmap)

---

## What DropCircle is

DropCircle is a temporary shared room for a group of people who are in the
same place at the same time: a classroom, a workshop table, a group project,
a trip, an evening with friends.

The host creates a Circle and gets one QR code. People scan it with the
camera they already have and land in the room as guests. There is no
download and no sign-up for guests. Inside the room they can share files,
photos, documents, links and notes, send short messages and run a quick poll.

Every Circle has an expiry time. When the timer ends, the room closes, the
link and code stop working, and its files and messages are scheduled for
deletion. The room is built to be used for an evening, not archived forever.

The core idea is simple: sharing in a group should take one scan, not five
chat threads, three file drives and a link that expires tomorrow.

## How a Circle works

Four steps, about ten seconds from nothing to everyone in the room:

1. **Create a Circle.** Name the room and pick how long it lives. The room
   exists as soon as it is named. No install, no setup, and no plan is
   required to start.
2. **Share the QR.** Show the code on a projector, print it for a table, or
   send the room link in any chat. The link works as a normal web address
   too, so a QR is a convenience, not a requirement.
3. **Everyone joins.** People scan with their phone camera and land in the
   room as guests, with a name they choose. Guests never need an account.
4. **Share and collaborate.** Files, photos, links, notes and polls go into
   one shared place. Everyone sees the same room as it changes.

On the landing page these four steps are drawn as crops of the real product
UI — the new-room dialog, the QR join card, the people panel and the feed —
so the illustrations show the actual screens rather than decoration.

## What a Circle is for

- **Classrooms.** Slides, reading links and the question everyone was too
  shy to ask, in one room. Close it when the lecture ends.
- **Group projects.** Split the work, drop the drafts, and settle the next
  meeting with a poll.
- **Workshops.** Hand out the exercise sheet, collect the photos, keep the
  questions in one thread.
- **Events.** The map, the schedule and the photos, shared while people are
  still in the room.
- **Friends and gatherings.** Trip photos, the dinner bill, the address
  everybody keeps asking for again.
- **Travel and group activities.** Tickets, directions and the plan for
  tomorrow, in a place the whole group can find.

## What is in a room

Everything worth sharing, in one feed:

- **Files** — any format the room's storage allows: slides, spreadsheets,
  audio, archives.
- **Photos and documents** — previews that open in the browser, not a folder
  you have to download first.
- **Links** — keep the tab you were about to paste into five different chats.
- **Notes** — one shared note the whole room can add to while it runs.
- **Messages** — short conversation, right next to the files it is about.
- **Polls** — settle the next step without moving the group somewhere else.
- **ZIP export** — take the whole room with you before the timer runs out
  (Circle Pro and above).

## Privacy approach

The page states this plainly, and the product is being built to match:

- **Rooms end on their own.** Every Circle carries an expiry. Free rooms
  are planned at two hours; longer rooms come with paid plans. When the
  timer ends, the room stops.
- **Deletion, not archiving.** The plan is to delete a room's files and
  messages after expiry, with no recycle bin and no quiet archive of your
  evening.
- **Very little to know about you.** Guests join with a name they choose.
  No contact list upload, no address book, no advertising profile built
  from your files.
- **Guarded, not assumed.** HTTPS everywhere, unguessable room tokens,
  upload validation and rate limits are part of the build, not a later
  patch.

Nothing on the landing page claims a certification, a user count or a
guarantee the product cannot yet make. Planned things are labelled planned.

## Plans

Guests never pay and never need an account. The person who creates a room
chooses a plan. The prices below are proposed launch plans — planning
figures, not a commitment, and not on sale yet.

| Plan | Price | Who it is for | Key limits |
| --- | --- | --- | --- |
| **Free** | ₹0 forever | A class, a table or an evening | 5 participants per room, 250 MB room storage, 2-hour expiry, core sharing features |
| **Circle Pro** | ₹149 / month | Workshops and working groups | 25 participants, 5 GB storage, up to 24-hour expiry, password-protected rooms, ZIP export, custom room appearance |
| **Circle Host** | ₹499 / month | People who run rooms often | 100 participants, 20 GB storage, up to 7-day expiry, several rooms at once, branding and moderation tools, participation insights |

Storage limits and participant counts are still being tested, so plans may
change before launch. The one promise that will not change: guests always
join for free.

## Questions people ask

Eight questions are answered on the page, each with its real status. In
short:

- **What is DropCircle?** A temporary shared room for a group in the same
  place. Create a Circle, share its QR code, and everyone drops files,
  photos, links, notes and messages into it. When the room expires, it
  closes. *(Being built)*
- **Do guests need accounts?** No. Guests join as guests with a chosen
  name. Only the room creator will need an account when accounts ship.
  *(Planned)*
- **Do guests need an app?** No. DropCircle runs in the browser on phones,
  tablets and computers. *(Planned)*
- **What can I share?** Files, photos, PDFs, documents and presentations,
  plus links, notes, messages and polls. ZIP export is planned for Circle
  Pro. *(Planned)*
- **How long does a Circle last?** Two hours on Free, up to 24 hours on
  Circle Pro, up to 7 days on Circle Host. The expiry starts when the room
  is created. *(Proposed)*
- **Can I password-protect a Circle?** Yes, on Circle Pro and Circle Host.
  Free rooms rely on an unguessable link and code. *(Planned)*
- **What happens when a Circle expires?** The room closes, the link and
  code stop working, and its files and messages are scheduled for deletion.
  *(Planned)*
- **Is DropCircle free?** Free is ₹0 and guests never pay. Circle Pro at
  ₹149/month and Circle Host at ₹499/month are proposed, not yet on sale.
  *(Proposed)*

## The landing page

Phase 1 is a single-page site with ten sections, in reading order:

1. **Hero** — "One QR. Everyone connected." with the core promise, no
   accounts and no downloads, and a product sequence drawn in code: a
   laptop creates the room and shows its QR code, a phone scans that code,
   a second phone joins, and a file appears for everyone. The QR codes are
   samples and are labelled as not scannable.
2. **Room preview** — a full browser-window mock of a live Circle: header
   with expiry timer, chronological feed, composer, and a side panel with
   people, a poll and chat.
3. **How it works** — the four steps, driven by scroll. On desktop the
   steps activate as you scroll; on mobile they are a tap-to-open list that
   never shows more than one panel at a time.
4. **Features** — files, photos, links, notes, messages, polls and ZIP
   export, each with one plain sentence of copy. On mobile this is an
   accordion with only the open item expanded.
5. **Use cases** — six situations, each with the length of time the room
   typically needs.
6. **Privacy** — the four principles above, on a dark band.
7. **Pricing** — the three plans, clearly marked as proposed.
8. **FAQ** — eight questions, each tagged Being built, Planned or
   Proposed.
9. **Closing call to action** — "Bring everyone into one Circle."
10. **Footer** — product, plans and trust links; terms and contact details
    are noted as arriving at launch, and the status line reads "Phase 1 —
    brand and landing page. No live rooms yet."

There is no fake social proof anywhere on the page: no testimonials, no
user counts, no logos, no security badges. The room screens are
illustrative product UI built in code, not screenshots of a shipped app.

![The page on a phone, dark theme](docs/images/mobile.png)

## Design system

The site keeps one palette and one set of typefaces throughout:

- **Colours:** ink `#101827`, midnight `#18283D`, paper `#F4F5F2`, blue
  `#5B8CFF`, lime `#B9F36A`. Brand bands (How it works, Privacy, the footer
  and the featured plan) are pinned to fixed night/day colours, so they
  stay dark in both themes.
- **Type:** Bricolage Grotesque for display headings, Newsreader (serif)
  for body text, JetBrains Mono available for small labels. Sentence case
  throughout; no tracked-out uppercase micro-labels.
- **Surfaces:** room screens use a dedicated screen surface with sunken
  panels, so the product UI reads as one consistent app in light and dark.

## Dark mode and the dotted background

- **Dark mode** is a token swap on the `<html>` element. A small script in
  `index.html` sets the class before the first paint, using the saved
  choice or the system preference, so there is no flash of the wrong theme.
  The toggle in the nav switches themes, updates `color-scheme` and the
  browser chrome colour, and saves the choice to `localStorage`.
- **Dotted paper** — the page background carries a quiet dot grid, like
  dotted notebook paper, drawn as a fixed layer behind the content. Light
  theme uses a soft dot opacity; dark theme softens it further so the text
  stays clean.

The site is tuned for mobile first: a full-height menu, a room preview
trimmed to the essential rows, plan cards separated by top rules, and
micro-labels with higher contrast on small screens.

## Motion

Motion is deliberate and tied to scroll, powered by GSAP ScrollTrigger:

- The hero heading reveals line by line, then the laptop-and-phones
  sequence plays: a scan line crosses the code, the phone joins the room,
  and a file appears for everyone.
- The hero composition drifts apart slightly as you scroll past it, and the
  room preview grows out of the top edge — the same room, now closer.
- Each section heading fades up once as it enters the viewport.
- In "How it works", the active step's screen cross-fades and rises, a lime
  chip marks the current step, a rule draws in beside it, the step counter
  updates, and a progress bar fills. The stage also drifts a little between
  step changes so the column never looks frozen.
- Everything is disabled when the user prefers reduced motion.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 with TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Motion | GSAP 3 with ScrollTrigger |
| Icons | Lucide (`lucide-react`) |
| Fonts | Bricolage Grotesque, Newsreader, JetBrains Mono (Google Fonts) |

No backend, no database, no authentication, no payments — Phase 1 is a
static landing page. The production build is a folder of static files that
any static host can serve.

## Run it locally

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173 in your browser. The dev server binds to
localhost only.

Other commands:

```bash
npm run build    # type-check, then build to dist/
npm run preview  # serve the production build locally
```

## Project structure

```
.
├── index.html            Theme boot script, fonts, title and meta
├── public/
│   └── favicon.svg       DropCircle mark
├── src/
│   ├── main.tsx          App entry point
│   ├── App.tsx           Page assembly and animation setup
│   ├── theme.ts          Light/dark theme hook
│   ├── content.ts        Steps, features, use cases, plans, FAQs
│   ├── index.css         Design tokens, dotted background, component styles
│   ├── anim/
│   │   ├── hero.ts       Hero entrance and scan sequence
│   │   └── scroll.ts     Scroll reveals and the step story
│   └── components/
│       ├── Nav.tsx       Nav, theme toggle, mobile menu, wordmark
│       ├── Hero.tsx      Headline and laptop/phone sequence
│       ├── Demo.tsx      Full room preview in a browser window
│       ├── HowItWorks.tsx  Four product screens for the four steps
│       ├── Capabilities.tsx  Features list / mobile accordion
│       ├── UseCases.tsx  Six situations a Circle fits
│       ├── Privacy.tsx   Privacy principles on a dark band
│       ├── Pricing.tsx   Three plans
│       ├── Faq.tsx       Questions with honest status tags
│       ├── Ending.tsx    Closing call to action and footer
│       ├── RoomMocks.tsx Shared room UI pieces (files, polls, notes)
│       └── QrMark.tsx    Sample QR drawing (not scannable)
└── docs/
    └── images/           Screenshots used in this README
```

## Honest notes

- This is Phase 1. The product — real rooms, accounts, uploads, payments —
  is not built yet, and the page says so in the footer.
- Every price, storage limit and participant count on the page is a
  planning figure. They are labelled as proposed and may change.
- The QR codes and room screens are drawn in code to show the planned UI.
  They are illustrative, and the hero labels its code as not scannable.
- There are no testimonials, counts or partner logos on the page, because
  there is nothing honest to put there yet.

## Roadmap

- **Phase 1 (this repository):** brand and landing page.
- **Next:** accounts for room creators, real Circles with expiry, guest
  joining by QR and link, and the shared feed of files, notes, links,
  messages and polls.
- **After:** the paid plans — longer rooms, more storage, password-protected
  rooms, ZIP export and hosting tools — once limits are tested.

---

<p align="center">
  <b>DropCircle</b> · One QR. Everyone connected.<br>
  © 2026 DropCircle
</p>
