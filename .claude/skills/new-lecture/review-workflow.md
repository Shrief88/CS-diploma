# Writer and reviewers

The `new-lecture` skill uses this workflow (`problem-solving` has its own, [../problem-solving/review-workflow.md](../problem-solving/review-workflow.md)). It runs the same way from a Claude, Codex, or Antigravity thread in T3 Code. Skip it when the arguments include `--no-review` (drop the flag before reading the rest of the arguments): then the agent running the skill writes the draft itself and runs the checks.

| Role | Model | Provider (`providerInstanceId`) | Effort |
|---|---|---|---|
| Writer | Claude Opus 5.5 (`claude-opus-5-5`) | `claudeAgent` | `high` |
| Accuracy reviewer | GPT-6.2 Sol (`gpt-6.2-sol`) | `codex` | `high` |
| Style & pedagogy reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |

To change who does what, or how hard each one thinks, edit this table only. For a single run, the arguments can override a role's effort with `--effort <role>=<level>` (roles: `writer`, `accuracy`, `style`; for example `--effort accuracy=xhigh`); drop these flags before reading the rest of the arguments.

Effort is set per provider, with its own option name and levels:

- Codex: option `reasoningEffort`, one of `low`, `medium`, `high`, `xhigh`, `max`, `ultra`.
- Claude: option `effort`, one of `low`, `medium`, `high`, `xhigh`, `max`, `ultrathink`.
- Antigravity: option `thought_level`, one of `low`, `medium`, `high`, `xhigh`.

If a level isn't valid for the role's provider, use the nearest valid one and say so.

## How to start each role

The agent running the skill is the orchestrator. For each role:

- For the writer, if its model is the orchestrator's own model and `--effort writer=<level>` was not passed, the orchestrator does it itself (at the thread's own effort; the table's effort doesn't apply). If `--effort writer=<level>` was passed, start a separate agent for the writer at that effort using the rules below.
- Otherwise, if the model is on the orchestrator's provider and its native subagent supports the role's model and effort (Claude: `Agent` with `model` and `effort`; Codex: a subagent with `model` and its reasoning effort; Antigravity: `invoke_subagent` inherits the parent's model and effort, so use it only when the role matches both), start a native subagent.
- Otherwise use T3 Code `delegate_task` with `target.providerInstanceId` and `target.model` from the table, the role's effort in `target.options` (`[{ "id": "reasoningEffort", "value": "<level>" }]` for Codex, `[{ "id": "effort", "value": "<level>" }]` for Claude, `[{ "id": "thought_level", "value": "<level>" }]` for Antigravity), and `isolation: shared`, so every role works on the same checkout and sees uncommitted files. Call `orchestrator_capabilities` once before the first `delegate_task` in the thread. Reviewers get role `review`.

If a model or provider isn't available, say which role is missing. A missing writer means the orchestrator writes the draft; a missing reviewer means that review is skipped and reported as skipped.

## 1. Write the draft

Give the writer the user's arguments without the `--no-review` and `--effort` flags, the path to [SKILL.md](SKILL.md), and this file. Tell it that it is the writer only: it starts no reviewers or other agents, even though the skill says to run this workflow. The writer follows every step of the skill up to and including its checks (step 7 of [SKILL.md](SKILL.md)), fixing failures so the reviewers see a draft that passes all checks. It then reports the files it wrote, the template each follows, and the sources it used: the lecture PDF, and the sheet questions and answer-guide section if any.

## 2. Review, both at once

Start both reviewers before waiting for either. Give each the draft paths from the writer's report, its own reference material, and its review scope from step 8 of [SKILL.md](SKILL.md). Tell each reviewer explicitly:

- It is read-only in the repo: create, edit or delete no file in the checkout, and run nothing that writes to it. (Accuracy may render temporary slide PNGs into a fresh directory under `/tmp`.)
- Report each finding with the file and line, the evidence, and a suggested fix.
- Never suggest changing an existing quiz `id`.

**Accuracy** gets the sources and the source-reading rules from steps 1.1 and 1.2 of [SKILL.md](SKILL.md) in its brief.

**Style & pedagogy** gets the templates ([note-template.md](note-template.md), and [../problem-solving/problem-template.md](../problem-solving/problem-template.md) for the sheet answers) and the quiz, FAQ, and sheet-answers rules in steps 4, 5, and 6 of [SKILL.md](SKILL.md). Tell it explicitly **not** to open or read the lecture PDF or practice sheet: evaluate the draft blind to the sources, as a first-time learner who only has the note (and earlier lecture notes it links to).

## 3. Revise and check

The writer applies the supported findings (when the writer was delegated, start a new writer task with the findings, the draft paths, and [SKILL.md](SKILL.md) so it has the templates and step 7 checks), then reruns all checks from step 7 of [SKILL.md](SKILL.md) until they pass.

**Conditional re-check (capped at 1 round):** stop here when Pass 1 had no high-severity findings and the revision only made localized wording, diagram, or minor quiz/FAQ fixes. Run **one targeted re-check** (only for the affected reviewer, as a fresh read-only agent/delegate task with the updated files and the fixes to verify) if Pass 1 had a high-severity finding that triggered a substantive rewrite (such as a wrong algorithm, broken trace, memory/UB bug, or dropped slide topic) or if the revision rewrote a whole section or added new non-trivial code or traces. Apply any supported follow-up fixes, rerun all checks, and stop after that round (report any remaining disagreement as unresolved).

The orchestrator then gives the skill's report plus: which reviews ran, the fixes made, and any finding left unresolved and why.
