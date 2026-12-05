---
group: sdd
kind: tool
checked_on: 2026-12-04
status: draft
related: [spec-driven-development]
source_rev: fe7fd1976f1ba92b9da7ecc785ecbf4f0a3af5fd
---

# BMad Method

_Checked against the [documentation](https://docs.bmad-method.org/) on December 4, 2026._

BMad Method helps you carry a product decision from a team discussion into the implementation of a single user story. You agree on requirements with the help of the product manager agent. The product owner agent breaks the work into epics and stories. In a fresh session, you can give the agent a story number and it can find the acceptance criteria and related decisions in the repository.

## From requirement to story

Suppose you're adding scheduled report delivery. The team needs to decide what happens if a recipient loses access after someone creates the schedule. With the `bmad-agent-pm` skill, you record the rule you agreed on with the report owner in a product requirements document (PRD). At each delivery, the service checks whether the recipient still has access.

With `bmad-agent-po`, you split the initiative into two epics, one for configuring schedules and one for delivering reports. When the team picks up delivery, you refine that epic's stories. For the access check, you agree on an acceptance criterion. If access is revoked between two runs, the recipient gets no email on the second run. The team now has an outcome it can test. [BMad's team workflow](https://docs.bmad-method.org/scenarios/plan-a-feature-as-a-team/)

In the delivery epic, you can give the access requirement the ID `E02-REQ-01`. BMad carries that ID into the story and its build plan. If the requirement gets lost when the epic is split, the coverage check shows that no story references it. [Requirement coverage](https://docs.bmad-method.org/reference/ticket-tree/#ticketspy-subcommands)

## Building in a fresh session

By default, BMad keeps its ticket tree under `_bmad-output/`. Each epic has its own spec, and each refined story has a Markdown file with requirements and checks. [Ticket tree reference](https://docs.bmad-method.org/reference/ticket-tree/)

Suppose the access check is story 2.1. Here is an excerpt from its Markdown file. [BMad story template](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/skills/method/bmad-agent-po/assets/story-template.md)

```markdown
## Requirements

- E02-REQ-01. If the recipient lacks access to the report at delivery time, the service shall skip delivery to that recipient.

## Verification

Run the schedule for a recipient who has access and confirm that the report email arrives. Revoke access and run the same schedule again. After both runs, the recipient's inbox should contain one report email.
```

In a fresh session, pass the story number to the build skill.

```text
/bmad-build 2.1
```

The skill reads the story, its parent epic and linked documents, investigates the code and writes a build plan. After making the change, it runs checks, reviews the code and creates a local commit once the checks pass. Before accepting the story, look at what the test actually exercises. A test where the recipient never had access would miss a bug that reused the permission granted on the first run. [How bmad-build works](https://docs.bmad-method.org/build/build-a-change/)

## When to choose it

BMad fits work where several people own different parts of a feature and need to agree on a shared rule. Keeping the documents consistent takes work. If the team decides that revoking access should disable the entire schedule, update the PRD and revisit the affected stories in both epics. For a single well-understood change, you can give the task directly to `bmad-build`. To connect the skills to your agent, see the [BMad setup guide](https://docs.bmad-method.org/start/install-bmad/).
