---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development, explore-plan-code-commit]
source_rev: cfd9096d486434273a57b9cd2ac54deabd0bc72e
---

# Matt Pocock's Skills

_Commands and capabilities of mattpocock/skills ([72188b2](https://github.com/mattpocock/skills/tree/72188b29f453b07d5759c56e303e1542cb1cea92)) checked on December 4, 2026._

[Matt Pocock's skill pack](https://github.com/mattpocock/skills) implements [spec-driven development](spec-driven-development.md) as a set of [procedures for a coding agent](skills-as-packaged-workflows.md). The specification and its linked tickets go into the **issue tracker**, where the team carries on with its usual work.

## Preparing the workflow

Connect the pack using the [author's guide](https://github.com/mattpocock/skills#installation-30-second-setup). Then run `/setup-matt-pocock-skills`. The skill checks where your team tracks issues and keeps domain documents. If you have installed `triage`, it also asks you to agree on tracker labels.

## Workflow

The main process consists of several phases.

1. **Interview.** `/grill-me` runs rounds of independent questions with recommendations through `grilling`. Questions that depend on unresolved points move to the next round. The skill looks up facts in the code and agrees on decisions with the human. `/grill-with-docs` additionally saves terms to _GLOSSARY.md_ and architectural decisions to ADRs through `domain-modeling`.
2. **Specification.** `/to-spec` gathers the requirements from the discussion and publishes a document with the `ready-for-agent` label. Concrete file paths and ordinary listings are left out because they quickly go stale. The exception is a short excerpt from a prototype that captures an agreed decision more precisely, such as a state model. The skill agrees on the testing boundaries with the user.
3. **Tasks.** `/to-tickets` creates tracer-bullet tickets, each with a self-contained verifiable result and blocking links. The agent picks a ticket whose dependencies are closed. Broad mechanical refactoring uses expand–contract.
4. **Implementation.** `/implement` fetches the ticket and its linked specification by reference, uses `tdd` at the agreed boundaries and runs checks. It then commits to the current branch and calls `code-review`. Review fixes go into a follow-up commit.
5. **Review.** `/code-review` checks the project standards and the specification requirements in separate contexts. If the skill cannot find the originating spec and you confirm there is none, the report covers only the standards review.

The diagram shows which artifacts connect the conversation with the implementation.

```mermaid
---
title: agreed decisions move from the conversation into verifiable tasks
---
flowchart TB
  talk["Interview and decisions"] --> spec["Specification in the tracker"]
  talk --> domain["Domain vocabulary and ADRs"]:::muted
  spec --> tickets["Tickets with dependencies"]
  tickets --> ready["Picking a task with no blocking dependencies"]
  ready --> code["Implementation with tests"]
  code --> review["Review against standards and the specification"]:::accent
  domain -.-> code
```

In this diagram the tracker holds the requirements and the work queue. The vocabulary and ADRs add the meaning of terms and the reasons for decisions to a task, and the review checks the result against the original specification.

Additional skills support other stages of the work.

- `/wayfinder` builds a map of investigation questions for a large idea.
- `/triage` takes incoming issues to a brief and a ready status.
- `/prototype` tests a design question. For logic it creates a standalone HTML file with controllable scenarios; for UI, several switchable variants. The prototype is kept in a separate branch linked from the task.
- For a whole specification, `/implement-spec` assigns each unblocked ticket to an agent in its own worktree. The changes come together on an integration branch, where the skill runs a review against the full specification. [Implementation workflow](https://github.com/mattpocock/skills/blob/72188b29f453b07d5759c56e303e1542cb1cea92/skills/engineering/implement-spec/SKILL.md)
- `/retro` examines a session and proposes workflow improvements.
- `/handoff` passes the state of the work to the next session.
- `/diagnosing-bugs` organizes [hypothesis-driven debugging](hypothesis-driven-debugging.md).
- `/to-questionnaire` prepares a questionnaire for the person who has the missing information.
- `/wizard` creates an interactive script for manual setup or migration steps.
- `/writing-for-agents` helps write instructions and documents for an agent. It is the new name of the expanded `writing-great-skills`.

## Artifacts

| Artifact | Where it lives |
| ---------- | ----------- |
| Specification (PRD) | An issue labelled `ready-for-agent`, or _spec.md_ in the local tracker’s feature directory |
| Tickets with blocking links | The tracker (or files in _.scratch/\<feature\>/issues/_ if the tracker is local) |
| _GLOSSARY.md_ | Repository root: the domain glossary |
| ADR | _docs/adr/_: architectural decisions |
| Handoff document | The OS temp directory — deliberately outside the repository |

## What makes it different

- Specifications and tickets live in the tracker alongside the team's tasks.
- The interview helps uncover uncertainty before the specification is written.
- Each tracer-bullet ticket ends in verifiable behavior and states its dependencies explicitly.
- The glossary and ADRs grow during the discussion and are used by the other skills.

## When to choose it

The pack fits a team that wants to run SDD inside a coding agent and an existing tracker. [OpenSpec](openspec.md) is convenient for keeping the change package in the repository, and [Superpowers](superpowers.md) offers a different set of skills with mandatory checkpoints.
