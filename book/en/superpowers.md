---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development, explore-plan-code-commit]
source_rev: cfd9096d486434273a57b9cd2ac54deabd0bc72e
---

# Superpowers

_Commands and capabilities of Superpowers [7.0.2](https://github.com/obra/superpowers/releases/tag/v7.0.2) checked on December 4, 2026._

[Superpowers](https://github.com/obra/superpowers) by Jesse Vincent (obra) implements [SDD](spec-driven-development.md) as a set of [skills](skills-as-packaged-workflows.md). You approve the design before the agent writes the implementation plan.

The [Superpowers guide](https://github.com/obra/superpowers#installation) explains how to connect it to your agent. Once connected, the pack helps select a procedure for the task: discuss a new feature, investigate a bug or execute an agreed plan.

## Workflow

At session start, a hook loads `using-superpowers`, which requires checking whether skills apply before answering. The agent discusses a new feature through `brainstorming` and investigates a bug through `systematic-debugging`.

If the goal is unclear, `brainstorming` first asks why you want the change. Once it knows the goal, it asks one question at a time about decisions that would affect the result. If the request and the code already point to a single approach, its first reply gives you a short design to approve. A small change gets a short written design; a project gets a full one. Both record the alternatives and reasons for the choice. You review the document before implementation.

```mermaid
---
title: task size changes design depth
---
flowchart TB
  discuss["Discussion and approach choice"] --> size{"Task size"}
  size --> short["Small change<br/>short design"]
  size --> full["Project<br/>full design"]
  full --> check["Builder check<br/>fresh context"]
  short --> approval["You review the design"]:::accent
  check --> approval
  approval --> plan["Plan → implementation → checks"]
```

For a project, the builder check finds questions that would prevent a builder from planning. A fresh subagent normally performs it; without that tool the agent checks it itself. A small change goes straight to your review. A clear trivial request can be handled directly; an agreed throwaway spike and an explicit opt-out from interviewing also have separate exceptions. See [brainstorming](https://github.com/obra/superpowers/blob/v7.0.2/skills/brainstorming/SKILL.md).

After design approval, `writing-plans` prepares tasks with actions and checks. Isolation through `using-git-worktrees` belongs to execution preparation. `subagent-driven-development` or `executing-plans` executes the plan; `test-driven-development` sets the TDD cycle. `requesting-code-review` and `receiving-code-review` support review, and `finishing-a-development-branch` completes a verified branch through your choice of merge or PR. `verification-before-completion` requires checks before declaring success.

## Artifacts

| Artifact | Where it lives |
| ---------- | ----------- |
| Design document | _docs/superpowers/specs/YYYY-MM-DD-\<topic\>-design.md_ |
| Implementation plan | _docs/superpowers/plans/YYYY-MM-DD-\<feature\>.md_ |

Short and full designs are Markdown documents. For a project, the builder check precedes your review. The plan follows design approval; its location can be overridden. A throwaway spike ends with an answer; keeping its code requires a new decision.

## What makes it different

- A small change gets a short written design; a project gets a full design with an additional check.
- A hook helps the agent pick the right procedure automatically.
- Separate contexts for the executor and the reviewer keep implementation apart from evaluation.
- The plan includes red–green–refactor steps.

## When to choose it

Superpowers fits a team that needs a single process with mandatory checkpoints. For quick changes this process can be excessive. If you prefer to keep the outcome of discussions in an issue tracker, compare [Matt Pocock's skills](matt-pocock-skills.md).
