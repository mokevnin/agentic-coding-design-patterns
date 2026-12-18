---
group: project-org
status: draft
related: [give-agent-a-way-to-verify, hypothesis-driven-debugging, handoff, reviewable-agent-delivery]
source_rev: 703e56cc6a5579322276467df3c5b1b597df3b0b
---

# Bounded Retries

## Intent

Decide how many attempts to spend on one approach and what will count as progress. If the agent hits the limit or repeats itself, preserve the verified result and choose the next step based on what you still need to learn.

## Also known as

Retry limit, bounded retry and escalation.

## Problem

The agent is fixing a time error in an export. After the first edit the January test passes and July fails. After the second the results switch. The agent is about to reverse the sign of the adjustment again. Each edit clears the latest error, but the two dates never pass together.

Asking the agent to keep going until it works leaves open when to reconsider the explanation for the bug.

## Solution

Agree on what counts as an attempt. For the export, one attempt covers a hypothesis, an edit and a run on both dates. Repeating the same command after a network failure consumes time but tells you nothing about the hypothesis.

Distinguish **success** from **stopping**. Success means both dates are right and the format is intact. Stop even with work outstanding if the agent returns to a disproved hypothesis or uses up the time available.

A failing test can still mark progress. If you establish that the date is already wrong when it reaches the exporter, you know where to look next. Another edit to the exporter can wait.

## Structure

Before retrying, check what the last attempt taught you and whether there is time for a new experiment.

```mermaid
---
title: work can stop with the task still open
---
flowchart TB
  run["Test the hypothesis"] --> test{"Criteria met?"}
  test -- "Yes" --> done["Accept the result"]:::accent
  test -- "No" --> next{"New experiment<br/>within budget?"}
  next -- "Yes" --> run
  next -- "No" --> stop["Save findings and escalate"]:::warn
```

A useful observation does not automatically extend the budget. Save it and decide whether to continue elsewhere.

## Participants / Components

- **You** set the acceptance criteria and budget and authorize a change of approach.
- **The agent** compares attempts on the same inputs.
- **The check** shows what is fixed and what broke again.
- **The requirement owner** decides between plausible behaviors.

## When to use

- The agent handles review feedback or CI failures on its own.
- The next attempt involves an expensive run or a restricted environment.
- Fixing one case repeatedly breaks another.

## Consequences and trade-offs

- ➕ You spot repetitive mistakes before the agent exhausts the available resources.
- ➕ The next session gets a reproducible case and explanations already ruled out.
- ➖ A hard limit can interrupt a useful investigation. Allow time to preserve results and decide whether to continue.

## Implementation

In plan mode, choose a check that distinguishes competing explanations. Express the limit in observable units. Count attempts for a quick test. For long cloud runs, time or cost may matter more. If the limit must hold, enforce it in the execution environment. A chat agreement alone cannot cap spending.

Before the next edit, ask what new result would change the decision. Stop the repetition if you already know the answer. Save the last verified state, input, actual result and rejected hypotheses. Mark unfinished edits separately.

If the cause is unclear, return to [diagnosis](hypothesis-driven-debugging.md). If two independent bugs are mixed together, separate them. When the outcome depends on a product decision, give the requirement owner one input and the possible outputs. Resume when you have new information or a revised plan.

## Example

You investigate a CSV discrepancy. The ticket includes January and July records for one customer. Your plan allows three attempts to find the cause. You will stop sooner if the next attempt would repeat an earlier one.

> Look into REP-1450

The two records at 10:00 UTC should show 11:00 in January and 12:00 in July. The agent first uses the offset on the export date and gets 11:00 for both rows. Then it uses the start of the reporting period. For a report running from July through January, both rows now show 12:00. The agent suggests using the end of the period. You stop after two attempts. Any single offset for the entire file will give both rows the same time.

Before changing course, the agent leaves a note on the ticket.

> REP-1450 remains open. CSV format verified. Both attempts with a single offset failed on the July and January pair. Temporary edits reverted, both records preserved in the test. Still open — whose time zone determines the result?

The agent finds two settings. The report uses Europe/Berlin and the person downloading it uses UTC. The ticket examples fit the report’s zone, but the requirements say nothing about another recipient. You show the report owner the July record and ask whether a colleague in a different zone should see the same 12:00.

The owner confirms that all recipients should get identical files. You record the decision in the ticket. The agent now has a new approach and a new check. It applies the report’s zone to each date and compares exports for two users. Once you verify both dates and confirm the files match, the [change is ready for review](reviewable-agent-delivery.md).

## Anti-patterns and common mistakes

- **A new chat resets the counter.** Without a record of previous attempts the agent starts guessing offsets again.
- **Only the metric improves.** Fewer tests fail because the agent dropped July from the set.
- **The budget runs out and the ticket closes.** Report the remaining defect and attach a failing example.

## Known uses

[The Agentic SDLC Handbook](https://danielmeppiel.github.io/agentic-sdlc-handbook/handbook/ch20-anti-patterns-and-failure-modes.html#cost-runaway) suggests splitting the task, supplying missing context or involving a person after two failed attempts. The [Claude Code team](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) asks a person to step in after three unsuccessful rounds of fixes. Choose your limit based on the cost of another attempt and what it could teach you.

## Related patterns

- [Feedback Loop](give-agent-a-way-to-verify.md) defines how to test the outcome.
- [Session Handoff](handoff.md) preserves information for the next attempt.
- [Premature Success](premature-success.md) describes accepting work without enough evidence.
