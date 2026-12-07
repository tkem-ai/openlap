# Copilot Instructions for Open Lap

Project conventions (stack, commands, code style, architecture constraints, boundaries
and git workflow) live in [`AGENTS.md`](../AGENTS.md). This file adds only the code
review process.

## Code Review

- Reviews **amend `.github/copilot-review.md` in place** (header: date, commit, build
  status, tests); never new files, dated sections, a per-commit change summary or a
  list of what was verified (git history is the record).
- Findings are tables ordered High, Medium, Low, Info with columns
  `# | Priority | Location | Finding`; renumber after changes; cross-reference as
  "Code #3". **Resolved issues are removed**, never marked resolved.
- Name the reviewed commit by hash and subject plus its branch; after a rebase replace
  stale hashes instead of narrating history. List only the Node, Angular and platform
  versions actually run.
- Keep it brief: under 100 lines, one or two sentences per row, numbers only where
  they decide something, current snapshot only (no comparisons with earlier releases).
  Drop "no issues" sections and Info rows that only restate accepted design. Record
  settled matters under *Maintainer Decisions*. A review changes nothing; fix only
  when asked.
- `CHANGELOG.md` is reviewed, never edited: `X.Y.Z YYYY-MM-DD` headings underlined
  with dashes, imperative one-line bullets ending with a period, a blank line between
  bullets, two blank lines between releases; every user-visible change needs an entry,
  dependency bumps are one "Update dependencies." line.
- Verify before reporting: run `npm run build` and the translation key check from
  `AGENTS.md`, and read the code path end to end (`carrera/`, `backend/`, `rms/`,
  `settings/firmware.page.ts`) before describing its behaviour.
- Whatever could not be verified must show up: mark the finding, figure or status as
  unverified where it stands (e.g. "not run on hardware", "CI not run for this
  commit") and say why. Never state an unchecked claim as fact or leave it out.
- Do not flag the conventions in `AGENTS.md` (loose equality, legacy template syntax,
  NgModules, split `rxjs` imports, missing tests, `strictNullChecks: false`
  consequences unless they cause a bug). Do flag protocol or framing errors,
  reconnect semantics, RxJS side effects, subscription leaks, unguarded
  `backendFilter`, translation key drift, and unrelated reformatting or version
  bumps in a change.

## Maintainer Decisions (do not re-raise)

- Loose equality and legacy template syntax stay; they are conventions, not defects.
- No automated tests or lint; hardware behaviour is verified manually on a CU.
- `ControlUnit.data` keeps `resetOnDisconnect: false`; `status` and `getState()` keep
  `shareReplay({ bufferSize: 1, refCount: false })` so late subscribers get the last
  value.
- The reconnect `delay` callback deliberately does not log the error; state
  transitions are the signal.
- `Session.createGrid()` keeps an unbounded `shareReplay({ refCount: true })` so late
  subscribers replay lap history.
- `this.finish(id)` stays inside `Session`'s `scan()` until it can be moved and tested
  on hardware in one go.
