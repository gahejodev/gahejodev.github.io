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
- Workflow checks on 2026-12-14 and 2026-12-15 reached 8/12 and 7/12 official source landing pages and discovered 34 and 31 candidate links respectively. Candidates were not auto-published. Both runs failed while pushing generated status/candidate files because main changed concurrently (first non-fast-forward; second ref-lock race after rebase). Runner data was not persisted, so neither is treated as a successful published monitoring record.
- The first retry implementation rebased successfully, but another main commit landed between rebase and push; the remote rejected the update with a ref-lock race. The workflow now retries a fresh fetch/rebase/push up to five times with bounded backoff and never force-pushes. This is designed to tolerate brief concurrent writes; the next scheduled run must verify it.
- A successful workflow must still be interpreted as page reachability, not complete vacancy coverage. Source-specific failures remain visible and require follow-up; candidate URLs remain pending review.

## Verified listing added — 2026-12-15
- **SPSC Consolidated Advertisement No. 10/2026**, dated 11 December 2026, was checked directly on the official SPSC advertisement index and original official PDF. The index lists it with a 31 December 2026 closing date. The PDF specifies three Assistant Engineer BPS-17 serials: Civil (31 posts, Communication & Works), Electrical (2 posts, Communication & Works), and Civil (6 posts, College Education Works).
- The original PDF states the respective engineering degree and PEC registration requirements, age limits 21–30 for Communication & Works and 21–28 for College Education Works, and online-only application. The final page says applications close on 31 December 2026 at 5:00 p.m. during office hours.
- Official notice: https://spsc.gov.pk/advertisement/2026/adv-10-2026.pdf ; official index: https://spsc.gov.pk/advertisement.php ; official application portal: https://spsc.gov.pk/candidate_portal/login .
- The catalogue contains three separate entries to preserve post-specific qualification/age details. Place of posting and employment type are not stated, so the public directory must not infer them. Applicants must check quota/domicile/PRC requirements in the original notice and confirm the live portal before applying.
- Total advertised posts across these three entries: 39. These are source-verified entries, not independently verified appointment outcomes. The SPSC portal requires candidate registration/login.
## Official-source monitoring result — 2026-12-15
- Monitor workflow [49466648327](https://github.com/gahejoDEV/zeeroz-academy-source/actions/runs/49466648327) completed successfully and persisted its status/candidate files after the bounded retry fix.
- **7/12 sources reachable:** SPSC (18 candidate links), KPPSC (8), BPSC (3), NTS (0), IBA-STS (0), FBR (2), PSEB (0). Total: 31 pending-review candidate links; none were automatically promoted.
- **5/12 source failures:** NJP and FPSC TLS certificate verification errors; PPSC and HEC timed out; Sindh Education returned HTTP 403. No TLS bypass, anti-bot bypass or credentialed access was attempted. These sources remain visible as failed in the status JSON.
- Source success is only a page-reachability signal. Candidate links remain pending review and may include notices/results/forms, not necessarily current vacancies.

## Additional verified listing — SPSC Advertisement 09/2026
- Official index lists Advertisement 09/26 with closing date 28.12.2026. The original five-page SPSC PDF was inspected directly. It contains 21 serialised role entries across multiple Government of Sindh departments, with distinct post counts, qualifications and age limits.
- Added 21 separate catalogue entries so applicants can distinguish each role and its qualification requirements. The ad includes a Planning Officer — Livestock & Fisheries role for which DVM is one of the listed eligible qualifications; this is not a veterinary-only post.
- Official PDF: https://spsc.gov.pk/advertisement/2026/adv-09-2026.pdf ; official index: https://spsc.gov.pk/advertisement.php ; application portal: https://spsc.gov.pk/candidate_portal/login .
- The public catalogue now has 24 entries from SPSC Advertisements 09/2026 and 10/2026 (21 + 3). All entries retain the official PDF, official application route, publication/verification dates and closing date. No unverified search-result or aggregator data was used to populate the records.
## Publication safeguards added — 2026-12-15
- The jobs directory now displays an entry as active only when status is active, verified is true, both original-ad and application links are HTTPS, and the closing date is valid and not past. The homepage poster applies the same deadline rule.
- Active entries are sorted newest publication date first. Pending-review candidates are not placed in the expired archive.
- Added scripts/validate_jobs_catalogue.cjs to CI. It checks unique IDs, required metadata, allowed statuses, date formats, positive post counts, verified flags, unexpired active deadlines, and HTTPS links on registered official domains.
- The daily monitor now archives active records after their official closing date, records archivedAt/archiveReason, and retains the record rather than deleting it. jobs-data.json is committed with source-status/candidate changes only when changed.
## Workflow branch-safety correction — 2026-12-15
- A later monitor attempt was triggered from a Dependabot branch because the workflow push trigger did not restrict branches. Its metadata push attempted to rebase the Dependabot commit onto main and encountered add/add conflicts across unrelated files. No force-push occurred and no candidate/job data was lost.
- Both the jobs monitor and weekly official-education source refresh workflows are now restricted to pushes on main and have an explicit job-level refs/heads/main guard for manual dispatch. Their metadata-only commits use bounded fetch/rebase/push retries. This prevents automation from trying to publish from Dependabot or other non-main refs.
- The next main-branch monitor run is the required verification of the guard and retry behaviour.
## Latest main-branch monitor verification — 2026-12-15
- Main-only monitor run [49467661292](https://github.com/gahejoDEV/zeeroz-academy-source/actions/runs/49467661292) completed successfully. It persisted its source-status and candidate files after the branch guard was applied.
- Latest check: 7/12 official sources reachable, 31 candidate links; no candidate auto-published. Failures remain NJP/FPSC TLS certificate verification, PPSC/HEC timeouts, and Sindh Education HTTP 403. The monitor never disables TLS verification or bypasses access controls.
- The 24 active catalogue entries remain independently verified against SPSC official original notices; monitor candidate links do not automatically alter the public jobs catalogue.