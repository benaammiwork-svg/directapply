# Review and Report

Reports are evidence, not assurances.

- Measure before claiming a check passed. Quote the command and the measured value, count, status, or diff.
- If a check was not run, say so and mark it unverified; do not infer a pass.
- Open every screenshot and write one factual sentence about what it shows. Do not write "looks fine".
- Separate verified facts from assumptions. Label assumptions and anything outside the repository.
- Run `git status` at the end and include its output verbatim. Never end a report with only a summary.
- Report unexpected file changes, generated files, and skipped checks even when the main result is good.
- Never include secret values, key values, or environment values.

Suggested ending:

```text
## Git status
<git status output>
```
