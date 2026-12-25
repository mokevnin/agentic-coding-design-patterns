---
group: task-setting
status: draft
related: [let-claude-interview-you, prototype-to-answer, writer-reviewer]
source_rev: c9d53200df921e91f61fbad600875aa5052b9adf
---

# Grilling

## Intent

Grilling is an interview in which the agent tests your assumptions and explores how one decision affects another. You can start with an idea, a single decision or a finished plan.

## Also known as

Grilling, the interrogation.

## Problem

Say you have written a tariff migration plan. It covers the regular subscription but leaves out corporate enrollments. The plan feels complete to you, because you remember the assumptions you never wrote down. But another participant, the agent for instance, cannot see them.

If nobody asks about corporate enrollments before implementation, the agent will apply one rule to every user. So walk through every branch of the plan with the agent: then a gap like this one turns up before the agent changes any code.

## Solution

Describe your idea or show the agent a decision you want to test. If you're already discussing the task, you can invoke [Matt Pocock's skill](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) right in that conversation.

> /grill-me

The agent checks facts in the project and asks you to make decisions. It groups independent questions into a single round and recommends an answer to each one. Questions that depend on your choices wait until the next round.

Suppose you want to let customers switch to a cheaper plan. The agent asks when the change should take effect. If it's immediate, what happens to the money the customer paid for the remaining days? If it takes effect at the end of the billing period, can the customer cancel the switch before then? Your first answer determines which branch you explore next.

## Structure

After each round, the agent checks which questions it can now ask.

```mermaid
---
title: questions find the gaps before implementation
---
flowchart TB
  start["Idea, decision or plan"]:::accent
  grill["Round of questions<br/>The agent suggests options,<br/>you make decisions"]
  next{"Any open questions?"}
  proto["Test with a prototype"]:::muted
  shared["You confirm that you and<br/>the agent agree"]:::accent
  start --> grill --> next
  next -- "Yes, you need to decide" --> grill
  next -- "Yes, you need an experiment" --> proto --> grill
  next -- "No" --> shared
```

If a question calls for an experiment, test the assumption with a [Throwaway Prototype](prototype-to-answer.md). Bring the result back to the conversation and decide how it affects the requirements.

## Participants / Components

- **The interview topic** is the idea, decision or plan whose assumptions you want to test.
- **The agent** — asks the questions, checks facts in the code itself and proposes options for decisions.
- **The developer** answers questions and decides how the feature should work.
- **Gaps** are scenarios and dependencies you haven't considered yet.
- **Shared understanding** means you and the agent agree on how the feature should work. You confirm this explicitly before implementation.

## When to use

- You have an idea and want to find out which decisions you'll need to make.
- The decision is hard to roll back: for example, it changes a public contract or a data schema.
- The plan contains assumptions nobody has tested with questions yet.

If the change is small and easy to roll back, grilling may take longer than the implementation itself.

## Consequences and trade-offs

- ➕ You find missed scenarios before the agent writes any code.
- ➕ The agent gives a recommendation with each question, so you discuss a concrete option.
- ➕ You see which further decisions each option would require.
- ➖ It can be hard to revisit decisions you considered final.
- ➖ A thorough review needs time set aside for it.
- ➖ The agent may agree with your suggestion without checking where it could fail.

## Implementation

1. Describe the idea briefly. If you already have a plan, share it with the agent.
2. Discuss the agent's recommendations. Once you answer, the agent asks the questions that depend on your decisions.
3. If you don't know the answer, mark the question as open.
4. Record decisions as you go. If you're reviewing a plan, update it as you agree on changes.
5. Take questions that need an experiment to a [Throwaway Prototype](prototype-to-answer.md).
6. Write the agreed terms into the [Domain Vocabulary](domain-context-file.md), and the reasons for architectural decisions into an ADR (architecture decision record), a short file with a decision and its reason.
7. Confirm that you and the agent understand each other. If you're gathering requirements, ask the agent to turn the same [interview](let-claude-interview-you.md) into a specification in _SPEC.md_.

## Example

Before a tariff migration, you hand the plan to the agent for review. The agent starts with the rules for changing tariffs.

> The plan applies an upgrade immediately. I propose applying a downgrade from the start of the next period, without refunding the difference for the remaining days. Does this rule work for the product?

The question about corporate agreements does not depend on the downgrade rule, so the agent asks it in the same round. The date the payment is recalculated does depend on it, so the agent postpones that question until you answer.

> In the plan a subscription is always tied to billing. But according to the vocabulary, a corporate agreement creates an enrollment — access to a course — without a subscription. How should corporate agreements that haven't taken effect yet be migrated?

The plan has no such scenario. You clarify the product rule: if an agreement is cancelled before its start date, access must not open on that date. A technical question remains: if the agreement's start event is already in the queue, won't it open access after the cancellation?

Talking won't answer this question; it needs a [prototype](prototype-to-answer.md). In the prototype you create an agreement with a future start date, cancel it and move the clock to the day after the start date. If access opens, the start event handler ignores the cancellation.

The agent prepares a [Session Handoff](handoff.md) with this question and the scenario. You will return to the migration once you have checked the solution.

## Anti-patterns and common mistakes

- **Dependent questions in the same round.** A later question may rely on a decision you haven't made yet. For example, the payment recalculation date depends on the downgrade rule. Postpone such a question until the answer arrives. And if a round of independent questions is so long that you skip some items, shorten it.
- **The agent answers for you.** The agent's recommendation is not yet a decision. You make the decision, so the agent must wait for your answer.
- **Relying on memory.** By the end of the conversation, it's easy to forget why you chose a particular option. Record the reason alongside the decision.
- **Formal agreement.** The agent praises the plan but doesn't test the assumptions. That way the missed scenarios are never found.

## Known uses

- In [Matt Pocock's skills](matt-pocock-skills.md), `/grill-me` and `/grill-with-docs` both use [grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) to conduct the interview. On the [Investigation Map](wayfinder.md), a grilling ticket helps you work through a single decision.
- **Premortems** — before a project starts, you imagine it has failed and look for why that could happen.
- **Design document reviews** solve a similar problem: the plan is checked not by its author but by another participant.

## Related patterns

- [Agent-Led Interview](let-claude-interview-you.md) shows how to gather requirements and pass them to a fresh session. Grilling is one way to conduct that interview.
- [Throwaway Prototype](prototype-to-answer.md) answers questions that talking can't settle.
- [Writer and Reviewer](writer-reviewer.md) independently checks code that is already written.
- [Domain Vocabulary](domain-context-file.md) keeps the agreed terms and decisions.
