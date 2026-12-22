---
title: "What if I review one more card in another tab while signing in?"
seoTitle: "Migrating guest data at login — localStorage races and duplicate requests"
tags: [Remory, localStorage, Data migration, Concurrency]
seriesName: "Remory"
summary: "Once a guest’s decks and review history reach the server, when is it safe to clear the browser copy? I followed a duplicate request and a race between two tabs."
---

In Remory, you can create decks and review cards without an account. When you sign in, you might have study records in two places — the browser you’re using now and the account you used on a different device.

Say you decide to merge the two. Tab A sends ten review records to the server. While you wait for a response, you study one more card in tab B. A moment later, tab A gets confirmation that the save succeeded.

**Can we clear the browser’s records now?**

We sent ten records. The browser now holds eleven. That difference is why Remory reads the guest data twice during sign-in.

## You can leave your data on this device

As a guest, your decks, cards and review history live in the browser’s `localStorage`. When you sign in, the server supplies your account data. If the browser has guest records, the sign-in screen offers two choices.

- **Keep on this device** — Send nothing to the account. Sign out and you’ll see the guest records again in that browser.
- **Import into my account** — Merge the guest records with your existing account data.

On a shared computer, the records could belong to someone else. That’s why Remory also avoids importing guest records automatically when someone reopens the app and their session resumes.

“This device” means the storage that this browser sets aside for the site. Even on the same phone, the records won’t follow you into another browser. Clearing site data can erase guest records too.

## Decks go into the database first

A card belongs to a deck and a review record points to a card. On the server, `StudyService.importGuest` saves decks, then cards, then review records. Spring’s `@Transactional` wraps all three operations.

If the last review record points to a missing card, for instance, it violates a MySQL foreign key constraint. The transaction rolls back the decks and cards too. Otherwise, you might sign in next time and find an empty deck sitting there.

The next review date we calculated in Part 2 travels with the card. If you studied on Monday and the card is due Thursday, signing up on Tuesday keeps it due Thursday. The three-day countdown doesn’t restart.

## What if the save worked but the response never arrived?

If the connection drops just after the server saves everything, the browser can’t tell whether the request succeeded. Keeping the original and retrying could send the same records twice.

Remory assigns IDs to decks, cards and review records. MySQL uses the combination of account ID and item ID to detect duplicates. The SQL that imports review records ends with this clause.

```sql
ON DUPLICATE KEY UPDATE id = review_logs.id
```

It sets the existing row’s ID to its current value, leaving the record intact. Sending the same ten records again won’t add ten more reviews to your stats.

This covers **retries with the same ID**. If you enter the same question separately on two devices and get two IDs, you’ll keep both cards. If you edit a card with the same ID in both places, the server copy wins during import, regardless of which edit was more recent.

## The moment we clear the browser copy

The server transaction ends at the database. The frontend still has to decide when to clear browser storage.

After the import succeeds, Remory fetches the account’s study data again. Both requests have to finish before we clean up the guest records. Here’s the flow from `useStudyData.ts` with UI state and error handling left out.

```ts
const local = readGuestStudy()

if (preference === 'import' && local.changed) {
  await importStudy(session.accessToken, local.data)
  await fetchStudy(session.accessToken)

  const latest = readGuestStudy()
  if (JSON.stringify(latest) === JSON.stringify(local)) {
    writeGuestStudy(newGuestStudy())
  }
}
```

Back in our example, the ten records tab A sent differ from the eleven we just read. **Remory leaves all eleven records on the device**, saving us the trouble of isolating the new one. A message explains what happened. “Guest records changed in another tab, so we kept them on this device.”

On the next import, the server recognizes the first ten IDs, skips them and saves the new record. Because the server handles duplicates, the browser can take its time clearing the originals.

## How to pause time in a test

It’s tricky to time a review in another tab just as someone signs in. In the frontend test, I hold back the response when the app requests the account’s study data. I add a guest review, dispatch the `storage` event that a change in another tab would trigger, then release the response.

This test checks that someone who chose Keep on this device can still see the new record after signing out. Separate tests check that an import clears the original only after the server confirms success and that a failed import leaves it in place.

There’s still a small window. The last read and the clear are separate operations. A write from another tab in between could still get lost. I’d like to reproduce that timing on the import path and look into storage that supports reading and clearing in a single transaction.

I started building Remory because I wanted an easier way to enter cards while studying for a certification. After a few days of reviewing a batch of cards, **when to see each one again** matters as much as the answer on the back. My goal here was to carry that schedule across sign-in.
