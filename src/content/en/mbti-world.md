---
title: "A Reel about a world of INFPs inspired What If There Were 16 Earths?"
seoTitle: "What if everyone had the same MBTI type? 16 worlds imagined with GPT"
tags: [JavaScript, Cloudflare Workers, MBTI, GPT]
summary: "What would life be like if everyone had my MBTI type? I built a site to compare GPT-generated stories and deployed it on Cloudflare Workers."
---

I was scrolling through Reels when I came across a video about a world populated entirely by INFPs. It left me with one question.

**What would happen if everyone in the world had my MBTI type?**

If I walked into work and my manager, the person next to me and the new hire all had my type, would everything run more smoothly? Or would we all put off the same tasks?

I started out curious about my own type. Then I figured anyone should be able to pick theirs, so I made an Earth for each one. The result was [What If There Were 16 Earths?](https://mbti-world.sonjetty.workers.dev/).

## One situation, two worlds

**I used GPT to generate the scenarios and dialogue for each MBTI type.** I made up the reactions and scores for fun.

In each world you can read about a day at work, dating, running a country and what happens when a single visitor of a different type arrives. I also built a comparison screen so you can spot the differences between two worlds at a glance. Both face the same sudden power outage.

- **ISTP** “I’ll check the breaker first. Anyone have a flashlight?”
- **ENFP** “Let’s all work together! …Wait, who’s fixing it?”

Choose your type and a friend’s to see the first words spoken in each world side by side.

## It started with editing one line of dialogue

The first version packed the interface and every story into a single HTML file. Eight chapters per world meant 128 chapters in total. To change one line, I had to find it among the tags that shaped the speech bubbles.

I moved the stories into `worlds.json`, grouped by type. Now I can write a line like `Manager: “Where are you?”` and the build turns the name and dialogue into a speech bubble.

That rule can introduce a strange new character. In the INTJ world, everyone leaves at the same time and takes the same detour, causing a traffic jam. The chapter ends with this line.

**Postmortem title: “We didn’t expect everyone to leave at the same time.”**

If everything before the colon counts as a name, “Postmortem title” gets a speaking part. So the parser checks for a fully emphasized paragraph first, then checks for dialogue. That sentence is still in the tests I run before deployment.

## How I deployed it

I generated the stories in advance. JavaScript in the browser handles choosing a type and comparing two worlds. With no need to call GPT each time someone visits, I could deploy static files without a separate API server.

Running `npm run deploy` in the project does three things.

1. Tests check for all 16 types and 128 chapters, along with the links in the table of contents and the speech bubbles.
2. Vite inserts the stories from the JSON file into the HTML and gathers the result, CSS and JavaScript in `dist`.
3. Wrangler, Cloudflare’s deployment tool, uploads the files in `dist` to Cloudflare Workers.

The Reel that started this was about a world of INFPs. In my version of that world, a lone ENTJ lands in Chapter 7. Here’s their first conversation.

- **INFP** “I want to write a story, but I’m not quite ready…”
- **ENTJ** “How about writing just one page today?”

[What happens when one ENTJ lands in a world of INFPs? Read on](https://mbti-world.sonjetty.workers.dev/#world-INFP-visitor)
