---
title: "I sat down to study for a certification and built a flashcard app"
seoTitle: "Building Remory with React and Android WebView while studying for a certification"
tags: [Remory, React, TypeScript, Android, WebView, Flashcards]
seriesName: "Remory"
summary: "I clicked the bulk import button, opened Excel and drew a blank. Here’s how I redesigned card entry and brought Remory from the web to Android."
---

I tried a few flashcard apps while studying for a certification. One had menus in English, so it took me a while to find the features I needed. Another offered bulk imports but barely explained how to prepare the file.

Some apps had a fixed way of organizing cards that didn’t fit my subjects. And honestly, it was hard to find one pretty enough to make me want to open it every day.

So I decided to build a flashcard app I’d enjoy using. From day one, I wanted to release it for others too. I combined REMEMBER and MEMORY to get the name [Remory](https://remory.kr/).

## What goes in each Excel column?

When you create a single card, the fields can say “Question” and “Answer.” The moment you click Bulk import and open Excel, those hints disappear.

Say you’re studying networking. You could put “What does DNS do?” in one cell and “It translates domain names into IP addresses” in the next. But what about multiple choice? Should the correct answer come first? Do all the options go in one cell? Can the first row contain column headings?

In Remory, **choosing a card type lets you download an Excel template for that type.** The first row contains headings, followed by two examples. Open the multiple-choice template and you’ll see the order straight away — question, correct answer, wrong answer 1, wrong answer 2. You don’t have to shuffle the answers yourself, either. When Remory creates a card, it randomly picks one of the three slots for the correct answer.

If you’ve already made a spreadsheet, even downloading a template is extra work. So I added two ways to import cards.

- **Paste** — Copy just the rows you need, leaving out the headings. Each line becomes one card, with tabs separating the columns.
- **Excel file** — The browser reads the file. Choose the worksheet and how to handle the first row. If something looks wrong, Remory tells you which row to check in Excel.

The November 17 commit that added Excel uploads to the web repo also included template downloads. I’d gotten stuck before I even had a file to choose.

## One subject, several ways to study

A deck groups the material you’re studying. Pick Languages, Development, History or General to set a default icon and color. You can change the deck’s name, description and color later without disturbing any review dates or study history.

You decide how to ask each question independently of its deck. Even DNS alone gives us four possible cards.

- **Question and answer** — What does DNS do?
- **Word and example** — DNS / Domain Name System / The DNS server returned an IP address.
- **Fill in the blank** — The system that translates domain names into IP addresses is called `___`.
- **Multiple choice** — Which translates domain names into IP addresses — DNS, DHCP or FTP?

You can practice recalling the same idea in different ways when you first organize your notes and when you quiz yourself just before an exam.

## Why I also built an Android app

A computer is great for organizing a long list of questions and importing them all at once. When I have a few minutes to flip through cards, I want to open an app on my phone. That’s why I brought the web version of Remory to Android.

I built the interface with React and TypeScript. Android displays the same pages in a WebView, with native Android code handling device features such as review reminders. When I change the card editor on the web, the Android version gets the same fix.

A wording change on December 1 is a good example. “10 cards to review” sounds odd if you’ve just added ten cards and haven’t seen any of them. Now the deck picker says “10 cards to study” if there’s anything new and “10 cards to review” if you’ve seen them all. I implemented that distinction once, on the web.

Once I could add cards and study them, the four buttons on the back of each card became much more interesting. Again, Hard, Good, Easy. **If I tap Good today, how many days should pass before I see this card again?** In the next post, I’ll show how that original three-day interval changed.
