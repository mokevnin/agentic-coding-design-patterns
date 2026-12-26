---
group: project-org
status: draft
related: [reviewable-agent-delivery, quality-gates, executable-guardrails, triage-state-machine, refactoring, vibe-coding]
source_rev: 8b51142dbcf91dd78e3e0b3e5edcaca8b04262d0
---

# Risk Zones

## Intent

Divide the code into zones by the cost of an error and by how reliably checks catch it. A zone determines where the agent works alone, where it writes tests first and where you take part in every step. It also tells you which changes to read in full.

## Also known as

Risk tiers, risk-based review, green, yellow and red zones.

## Problem

The agent opens eight PRs in a day. You read the first three line by line and skim the rest. In the fifth, the agent fixed the spacing in an email; in the seventh, it changed a refund condition in a shared module. Both got equally little attention. But you can fix the spacing in the next release, while the extra refunds will already have reached customers by then.

One strict process for all code does not help. If every small thing needs approval, a queue builds up and you start approving without looking. If you let everything through, one day payments will go unsupervised. The agent will not point out the difference: it reports success with the same confidence in both cases.

## Solution

Ask three questions about each part of the code. How soon will you learn about an error? Is it easy to undo? Who will it affect? The answers put that part in one of three zones.

1. **Green.** Checks catch a breakage, and a rollback does no harm. The agent works alone. You look at the check results and read samples of the diff.
2. **Yellow.** The behavior is only partly covered. Tests of the current behavior come first, then the edit. You read those tests and the questionable parts of the diff.
3. **Red.** Money, access, customer data, irreversible migrations or code only one person understands. The agent investigates and proposes; you approve every step and read the whole diff.

A person decides on the merge in every zone. What changes is the basis for that decision: check results are enough in the green zone, while the red zone requires understanding the code itself.

If a change touches several zones, the strictest one applies. An edit to a shared module that payments depend on belongs to the red zone even if the file lives in another directory.

## Structure

Everything a change affects determines the zone, not just the files in the diff.

```mermaid
---
title: the strictest zone touched sets the way of working
---
flowchart TB
  change["Change"] --> zone{"Strictest<br/>zone touched"}
  zone -- "green" --> green["Agent works alone<br/>you look at the checks"]:::accent
  zone -- "yellow" --> yellow["Tests of current<br/>behavior first"]
  zone -- "red" --> red["You approve<br/>every step"]:::warn
  green --> merge["A person decides<br/>on the merge"]
  yellow --> merge
  red --> merge
```

All three paths end with a person's decision. They differ in how much of your attention the change takes before that decision.

## Participants / Components

- **You** draw the map, move zone boundaries and accept changes.
- **The area owner** knows its past failures and takes part in red-zone work.
- **The zone map** lives in the repository and explains why each area is in its zone.
- **The agent** uses the map to choose how to work and reports when a task touches a stricter zone.
- **Checks** give you grounds to trust code nobody has read in full.

## When to use

- Agents produce more changes than you can read carefully.
- One repository holds both harmless screens and code where an error costs money.
- You are bringing an agent into an old project where many constraints are not written down.

A prototype with no users does not need a map. Choosing the [depth of verification for the whole project](vibe-coding.md) is enough there.

## Consequences and trade-offs

- ➕ Attention goes to the changes where an error would cost the most.
- ➕ The agent gets more autonomy where checks support it.
- ➕ You can see where to invest: tests in the yellow zone reduce manual work.
- ➖ The map goes stale along with the code and needs revisiting.
- ➖ An error in the green zone may go unnoticed if the checks are weaker than you thought.
- ➖ Work in the red zone stays slow.

## Implementation

### Zone map

This is a plain prompt in plan mode. The agent looks at which modules have tests, where bugs were fixed most often and what depends on what, then proposes a draft. You approve the boundaries together with the area owners: the code does not show that a nightly export once held up payouts. Keep the map to one page, give a reason on every line and link to it from the [project memory](agents-md-memory.md).

#### Example

```text
Suggest a risk zone map for this repository
```

