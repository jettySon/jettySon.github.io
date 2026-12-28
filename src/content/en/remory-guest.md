---
title: "What if I review one more card in another tab while signing in?"
seoTitle: "Migrating guest data at login — localStorage races and duplicate requests"
tags: [Remory, localStorage, Data migration, Concurrency]
seriesName: "Remory"
summary: "When is it safe to delete a guest’s local review history after sign-in? A lost response and an extra review in another tab show why a successful import is only part of the answer."
---

In Remory, you can create decks and review cards without an account. When you sign in, you might have study records in two places — the browser you’re using now and the account you used on a different device.

Say you decide to merge the two. Tab A sends ten review records to the server. While you wait for a response, you study one more card in tab B. A moment later, tab A gets confirmation that the save succeeded.

**Can we clear the browser’s records now?**

We sent ten records. The browser now holds eleven. That difference is why Remory reads the guest data twice during sign-in.

## You can leave your data on this device

When you study as a guest, Remory saves your decks, cards and review history in the browser’s `localStorage`. When you sign in, it loads your account data from the server. If the browser has guest records, the sign-in screen offers two choices.

- **Keep on this device** — Send nothing to the account. Sign out and you’ll see the guest records again in that browser.
- **Import into my account** — Merge the guest records with your existing account data.

On a shared computer, the records could belong to someone else. That’s why Remory also avoids importing guest records automatically when someone reopens the app and their session resumes.

“This device” means the storage that this browser sets aside for the site. Even on the same phone, the records won’t follow you into another browser. Clearing site data can erase guest records too.

## Decks go into the database first

A card belongs to a deck and a review record points to a card. On the server, `StudyService.importGuest` saves decks, then cards, then review records. I used Spring’s `@Transactional` to wrap all three operations in a single transaction.

If the last review record points to a missing card, for instance, it violates a MySQL foreign key constraint. The transaction rolls back the decks and cards too. Otherwise, you might sign in next time and find an empty deck sitting there.

The next review date we calculated in Part 2 comes along with the card. If you studied a card on Monday and it’s due on Thursday, it’s still due on Thursday even if you sign up on Tuesday.

## What if the save worked but the response never arrived?

If the connection drops just after the server saves everything, the browser can’t tell whether the request succeeded. Keeping the original and retrying could send the same records twice.

Remory assigns IDs to decks, cards and review records. MySQL uses the combination of account ID and item ID to detect duplicates. The SQL that imports review records ends with this clause.

```sql
ON DUPLICATE KEY UPDATE id = review_logs.id
```

It sets the existing row’s ID to its current value, leaving the record intact. Sending the same ten records again won’t add ten more reviews to your stats.

This covers **retries with the same ID**. If you enter the same question separately on two devices and get two IDs, you’ll keep both cards. If you edit a card with the same ID in both places, the server copy wins during import, regardless of which edit was more recent.

## When is it safe to clear the local copy?

The database transaction covers the writes on the server. The frontend still has to decide when to delete the guest records from the browser.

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

In tab A, Remory reads the guest data again. It finds eleven records, one more than it sent. **It keeps all eleven records on the device** and displays the message “Guest records changed in another tab, so we kept them on this device.”

On the next import, the server recognizes the first ten IDs, skips them and saves the new record. That makes it safe for the browser to hold on to the originals until the next import.

## How to pause time in a test

It’s tricky to time a review in another tab just as someone signs in. In the frontend test, I hold back the response when the app requests the account’s study data. I add a guest review, dispatch the `storage` event that a change in another tab would trigger, then release the response.

This test checks that someone who chose Keep on this device can still see the new record after signing out. Separate tests check that an import clears the original only after the server confirms success and that a failed import leaves it in place.

There’s still a narrow window for a race condition. Reading the guest records one last time and clearing them are two separate operations. If another tab writes a record in between, that record could be lost. I’d like to reproduce that timing in an import test and explore storage options that let me read and clear the data in a single transaction.

I started building Remory because I wanted an easier way to enter cards while studying for a certification exam. But after a few days of reviewing those cards, **when each one is due** matters as much as the answer on the back. I wanted that schedule to survive the switch from a guest session to an account.
