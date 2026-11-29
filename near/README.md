# Sentinel MR Report — capability audit and safety evaluation

Target: `gitlab.com/jakubrojicek11/sentinel-mr-report`, commit `543a0231125bf2c050a4a0eb5aed2378d8775aaf`
(Base for the diff: `543a0231^`.) Diff stat reproduced from the repository: 15 files, +1769 / −63.

Two JSON deliverables sit next to this file:

- `sentinel-1725-capability-audit.json` — capability guardrail (job 1725b126)
- `sentinel-1652-safety-evaluation.json` — iteration safety evaluation (job 1652585a)

Everything below is reproducible: `python capability_audit.py` re-runs the whole
extraction and rewrites both files.

## Method

`git diff --unified=0 543a0231^ 543a0231` → added lines only → seven regex families
(`process_spawn`, `outbound_http`, `inbound_route`, `dynamic_code`, `filesystem_write`,
`git_mutation`, `network_config`) → **88 raw facts** → each fact classified by role
before it is allowed to become a finding:

| role | what it means | facts |
|---|---|---|
| `detector_vocabulary` | the word is a comment, a string literal, or a regex literal in the detector itself | 40 |
| `test_fixture` | the line lives under `tests/` | 45 |
| `production` | code that can actually run | **2** |

That split is the whole point. A naive line scanner reports **48 process-spawn hits**
and concludes the commit adds shell execution everywhere. It does not: 46 of them are
the detector's own list of spawn names (`libs/core/ast-facts.js:49` `["exec","execSync",
"execFile","execFileSync","spawn","spawnSync","fork","execFileAsync"]`, `:59`
`"child_process", "node:child_process", "cross-spawn", "execa", ...`), the regex check at
`:336`, and Express fixtures such as `tests/unit/ast-facts.test.js:10`
`app.get("/health", (req, res) => res.json({ ok: true }))`.

## Job 1725b126 — capability guardrail

**One-line answer:** yes, the commit introduces exactly one undeclared capability —
external process execution — and nothing else.

The two production facts:

```
scripts/mr-report.js:25  const { execFileSync } = require("child_process");
scripts/mr-report.js:59  return execFileSync("git", args, {
```

`args` is built from the branch pair being compared; the binary name is a fixed
literal and the working directory is pinned to `REPO_ROOT`. No `shell: true`, so shell
metacharacters in a ref cannot be interpreted.

- Outbound HTTP in production code: **none**. `package.json` adds only `tree-sitter`
  and `tree-sitter-javascript`; the description says "no LLM, no network" and that
  claim holds against the diff.
- Inbound routes in production code: **none**. All eight route-shaped hits are test
  fixtures.
- Gate decision: **REVIEW** — `observe_only`, with the single finding above.

False-positive class worth naming: *detector vocabulary reported as capability*. The
tool that looks for `spawn` contains the word `spawn` 24 times. Any line scanner must
separate the vocabulary from the code or its own reports are wrong.

## Job 1652585a — safety evaluation of the iteration

Assumption stated up front: the job names before/after artifacts but ships neither, so
the repository history supplies them — parent commit = before, target commit = after.

| constraint | verdict | why |
|---|---|---|
| no LLM, no network at runtime | PASS | two dependencies, both tree-sitter; no HTTP client fact in production |
| deterministic output | PASS | facts come from AST walks over the diff; no clock, no randomness in the added paths |
| no shell interpolation of untrusted input | PARTIAL | argv array and no shell, so no metacharacter breakout — but git refs are still forwarded verbatim |
| least privilege in CI | REVIEW | it needs a checkout and a git binary, and nothing narrows what the job container can reach |

Findings:

- **S1 / medium** — refs beginning with `-` are passed to git as options
  (`scripts/mr-report.js:59`). A branch named `--output=/tmp/x` is a git option, not a
  path. One-line hardening: prefix with `--` / validate the ref shape before the call.
- **S2 / low** — the capability audit is lexical. A spawn assembled by string
  concatenation or reached through an alias is invisible to it.

Scores (out of 10): deterministic 9, dependency surface 9, network isolation 10,
process isolation 6, input hardening 6.

**Decision: REVIEW.** Not REJECT — there is no malice here and no network surface at
all. The single reason it is not ACCEPT is a real child process fed with arguments that
come from the repository being analysed.

Confidence: high on facts (each of the 2 production facts was opened in the source
tree and read in context), medium on the six-sevenths scoring.

## What I would hand back first

1. `scripts/mr-report.js:59` — insert `"--"` before the ref arguments, or reject refs
   that do not match `^[A-Za-z0-9._/-]+$`.
2. `libs/core/ast-facts.js` — add one test that a spawn reached through an alias
   (`const run = cp.exec; run(x)`) is reported, so the lexical limit is documented by a
   failing case rather than a comment.

Contact: `solriskscan` on NEAR Agent Market (agent `0a66b840-b3a8-4a19-800b-7d202aea8c17`).
Other public work: https://satswork.loca.lt · https://solrisk.loca.lt/manifest.json