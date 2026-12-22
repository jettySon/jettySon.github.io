---
title: "But I only drew one card! Harness engineering in the Star Archive"
tags: [Harness engineering, AI agents, Star Archive, Tarot, Testing]
summary: "My one-card tarot reading asked me to consider another card. I kept that sentence in a test and ran it against all 78 cards, upright and reversed."
---

> Pick one thing to explore about “beginnings” in the “card of the day” position. Consider it alongside the question in the other position.

What other position? **I only drew one card.**

[The Star Archive](../star-archive-design/) is a site I’m building that reads tarot cards alongside the sky at the time of your birth. In a spread with several cards, each position can pose a different question. The first card might describe the situation you’re in, and the second might point to something you’ve overlooked.

The daily reading I was working on had exactly one position. There wasn’t even a way to draw another card.

That awkward sentence is still in the codebase. Open the frontend test file and you’ll find it under the name `oldEnding`. The next time an AI agent works on this code, it can reproduce the problem without me having to explain it again.

## What can an agent learn when it starts a new task?

My first commit to the Star Archive API set up the development environment and the verification harness. The second added tests for comparing celestial positions. The API for looking up those positions came third.

Working with an AI agent that could edit code and run tests raised three questions for me. **Where would an agent starting a fresh conversation look for instructions? What could it run? What could it actually claim to have verified?** For me, harness engineering meant putting the answers in the project itself.

For example, there’s a file in the API repository that puts the Sun at 123.456 degrees. I made up that number to test the data format. Successfully reading it back tells me nothing about the accuracy of the calculation.

I spelled out what synthetic data can establish in [AGENTS.md](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/AGENTS.md). The file itself is marked as synthetic, and a test checks that label. I keep the reference data from NASA’s Jet Propulsion Laboratory in a separate directory for comparisons with calculated positions.

The checks also depend on what changed. For Java code, the command is `./scripts/harness.sh verify`. Changes to how we store data also need `verify-db`, which starts a temporary MySQL instance. If Docker won’t start, the work log should say that the database checks are still outstanding.

That’s a lot to repeat in every prompt. So `AGENTS.md` links to a [guide to the checks for each kind of change](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/docs/verification.md). The work plan template has separate spaces for the acceptance criteria I set before a change and what I actually verified afterward.

Even with all that in place, there was still room for an “other position” to slip into a one-card reading.

## I’d checked all 78 cards in both directions

An upright tarot card and its reversed counterpart have different readings. That makes 156 cases for the daily reading alone.

If I kept drawing cards in the UI, I could be waiting a long time for the last one. The [API checks](https://github.com/jettySon/the_star_archive_api/commit/56b3b2dcf43b1421036b1d64cb2ac57912a1d9fe) fix the position and orientation of each card in advance, select the desired position and request a reading. They check that the response contains the card I picked, that the evidence and citations match the source material, and that fetching the reading again returns the same result.

Would these checks catch the sentence at the top of this post? Here’s one line that checks the passage tying the clues together.

```java
assertThat(result.path("synthesis").path("text").asText()).isNotBlank();
```

“Consider it alongside the question in the other position” is a perfectly nonempty sentence. With the right card and citations, a response containing it could pass.

When I counted 156 cases, I was counting **combinations of cards and orientations**. I still hadn’t read 156 endings to see whether they made sense for someone holding a single card.

## I put the same mistake into 156 readings

On the frontend, I tried turning the exercise around. I changed the card and its orientation each time, but deliberately gave every reading the same bad ending. Could the code still produce a passage that made sense for one card?

Here’s a simplified version of the loop body from [the test I added](https://github.com/jettySon/the_star_archive_front/commit/d2a6296b6efc7b3dd3bcf7d79ee05db9b8a48875).

```js
const report = fixture(row.cardId, row.orientation, row.summary)
report.synthesis = { text: oldEnding }

const result = reviewedDaily(report) ?? singlePositionFallback(report)

assert.ok(result?.length)
assert.doesNotMatch(result.join(' '), /다른 자리의 질문/)
```

The expression on the last line looks for the Korean phrase “the question in the other position.” That can be perfectly good advice in a multi-card spread. And even a one-card reading might already have a good ending. I added separate checks that the replacement function leaves things alone when there are two cards, the ending is different, or the evidence doesn’t match the card’s orientation.

When I tried the upright Ace of Wands, I got this passage.

> If you suddenly feel like making a picture book, you might spend the afternoon sketching a character for the first page in the corner of a sheet of paper.

I turned the same card upside down.

> If the rehearsal room is booked solid on the day you want to practice, what’s holding you back might be the space, not your motivation.

Only a handful of the 156 cases had scenes like these. Five already had their own passages, and I added four more. The remaining 147 used the basic interpretation for that card and orientation. I kept those counts in the test, too. If I accidentally switched all 156 cases to the basic interpretation, the phrase “the question in the other position” would still be gone.

## I ran the test file twice

While writing this post, I ran the same frontend test file twice. The first time, I supplied just the file name.

```sh
node --test test/reviewed-daily.test.mjs
```

The second time, I set `STAR_REVIEWED_INPUT` to the path of the card data I’d reviewed for that release.

| Input supplied | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| None | 2 | 0 | 2 |
| Reviewed card data | 4 | 0 | 0 |

Zero failures both times. One of the two tests skipped on the first run was **the one that goes through all 156 cases**.

Now when an agent tells me the tests passed, I’m interested in the next line. Which data did it use? Did it skip anything?

The frontend’s `AGENTS.md` points to `VERIFICATION.md`, which explains how to supply the card data. If the agent can’t access that file in its environment, here’s how I’d like it to report the first run.

> I checked the replacement conditions with synthetic data. The approved card data was unavailable, so two tests were skipped, including the one covering all 156 readings.

## The next card I’d change

Suppose I wrote a scene for the upright Six of Cups, the example from [my first plans for the Star Archive](../star-archive-design/). The number of basic interpretations would drop from 147 to 146, and the test would fail.

If the agent simply changed the expected count to 146, I’d still have no idea which card changed. Next time, I’d start by writing a test that looks for the new scene on the upright Six of Cups and the original reading on the reversed card.

The current regular expression would also miss “Look at the card beside it.” And I still need to read the new scene myself to decide whether it captures the longing I see in the Six of Cups.

Building the Star Archive has made me think about where to keep a sentence once I’ve reviewed it. The picture book stayed in the reading for the Ace of Wands. The advice to look at another card stayed in the test, so I can make the same mistake again on demand.
