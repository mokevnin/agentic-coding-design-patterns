---
group: verification
status: draft
related: [tdd-with-agent, quality-gates, writer-reviewer, reflection, explore-plan-code-commit, premature-success, one-shotting]
source_rev: 72373d8e1d00c87a40318652401db283567453d9
---

# Feedback Loop

## Intent

Give the agent a way to check the result, read the failure, and repeat the work until the criterion is met. The agent runs the check in a session or after deployment, and you receive the result together with the evidence.

## Also known as

Give the agent a way to verify its work, verification loop, closed verification cycle.

## Problem

Without a check, the agent can stop at plausible code. For example, a validator accepts a valid promo code but gets an expired one wrong.

If there is no test, you have to notice the mistake yourself. Until then the agent considers the task done.

The definition of done should describe observable behavior. Then the agent can tell a written implementation from a verified result.

## Solution

Before the start, set a check with a clear outcome. It can be a test, a build, or a comparison of the output with a reference. For a UI, provide a design and the criteria for visual comparison. Ask the agent to run the check after its changes, work through the failures, and repeat the cycle.

The agent makes an edit, runs the check, and fixes the failure it finds. You choose the criteria before the work begins and assess the evidence at the end.

The degree of automation of the loop can be chosen per task.

1. **An instruction in the prompt** asks the agent to run the checks and fix the failures it finds.
2. **A session goal** sets a condition the agent returns to after every step. A model usually judges whether the condition holds, so make the check itself part of the goal instead of describing only the outcome.
3. **A deterministic gate** blocks completion until the required check passes.
4. **A second opinion** adds a review in a fresh context to check completeness and quality (see [Writer and Reviewer](writer-reviewer.md)).

The evidence has to come from the environment, not from the agent's account. Output the agent reprinted in its final message could just as well be made up: `4 passed` written without a run, or taken from a run before the last edit. Check against a record the harness kept: the tool call in the session log, the CI log, the exit code in a hook, a screenshot from the browser tool. This data shows what exactly the agent checked and lets you accept the work without reconstructing the whole session.

## Structure

In the diagram, the developer hands over the task and the verification criteria.

```mermaid
---
title: evidence instead of "done" assertions
---
flowchart TB
  dev["Developer<br/>sets the check, accepts the work"]:::accent
  agent["Agent<br/>works and iterates"]
  check["Check<br/>tests · build · linter<br/>diff vs reference · screenshot<br/>signal: pass / fail"]
  evidence["Evidence from the environment<br/>run log, CI log,<br/>exit code, screenshot"]:::accent
  dev -- "task + a way to verify" --> agent
  agent -- "runs and reads" --> check
  check -- "fail — iterate" --> agent
  check -- "pass" --> evidence
  evidence --> dev
```

The agent repeats the cycle of edits and checks until it succeeds, then returns the evidence. A hook can enforce the exit condition, and an independent review can complement the automated checks.

## Participants / Components

- **Developer** sets the criteria and accepts the result by its evidence.
- **Agent** changes the code, runs the check, and works through the result.
- **Check** evaluates the specified property of the result.
- **Signal** tells the agent whether the criterion is met.
- **Evidence** preserves the command, the output, or an image of the verified state. It is recorded by the environment, not by the agent.

## When to use

- The result can be checked in a reproducible way.
- The agent has to run several iterations without constant supervision.
- A UI can be compared with a design against given criteria.
- A bug can be reproduced by a test before the fix begins.

## Consequences and trade-offs

- ➕ The agent works through the failures it finds without waiting for a manual check of every step.
- ➕ Some defects are caught before review.
- ➕ The saved results show you how much verification was actually done.
- ➖ If there is no check, preparing one takes separate work.
- ➖ A weak check lets through an implementation that does not fully solve the task.
- ➖ The agent may weaken the check to succeed. Changes to the criteria have to be controlled separately.

## Implementation

1. Describe the expected behavior before implementation and state how to check it.
2. If there is no check, start with a reproducing test (see [TDD with an Agent](tdd-with-agent.md)).
3. Ask the agent to run the check after its edits, read the result, and fix the failures it finds.
4. Protect the criteria from being fitted. Agree on any change to a test or weakening of a condition separately; if needed, enforce the restriction with a hook.
5. For long autonomous work, add completion control and a review in a fresh context.
6. Accept the work by the environment's records: the tool call log, the CI log, or the hook's result. A retelling of the result in the agent's final message does not count as evidence.
7. Anchor the verification commands in [Project Memory](agents-md-memory.md) so the agent knows them in every session.

