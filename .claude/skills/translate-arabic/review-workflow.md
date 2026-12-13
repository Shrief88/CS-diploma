# Translator and reviewer

The `translate-arabic` skill uses this workflow, and `new-lecture` and `problem-solving` invoke it as their Arabic phase after their English review settles. It runs the same way from a Claude, Codex, or Antigravity thread in T3 Code. Skip the review (translate directly and run checks) when the arguments include `--no-review`.

| Role | Model | Provider (`providerInstanceId`) | Effort |
|---|---|---|---|
| Translator | Claude Opus 5.5 (`claude-opus-5-5`) | `claudeAgent` | `high` |
| Arabic reviewer | Gemini 4 Neon (`gemini-4-neon`) | `antigravity` | `high` |

To change who does what, or how hard each one thinks, edit this table only. For `--effort <role>=<level>` overrides (roles: `translator`, `arabic`; for example `--effort arabic=xhigh`), provider effort options, how to start each role (self-run, native subagent, or `delegate_task`), and missing-role fallbacks, follow the effort rules and `How to start each role` in [../new-lecture/review-workflow.md](../new-lecture/review-workflow.md) using the table above. (Treat `Translator` as the writer role—using `--effort translator=<level>`—for self-run and missing-role rules.)

When invoked from `new-lecture` or `problem-solving`, forward only the relevant scope (`<C> <n>` for `new-lecture`, `<C> <n> problem-solving` for `problem-solving`), honor `--no-review`, and forward any `--effort translator=<level>` or `--effort arabic=<level>` flags.

## 1. Translate the draft

Give the translator the arguments without `--no-review`, `--no-arabic`, and `--effort` flags, the path to [SKILL.md](SKILL.md), [../../../ARABIC.md](../../../ARABIC.md), and this file. If extending an existing page (for example after `/problem-solving` added new problems), pass the list of added or changed English sections so untouched Arabic sections stay intact. Tell it that it is the translator only: it starts no reviewers or other agents, even though the skill says to run this workflow.

The translator follows every step of [SKILL.md](SKILL.md) up to and including its checks (step 6), fixing failures so the reviewer sees files that pass all checks. It then reports:

- the Arabic files and JSON fields created or updated (and, when extending, which sections are new or changed);
- the English source files it translated from and the `source_hash` values set;
- any new terms added to `ARABIC.md`.

## 2. Review

Start the Arabic reviewer with the translated file paths (and changed-section list if extending) from the translator's report, the matching English source paths, [../../../ARABIC.md](../../../ARABIC.md), and the review scope in step 7 of [SKILL.md](SKILL.md). Tell the reviewer explicitly:

- It is read-only in the repo: create, edit or delete no file in the checkout, and run nothing that writes to it.
- When extending an existing Arabic page, review only what this run added or changed; leave existing sections alone (unless a changed English section left them out of sync).
- Report each finding with the file and line (or JSON question `id` / FAQ index), the evidence, and a suggested fix.
- Never suggest editing English prose, code/Mermaid blocks, or quiz `id`s, and never suggest renaming an already-published Arabic heading.

## 3. Revise and check

The translator applies the supported findings (when the translator was delegated, start a new translator task with the findings, the Arabic file paths, the matching English source paths, [SKILL.md](SKILL.md), and [../../../ARABIC.md](../../../ARABIC.md) so it has the sources, rules, and step 6 checks), then reruns all checks from step 6 of [SKILL.md](SKILL.md) until they pass.

**Conditional re-check (capped at 1 round):** stop here when Pass 1 had no high-severity findings and the revision only made localized wording, punctuation, spacing, or gender fixes. Run **one targeted re-check** (a fresh read-only Arabic reviewer task with the updated files and the fixes to verify) if Pass 1 had a high-severity finding that triggered a substantive rewrite (such as reversed/wrong technical meaning, dropped explanation/trace content, modified code, or widespread MSA/RTL violations). Apply any supported follow-up fixes, rerun all checks, and stop after that round (report any remaining disagreement as unresolved).

The orchestrator then includes the skill's report plus: whether the Arabic review ran, the fixes made, and any finding left unresolved and why.
