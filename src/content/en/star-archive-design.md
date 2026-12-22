---
title: "Planning the Star Archive, a site that reads the sky alongside tarot cards"
seoTitle: "Planning an AI fortune-telling site that combines astrology and tarot"
tags: [Star Archive, Planning, Astrology, Tarot, Algorithms]
summary: "I wanted a site that reads the sky at birth, the sky today and the cards I draw. My first questions were how much AI calls would cost and where to find sources for the readings."
---

The Star Archive is a **personalized fortune-telling site** I’m working on. I wanted a place that could compare the positions of celestial bodies at my birth with their positions today and interpret them alongside tarot cards I’d picked myself.

Imagine visiting the site to ask whether you might get back together with an ex. You enter your birth date, time and place, ask about a reunion and pick the cards you feel drawn to. You get a single reading that explains how the sky has changed since you were born, what the cards mean and what story the two might tell about your question.

That was the site I pictured on November 30, 2026, before I even had a name for it.

## Two things I wanted from day one

I started that day with a question.

> Can we make something that tells your fortune by combining the positions of celestial bodies with tarot cards?

I followed up by asking for real-time data on how the stars move. I also wanted to design the full deck in advance and let people draw their own cards.

As I worked out the details, I split the sky into two moments. First came **the sky at the moment I was born**. In astrology, a map of the positions of the Sun, Moon and planets at birth is called a natal chart. Second came **the sky at the time of the reading**. I wanted to start by checking where the planets were moving through my natal chart.

My first thought was to fetch live data. But a birth chart might need positions from decades ago, and a calendar of upcoming events would need future positions. So my first design included a way to calculate positions directly for any given date and time.

For tarot, I wanted a full deck of 78 cards. I imagined lavender and pale gold against a deep navy sky, with the shuffle and the turn of each card happening on screen. A card’s meaning changes depending on whether it comes up upright or reversed. For a spread of several cards, I also wanted to consider each card’s placement and its neighbors.

## What would a combined reading look like?

Let’s return to the imaginary reunion question from that first conversation. We tried it with one planet and two cards.

- **Venus retrograde** suggests revisiting past relationships and the feelings they stirred up.
- **Six of Cups, upright**, suggests memories of time spent together and a longing for those days.
- **Two of Swords, upright**, suggests hesitation and difficulty making a decision.

Venus and the Six of Cups both bring an old relationship to mind. If a similar theme comes up twice, should we take that as a sign that a reunion is likely?

The Two of Swords changes the story. You might miss your time together and still hesitate to reach out. It’s a chance to ask yourself **whether missing those days means you want to start that relationship again today**.

That was the job I had in mind for the interpretation engine. Look for themes shared by several clues, and keep the clues that pull in different directions in the reading too. I’d use repetition to decide which theme to focus on. It couldn’t tell me the odds of a reunion.

## My second question was about cost

As soon as I got an answer to my first question, I asked another.

> Doesn’t AI cost money?

I’d considered sending the celestial positions and the chosen cards to a generative AI model for a reading. But if people came back for daily fortunes, every visit would mean another paid call.

That led to my third question. Could I build my own AI? I added, “I mean, build an engine.”

Writing down what I needed for the reunion example gave me somewhere to start.

“The Six of Cups represents memories” only gets us so far. For a question about reuniting, those might be memories of an ex. For a work question, they might be experiences with former colleagues. I decided to organize each card’s meanings by orientation and topic, then mark symbols that connected the planets and cards. The engine could select meanings that fit the question and look for points of agreement and tension.

Next came the order of the story. In this example I’d start with longing, then move on to the reasons for hesitating. The first design combined prepared sentences and transitions in that order. I thought that could give us a basic reading without calling a paid external AI service.

## Could I trust the material going into the engine?

After looking over the design, I asked one more question that day.

> What do you think? Is this data reliable enough? I really want to do a decent job of this.

For celestial positions, I had a reference. I could enter the same time into JPL Horizons, a service from NASA’s Jet Propulsion Laboratory, and compare the coordinates with mine.

Even perfectly accurate coordinates can’t tell me why I read longing into the Six of Cups. I needed to track down the source of that interpretation and the context in which it’s used.

I decided to start by looking at the Western tropical zodiac for astrology and the Rider–Waite tradition for tarot. I needed a source and version for each interpretation and a way to check individual cases as the question or card orientation changed. That would let me check a reading against its references. Whether two people would actually get back together was beyond the scope of that test.

So I ended that day’s conversation about the API design with this request.

> Please lay out exactly where to collect reliable material on astrology and tarot and how to check it. Hold off on implementation for now.

I’d started by wondering whether I could track the stars in real time. Once I decided to build an interpretation engine, explaining **why Venus and the Six of Cups belong in the same story** became just as important as calculating the position of Venus.
