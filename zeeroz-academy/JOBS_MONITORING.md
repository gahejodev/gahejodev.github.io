# Available Jobs — Monitoring and publication policy

## Scope
Pakistan-wide official recruitment sources: federal/provincial public service commissions, government job portals, testing services, education, health, veterinary, IT and verified private-employer career pages. The initial registry is in `jobs-sources.json`.

## Daily monitoring
GitHub Actions workflow `.github/workflows/monitor-official-jobs.yml` checks enabled source landing pages daily (08:30 Pakistan time) and can also be run manually. The monitor records source health in `jobs-source-status.json` and candidate links in `jobs-candidates.json`. It uses bounded HTML downloads, timeouts, official-domain allowlists and polite delays. It does not bypass logins, CAPTCHAs, paywalls or anti-bot controls.

## Publication rules
- Candidate links are **not** confirmed vacancies and are never displayed as active jobs automatically.
- Before a job is added to `jobs-data.json` with `status: "active"`, verify the original official advertisement/notice, employer identity, post title, location, eligibility, closing date and official apply URL.
- Use `advertisementUrl` for the original official PDF/image/notice and `applyUrl` for the employer's official application route.
- If a detail is absent from the official notice, write “Not specified”; do not infer it.
- Expired, cancelled or withdrawn vacancies must be retained with an archived status rather than deleted.
- Only set `verified: true` after the official source and current deadline have been checked. The frontend automatically excludes expired active entries.

## Coverage and limitations
This is best-effort monitoring, not a guarantee that every vacancy across Pakistan will be found. Portals may publish PDFs without descriptive links, use JavaScript-only pages, change URLs, block automated requests, or publish through notices not exposed on their landing page. A successful HTTP check confirms only that the page was reachable, not that its job catalogue is complete. Source failures and candidate counts are recorded per run.

## Data fields
Each published job should include: `id`, `title`, `employer`, `category`, `province`, `location`, `eligibility`, `closingDate` (YYYY-MM-DD), `advertisementUrl`, `applyUrl`, `sourceName`, `verifiedAt`, `verified: true`, and `status` (`active`, `archived`, `cancelled`, or `pending_review`).

## Monitoring reliability record — 2026-12-15
- The first workflow check on 2026-12-14 reached 8 of 12 official source landing pages and discovered 34 candidate links. Candidates were not auto-published. The run then failed while pushing its generated status/candidate files because another main-branch commit had landed after checkout (non-fast-forward). The generated runner data was not committed, so it is not treated as a persisted successful run.
- The workflow now rebases its metadata-only commit onto the latest origin/main before pushing. It never force-pushes. This addresses concurrent repository updates while preserving both sets of changes.
- A successful workflow must still be interpreted as page reachability, not complete vacancy coverage. Source-specific failures remain visible and require follow-up; candidate URLs remain pending review.
