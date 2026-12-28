---
title: "What is harness engineering? How I applied it to My Star Archive"
seoTitle: "What is harness engineering? A practical example for AI coding agents"
tags: [Harness engineering, AI agents, Testing, My Star Archive, Tarot]
summary: "How does harness engineering differ from prompt and context engineering? A search experiment and a real project show how AI coding agents use AGENTS.md and automated tests to check their work."
---

Suppose I ask an AI agent to fix search on my blog. A little later it tells me it changed the code and the tests passed.

Should I open the blog and try a few queries? I could. But if I keep trying the same queries, **could the agent run those checks while it works and fix anything it gets wrong?**

The first commit to the [My Star Archive](https://mystararchive.com/) API set up the development environment and a verification harness. The endpoint for looking up celestial positions didn’t appear until the third commit. To explain what I set up before building that first feature, I’ll start with search on this blog.

## What is harness engineering?

**Harness engineering means designing and refining the environment that lets an AI agent work toward a goal, check its results and correct its mistakes.**

The model uses the information it has to decide what to do next. It might decide to find the search function or run a particular test. The software around the model searches the repository, runs the command and feeds the failing line back to the model. That environment is the **harness**.

A coding agent may already come with tools for reading files and running commands. What can I add as the developer of the project? It helps to look at the prompt, the context and the harness for the same task.

| What I provide | An example from this blog |
| --- | --- |
| A prompt that sets the goal | “Fix the extra results I get when I search for two words.” |
| Context for making decisions | A rule and examples showing that a post must contain every word in a space-separated query. |
| A harness for checking the work | Tests based on those examples, a command to run them and a way for the agent to see which inputs caused a failure. |

The three work together. Once the checks are in place, another agent working on search in a new conversation can use the same criteria.

## How does harness engineering work in practice?

In [OpenAI’s account of building with Codex](https://openai.com/index/harness-engineering/), the team kept `AGENTS.md` short and used it as a table of contents for more detailed design documents. Agents could launch the application, drive a browser and inspect logs to check UI changes.

In [Anthropic’s work on long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents), a startup script, a feature list and a progress log helped agents pick up where the previous session left off. At the start of a session, the agent could check that existing features worked, then tackle one item on the list.

Drawing on those examples, here’s how I’d approach one feature in a small project.

1. **Define what done means.** I decide which inputs should produce which outputs and what behavior must stay intact.
2. **Check the current behavior.** The agent reads the relevant docs and code, then tries the input that triggers the problem.
3. **Make one change at a time.** After each change, the agent runs a test or repeats the same steps in a browser.
4. **Use the result to decide what to do next.** If the output is wrong, the agent examines the input and the actual result, then revises the code. If the requirement is ambiguous, I make the call.
5. **Leave something useful for the next task.** A new edge case goes in a test, a decision and its rationale in the docs, and any outstanding checks in the work log.

Going back and forth between steps 3 and 4 is the **feedback loop**. I changed one line to see it in action.

## Harness engineering example — Building a feedback loop with a search test

Say I search this blog for `테스트 실패` (“test failure”). Should I see a post that contains “test” but never mentions “failure”?

On this blog, both words have to appear. Strip away case and whitespace handling from the [search function](https://github.com/jettySon/jettySon.github.io/blob/0b4447e4d67448ff4de9308b59cfd5b9aef08819/src/lib/filter.mjs) and you get this line.

```js
words.every(word => text.includes(word))
```

With `every`, all words must be present. In a copy of the code, I changed it to `some`. Now a single word is enough. Both versions work if the post contains both words. **To tell the two versions apart, I need a post that contains only one of the two search terms.**

The [existing test](https://github.com/jettySon/jettySon.github.io/blob/0b4447e4d67448ff4de9308b59cfd5b9aef08819/tests/blog.test.mjs) has exactly that case. The arguments are the post’s category, the selected category, the text to search and the query. The `!` means the post should be excluded.

```js
assert.ok(!matches('회고', '전체', '테스트', '테스트 실패'))
```

You can run just the search test from the blog repository.

```sh
node --test --test-name-pattern="Search and category work together" tests/blog.test.mjs
```

With `some`, the test failed on that assertion. I restored `every`, ran the same command and watched it pass.

I made the change myself for this experiment. When I delegate the job, the failure message I just saw becomes input for the agent’s next decision. A vague report that search feels off has become a specific question. **Why did a post containing only “test” match “test failure”?**

So is it enough to write lots of tests? In My Star Archive, I had a few decisions to make before the first test ran.

## How I set up the harness for My Star Archive

As I described in [the original plan](../star-archive-design/), My Star Archive reads your tarot cards alongside your birth chart. The AI agent in this story is the development tool that reads and changes the source code. The feature that writes readings for visitors is a separate part of the project.

### 1. I defined where the agent should work

The API and frontend repositories each have an `AGENTS.md`. The API instructions limit work to the `api` directory and tell the agent to leave the neighboring UI code and card artwork alone. The agent can read those instructions. To enforce the boundary, I’d also need to restrict write permissions in the environment where it runs.

The [API instructions](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/AGENTS.md) and documentation index help answer questions as they come up.

| Question | Where to look in the API project |
| --- | --- |
| What requests should this feature accept and what should it return? | Request and response formats in `docs/api-contract.yaml` |
| Why did we design it this way? | Decisions and rationale in `docs/decisions/` |
| Which checks should I run? | Commands and expected results for each kind of change in `docs/verification.md` |
| Where should the next person pick up? | Local work logs based on `docs/exec-plans/TEMPLATE.md` |

For example, I wanted the rules for drawing cards to stay in plain Java. I documented the rule and added an [ArchUnit test](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/src/test/java/dev/stararchive/api/harness/ArchitectureTest.java). If domain code uses Spring or SQL classes directly, the check fails. The docs explain where the code belongs. The test points to the class that broke the rule.

### 2. I matched the checks to the change

The API’s [verification guide](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/docs/verification.md) explains when to use each command.

```sh
./scripts/harness.sh verify
./scripts/harness.sh verify-db
./scripts/harness.sh smoke
```

- **`verify`** builds the Java code, checks the dependency rules and tests how the API handles requests and responses.
- **`verify-db`** starts a temporary MySQL instance to test writing and reading data. It can’t complete without Docker.
- **`smoke`** starts the packaged application and checks that the server comes up and key endpoints respond as expected.

If I draw a card and retrieve it again in the same session, both the card and its orientation should be the same. A test of the selection function alone could miss a card saved upright and read back reversed. That’s why changes to persistence also call for `verify-db`. [GitHub Actions](https://github.com/jettySon/the_star_archive_api/blob/3f6379625156502662475067e5c86955e4cc9511/.github/workflows/verify.yml) runs both `verify-db` and `smoke`.

### 3. I decided what counts as evidence

A file in the API repository puts the Sun at 123.456 degrees. I made up that number to test the data format. An input prepared in advance for repeated use in tests is called a **fixture**.

If I read the file and get 123.456 degrees, have I calculated the Sun’s position accurately?

All I’ve established is that I read the number correctly. I separated the examples I made up from the reference data in the [harness directory](https://github.com/jettySon/the_star_archive_api/tree/3f6379625156502662475067e5c86955e4cc9511/harness).

- `fixtures/` holds synthetic inputs. A test verifies that each one is labeled as a sample for checking the data format.
- `reference/` holds data from NASA’s JPL Horizons and the conditions used to request it. I can calculate coordinates for the same instant and measure how far they are from the reference.

When I ask an agent to check the calculations, I can trace what it verified back to the data it used.

### 4. I turned a mistake I noticed into a test

One version of the daily reading, where you draw a single card, had this line.

> Pick one thing to explore about “beginnings” in the “card of the day” position. Consider it alongside the question in the other position.

What other position? I only drew one card.

The [API checks](https://github.com/jettySon/the_star_archive_api/commit/56b3b2dcf43b1421036b1d64cb2ac57912a1d9fe) covered all 78 cards upright and reversed, or 156 cases. They checked the selected card against the response and verified the supporting evidence and citations. For the paragraph that ties the clues together, one assertion looked like this.

```java
assertThat(result.path("synthesis").path("text").asText()).isNotBlank();
```

“Consider it alongside the question in the other position” passes `isNotBlank()`. Running that assertion 156 times won’t catch the problem.

In the [frontend test](https://github.com/jettySon/the_star_archive_front/commit/d2a6296b6efc7b3dd3bcf7d79ee05db9b8a48875), I deliberately fed the same bad ending into all 156 cases. After selecting the one-card reading, I checked that the phrase “the question in the other position” was gone. Separate checks made sure the replacement left multi-card spreads and valid endings alone.

While writing this post, I ran the same test file twice. On the second run, I set `STAR_REVIEWED_INPUT` to the path of the reviewed card data.

| Test input | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| No card data | 2 | 0 | 2 |
| Reviewed card data | 4 | 0 | 0 |

Zero failures both times. One of the two tests skipped on the first run was **the one covering all 156 cases**. That’s why I want the agent to report the command, the data it used and any checks it skipped.

The current check would still miss “Look at the card beside it.” Someone still has to read the passage and decide whether it makes sense for a single card.

## How to get started with harness engineering

I’d pick one rule I’ve had to explain to an agent at least twice. On this blog, it would be the rule that posts must contain every word in the query. Here’s a prompt I could use.

> When I search for two words, exclude posts containing just one. Check whether an existing test covers that case. If it’s missing, add a test that reproduces it. If search behaves incorrectly, fix it and rerun the same test. Tell me which command you ran, what happened and what you couldn’t verify.

I’d keep the rule and the test command in the repository. Then I’d start a fresh conversation and ask, “What should you check before changing search?” If the agent can find the rule and run the relevant test, I’ve got a small working harness.

In My Star Archive, it took a person to notice that “the other position” made no sense in a one-card reading. Now a test checks all 156 combinations of card and orientation for that phrase. When an agent makes a mistake, I ask myself one more question. **Will I have to catch this by eye again, or can I give the agent a way to spot it while it works?**
