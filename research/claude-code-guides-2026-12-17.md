# Claude Code guides and their implications for the book

Checked on 2026-12-17 against the [Russian edition](../book/ru/SUMMARY.md) and [candidate backlog](../CANDIDATES.md). The [November 7 survey](vendor-ai-articles-2026-11-07.md) and its [companion](vendor-ai-articles-other-vendors-2026-11-07.md) already covered Anthropic's memory and source control articles.

**Editorial follow-up.** [Reviewable Delivery](../book/ru/reviewable-agent-delivery.md) and [Bounded Retries](../book/ru/bounded-retry-escalation.md) now have chapters in all three editions. The original proposals and line numbers below refer to the book before those edits. Risk-based review appears in Quality Gates.

## Recommended order

1. Correct the promises about planning, hooks and CI in all three editions. A reader can follow the current advice, see the agent stop and assume a failed check prevented delivery. The [source checks below](#claims-to-correct-first) explain exactly how that can go wrong.
2. Carry one example from [Refactoring](../book/ru/refactoring.md) through [Feedback Loop](../book/ru/give-agent-a-way-to-verify.md), [Quality Gates](../book/ru/quality-gates.md) and [Workflow Evals](../book/ru/agent-workflow-evals.md). Use the existing refund scenario to show how to verify the implementation, challenge the check and evaluate the reviewer.
3. Write [Reviewable Agent Delivery](https://github.com/mokevnin/agentic-coding-design-patterns/issues/17) next, followed by [Bounded Retry and Escalation](../CANDIDATES.md#project-organization). Both already have candidate rows. The new evidence supports the [November assessment](candidate-audit-2026-11-21.md) and gives each chapter a concrete failure to resolve.

## Claims to correct first

Line numbers refer to the Russian source on the review date. Keep product details in the Claude Code sections and the general decisions in the shared text. The linked references describe current behavior. The proposed exercises below have not been run.

| Location | What a reader could infer | Proposed change and evidence |
| --- | --- | --- |
| [Four Phases](../book/ru/explore-plan-code-commit.md), lines 26 and 150 | Planning guarantees that files stay unchanged. The linked best practices prescribe the whole four-phase process. | Keep deferring implementation until approval as the author's workflow. [Plan mode](https://code.claude.com/docs/en/permission-modes#analyze-before-you-edit-with-plan-mode) usually restricts file tools, but exploratory shell commands can write. When [the plan opens in a sidebar](https://code.claude.com/docs/en/permission-modes#plan-in-a-sidebar), the current permissions stay in force. Cite this reference for the mechanism. The [current best practices](https://code.claude.com/docs/en/best-practices) do not prescribe the book's four stages or its independent plan review. |
| [Quality Gates](../book/ru/quality-gates.md), lines 28, 46, 56 and 63, including the diagram | Running CI automatically prevents a bad merge. | Specify the required result on the protected branch, who can bypass it and who reviews edits to the checks themselves. [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) can accept a skipped or neutral check. Verify that the intended test actually ran on the change under review. [Anthropic's walkthrough](https://claude.dev/blog/rethinking-claude-code-best-practices/) puts the gate on every PR and protects the files that decide the outcome. |
| [Quality Gates](../book/ru/quality-gates.md), lines 118–123, and [Executable Guardrails](../book/ru/executable-guardrails.md), line 33 | Any failed command sends the agent back to work. A post-action hook prevents completion. | For a command hook, a normal test failure returning 1 can be treated as a hook error. The [blocking exit code](https://code.claude.com/docs/en/hooks#exit-code-2-behavior-per-event) is 2, with diagnostics on stderr. At `PostToolUse` the action has already run. At `Stop` the agent can continue. The [consecutive continuation limit](https://code.claude.com/docs/en/hooks#stop) resets on a tool call, so give the repair loop its own budget. |
| [Executable Guardrails](../book/ru/executable-guardrails.md), line 109, and [Quality Gates](../book/ru/quality-gates.md), line 118 | Committing settings applies them to everyone, wherever the agent runs. | Ask where this run executes. [Workspace trust](https://code.claude.com/docs/en/best-practices#choose-who-a-rule-applies-to) affects local hooks. [Claude Code Projects](https://code.claude.com/docs/en/claude-projects) cloud threads skip repository hooks and permission rules. A Remote Control session uses its host's settings. Test a harmless denied operation in the actual environment and [test failure of the hook itself](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails). |

### A rehearsal for the first two edits

Use an isolated checkout with fake payments. First run the working suite. Then introduce a duplicate refund in the implementation while keeping the approved test unchanged. Check that the runner detects the second payment, the agent sees the failing assertion and the required CI job would block the revision. In a separate run, make the checker unavailable. Record the difference between a detected defect, a missing verdict and a pass. Restore the implementation and repeat the checks. This adapts the [December walkthrough](https://claude.dev/blog/rethinking-claude-code-best-practices/) to the book's domain.

For the reviewer exercise, replay the defective diff against the original base without disclosing the later fix. Include a similar clean refactoring. Score the reviewer on identifying the second payment and explaining how it occurs. Track whether the finding disappeared during verification or reporting, and whether the clean change triggered a false alarm. This combines the [team's October review process](https://claude.dev/blog/solving-code-review-at-anthropic/) with its [November verification guidance](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/).

## Recent first-party articles

This selection covers practical articles published after November 7 through December 17. The [Claude coding collection](https://claude.com/resources/coding) and its [November listings](https://claude.com/resources/coding?page=2) link to the [Claude developer blog](https://claude.dev/blog/) and [Anthropic Engineering](https://www.anthropic.com/engineering). Dates below come from the articles themselves. Internal team practices and product features are distinguished where they affect the recommendation.

### December 16 · Preparing a repository for unattended work

[Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/) walks through an authentication migration. Review the acceptance test that existing sessions survive the change, let Claude run the app, feed failures back through a Stop hook and require CI before merge. The author recommends checking the setup in a fresh clone and deliberately breaking a test. The example hook has a retry limit, so a session can end with unresolved failures.

[Scheduled Maintenance](../book/ru/scheduled-maintenance.md) already covers `/doctor prompt-audit`, [Feedback Loop](../book/ru/give-agent-a-way-to-verify.md) covers `/verify` and `/goal`, and [Quality Gates](../book/ru/quality-gates.md) covers Stop hooks. Add a rehearsal to [Reproducible Agent Bootstrap](../book/ru/reproducible-agent-bootstrap.md). In a disposable checkout, show that a failing acceptance test reaches the agent, retries eventually stop and CI still blocks the change. This also explains how a long session can respect [One Feature at a Time](../book/ru/one-feature-at-a-time.md) through intermediate checks.

### November 23 and December 16 · When a permitted action goes wrong

The [enterprise security guide](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents) warns that a hook failure or timeout can let the action proceed by default. The [December walkthrough](https://claude.dev/blog/rethinking-claude-code-best-practices/) shows why saved permission grants deserve review before enabling auto mode. A specific grant can skip the classifier, and permitting a test command still leaves its dependencies free to use whatever files and network the environment exposes.

[Executable Guardrails](../book/ru/executable-guardrails.md) already tests allowed and forbidden actions and mentions timeouts. Make the expected result explicit for a third case where the check itself is unavailable. Simulate a timeout with a harmless action and verify whether the system blocks it. For a mandatory boundary, require a blocking failure policy or enforce the restriction independently in the environment.

### December 8 · Retiring a process step

[Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/) questions rote double-checking and repeated intermediate reviews. Its cost examples come from a support-desk benchmark. They give us a hypothesis to test on code, with no transferable percentage or verdict on plan review.

In [Scheduled Maintenance](../book/ru/scheduled-maintenance.md), extend the retrospective with an experiment from [Workflow Evals](../book/ru/agent-workflow-evals.md). Compare the same historical tasks with and without a redundant review pass, holding acceptance checks and access restrictions fixed. Count unique defects caught, escaped regressions, time and cost. Keep the pass where it catches costly mistakes. The [Four Phases](../book/ru/explore-plan-code-commit.md) example already identifies a useful catch, the missing regression test for the time shift.

### November 24 and December 16 · Following a pull request through review

[A practical guide to shipping with Claude Code](https://claude.dev/blog/the-work-after-you-open-a-pr/) separates branch review (`/code-review`), opening and following a PR (`/ship`) and watching an existing PR without another initial review (`/steward`). The local watcher runs as the author and needs its checkout. The team service runs as a bot. Check the working tree first because `/ship` can include pending edits. Watch only trusted repositories because tests can run under the author's credentials. The guide describes escalating redesign requests and reporting attempts after three pushes on one issue.

[How the Claude Code team uses Artifacts](https://claude.com/resources/articles/how-the-claude-code-team-uses-artifacts) describes a temporary brief that gives an unfamiliar reviewer context for a batch of changes. The team discards it after merge and can preserve a useful format as a skill.

Use both in the [`reviewable-agent-delivery` candidate](../CANDIDATES.md#project-organization). Show a reviewer finding a defect, the agent pushing a fix and the author refreshing the evidence for the revised change. Keep the durable rationale in the PR. Use the retry example for `bounded-retry-escalation` without prescribing a universal limit. [Writer–Reviewer](../book/ru/writer-reviewer.md) currently names Matt Pocock's `/code-review` skill, so identify which provider supplies each example.

### November 16 and 25 · Choosing independent evidence for a rewrite

[How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) distinguishes end-to-end checks, properties exercised over generated inputs and differential tests that compare two implementations on identical inputs. For the last case, agree which differences are intentional and which fields vary naturally.

[Migrating our Messages API to Rust](https://www.anthropic.com/research/migrating-api-to-rust) illustrates the stakes. At one point roughly 98% of tests passed while only about a quarter of compared production inputs matched. These percentages have different denominators. The team ran inference once, compared both implementations around that shared result and avoided charging customers twice. After deploying a fix, the team checked whether the same discrepancy still appeared in comparable traffic.

Extend [Refactoring](../book/ru/refactoring.md) and [Feedback Loop](../book/ru/give-agent-a-way-to-verify.md) with a refund example. Run old and new calculations against the same fixtures, generate edge cases around rounding and check that a retry leaves the total unchanged. Stub the payment provider so the comparison cannot issue a second refund. Require a human decision on every intentional change to the old behavior.

### November 16 and December 8 · Checking the reviewer and the rules

The [verification article](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) describes reading review instructions from the base or default branch, attaching review results to a particular commit and logging hypothetical blocks before enforcing a new gate. The team replays historical failures with the repository as it appeared at review time. It keeps tuning cases separate from the fixed test set and measures how many known defects survive discovery, verification and final reporting.

[Our PRs doubled every 45 days](https://claude.dev/blog/our-prs-doubled-every-45-days/) describes revisiting approval decisions using incidents, user reports and reverts. The [shipping guide](https://claude.dev/blog/the-work-after-you-open-a-pr/) explains how to compare proposed policy decisions against actual human reviews before enforcement.

Add a rollout example to [Quality Gates](../book/ru/quality-gates.md). Keep existing checks mandatory while recording what a new rule would block. Inspect disagreements, protect the rule from changes in the PR it judges and rerun review after new commits. In [Workflow Evals](../book/ru/agent-workflow-evals.md), show how a reviewer can find a known bug and then drop it from the final report. Include clean changes of similar size to expose false alarms.

### November 17 and December 17 · Two narrower examples

[Using a chaos loop to harden the Claude Docs launch](https://claude.dev/blog/chaos-loop-claude-docs-launch/) describes running synthetic load on staging, reading telemetry, adding missing measurements and rerunning the same scenario after a fix. For [Hypothesis-Driven Debugging](../book/ru/hypothesis-driven-debugging.md), show a slow query where measuring rows scanned versus rows returned distinguishes competing explanations. Keep the experiment isolated and bounded.

[The path to an AI-native SDLC](https://claude.com/resources/articles/the-path-to-an-ai-native-sdlc-where-and-how-to-start) recommends measuring where work waits, piloting one change with one team and comparing elapsed time and reverts with a baseline. Its reviewer evaluation example reinforces [Workflow Evals](../book/ru/agent-workflow-evals.md). The organizational rollout is peripheral to the [book's developer focus](../CANDIDATES.md).

## Practical additions from the current documentation

### Test a reviewer on the project's own bugs

The strongest addition to [Workflow Evals](../book/ru/agent-workflow-evals.md), after the plugin comparison at line 106, is [`/eval-builder`](https://code.claude.com/docs/en/eval-builder). It builds a reusable set of historical PRs for the local reviewer. Confirm which change introduced each bug, include comparable changes with no known defect, repeat the baseline and test one review rule. Measure both the share of known bugs found and comments on clean PRs. Inspect disappearing comments before celebrating lower noise. The command requires an eligible subscription, telemetry and full Git history. Runs consume usage. Its results apply to the local reviewer. The managed service can produce different results.

In [Writer–Reviewer](../book/ru/writer-reviewer.md), teach the distinction between a clean first review and a follow-up that retains previous findings. A [forked subagent](https://code.claude.com/docs/en/sub-agents#fork-the-current-conversation) inherits the author's conversation. Use a fresh session for the first pass, then give the reviewer the previous counterexample and the new diff. The [verification article](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) describes this continuity across rounds.

The [October research note](whats-new-2026-10-31.md) needs a qualification before reuse. The [local reviewer](https://code.claude.com/docs/en/code-review-local) now reads the root `REVIEW.md` from the last fetched default branch of `origin`. [Managed Code Review](https://code.claude.com/docs/en/code-review) uses the base or default branch. A rule being drafted in the PR can be evaluated explicitly with `/eval-builder`. In this book's own repository, the [project skill](../.agents/skills/code-review/SKILL.md) shares the name `/code-review`. Point readers to the [bundled alias](https://code.claude.com/docs/en/commands) `/review` and the existing explanation in [Scheduled Maintenance](../book/ru/scheduled-maintenance.md).

### Keep the useful parts of the current workflow

| Destination | Editorial decision |
| --- | --- |
| [Context Engineering](../book/ru/context-engineering.md) and [Project Memory](../book/ru/agents-md-memory.md) | Keep the noisy CI log example. Emphasize relevance and repeated cost before remaining capacity. Compare what loaded with `/context all` and what consumed usage with `/usage` when the breakdown is available. Use a fresh session across unrelated tasks. [Best practices](https://code.claude.com/docs/en/best-practices#what-you-can-stop-doing) and [command reference](https://code.claude.com/docs/en/commands). |
| [Feedback Loop](../book/ru/give-agent-a-way-to-verify.md) | Keep the distinction between `/verify` and enforcement. If expanding the pre-commit paragraph, mention the [exception for documentation and test changes](https://code.claude.com/docs/en/skills#run-your-checks-before-each-commit). Compare the generated verification recipe with a deliberately broken user flow. |
| [One Feature at a Time](../book/ru/one-feature-at-a-time.md) and [One-Shotting](../book/ru/one-shotting.md) | A long unattended run can still have intermediate acceptance checks. Make the unit of work a verifiable outcome. The [December playbook](https://claude.dev/blog/rethinking-claude-code-best-practices/) supports larger assignments once the environment and checks are ready. The [team's tips](https://support.claude.com/en/articles/14554000-claude-code-power-user-tips) still recommend planning complex work. |
| [Scheduled Maintenance](../book/ru/scheduled-maintenance.md), weekly example near line 461 | The example already saves a commit. Extend it with a failed read of the issue tracker. Report partial coverage, preserve the last successful position for that source and verify whether an earlier report landed before retrying. This is a transfer from [Building effective agent automations](https://claude.dev/blog/building-effective-agent-automations/) (October 8), outside the recent article window. |

## Chapter boundaries

**Reviewable Agent Delivery.** Start where the four-phase CSV example ends, with an open PR. The reviewer finds a daylight-saving regression. The agent corrects it, removes its temporary tracing and reruns the checks. The author shows which revision passed, the before-and-after CSV, the reason for the conversion point and any untested time zones. A subsequent push makes the old evidence stale. The reader decides what must be rechecked and who needs to approve. [Local `/ship` and `/steward`](https://code.claude.com/docs/en/ship-command) and [managed Claude Ship](https://code.claude.com/docs/en/claude-ship) are implementations. Local work can push changes and trigger existing auto-merge, so the example should state who controls merging.

**Bounded Retry and Escalation.** Use the same export failure. The check still fails, the last two patches changed the same conversion and neither produced a new observation. Preserve the failing input, last verified result and rejected explanations. Stop spending the agreed budget on that approach. A missing time-zone policy goes to the product owner, while an unexplained discrepancy goes back to [diagnosis](../book/ru/hypothesis-driven-debugging.md). The [team's retry example](https://claude.dev/blog/the-work-after-you-open-a-pr/) is one policy. The chapter should teach readers to recognize stalled progress even before a limit is reached.

**Defer a separate chapter on risk-based approval.** First try a case in [Quality Gates](../book/ru/quality-gates.md) where a copy edit and a change to refund authorization require different reviewers. Revisit a standalone chapter if the book takes on policy calibration across teams. The [December review case](https://claude.dev/blog/our-prs-doubled-every-45-days/) depends on local incident data and ongoing monitoring. Its approval counts and reported outcomes should stay with that case.

**Keep acceptance scenarios distinct.** In the [verification backlog](../CANDIDATES.md#verification), reviewed fixtures make expected behavior readable, and held-out scenarios test beyond the examples the implementer saw. Protecting a visible test from edits solves a different problem. The [December acceptance test](https://claude.dev/blog/rethinking-claude-code-best-practices/) is visible to the agent and provides no evidence that hiding scenarios improves generalization.
