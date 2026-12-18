# Portfolio voice

Portfolio copy follows the voice of the `gatsby` repo. The rules come from `VOICE-GUIDE.md` and `CONTENT_FRAMEWORK.md` (section 4) there.

`gatsby` has two style guides. `WRITING-STYLE.md` asks for short, plain sentences. `VOICE-GUIDE.md` asks for a human voice with mixed sentence lengths, and it replaces the older guide for product-management content. Both use the same readability numbers. Portfolio copy follows `VOICE-GUIDE.md`.

## How the portfolio differs from a lesson

A lesson teaches a reader. A work-experience page reports what one person did. So:

- **Speaker.** Use "I" for what Aakash did and "we" for what the team did. Do not use the teacher's "you".
- **Facts.** Every claim about a person, a number or an event traces to a source Aakash supplied. The guide's ban on invented stories applies in full. Leave a `TODO(Aakash)` comment where a fact is missing. Do not fill the gap with prose.
- **Wording.** When Aakash's own documents state a point well, keep his phrase.

## The voice

- Open each section with a situation or a concrete artifact, not a definition.
- Mix sentence lengths. Most run 12 to 22 words. A few are short. A few reach 28 when a cause and its effect belong together.
- Keep paragraphs to three to five sentences. A one-sentence paragraph is rare.
- Name the cost of every decision. Say what it gave up.
- Take a position when the evidence supports one. Say what the answer depends on when it does not.
- Admit what is unknown, in one plain sentence.
- End a section when the point is made. Do not summarize it.

## What to avoid

- "It's not X, it's Y" and "not just X, but Y"
- openers such as "Let's dive in" and "It's important to note"
- three adjectives or three parallel clauses used for rhythm
- chains of em-dashes, and colons that set up a reveal
- closing lines that restate the point
- "game-changer", "unlock", "leverage", "navigate", "landscape", "robust", "seamless"
- bold on random phrases. Bold marks a defined term or one warning.

## Numbers and names

Numbers, dates, product names and versions stay exactly as the source gives them. Changing the voice never changes a fact.

## The check

```
npm run check:prose
```

The script applies the `gatsby` thresholds and lists the voice tells it finds.

| Measure | Pass | Warn | Fail |
|---|---|---|---|
| Average sentence length (words) | 20 or fewer | 21–24 | 25 or more |
| Sentences over 30 words | 12% or fewer | 13–19% | 20% or more |
| Flesch reading ease | 50 or more | 45–49 | below 45 |

Read each page aloud before you hand it in. Change any sentence you would not say to a colleague.
