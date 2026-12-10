# Writer and reviewers

The `problem-solving` skill uses this workflow. It runs the same way from a Claude, Codex, or Antigravity thread in T3 Code. Skip it when the arguments include `--no-review` (drop the flag before reading the rest of the arguments): then the agent running the skill writes the page itself and runs the checks.

| Role | Model | Provider (`providerInstanceId`) | Effort |
|---|---|---|---|
| Writer | GPT-6.2 Sol (`gpt-6.2-sol`) | `codex` | `high` |
| Accuracy reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |
| Style reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |

To change who does what, or how hard each one thinks, edit this table only. For `--effort <role>=<level>` overrides, provider effort options, how to start each role (self-run, native subagent, or `delegate_task`), and missing-role fallbacks, follow the effort rules and `How to start each role` in [../new-lecture/review-workflow.md](../new-lecture/review-workflow.md) using the table above.

## 1. Write the draft

Give the writer the user's arguments without the `--no-review` and `--effort` flags, the path to [SKILL.md](SKILL.md), and this file. Tell it that it is the writer only: it starts no reviewers or other agents, even though the skill says to run this workflow. The writer follows every step of the skill up to and including its checks (step 5 of [SKILL.md](SKILL.md)), fixing failures so the reviewers see a page that passes all checks. It then reports:

- the page path, and whether it was created or extended (and if extended, which sections and problems are new);
- the note's nav line, if it changed;
- the sources it used: the lecture note, the lecture PDF, and the sheet questions and answer-guide section if any;
- each solution it compiled, with the `/tmp` path of the test program.

## 2. Review, both at once

Start both reviewers before waiting for either. Give each the page path, the list of new or changed sections (and the note's nav line, if it changed) from the writer's report, its own reference material, and its review scope from step 6 of [SKILL.md](SKILL.md). Tell each reviewer explicitly:

- It is read-only in the repo: create, edit or delete no file in the checkout, and run nothing that writes to it. (Accuracy may compile and run test programs or render temporary slide PNGs in a fresh scratch directory under `/tmp`.)
- Review only what this run added or changed; leave existing sections alone.
- Report each finding with the file and line, the evidence, and a suggested fix.
- Never suggest renaming a heading that was already published (headings are the site's anchors).

**Accuracy** gets the lecture note, the lecture PDF, the sheet's answer guide for the lecture, and the source-reading rules from steps 1.3 and 1.4 of [SKILL.md](SKILL.md) (including step 1.1 of [../new-lecture/SKILL.md](../new-lecture/SKILL.md) for the PDF).

**Style** gets [problem-template.md](problem-template.md), the shared writing style in [../new-lecture/note-template.md](../new-lecture/note-template.md), and the extension, problem-selection, and nav-line rules in steps 1.5, 2, and 4 of [SKILL.md](SKILL.md).

## 3. Revise and check

The writer applies the supported findings (when the writer was delegated, start a new writer task with the findings, the page path, and [SKILL.md](SKILL.md) so it has the template and step 5 checks), recompiles any solution it changed, then reruns all checks from step 5 of [SKILL.md](SKILL.md) until they pass. Apply the conditional re-check rule from step 3 of [../new-lecture/review-workflow.md](../new-lecture/review-workflow.md) (capped at 1 round: run one targeted re-check only if Pass 1 had a high-severity finding or the revision added or rewrote non-trivial solutions or traces). The orchestrator then gives the skill's report plus: which reviews ran, the fixes made, and any finding left unresolved and why.
