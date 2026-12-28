---
title: "Planning My Star Archive — Bringing birth charts and tarot cards into one reading"
seoTitle: "Planning an AI fortune-telling site that combines astrology and tarot"
tags: [My Star Archive, Planning, Astrology, Tarot, Algorithms]
summary: "I wanted to combine a birth chart, today’s planetary positions and a tarot spread in one reading. Before writing any code, I had two questions. What would each AI call cost, and where could I find reliable sources for the interpretations?"
---

[My Star Archive](https://mystararchive.com/) is a **personalized fortune-telling site** that reads your birth chart alongside the tarot cards you draw. Here’s the scene I pictured when I first sketched out the idea.

Suppose you’re wondering whether you and your ex might get back together. You enter your date, time and place of birth, ask your question and pick the cards you feel drawn to. You get a single reading that explains how the planets have moved since you were born, what the cards mean and how the two relate to your question.

That was the site I pictured on November 30, 2026, before I even had a name for it.

## Two things I wanted from day one

I started that day with a question.

> Can we make something that tells your fortune by combining the positions of celestial bodies with tarot cards?

I followed up by asking for real-time data on how the stars move. I also wanted to design the full deck in advance and let people draw their own cards.

As I worked out the details, I realized I needed to compare **the sky at birth** with **the sky at the time of the reading**. In astrology, a map of the positions of the Sun, Moon and planets at birth is called a natal chart. I wanted to see where the planets were passing through that chart on the day of the reading.

My first thought was to fetch live data. But a birth chart might need positions from decades ago, and a calendar of upcoming events would need future positions. So my first design included a way to calculate positions directly for any given date and time.

For tarot, I wanted a full deck of 78 cards. I imagined lavender and pale gold against a deep navy sky, with the shuffle and the turn of each card happening on screen. A card’s meaning changes depending on whether it comes up upright or reversed. For a spread of several cards, I also wanted to consider each card’s placement and its neighbors.

## What would a combined reading look like?

Take the question about getting back together with an ex. In that first conversation, I tried working through it with one planet and two cards.

- **Venus retrograde** suggests revisiting past relationships and the feelings they stirred up.
- **The upright Six of Cups** brings back memories of time spent together and a longing for those days.
- **The upright Two of Swords** suggests hesitation and difficulty making a decision.

Venus and the Six of Cups both bring an old relationship to mind. If a similar theme comes up twice, should we take that as a sign that a reunion is likely?

The Two of Swords changes the story. You might miss your time together and still hesitate to reach out. It’s a chance to ask yourself **whether missing those days means you want to start that relationship again today**.

I wanted the interpretation engine to pick out recurring themes while keeping details that pointed in a different direction. Here, the repetition tells me to start the reading with nostalgia. It tells me nothing about the odds of getting back together.

## My second question was about cost

As soon as I got an answer to my first question, I asked another.

> Doesn’t AI cost money?

I’d considered sending the celestial positions and the chosen cards to a generative AI model for a reading. But if people came back for daily fortunes, every visit would mean another paid call.

That led to my third question. Could I build my own AI? I added, “I mean, build an engine.”

Writing down what I needed for the reunion example gave me somewhere to start.

“The Six of Cups represents memories” only gets us so far. If you’re asking about getting back together, those might be memories of your ex. For a work question, they might be experiences with former colleagues. I decided to organize each card’s meanings by orientation and topic, then mark symbols that connected the planets and cards. The engine could select meanings that fit the question and look for points of agreement and tension.

Next I had to decide how to tell the story. In this example I’d start with longing, then move on to the reasons for hesitating. The first design combined prepared sentences and transitions in that order. I thought that could give us a basic reading without calling a paid external AI service.

## Could I trust the material going into the engine?

After looking over the design, I asked one more question that day.

> What do you think? Is this data reliable enough? I really want to do a decent job of this.

For celestial positions, I had a reference. I could enter the same time into JPL Horizons, a service from NASA’s Jet Propulsion Laboratory, and compare the coordinates with mine.

Even perfectly accurate coordinates can’t tell me why I read longing into the Six of Cups. I needed to track down the source of that interpretation and the context in which it’s used.

I decided to start by looking at the Western tropical zodiac for astrology and the Rider–Waite tradition for tarot. I needed a source and version for each interpretation and a way to check individual cases as the question or card orientation changed. That would let me check a reading against its references. Whether two people would actually get back together was beyond the scope of that test.

So I ended that day’s conversation about the API design with this request.

> Please lay out exactly where to collect reliable material on astrology and tarot and how to check it. Hold off on implementation for now.

I’d started by wondering whether I could track the stars in real time. Once I decided to build an interpretation engine, explaining **why Venus and the Six of Cups belong in the same story** became just as important as calculating the position of Venus.
