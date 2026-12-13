# Zeeroz Academy — Project Improvement Log

## 2026-11-26 — Material 3-inspired web component layer

- **Product:** Zeeroz Academy public homepage, course catalogue, student dashboard and sign-in page.
- **Opportunity:** Existing pages used several independent visual patterns. Apply a consistent component language based on Material Design 3 without changing the learning flows or replacing the existing brand.
- **Design references:** Google's Material Design 3 component guidance for cards (elevated/filled/outlined), buttons (filled/tonal/outlined), chips, text fields and adaptive navigation. See https://m3.material.io/components and https://developer.android.com/design/ui/mobile/guides/components/material-overview.
- **Implementation:** Extended the existing shared `assets/zeeroz-design-system.css` with M3-inspired semantic colour roles, shape/elevation tokens, button states, card surfaces, filter chips, filled text fields and segmented sign-in tabs. Loaded the shared stylesheet on the catalogue and sign-in pages; the homepage and student dashboard already referenced it.
- **Files changed:**
  - `zeeroz-academy/assets/zeeroz-design-system.css`
  - `zeeroz-academy/catalog.html`
  - `zeeroz-academy/student-login.html`
- **Preserved:** Existing Zeeroz colours/branding, navigation structure, page routes, Firebase/auth scripts, catalogue filters, visual demos and student data flows.
- **Free-resource and licence check:** No third-party package, font, icon CDN, API, storage or external runtime added. Implementation is original CSS using browser-native features; no new licence or account/quota/card/billing requirement.
- **Checks performed:** Confirmed the shared stylesheet is loaded by the homepage and student dashboard already; added it to catalogue and sign-in pages. CSS selector scopes target known page structures; reduced-motion and visible keyboard focus styles included. Source edits committed to `main`.
- **Deployment status:** Awaiting existing GitHub Pages deployment workflow and public-page verification. Do not mark live until the workflow and deployed pages are checked.
- **Next priorities:** Check mobile catalogue filter wrapping and student login form at narrow widths; inspect lesson and admin pages for shared stylesheet coverage; then refine M3 list rows, progress indicators and course navigation only where they improve task completion.


## 2026-11-26 — Add official X social profile

- Added the user-provided Zeeroz Academy X profile link (`https://x.com/Zeerozacademy`) to the public homepage footer social icon row.
- Used an inline SVG X mark, accessible label, and safe new-tab link attributes; no external icon library or script added.
- File changed: `zeeroz-academy/index.html`.
- Deployment: published through the existing GitHub Pages workflow after commit; verify the run and public mirror before marking live.

 
## 2026-11-26 — Zeeroz Career & Test Preparation portal foundation

- Expanded the existing Job Preparation route (catalog.html?level=jobs) into a dedicated Career & Test Preparation hub with nine pathways: IBA, SIBA Testing Services (STS), CBA (identity pending confirmation), SPSC, FPSC, NTS, MDCAT, ECAT and MBBS/BDS admission guidance.
- Added mobile-responsive search and category filters, verified official-source links where available, shared-skill overview, and an interactive three-question timed demonstration quiz with scoring and explanations. The quiz is explicitly labelled as a generic demonstration and does not claim to represent an official paper or save student marks.
- Kept the existing Sindh Teaching Licence preparation portal visible as the currently available dedicated preparation programme.
- Added syllabus/source safeguards: post-specific notices and current prospectuses determine the syllabus, paper structure, negative marking and time limits; ECAT patterns are institution-specific; CBA's intended organisation must be confirmed before publishing an exam-specific course.
- Updated homepage Career & Test Prep links to the expanded portal.
- No Firebase rules, authentication, billing, paid API, credentials or student records changed. This is the portal/UI foundation; the course-to-exam mapping, verified content extraction, exam-specific question banks, authenticated test attempts and persistent analytics remain the next implementation stages.
- Official references checked: https://sts.net.pk/ ; https://nts.org.pk/ ; https://spsc.gov.pk/Syllabus.php ; https://fpsc.gov.pk/ ; https://pmdc.pk/ ; https://www.iba.edu.pk/.
- Deployment and automated checks must pass before describing the new portal as live.


