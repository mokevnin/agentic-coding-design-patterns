---
group: project-org
status: draft
related: [explore-plan-code-commit, writer-reviewer, quality-gates, bounded-retry-escalation]
source_rev: a3174ffcb165391da9ac632aed854333a355b0f7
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

### What doesn't depend on the agent

#### Preparing the change

Use a plain prompt to ask the agent to prepare a PR. Review the entire diff from the point where the branch diverged from its target and inspect uncommitted files. Remove temporary logs and exports created for the task. If you cannot tell who made an edit, preserve it outside the PR and check with its author. Keep the test that reproduces the original bug. Run the checks after cleanup.

##### Example

> Prepare a PR for REP-1432

Read the description as a teammate seeing the ticket for the first time. Could they reproduce the result with the attached sample? If that requires a private customer file, replace it with a minimal synthetic example and run the check again.

### Claude Code

Checked against the [PR guide](https://code.claude.com/docs/en/ship-command) on 2026-12-17.

#### Opening a PR

The built-in `/ship` command can commit changes, including new files, push the branch, open a PR and start a review. Claude then watches checks and comments and can push fixes. Use a prepared working tree and run the command only if you trust everyone who can modify either branch. Checks run with your permissions. If auto-merge is enabled, the next fix could satisfy the last condition for merging.

##### Example

```text
/ship
```

#### Following an open PR

The bundled [`/steward` skill](https://code.claude.com/docs/en/ship-command) watches your PR in the current session and skips the initial review. Use it when review is complete and you are waiting on CI. Inspect what the agent pushed before you accept the change.

##### Example

```text
/steward
```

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

The Claude Code team [prepares a short review brief](https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts) when a reviewer needs to understand a batch of changes. The brief can go away after the merge. Keep the rationale for lasting decisions in the repository.

## Related patterns

- [Writer and Reviewer](writer-reviewer.md) helps find defects before a person takes over.
- [Bounded Retries](bounded-retry-escalation.md) helps stop repetitive fixes.
