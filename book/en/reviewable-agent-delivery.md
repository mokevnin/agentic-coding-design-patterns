---
group: project-org
status: draft
related: [explore-plan-code-commit, writer-reviewer, quality-gates, bounded-retry-escalation, risk-zones]
source_rev: 8b51142dbcf91dd78e3e0b3e5edcaca8b04262d0
---

# Reviewable Delivery

## Intent

Prepare a change so you or a teammate can accept it without access to the agent’s session. Connect the decision to the task, show the behavior before and after the fix, and supply evidence for the exact revision you propose to merge.

## Also known as

Reviewable pull request, PR preparation.

## Problem

You open a pull request (PR). The agent says it checked the export manually. A comment on the issue includes a sample CSV. Two commits have landed since that comment. One removed debug output. The other changed how times are converted. Which revision produced the sample?

## Solution

Put what the reviewer needs to make a decision in the PR. Explain what the user saw, where you fixed it and which constraint shaped your choice. Give the reviewer one input they can use to reproduce the check. If the check is expensive, link to its result for the specific commit.

After each edit, consider which conclusions it could affect. If the agent changed the time conversion, export the CSV again. If it fixed a typo in the PR description, the existing file still shows what the code does.

## Structure

Start the next review with what changed since the previous check.

```mermaid
---
title: rerun affected checks after each fix
---
flowchart TB
  edit["Prepare the diff"] --> check["Run checks and attach results"]
  check --> review{"Review decision"}
  review -- "Changes requested" --> edit
  review -- "Accepted" --> accept["Check merge requirements"]:::accent
```

When a reviewer requests a fix, keep their counterexample. Use it in the next round to confirm the defect is gone. [Quality Gates](quality-gates.md) still govern the whole branch.

## Participants / Components

- **You** decide what belongs in the change and whether to merge it, within your authority.
- **The agent** prepares the diff, reproduces the scenario and updates the description after fixes.
- **The reviewer** examines disputed decisions and offers counterexamples.
- **The pull request** ties the task to the final diff and the check results.

## When to use

- You are accepting work after a long session or handing it to a teammate.
- A sample file, request or screenshot makes an external contract easier to check.
- The agent keeps editing after opening a PR.

## Consequences and trade-offs

- ➕ You can reproduce a disputed case even after losing access to the session.
- ➕ The reviewer can see what still needs a manual check.
- ➖ Examples need updating after fixes. For a one-line change the diff and CI result often suffice.

## Implementation

### Preparing the change

Review the diff from where the branch diverged from its target and inspect uncommitted files. The agent may have left debug output or an export containing customer data. Remove traces of experiments and keep the test that reproduces the defect. If you cannot identify the author of an unrelated edit, leave it out of the PR and check with its author.

If you have the agent commit and push, inspect the working tree before it starts: everything there may end up in the commit. A filename check will miss a key inside an ordinary file, so add a secret scanner to your [quality gates](quality-gates.md). Check auto-merge as well. If it is on, the PR merges as soon as the required checks pass, even if you have not seen the agent's latest edits.

Ask the agent to draft the description from the final diff. If you hand off work without a PR, attach the same information to the ticket or patch.

#### Example

> Draft the PR description for REP-1432

Try reproducing the result using the description alone. If you need a private customer file, replace it with a minimal synthetic example and repeat the check. Explain who is affected and what a rollback would do. For example, reverting the exporter restores the old behavior for future exports. Recipients still have the files already sent.

### Handling feedback

Ask the agent to reproduce the issue on the revision the reviewer saw. If the example demonstrates a requirement violation, keep it as a test. If the comment changes a requirement, agree on it with the person who requested the work first.

#### Example

> Go through the review comments on REP-1432

The reviewer reports a time shift and suggests adding a time zone column to the CSV. The first comment gives you a test case. The second changes the file format that external systems read. You open a separate ticket for the suggestion and explain your decision in the PR.

After the fix, compare the new revision with the one the reviewer saw. Check that the agent kept to the agreed scope and preserved the strength of the check. Reply with links to the fix and the new run. If the agent edits the code again, check which conclusions still hold.

## Example

In [Four Phases](explore-plan-code-commit.md) you fixed a time shift when writing a CSV. A reviewer notices the test covers just one side of the switch to daylight saving time. They send a second record. The agent reproduces the failure and finds it used the first row’s offset for the entire file.

> Fix the export based on the review and update the PR example

The agent calculates the offset for each record, removes temporary logging of dates and repeats the export. You keep this excerpt in the PR description.

> REP-1432. The export uses the report’s Europe/Berlin time zone. Existing files still read as before and the column format stays the same. The March 29, 2026 report contains records at 00:30 and 01:30 UTC. The CSV used to show 01:30 and 02:30. It now shows 01:30 and 03:30. The clocks move forward that day.

The agent attaches the input file, the resulting CSV and a link to the test run on the latest commit. You repeat the export and see both rows. The example leaves the autumn transition untested. If the requirements cover it, add another scenario before merging.

## Anti-patterns and common mistakes

- **Activity report.** A list of files read crowds out the explanation of why behavior changed.
- **Cleaning the whole working tree.** You could lose someone else’s unfinished edits along with the debug output.
- **Stale evidence.** The branch contains the fix while the description still shows an earlier run.

## Known uses

- [Matt Pocock’s `pr` skill](https://github.com/mattpocock/skills/blob/main/skills/engineering/pr/SKILL.md) asks for before-and-after evidence, reversibility and the scope of impact.
- In [Claude Code](https://code.claude.com/docs/en/ship-command), `/ship` and `/steward` can push fixes to the PR branch. `/ship` can commit every uncommitted file and looks for secrets by filename only. Compare the latest diff with the check results before merging.
- In [Codex](https://learn.chatgpt.com/docs/code-review), you can inspect the diff and leave a comment on a specific line. Review that section again after the fix.

## Related patterns

- [Writer and Reviewer](writer-reviewer.md) helps find defects before a person takes over.
- [Bounded Retries](bounded-retry-escalation.md) helps stop repetitive fixes.
- [Risk Zones](risk-zones.md) determine which changes you read in full and where you rely on checks.