## 2026-11-28 — Biology X circulation lesson visual

- Upgraded Biology X Chapter 13 package to version 3 and explicit exam-ready tier; the existing 5 bilingual lessons, 3 CRQs and 2 ERQs were preserved.
- Expanded the chapter MCQ bank from 15 to 20 with five distinct questions on pulmonary veins, arterial baroreceptors, the ECG QRS complex, coronary supply and capillary flow velocity. Every new question includes a correct answer, explanation and Urdu/Sindhi translations for the question, options and explanation.
- Added the browser-native mountCirculationModel visual to the lesson renderer and the homepage Visual Learning Lab. The six-step explorer distinguishes oxygen-poor and oxygen-rich blood, supports previous/next/reset, uses labelled SVG and live step text, and is responsive/keyboard-operable.
- Scientific assumptions and excluded branches are stated in the visual and lesson. No paid API, external asset, new dependency, Firebase rules or billing change.
- Automated validation and the validation-gated public deployment passed (source run 46110558650; public Pages build 46110582165). Firebase Admin SDK sync refreshed package v3 (run 46110504217, 32 writes). Private/public blob hashes match for the homepage, visual module, course renderer/template, registry and package. Browser interaction and real-device tests remain separate verification tasks.


## 2026-11-29 — ZEEROZ Studio → Academy Video Learning Library

