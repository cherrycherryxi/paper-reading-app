# ReadJot automation policy (2026-12-25)

## Verified status on 2026-12-25

Local triage, implementation, exploration, morning cards, reply polling,
wrapup, weekly reports, product planning, midweek checks and scheduled
production releases are disabled. Cloud Triage, Explore and both Implement
entries are disabled too. Historical schedules in optimization documents
do not describe active jobs.

Production backend, MCP and tunnel services remain active. The independent
`com.huangnanqi.paper-health-safe` LaunchAgent checks local and public health
every 420 seconds. Its state is stored at
`~/Library/Application Support/Paper Reading App/Monitoring/status.json`.

## Automation policy

- GitHub CI is the deterministic gate. No automatic AI review/fix, merge, or deploy.
- Local monitor: `health-monitor.py`, no database, no API keys, no LLM. Every 7 minutes from an operator-installed LaunchAgent outside the repository (run `scripts/codex/install-health-monitor.sh --install` once). Two failures trigger an alert, two successes recover; failed delivery is retried. `--once` runs read-only checks without saving state or alerting. Local notifications are best-effort; a separate external observer is needed to detect host shutdown. The read-only GitHub Actions workflow health-public.yml checks the public endpoint every 15 minutes after the workflow reaches default branch main, with two probes before failure; owner must verify scheduled execution and notification routing. It has no checkout, token permissions, secrets, model or restart.
- Weekly report + triage + exploration + product-owner focus: planned as one private read-only report (no active schedule verified) based on current GitHub evidence and verified code. No direct branch writes or publication of user metrics.
- Cloud implementation: paused until a separately scoped identity and explicit owner-approved single item pass a manual canary. See nightly-product-agents skill. A draft PR is the only allowed write; never merge or deploy. Old triage/explore schedules and duplicate implementation stay paused.
- Old launchd plists are archived with Disabled=true. Legacy entry points exit 78 without contacting a model, writing files, or running Git. Git history retains prior implementations. Do not reinstall or enable them.

## GitHub gates
The repository uses protected history (no force-push/deletion), a feature/agent PR+CI gate and a main update restriction with administrator release bypass. Keep administrator credentials out of unattended agents. The owner is the sole reviewer; GitHub does not enforce a second reviewer. Do not share an owner credential with automation. Check secret-scanning and push protection are enabled.

## Manual releases only

A direct push to feature/agent (including release-note commits) now fails by design. Use a clean isolated checkout of the exact latest feature/agent SHA. Prepare release notes:
```bash
scripts/codex/deploy-prod.sh --prepare-notes --expected-sha=<full-feature-SHA>
```
Open a release-notes-only PR targeting feature/agent; manually review/merge after CI. If code changes before this PR lands, regenerate notes. In a fresh clean checkout of the newly reviewed feature/agent SHA, with the project's .venv available:
```bash
scripts/codex/deploy-prod.sh --expected-sha=<full-reviewed-feature-SHA>
```
This requires clean checkouts, exact release notes covering the code tree, local full tests and a release lock; pushes only the immutable SHA to main via the owner release credential, verifies exact production SHA, restarts MCP then backend, and validates health plus actual versioned assets locally and publicly. Do not use --yes without explicit owner release approval. If remote main advanced but production did not, investigate; --from-main with the current exact main SHA is a recovery mode, not rollback. Never force-push. On failed post-release validation preserve evidence and diagnose; do not automatically roll back.