### Red-zone boundaries

A map in the repository is still advice, and the agent may miss it. For the red zone, require the owner's review through branch protection and block dangerous actions with [executable guardrails](executable-guardrails.md). A rule based on file paths does not catch everything, so [try it on past PRs](quality-gates.md#testing-a-new-rule).

#### Example

```text
Make sure payment changes can't be merged without a review from their owners
```

### Reading the result

Before reading the diff, ask the agent where an error would cost the most. The answer suggests where to start, but it is the agent's own account. Repeat one of the checks it names yourself. Read changed tests before the code: a green result means nothing if the agent adjusted the expectations to fit.

#### Example

```text
What here would be hardest to roll back, and what didn't you check?
```

### Moving the boundaries

An area moves from yellow to green once tests pin down its behavior and the owner has read the agent's first changes without finding serious errors. It moves back after a failure the checks missed. Revisit the map after such failures and as part of [scheduled maintenance](scheduled-maintenance.md).

#### Example

```text
Which zones should we revisit after the latest incidents?
```

## Example

In an online store, you and the payments team approved this map.

```markdown
# Risk zones

- Green: `src/catalog`, `src/emails`.
  Tests catch a breakage; one release restores the previous version.
- Yellow: `src/orders`.
  Order cancellation has no tests, so pin down its behavior first.
- Red: `src/payments`, `src/auth`, `db/migrations`.
  Reverting code does not undo an error in money or access.
```

Customers ask when their money will come back, so you have the agent add the expected date to the email.

> Take SHOP-214

Emails are in the green zone. But the agent finds that only the payments module knows the date, and suggests adding it to the refund event. The task has touched the red zone, so the agent stops and shows a plan. You split the work into two PRs: the first changes the event, the second the email.

The payments team approves the plan for the first PR. Before reading the diff, you ask:

> What here would be hardest to roll back, and what didn't you check?

The agent replies that an external accounting system subscribes to the event, so the new field can no longer be removed without notice. It also did not check events queued before the release: they have no date. You ask for a test of that case, and the payments team reads the whole diff.

The second PR changes only the email template. The agent does it alone, the checks pass, and you look at a snapshot of the email. This PR did not need a line-by-line read.

## Anti-patterns and common mistakes

- **The agent approved the map.** It judges by the code and does not know about failures and agreements that are not recorded there. The person responsible for an area checks the agent's draft.
- **A zone by directory name.** A typo in a text inside `src/payments` is harmless, while an edit to a shared rounding function changes amounts. Look at what the change affects.
- **Everything is red.** If every step needs approval, you are back to approving without looking. Keep the red zone for what really cannot be undone.
- **Promotion for long service.** A module is declared green because it has not broken in a long time. Perhaps nobody has changed it. The grounds are tests and changes the owner has read.
- **A summary instead of a review.** The agent writes that the change is safe, and a red PR is merged on that description. The red zone needs a person who can explain the diff.

## Known uses

- **Addy Osmani**, in [Brownfield Agentic Engineering](https://addyo.substack.com/p/brownfield-agentic-engineering), divides an old codebase into green, yellow and red zones and insists that a person draws the map. In [The Code Nobody Reads](https://addyo.substack.com/p/the-code-nobody-reads), he describes a lighter review for changes with small consequences and careful reading for sensitive code.
- **[The Claude Code team](https://claude.dev/blog/our-prs-doubled-every-45-days/)** uses past changes to check which of them would have required a person under new rules.

## Related patterns

- [Reviewable Delivery](reviewable-agent-delivery.md) prepares the evidence you use to accept a change in any zone.
- [Quality Gates](quality-gates.md) provide the checks the green zone rests on.
- [Executable Guardrails](executable-guardrails.md) keep the agent from bypassing the red-zone boundary.
- [Refactoring](refactoring.md) shows how to pin down yellow-zone behavior before editing.
- [Issue Triage](triage-state-machine.md) decides who gets a task; the zone suggests how much involvement it will need.
- [Vibe Coding](vibe-coding.md) describes what happens when production code is accepted without verification.
