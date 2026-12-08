# Writer and reviewers

The `problem-solving` skill uses this workflow. It runs the same way from a Claude thread or a Codex thread in T3 Code. Skip it when the arguments include `--no-review` (drop the flag before reading the rest of the arguments): then the agent running the skill writes the page itself and runs the checks.

| Role | Model | Provider (`providerInstanceId`) | Effort |
|---|---|---|---|
| Writer | GPT-6.2 Sol (`gpt-6.2-sol`) | `codex` | `high` |
| Accuracy reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |
| Style reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |

To change who does what, or how hard each one thinks, edit this table only. For a single run, the arguments can override a role's effort with `--effort <role>=<level>` (roles: `writer`, `accuracy`, `style`; for example `--effort accuracy=xhigh`); drop these flags before reading the rest of the arguments.

Effort is set per provider, with its own option name and levels:

- Codex: option `reasoningEffort`, one of `low`, `medium`, `high`, `xhigh`, `max`, `ultra`.
- Claude: option `effort`, one of `low`, `medium`, `high`, `xhigh`, `max`, `ultrathink`.
- Antigravity: option `thought_level`, one of `low`, `medium`, `high`, `xhigh`.

If a level isn't valid for the role's provider, use the nearest valid one and say so.

## How to start each role

The agent running the skill is the orchestrator. For each role:

- If the role's model is the orchestrator's own model, the orchestrator does it itself (only possible for the writer, from a Codex thread on `gpt-6.2-sol`). It runs at the thread's own effort; the table's effort doesn't apply.
- If the model is on the orchestrator's provider, start a native subagent with that model and the role's effort (Claude: `Agent` with `model` and `effort`; Codex: a subagent with `model` and its reasoning effort).
- Otherwise use T3 Code `delegate_task` with `target.providerInstanceId` and `target.model` from the table, the role's effort in `target.options` (`[{ "id": "reasoningEffort", "value": "high" }]` for Codex, `[{ "id": "effort", "value": "high" }]` for Claude, `[{ "id": "thought_level", "value": "high" }]` for Antigravity), and `isolation: shared`, so every role works on the same checkout and sees uncommitted files. Call `orchestrator_capabilities` once before the first `delegate_task` in the thread. Reviewers get role `review`.

If a model or provider isn't available, say which role is missing. A missing writer means the orchestrator writes the page; a missing reviewer means that review is skipped and reported as skipped.

## 1. Write the draft

Give the writer the user's arguments without the `--no-review` and `--effort` flags, the path to [SKILL.md](SKILL.md), and this file. Tell it that it is the writer only: it starts no reviewers or other agents, even though the skill says to run this workflow. The writer follows every step of the skill up to and including its checks (`node scripts/check-content.mjs` and `npm run build` in `site/`), fixing failures so the reviewers see a page that builds. It then reports:

- the page path, and whether it was created or extended (and if extended, which sections and problems are new);
- the note's nav line, if it changed;
- the sources it used: the lecture note, the lecture PDF, and the sheet questions and answer-guide section if any;
- each solution it compiled, with the scratchpad path of the test program.

The PDFs: read them with a tool that shows the pages (Claude's Read tool) when you have one, so the diagrams count; otherwise use `pdftotext`, which gives the text only.

## 2. Review, both at once

Start both reviewers before waiting for either. Give each the page path and the list of new or changed sections from the writer's report, its own reference material, and the review scope from step 6 of [SKILL.md](SKILL.md). Tell each reviewer explicitly:

- It is read-only: create, edit or delete no file in the checkout, and run nothing that writes to it. It may compile and run solutions in a scratch directory outside the repo.
- Review only what this run added or changed; leave existing sections alone.
- Report each finding with the file and line, the evidence, and a suggested fix.
- Never suggest renaming a heading that was already published (headings are the site's anchors).

**Accuracy** gets the lecture note, the lecture PDF and the sheet's answer guide for the lecture. It compiles and runs each new solution on the page's example input and on the edge cases (empty, one element, full or wrap-around where they apply), checks the traces step by step against the code, the time and extra space in the patterns table, the sheet answers against the answer guide, and that every problem uses the structure exactly as the note defines it. It says when a problem is a gap or conflict in the source rather than an error in the draft.

**Style** gets [problem-template.md](problem-template.md) and the writing style in [../new-lecture/note-template.md](../new-lecture/note-template.md). It checks section order and names, heading tags (`(slides)`, `(LeetCode <n>)`), one patterns row per problem in the same order, callout types and counts, code formatting, trace tables, the cheat sheet holding idioms rather than one bullet per problem, and the writing style. Its rewrites keep the technical meaning.

## 3. Revise and check

The writer applies the supported findings (when the writer was delegated, start a new writer task with the findings and the page path), recompiles any solution it changed, then reruns the checks until both pass. The orchestrator then gives the skill's report plus: which reviews ran, the fixes made, and any finding left unresolved and why.
