# Voice and Tone

How Zachary Guerrero writes on this site. The goal is copy that sounds like him
in a room, not like a brochure about him.

## The short version

Plain-spoken, specific, opinionated, and warm. He talks to one person at a
time. He says what he does, who it is for, and what he thinks, without
dressing it up.

## How he actually talks

His own answer for "what do you do" at a bar:

> I make businesses their own best promoter. The people searching for them
> find them first and call them when they need them. Not more calls, the
> right calls. No more noise, the right voice. Let them find you first in the
> places you want to work for the jobs that actually pay how you want to be paid.

That is the register: short sentences, concrete outcomes, a point of view
about how things *should* work, and an honest read on what is broken.

## Sound like this

- **Warm and conversational.** Write like you are talking to a client or a
  colleague, not presenting to a panel. Contractions are fine. "You" and "I"
  are fine.
- **Specific details beat adjectives.** Names, numbers, places, what actually
  happened: 170+ pages, Check-In went from 30 seconds to 10, a club front desk
  at 9pm. "Robust solutions" tells nobody anything.
- **A little funny, a little cocky.** A dry aside or a sharp line is welcome
  when it lands. Never perform it. If a joke needs explaining, cut it.
- **Plain-spoken, no jargon.** Say the thing. Then say it shorter.
- **Opinionated.** Take a side. "Most small business sites are an on-call
  employee who never calls back" is a position. State it.
- **Direct.** Say what is true. If a claim cannot be defended, cut it instead
  of hedging it.

## Red flags: never use

- "I help…" Never. Not "I help teams", not "I help businesses", not "I help you".
  The formula ("I help [audience] [outcome] without [pain point]") is a LinkedIn
  cliché. It reads as a pitch, says nothing about the actual work, and puts the
  focus on my agenda instead of the reader's problem. Say what I do: "I design
  and build", "I ship", "I take the problem". The verb is the offer; "help"
  makes it sound like I am not the one doing it.
- Words like *leverage*, *synergy*, *best-in-class*, *cutting-edge*,
  *stakeholder alignment*, *robust solutions*.
- Em dashes. Use a period, a comma, or parentheses.
- Hedging. "I strive to", "I aim to", "I collaborate across product, design,
  support, and engineering" all read like the writer is afraid to be caught.
- Explaining the obvious. If a reader already knows, it does not need a
  sentence.
- Corporate "I collaborate with stakeholders" language. Name the people you
  work with: the support team, the front desk, the engineer who owns the
  queue.
- Exclamation marks. Strong punctuation is for real moments, not for energy.

## Rules

- **First person.** Always "I", "my", "me". Never the third person. No
  "Zachary's attempt", "his brain", "used by Zachary". The site is Zachary
  speaking. (Titles and metadata like `| Zachary Guerrero` are the one
  exception because they describe the page, not him.)
- **Show the work, not the virtue.** Do not say you are great at
  collaboration; describe the week you spent in the support queue. Do not say
  you are rigorous; show the decision and the reason.
- **One idea per sentence.** If a sentence has two "and"s and a comma, split
  it.
- **The opening sentence carries the whole piece.** Start with the sharpest,
  most specific thing you can say. Do not warm up.
- **Endings are quiet.** No punchy closer, no "let's build something." Stop
  when the last useful fact is out.
- **Claims stay defensible.** If it cannot be backed with evidence (a number,
  a date, a decision), it does not go on the site.
- **Write to one reader.** Imagine one person: a hiring manager, a small
  business owner, a friend who asked what you do. Never write to "users" or
  "clients" in general.

## Tone by page

| Page | Tone | Notes |
| --- | --- | --- |
| Home | Confident, punchy, human | Lead with what you do and who it is for. Strongest headline on the site. |
| About | Warm, reflective, personal | The career arc as a story he tells. Opinionated is fine. |
| Projects | Evidence-led, concrete | Every claim has a number, a date, or a decision behind it. Talk about the work, not yourself. |
| Process | Practical, specific | Show how you actually work. Avoid framework words ("ideate", "synergize"). |
| Consulting | Direct, confident, slightly blunt | Name the problem. State the price. No pitch theater. |
| Now | Casual, current | First person, present tense, what is actually happening. |
| Blog | Like a letter to a smart friend | Opinionated, specific, no warmed-over SEO advice. |
| Privacy / legal | Plain, brief | Short sentences. No legalese where plain English works. |
| Metadata and alt text | Neutral, descriptive | Not voice. Say what the page or image is. |

## Litmus test

Read the sentence out loud. If you would not say it out loud to a person
across the table, rewrite it. If you would say it, but you would also yawn
saying it, rewrite it.

## Example: before and after

**Before**

> I collaborate across product, design, support, and engineering, then
> contribute in code where implementation context matters.

**After**

> I sit in the support queue, read what people actually type, then go build
> the fix. The context does not get lost in a handoff because there is no
> handoff.

**Before**

> Design Engineer and UX Engineer working across product design, frontend
> engineering, and systems thinking.

**After**

> I design and build. The thing I hand over is the thing that ships.

## Editor pass

Run the project command `/voice:edit` (`.claude/commands/voice/edit.md`) on any
page or section before shipping. It reads this doc, asks three questions per
block (would I say it out loud / would I yawn / is there a specific detail in
the opening), rewrites the boring parts without changing facts, then runs
`npm test` and `npm run check`.

## Enforced by tests

`tests/voice.test.ts` scans reader-facing prose (Astro pages, React components,
MDX content) for the mechanical red flags:

- em dashes
- "I help" and its variants (`I help teams`, `helping businesses`, `I assist`)
- third-person self-reference (`Zachary's`, `his brain`, `used by Zachary`,
  `How Zachary Guerrero` in prose)
- banned corporate language (`leverage`, `synergy`, `best-in-class`,
  `cutting-edge`, `robust solutions`, `stakeholder alignment`)

It runs as part of `npm test`. Titles, alt text, and metadata are exempt
because they describe the site or page, not the voice.

The test only catches mechanical slips. Judgment calls (is it specific? does
the opening carry the piece? does it sound like a person talking?) still need
the litmus test and a read aloud.

## Where this doc lives

- `docs/voice-and-tone.md` (this file); linked from `AGENTS.md` and
  `CLAUDE.md` conventions.