- **Product:** ZEEROZ AI Studio and Zeeroz Academy public/student course pages.
- **Opportunity:** Completed course videos were downloaded from Studio but had no course-linked route into the Academy website.
- **Implementation:** Studio now tags each selected lesson with its course package ID plus chapter/lesson order. Both 16:9 lesson exports and 9:16 3D teacher exports are saved automatically into the existing same-origin IndexedDB video store and get a matching `.video.json` publish sidecar. The course lesson renderer looks for a matching local video and embeds it. A dedicated responsive Video Learning Library reads both local same-device exports and the static published video manifest. The homepage has a direct Video Lessons route.
- **Public publishing bridge:** The private source repository now has `zeeroz-academy/videos/` and a deploy-time manifest builder. When an MP4/WebM and matching Studio sidecar are added there, the existing Pages deployment builds `video-library.json` and publishes the static video library. No browser token, Firebase Storage upload, paid API, new cloud service, or billing upgrade was introduced.
- **Important limitation:** IndexedDB previews are visible only in the same browser/device and may be cleared by browser storage cleanup. To reach all students, the exported video and sidecar still need to be added to the private source repository. There is no secure browser-to-private-GitHub binary upload credential configured, and no video has been supplied/published yet; the public library must remain empty until real course videos are added.
- **Free-resource and limits check:** Uses browser-native IndexedDB, Blob, MediaRecorder and static GitHub Pages only. GitHub Free browser uploads are limited to 25 MiB per file; the manifest builder rejects larger video files. GitHub Pages has a 1 GB published-site limit and a soft 100 GB/month bandwidth limit. Keep videos short and compressed (720p is now the Studio default). No new package, API key, account, card or paid service.
- **Files changed:** `zeeroz-ai-studio/video-studio.js`, `zeeroz-ai-studio/index.html`, `zeeroz-ai-studio/README.md`, `zeeroz-academy/course.js`, `zeeroz-academy/course.html`, `zeeroz-academy/index.html`, `zeeroz-academy/video-library.html`, `zeeroz-academy/video-library.js`, `zeeroz-academy/video-library.json`, `zeeroz-academy/videos/.gitkeep`, `scripts/build_video_library.cjs`, `scripts/validate_video_library.cjs`, `.github/workflows/deploy.yml`, `.github/workflows/validate.yml`.
- **Tests:** Added CI integration validation for valid sidecars, missing video files and the 25 MiB upload cap. Existing course package, accessibility, Studio export, visual-learning and JS syntax checks remain in the validation workflow. Public page/device playback and a real exported file still require live verification.
- **Deployment status:** Validation and deployment passed in [GitHub Actions run 46231135770](https://github.com/gahejodev/zeeroz-academy-source/actions/runs/46231135770). Public mirror blob hashes match the private source for the Video Library page/JS, course renderer, Studio JS and Studio page. The deployed public manifest currently contains zero videos (no generated video has been uploaded yet). Direct browser rendering and real Android playback remain unverified.
- **Next priorities:** (1) verify the Video Library and Studio links on the live Pages site; (2) test one real exported lesson on the same Android browser and check local lesson embedding; (3) publish one real small MP4 plus sidecar to test all-student delivery; (4) continue the mobile-first homepage/class navigation redesign and full English/Urdu/Sindhi language switcher; (5) simplify the Studio production flow to a guided course→script→storyboard→voice→render sequence while leaving social automation untouched.


## 2026-11-29 — Mobile-first navigation and shared language controls

- **Homepage:** Added a persistent English / Urdu / Sindhi selector to the primary navigation. The saved language preference is shared through `zeerozCourseLanguage`, so it carries into the course catalogue, student dashboard, course lessons and video library.
- **Visual Learning Lab:** Added language-aware labels and experiment controls for the homepage projectile, mitosis, cell explorer and fluid-flow models. The liquid-particle, solid-structure, chemical-equilibrium and circulation models are re-mounted using their existing English / Urdu / Sindhi translations when the language changes. The course lesson renderer already uses the same preference for its translated lesson content and interactive models.
- **Catalogue navigation:** Reworked the class → subject → chapter progress path into a keyboard-operable stepper. Students can return directly to a previous step, future steps remain disabled until reached, and class / subject / chapter cards now show clearer selection prompts and counts. The catalogue UI supports English, Urdu and Sindhi while preserving the original course and chapter titles.
- **Student dashboard:** Added the same language preference control and localized the main dashboard labels and class → subject → chapter selection flow. Step navigation is now clickable, and the mobile selection cards have clearer prompts and spacing.
- **Video Library:** Added the shared language selector and translated its primary labels, filters, storage notice and empty state.
- **Validation:** Updated the catalogue accessibility test for dynamically localized class labels. CI validation passed for the latest student-dashboard changes in run 46232632019; deployment was still processing when this note was written.
- **Scope and limitations:** The switcher localizes navigation, primary dashboard/catalogue/library UI and the homepage experiment controls. It does not machine-translate every course title, every announcement, all assessment content or every page's full prose. Course content uses authored translations where available and falls back to its original language; no automatic translation API is used. Student login and some secondary pages remain English-only.
- **Safety:** No Firebase rules, Firestore records, billing plan, authentication permissions, paid APIs or social-media automation were changed.
- **Files changed:** `zeeroz-academy/index.html`, `home-language.js`, `catalog.html`, `student-dashboard.html`, `student-dashboard.js`, `video-library.html`, `video-library.js`, and `scripts/validate_catalog_accessibility.cjs`.

- **Final publication verification:** Validation and deployment both passed in [GitHub Actions run 46232917561](https://github.com/gahejodev/zeeroz-academy-source/actions/runs/46232917561). The public Pages mirror was checked for all seven changed Academy UI / language files plus this log; every compared source/public blob SHA matched. This confirms publication to the public Pages repository; interactive browser and physical Android testing are still pending.


## 2026-12-12 — Public chapter SEO and Video Studio audit

- **Product:** Zeeroz Academy website + ZEEROZ AI STUDIO.
- **Opportunity:** Continue Phase 4–6 SEO/chapter-preview work while checking the real Studio project and protecting existing media workflows.
- **Evidence inspected:** `chapter.html`, `catalog.html`, `public-preview.js`, `scripts/validate_seo_public_pages.cjs`, root and Academy sitemap/robots files, homepage visual modules, `zeeroz-ai-studio/index.html` and `zeeroz-ai-studio/video-studio.js`.
- **Findings:** Dynamic chapter overview has language switching, catalogue navigation, generated title/description/canonical/OG URL, lesson-topic and assessment counts, and a student-login route while describing the public page as an outline. SEO validator covers 12 curated public pages, 14 private/noindex pages, sitemap structure, schema and catalogue links. Current Academy sitemap contains 104 URLs, including 78 chapter query routes. Full browser HTTP/crawl and mobile-device verification remain unavailable in this run.
- **Studio architecture:** Standalone static HTML/CSS/JS application in `zeeroz-ai-studio/`; local browser media handling with Firebase modules for authenticated publishing. Existing voice preview URL cleanup and export cancellation/performance validation remain in place. No new Studio code change was justified by this source-only audit.
- **Free-resource check:** Existing browser-native HTML/CSS/JS/SVG and GitHub Actions workflows are used; no new library or hosted API integrated. No licence/quota/card/billing dependency introduced.
- **Tests/deployment:** Latest prior public deployment run 48928828474 succeeded, including the SEO validation and Studio export/performance steps. New Biology XI Chapter 8 v4 commit batch is now running its own validation/deploy/sync workflows; verify those separately. Public Pages URL fetch failed in the available browser tool, so no real rendered-page claim is made.
- **Next:** Verify the v4 curriculum deployment/sync; finish chapter overview sitemap completeness and test actual chapter query routes in a browser; then run a real low-end Android pass through Studio preview/export and the Academy hero demos.


## 2026-12-13 — Homepage preparation-card restructure

- **Request:** Make the homepage focus on an IX–XII preparation card and move Visual Learning out of the standalone homepage/hero presentation into that card.
- **Implementation:** Added a prominent Classes IX, X, XI and XII preparation card with direct catalogue links. The existing interactive Visual Learning Lab (Physics, Biology and Chemistry examples, controls and lesson links) is retained inside an expandable section within this card. Removed the duplicate live science showcase from the hero and removed the standalone Interactive Lab primary-nav link; the brand animation, class catalogue cards, student flows and public practice preview remain.
- **Files changed:** `zeeroz-academy/index.html`, `scripts/validate_homepage_experience.cjs`.
- **Validation:** Homepage validator updated to assert the new hierarchy, all four class routes, visual lab nested under the preparation card, no separate hero showcase/nav item, public MCQ preview, responsive card layout and existing PWA assets. Awaiting Actions result and public Pages verification.
- **Free-resource/security check:** Existing browser-native SVG/HTML/CSS/JavaScript only. No new dependencies, APIs, paid services, Firebase changes or security-rule changes.
- **Next:** Verify deployment and confirm the nested demos render and remain keyboard/mobile accessible after opening the preparation card.
\n\n## 2026-12-13 — Learning and Testing Services homepage transformation\n\n- Replaced the crowded homepage pathway list with a focused Learning destination and a dedicated Testing Services destination.\n- Created four poster-style, directly clickable Class IX, X, XI and XII tiles inside one school-learning poster; retained the existing Visual Learning Lab inside that card.\n- Added specialist learning shortcuts for the public Veterinary Doctor hub, Vocabulary Doctor, Video Lessons and the digital-skills curriculum.\n- Added distinct SPSC, IBA/STS, FPSC, NTS, Admission Tests and Other Testing Bodies cards with relevant track links. Explicitly marked existing starter material versus planned tracks; no unbuilt course or official past-paper coverage is represented as complete.\n- Removed separate homepage sections for miscellaneous tools, generic discovery, public sample MCQ, FAQ, feedback, product/about promotion and study desk to reduce clutter. Kept the student login, language/theme controls, mobile navigation, search, app installation, footer and existing interactive science models.\n- Added responsive poster styling, focus states, reduced-motion support, dark-theme styling and updated the PWA cache shell.\n- Curriculum availability note: current registry includes the DVM pathway/recruitment bank and Sindh Teaching Licence starter package; CCE, MBBS/Medical Officer, Nursing, PST/JEST, CSS, NAT/GAT, MDCAT/ECAT and other provider-specific tracks are marked planned/request rather than advertised as published.\n