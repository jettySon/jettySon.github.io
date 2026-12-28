---
title: "Redesigning Remory’s home button, deck picker and study history"
seoTitle: "Flashcard app UX — Redesigning navigation, deck selection and study history"
tags: [Remory, UI, UX, Flashcards]
seriesName: "Remory"
summary: "Why did I take the bounce out of a button I’d just animated? I revisited my design notes to see how a card count turned into a deck picker and how review history came to fit on a single line."
---

Looking back through my chats from the early days of Remory, I found two messages I’d written on the same day.

> Give the Create deck button a little animation too.

A few screen revisions later, I wrote this.

> Take the animation off the Create deck button.

I had one more request that day. Could we make motion throughout the app a little smoother?

## A button that stays put and a dialog that slides into view

I’d tried several flashcard apps while studying for a certification exam, and I didn’t love the way some of them looked. If I was going to build my own, I wanted to enjoy looking at it. I even had a specific request for Mongi, Remory’s mascot. I wanted a simple, soft, round character I wouldn’t get tired of seeing every day.

On November 18, I reworked the home banner for people who hadn’t made a single card yet. I changed “My little study room” to “Little by little.” Underneath I wrote, “Start with what you learned today, one card at a time.” I made the cloud-shaped Create deck button float up and settle back down when it first appeared. It moved three pixels.

Something felt off. First I removed the shadow. Still unhappy, I looked at the whole banner again. I liked the background color and Mongi, but the size and position of the clouds, the button shape and even the wording bothered me. In the end I took out the motion and the arrow, leaving just “Create deck” inside a rounded border.

The animation I wanted to smooth out was the one that played **after I tapped the button**. The Create deck and Settings dialogs popped into view so abruptly that the app felt choppy. I made them slide up a little as they opened and back down as they closed.

Looking back, I can see where I wanted motion. I liked the screen responding smoothly to something I’d done much more than seeing a button bounce as soon as I arrived.

## Which deck opens when I tap “1 card”?

The next day I looked at what appeared in that same spot once you’d added some cards. Under “Today’s review” was a button labeled “1 card.” At first I just wanted to simplify it by taking out the arrow, as I had with Create deck.

Then, while asking to change “1 card” to “Review,” I added a question.

> And if I have several decks, which one am I studying? Surely we’re not mixing them all together?

We were. Starting a review from Home pulled in every card due that day across all decks. You could have English vocabulary and certification questions in separate decks and still flip straight from an English word to an exam question.

<img src="../../../images/remory.webp" alt="Today’s review and the Review button on the Remory home screen" />

So I made the review start immediately if you had one deck and added a deck picker if you had several. Once that worked, I wanted to pick a deck with nothing due today, too. The exam might be tomorrow and the next review the day after.

Now you can pick any deck to study again, even when no cards are due. The feature went from “Free review” to “Study again” before I settled on “Repeat study.”

## I wanted to see my history, just somewhere else

On November 23, I tried adding review history to each card. That’s when I spelled out exactly what was getting in the way of studying.

> I need to be able to pick Again or Hard right under the card. The problem is that the history comes first.

After checking the answer, you rate your recall as Again, Hard, Good or Easy. With a separate history box directly under the card, I saw the button I’d tapped last time before I could see the buttons I needed now.

I still wanted to know how many days had passed since I last studied the card and what I’d picked. A single line of small text inside the card was enough for both.

<img src="../../../images/remory-review.webp" alt="“Studied today · Good” in small text inside the card, with four rating buttons immediately below it" />

You can see “Good” twice in that screenshot. The small “Studied today · Good” inside the card is my previous rating. The larger “Good” below the card is a button I can tap now.

I remembered struggling to balance a pretty design with a screen that let me focus. My words at the time were much more specific. I asked for motion, then asked for it to stop. And when I asked to see the history, I added one more line.

> Don’t give it a whole section.

I don’t always need to know how I rated a card last time. But every time I finish a review, I have to choose a rating. That’s why the “Good” I can tap gets more room.