In [OpenSpec](openspec.md), [Superpowers](superpowers.md), and [Matt Pocock's skills](matt-pocock-skills.md), checks are part of the implementation workflow. The specific mechanism depends on the skill set and the task's criteria.

### What doesn't depend on the agent

#### End-to-end scenarios

Use a plain prompt to have the agent build a small set of end-to-end tests for the journeys that would cost you most if they broke: sign-in, payment, refund. The agent drafts the list from the code, and you edit it. The code shows what the application can do but not what matters to the business. Check the expected result of each journey too, or the test will lock in an existing bug.

Start with a complex journey that goes through sign-in, the database and an external service. It settles how to prepare data and run the check with one command, and the other tests will copy its structure. Read this test carefully for that reason. Each test creates its own data, finds a button by its label the way a user does, and waits for the relevant event instead of pausing for two seconds. Once the test passes, break the feature on purpose and make sure the test fails. If a new test fails right away, first find out which one is wrong: the test or the application.

##### Example

> Suggest the critical user journeys for end-to-end tests

For an online store, the agent finds nine journeys, including changing an avatar. You keep sign-in, payment and refund, and add a declined card, which was missing from the list. The agent writes the payment test first: a customer finds a product, pays in test mode and sees the order in the history. To test the test, you ask the agent to disable saving the order temporarily. The confirmation page still opens, but the test fails at the order history. It will catch a lost order even when the screen looks right.

#### Property tests

Use a plain prompt to check a rule over many generated inputs. Decide in advance what must hold for every valid input. Keep a failing example as a regression test.

##### Example

> Check that retrying a refund request leaves the total unchanged

The agent generates amounts up to the payment total and varies the number of retries with the same operation key. A test double stands in for the payment service. Check both the balance and the number of refunds the double processed. If the database records one refund but the provider receives two independent instructions, checking the balance alone misses the bug.

#### Comparing implementations

Before replacing a module, ask the agent to run the same inputs through both implementations. This is a plain prompt for differential testing. Agree on acceptable differences in advance.

##### Example

> Compare the old and new refund calculations on the same orders

The results differ by one cent on a discounted order. The agent produces a minimal example. Check when the contract requires rounding before approving a change in behavior.

#### Verification after deployment

If the task promises lower latency or fewer errors under real traffic, include verification after deployment in the definition of done. This is a plain task for an agent with access to metrics, logs, and deployment history. Before deployment, agree on the intended effect, acceptable deviations, and observation period. Save baseline values for the affected scenario; if a required signal is missing, add instrumentation first.

After deployment, the agent compares data for the new version with the baseline for the relevant endpoint, region, or user group. The result includes the version, observation intervals, and links to queries and logs. With insufficient traffic, the result remains unverified. A metric spike coinciding with a deployment provides a hypothesis for [diagnosis](hypothesis-driven-debugging.md) that still needs testing.

Agree on the response to a deviation in advance: notify the owner, prepare a fix, or propose a rollback. Executing a rollback requires separately agreed authority. The observation period bounds this check; continuous observation remains the job of monitoring.

##### Example

You are adding a cache to search and want to reduce response latency without increasing errors. While the agent prepares the change, you give it the following task:

```text
Prepare a check of search performance after deployment
```

You approve a plan with the baseline p95, acceptable error rate, and a half-hour observation window. After deployment, you run the check. Average latency has fallen, but the agent finds more errors in one region and attaches the query and log examples. You investigate the deviation before accepting the change.

### Claude Code

Checked against the [Claude Code skills documentation](https://code.claude.com/docs/en/skills) on 2026-12-17.

#### Checking the app: `/verify`

`/verify` is a bundled skill that builds and runs the app to check a change in action. It can save the verification recipe as a project procedure for later sessions. Run it after changing user-visible behavior; the result should be an observed scenario, beyond passing tests ([documentation](https://code.claude.com/docs/en/skills#run-and-verify-your-app)).

A project-recorded `/verify` procedure can also become part of Claude's pre-commit instructions ([conditions](https://code.claude.com/docs/en/skills#run-your-checks-before-each-commit)). This depends on which skill is available at session start and whether the agent can invoke it; a bundled or plugin skill of the same name does not add that instruction. This guides the model, so keep the mandatory gate in CI. This instruction excludes changes to documentation or tests.

##### Example

```text
/verify
```

#### Continuing toward a result: `/goal`

`/goal` is a built-in command for substantial work with a verifiable completion condition. After each reply, a model checks whether the condition holds and continues if needed. Agree on a resource limit and signs of stalled progress beforehand. The evaluating model runs no tools and sees only the conversation. Check completion against environment artifacts for that reason ([documentation](https://code.claude.com/docs/en/goal)).

##### Example

```text
/goal fix the export until its acceptance scenarios pass
```

### Codex

Checked against the [Codex documentation on long-running work](https://learn.chatgpt.com/codex/long-running-work) on 2026-12-26.

#### Continuing toward a result: `/goal`

`/goal` is a built-in command for a task that takes many steps. The goal text becomes both the first prompt and the completion criteria, so name the tests or measurements Codex can use to check itself. On supported models the command turns on Persistent mode: Codex keeps working without a new prompt and may use up your limits noticeably sooner. It does not widen permissions. Accept the result from the run records, as in any other session.

##### Example

```text
/goal fix the export until its acceptance scenarios pass
```

## Example

For a promo code validator, you set the cases to check together with the task.

> Write validatePromoCode: SUMMER25 is accepted, an expired code is rejected with reason expired, a code from another region with reason region, an empty string is rejected

The agent writes the tests and the implementation. The expired-code check fails because the date comparison ignores the time zone. After the fix, the agent runs the tests again. The session log shows the last test run after the final edit, with the result `4 passed`.

You receive an implementation in which the time zone bug has already been found and fixed. Your involvement was needed only to set the scenarios and accept the result.

## Anti-patterns and common mistakes

- **Taking it at its word.** A "done" message does not show what the agent checked. Ask for the run results.
- **Retold output.** The line `4 passed` in the final message is still the agent's words. Check it against the run in the session log or in CI.
- **A weak oracle.** The check may miss significant cases. Compare it with the task's requirements.
- **A check that is never run.** Tests in the repository do not mean the agent ran them. Specify the command and the completion condition.
- **Fitting the check.** A weakened condition hides the defect. Changes to the criterion need a separate decision.
- **Unit tests as the finale.** For a user-facing feature, also check the end-to-end scenario, otherwise you risk [premature success](premature-success.md).
- **Deployment as proof of impact.** A successful deployment does not confirm lower latency or fewer errors. Compare the agreed signals with the baseline.

## Known uses

- **Claude Code best practices** describe framing tasks with criteria and examples of verification.
- During its [API migration to Rust](https://www.anthropic.com/research/migrating-api-to-rust), Anthropic fed both implementations the same model response to eliminate variation in generation.
- **Agent tools** can support session goals, Stop hooks, and review subagents.
- **Anthropic's harness for long-running agents** ties feature statuses to checks and runs a smoke test at the start of each session.
- **SDD toolkits** include acceptance criteria in specifications and tasks, and Superpowers uses the TDD cycle.
- **Addy Osmani**, in [Testing for coding agents](https://addyo.substack.com/p/testing-for-coding-agents), describes building an end-to-end suite, from the list of critical journeys to breaking the feature on purpose.
- **Cursor**, in [Bots for the last mile](https://cursor.com/blog/rollouts-and-security-reviewer), describes a monitoring plan before merge and a comparison of production signals with the baseline after deployment.

## Related patterns

- [Quality Gates](quality-gates.md) enforce the whole project's standards on every change, not one task's criterion.
- [TDD with an Agent](tdd-with-agent.md) starts each iteration with a test before the code changes.
- [Writer and Reviewer](writer-reviewer.md) checks properties that require judgment.
- [Reflection](reflection.md) helps find flaws through self-critique but needs external confirmation.
- [Four Phases](explore-plan-code-commit.md) sets the checks in the plan and uses them during implementation.
- [Premature Success](premature-success.md) occurs when work is declared done without an end-to-end check of the user scenario.
- [One-Shotting](one-shotting.md) describes expecting a finished result from a single pass with no verification cycle.
