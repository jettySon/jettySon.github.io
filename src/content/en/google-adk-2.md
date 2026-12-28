---
title: "Getting started with Google ADK 2.0 — How do AI agents use tools?"
seoTitle: "Google ADK 2.0 in Java — Tool calling and graph workflows for AI agents"
tags: [Google ADK, AI agents, Java, Gemini, Function calling, Workflows, Remory]
summary: "Using a flashcard app, I explore how chatbots and agents differ, how function calling works and how to add branching and user approval with ADK 2.0 for Java."
---

**Google ADK (Agent Development Kit)** is Google’s framework for building AI agents. It lets you connect tools to language models such as Gemini and decide how tasks should run. With ADK 2.0 for Java, you can combine decisions made by a model with ordinary Java methods in a single graph.

At first, I wasn’t sure which decisions to leave to the model and which to handle in Java. So I imagined asking Remory, my flashcard app, for two things. One request was to **find** cards due for review. The other was to **change** their review dates. The conversations and code below are examples I put together to explore the design.

**Contents**

1. [Chatbots and AI agents](#chatbots-and-ai-agents)
2. [How tools and function calling work](#how-tools-and-function-calling-work)
3. [The building blocks of Google ADK](#the-building-blocks-of-google-adk)
4. [ADK 2.0 graph workflows in Java](#adk-20-graph-workflows-in-java)
5. [Three questions to test](#three-questions-to-test)

## Chatbots and AI agents

The word “chatbot” describes **how we interact with a program**. An AI agent is a program that **chooses its next action based on a goal, looks at the result and decides what to do next**. An app can be both.

If I ask “What’s spaced repetition?” in a Remory chat window, the model can answer without looking at my study history. What about this request?

> Pick three of my cards that are due for review today.

[Each card has its own review date](../remory-schedule/). Remory’s database knows which cards I remembered yesterday and which ones I got wrong. **How could an AI know what’s in my deck from that sentence alone?**

## How tools and function calling work

Suppose I send just that sentence to a large language model (LLM) like Gemini. It knows I want three cards. It has no way of knowing which ones are in my deck.

Imagine a function on the Remory server that looks up the signed-in user’s cards. It returns cards due today or earlier, starting with the oldest due date.

```java
List<Card> findDueCards(int limit)
```

I register this function as a **tool** the AI can use. The model receives the name, description and expected arguments. Here’s a simplified example of how the app and the model might handle my request.

```text
Me → Model     Pick three cards due for review today.
Model → App    Run findDueCards(limit=3).
App → Model    [JVM, Garbage collection]
Model → Me     You have two cards due today.
               Shall we start with JVM?
```

I deliberately returned just two cards. Even if I asked for three, the model should stop at two if that’s all I have due. I’d hate to see it invent a plausible third card called “JIT compiler.”

The second line confused me at first. We often say the model calls a function. What the model actually emits is **a request to run a particular function with particular arguments**. The app receives that request, runs the Java code and returns the result. In this design, the server uses the login session to decide whose deck to open.

### When do we need an agent?

Try asking “What’s garbage collection?” A general explanation doesn’t require opening my deck. But “When did I last review garbage collection?” needs a tool that can read my review history. Our first function can’t tell us that date.

Does the original request even need an agent? If Remory had a “Three cards for today” button, the app could query the server directly on every click. We already know which function to call.

An agent gets more interesting when I can ask both kinds of questions in the same chat. I’d like to see whether the model can tell when it needs my review history and choose the right tool to fetch it.

## The building blocks of Google ADK

Implementing those four lines by hand means sending the model the tool list, checking its response for a function call, running the function and sending the result back. The model might ask for another tool after that.

Google’s **Agent Development Kit** helps implement this loop. When I read the [ADK documentation on LLM agents](https://adk.dev/agents/llm-agents/) with Remory in mind, three settings stood out.

- **model** — Choose the model that interprets the request and picks the next action.
- **instruction** — Set guidelines such as “When I ask about my cards, mention only cards returned by the lookup.”
- **tools** — Connect functions the app can run, such as looking up cards or review history.

That raised another question. What if someone goes beyond looking up cards and asks, “Move everything due today to tomorrow”? Is a single line saying “Always ask me before changing anything” enough?

## ADK 2.0 graph workflows in Java

The feature that caught my eye in Google’s December 16 announcement of [ADK 2.0 for Java](https://developers.googleblog.com/announcing-adk-for-java-20-graph-based-workflows-for-production-jvm-agents/) was **graph-based workflows**. Each task is a node. An arrow connecting two tasks is an edge. A node can be a Java method or an agent that uses a language model.

I sketched out how changing a review date might work in Remory.

```text
Classify request
  ├─ Lookup → Show cards
  ├─ Change → Preview cards and dates → Ask for confirmation
  │                                     ├─ Approve → Save
  │                                     └─ Cancel → End
  └─ Unclear → Ask again
```

### 1. Classify the request with ClassifierNode

I adapted the customer support example from the announcement for a flashcard app. The next two snippets illustrate the criteria and routes. I’ve left out the model setup and individual task implementations.

```java
ClassifierNode classify = ClassifierNode.builder()
    .name("classify_request")
    .classifier(LlmClassifier.builder().model(model).build())
    .question(Question.Choice.builder()
        .instructions("Choose the task the user wants to perform.")
        .criterion("lookup", "The user wants to see cards due for review")
        .criterion("change", "The user wants to change a review date")
        .criterion("unclear", "The request is ambiguous or unsupported")
        .build())
    .answerKey("review_intent")
    .build();
```

“What should I study today?” and “Show me cards to review” can both map to `lookup` despite the different wording. “Move today’s cards to tomorrow” maps to `change`. Since the model could misclassify a request, I wouldn’t let that result alone change a date.

### 2. Route the result with Workflow

```java
Workflow review = Workflow.builder()
    .name("review")
    .edges(g -> {
        g.fromStart().chain(readRequest, classify)
            .route(r -> {
                r.on("lookup").then(showCards);
                r.on("change").then(previewChange);
                r.on("unclear").then(askAgain);
            });
    })
    .build();
```

`chain` sets the order for reading and classifying the request. `route` picks a destination based on the classification. The `change` branch ends at `previewChange`, which shows the proposed dates. **So far, no branch can save a change.**

### 3. Get user approval before saving

Next, ADK’s `FunctionNodes.requestInput(...)` can pause execution and ask the user a question.

> Move the review date for both JVM and Garbage collection to December 19?

The model can classify a request as `change`. Only the user can approve it. I’d keep the save function out of the model’s tool list and have the server update the two cards in the preview only after the user clicks Approve. If a third card comes due while we wait, its date should stay the same.

## Three questions to test

For a first experiment, I’d leave out date changes and start with an agent connected only to `findDueCards`. I could try all three cases in the same chat window.

1. **“Why is review important?”** — This needs no personal records. Check that the agent skips the card lookup.
2. **“Show me three cards due today.”** — Check for `limit=3`. If the test data has only two due cards, the answer should contain just those two.
3. **“Is anything due today?”** — Have the function return an empty list. The agent should say nothing is due. If it gives the same answer when the lookup fails, fix error handling first.

At the beginning, I’d probably have called it a success if two card names showed up. Now I want to know where they came from. Comparing the arguments and tool results with the answer in ADK’s development UI helps me tell whether the model asked for the wrong thing or the server returned the wrong data.

For more practice, I’d start with the tool setup in the [official ADK agent examples](https://adk.dev/agents/llm-agents/), then move on to the [ADK 2.0 for Java announcement](https://developers.googleblog.com/announcing-adk-for-java-20-graph-based-workflows-for-production-jvm-agents/) and its example of running several tasks in parallel after classification.
