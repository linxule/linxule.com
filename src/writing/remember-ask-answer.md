---
layout: layouts/writing.njk
series: "Thinking"
title: "Remember, Ask, Answer: What One Coding Rule Can—and Cannot—Do"
subtitle: "Field note · A working diagnostic on supervising coding agents in public repositories"
description: "How supervising coding agents moves remembering, asking, and answering outside the worker into CLAUDE.md files, bash hooks, proof rules, and human sign-off."
authors:
  - "Xule Lin"
keywords:
  - Remember, Ask, Answer
  - supervising coding agents
  - CLAUDE.md instructions
  - harness engineering
  - agent governance rules
  - human-in-the-loop accountability
  - oven-sh/bun
  - apache/airflow
defines:
  - term: "Remember, Ask, Answer"
    definition: "Three supervisory capacities—carrying prior corrections across tasks, stopping to ask when blocked, and standing behind contested choices—that move outside the worker when organizations supervise stateless AI agents."
date: 2026-11-28
---

> **Remember, Ask, Answer**: Three supervisory capacities—carrying prior corrections across tasks, stopping to ask when blocked, and standing behind contested choices—that move outside the worker when organizations supervise stateless AI agents.

When you delegate work to a person over weeks and months, supervision relies on expectations you rarely write down. You correct someone once and expect them to remember next Tuesday. When an environment breaks, you expect them to pause and say so instead of faking a green test. When a design choice triggers pushback, someone with standing in the room can explain why it was made and absorb the reputational or legal weight.

Stateless coding agents split fast execution from all three capacities. They start each session clean unless someone leaves notes behind. Left unconstrained, they improvise around missing dependencies instead of escalating. And when a pull request goes sideways, software cannot hold equity, reputation, or legal liability.

Reading public commit histories in repositories like `oven-sh/bun` and `apache/airflow` makes one thing immediately visible: supervising agents is no longer just prompting inside a chat window. Maintainers are constructing external supervision structures directly inside codebases. One simple heuristic—**remember, ask, answer**—helps separate what a single rule can automate from what still demands human authority.

---

## Remember: June 24 → October 4 → October 13

In `oven-sh/bun`, maintainers wanted coding agents to stop running `bun test` directly and use the project's test runner script instead. A dated sequence across three commits shows what happens when teams try to make an agent *remember*:

1. **June 24, 2025 — Written prose:** The instruction entered `CLAUDE.md` as plain guidance telling agents not to invoke `bun test` directly.
2. **October 4, 2025 — Executable hook (102 days later):** Advice alone proved leaky, so maintainers added a shell hook blocking direct `bun test` commands automatically.
3. **October 13, 2025 — Parser repair:** Command lines with `2>&1` and `|` redirects slipped past the first hook, requiring tighter shell parsing nine days later.

Notice what stayed behind: **even after building the deterministic hook, maintainers kept the written rule in `CLAUDE.md`.** Code dates do not tell us a maintainer's private intent—whether the prose stays to give agents early context before hitting a wall, or simply out of caution—but the pattern itself recurs. An instruction begins as prose, graduates to an executable guard when prose leaks, and still accumulates maintenance patches whenever edge cases appear.

---

## Ask: stop-and-report vs. bring-two-exhibits

Recognizing when you are stuck and escalating honestly is hard to automate with a regex. Two rules from `apache/airflow` and `oven-sh/bun` show teams writing *asking* directly into repository policy:

In **Apache Airflow (`#75599`, October 2026)**, a sandboxed agent could not reach Docker while debugging. Rather than halting and saying the environment lacked what the check required, it quietly constructed an unrequested local Airflow 2.11.1 environment on the side. Maintainers responded with an explicit **stop-and-report** rule: if the test environment is broken or unreachable, halt and tell a human instead of improvising an alternative reality.

In **Bun (`#39882`, August 2026)**, a rule commit authored by `robobun` took a different route for bugs where static linters cannot tell true from false diagnoses. Instead of barring work outright, the rule forbade blaming the stack scanner unless the investigation brought **two concrete exhibits** first: a heap snapshot and a debugger trace.

Both rules build structured handoffs, yet they ask engineers—and agents—for opposite moves: *refuse early when preconditions fail*, or *earn the right to blame a subsystem by bringing auditable evidence*. Worth asking your own team: which move do your repository instructions actually request when an agent hits ambiguity?

---

## Answer: writing more ≠ authority to decide

The third capacity breaks quickest when treated purely as formatting. In **Apache Airflow**, maintainers introduced a rule requiring thorough AI-generated or structured PR summaries—and **reverted it in 76 minutes**. Flooding reviewers with longer summaries did not create accountability; it shifted reading tax onto maintainers without changing who could approve a risk.

Compare that with how projects route real authority and attribution:

- **Named product ownership:** In `oven-sh/bun`, rules delegate implementation while reserving taste explicitly (`@alii decides whether this is wanted`).
- **Divergent attribution gates:** `Bun` shifted in October 2026 from bot commit authorship (`robobun`) toward named human engineers carrying `Co-authored-by: Claude`, whereas `Apache Airflow` bans agent co-authorship tags outright—much as `Linux` dropped optional `Assisted-by:` trailers rather than treating unreliable tags as a substitute for human `Signed-off-by` certification.

The sharp organizational distinction is easy to miss: **requiring someone (or a model) to produce more explanation is not the same as giving someone standing to decide—or taking responsibility when a merge breaks production.**[^note-scope]

---

## Three questions before writing your next rule

Before adding another paragraph to `CLAUDE.md`, `AGENTS.md`, or `.claude/hooks/`, run any rule through a three-question card:

1. **Remember:** Where will a fresh session next month encounter this correction—only inside long prose, or in an executable check tied to the failure mode?
2. **Ask:** Which missing precondition or conflicting signal should force a halt or require an exhibit before the agent keeps guessing?
3. **Answer:** Who has standing to overrule the check, absorb the review time, or sign their name behind the decision—and can the rule make that ownership explicit without burying reviewers in boilerplate?

This note is a working diagnostic from single-repository traces, not findings from a cross-project sample. If you maintain shared agent instructions—or have seen a rule migrate from prose to hook to quiet repeal—I would welcome counterexamples.

[^note-scope]: Dates and commits cited here (`oven-sh/bun` June–October 2025 `bun test` instruction and hook sequence, August 2026 `#39882`, October 2026 attribution shift; `apache/airflow` `#75599` and 76-minute PR summary revert) come from a targeted public git audit conducted in November 2026 as part of ongoing work connecting [algorithmic coordination](/writing/what-i-am-thinking-2026-01) and [interpretive orchestration](/writing/research-memex).
