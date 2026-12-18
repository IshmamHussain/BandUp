# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users — Self-study IELTS candidates (especially students in Bangladesh and South Asia):** University students, graduates, and job/study-abroad applicants preparing for IELTS Academic or General Training on an exam deadline, often without access to an affordable private tutor. They study across desktop (timed mock tests, essay writing, dashboard review) and mobile (vocabulary flashcards, reviewing feedback on the go).
- **Secondary users — Platform Administrators:** Course/content operators using `/pages/admin/` to curate reading passages, questions, listening tests, writing prompts, speaking tests, vocabulary, and manage student accounts.

## Product Purpose

BandUp is a full-stack, AI-powered IELTS preparation platform covering all four exam modules (Reading, Listening, Writing, Speaking) plus Band 6–9 Vocabulary. It gives self-study candidates timed exam practice, answer-by-answer explanations, server-validated AI examiner scoring on all four official IELTS rubric criteria, and an aggregated band estimate with a personalized module-by-module action plan. Success means a student always knows their honest estimated band, exactly why an answer or essay lost marks, and what to practise next before exam day.

## Positioning

Unlike static PDF test banks or generic quiz sites that only output a raw percentage, BandUp grades both **written essays** and **spoken voice recordings** against the four official IELTS band descriptors (with grammar corrections, vocabulary upgrades, pronunciation notes, and a Band 8 rewritten sample paragraph) and explains every reading/listening answer line by line — paired with a weighted, server-aggregated band estimate across all four modules.

## Operating Context

- **Architecture constraint (strictly preserved):** Static HTML + Tailwind CSS (Play CDN via `client/js/tw-config.js`) + custom CSS (`client/css/custom.css`) + vanilla ES Modules JavaScript (`client/js/*.js`, `client/js/pages/*.js`) served directly by the Node.js/Express backend (`server/`). Backend API routes (`/api/*`), DOM IDs/hooks used by existing JS controllers, authentication flow (Supabase Auth + HTTP-only JWT cookies), TiDB Cloud database, and private Supabase Storage audio playback must remain 100% functional and untouched.
- **Surfaces across the application:**
  - Public: Landing page (`client/index.html`), Login (`client/pages/login.html`), Register (`client/pages/register.html`).
  - Student app: Dashboard (`client/pages/dashboard.html`), Reading hub & timed test (`reading.html`, `reading-test.html`), Listening hub & test (`listening.html`, `listening-test.html`), Writing evaluator (`writing.html`), Speaking hub & waveform recorder (`speaking.html`, `speaking-test.html`), Vocabulary flashcards & quiz (`vocabulary.html`).
  - Admin panel: `client/pages/admin/*.html` (dashboard, reading, listening, writing, speaking, vocabulary, students).

## Capabilities and Constraints

- **Confirmed live capabilities:**
  - Timed Reading tests (Academic & General) with question navigator, bookmarking, and full post-submission explanations.
  - Listening tests with embedded audio player, timed submission, and explanations.
  - AI Writing evaluator (Task 1 with chart image support & Task 2) scoring Task Achievement, Coherence & Cohesion, Lexical Resource, and Grammatical Range & Accuracy in 0.5 band steps, with grammar mistakes, vocabulary upgrades, strengths/improvements, and a Band 8 sample rewrite.
  - AI Speaking evaluator (3-part full speaking test, Web Audio API live waveform recorder, private signed-URL playback, fluency/lexical/grammar/pronunciation scoring + transcript).
  - Band 6–9 Vocabulary trainer with IPA pronunciation, synonyms/antonyms, flashcards, quiz mode, mastery tracking (`new` / `learning` / `mastered`), and bookmarks.
  - Dashboard with weighted server-side band estimate gauge, per-module breakdown modal, Chart.js progress tracking, daily streak, exam countdown/target band goals, and AI module-by-module action plan.
- **Technical constraints:** No frontend bundler/framework migration; preserve all existing JS element IDs, event bindings, Chart.js canvases, Web Audio canvas, and `localStorage.theme` dark/light class toggle.
- **Undecided / non-implemented commercial facts:** No payment gateway, billing, or subscription limits exist in the backend — all live modules are currently free to use. Future monetization is undecided; do not present unimplemented pricing tiers or unverified band-gain guarantees as live facts.

## Brand Commitments

- **Name:** `BandUp` (fixed).
- **Theme support:** Both **light mode** and **dark mode** toggle (`html.dark` class via `client/js/theme.js`) must be preserved across every page.
- **Legal disclaimer:** Retain the IELTS trademark non-affiliation notice in the footer.

## Evidence on Hand

- Real live content in database: 7 reading tests (21 passages), 3 listening tests, 305 questions, 20 writing prompts, 5 speaking tests, 86 Band 6–9 vocabulary words, and real sample chart (`client/media/images/cambridge_13_map.jpg`).
- Existing logo mark: `client/favicon.png`.
- **Absences (do not fabricate):** No verified user testimonials, no verified "+1.0 band in 8 weeks" outcome study, no institutional partner logos, and no active paid billing tiers.

## Product Principles

1. **Examiner honesty over hype:** Show calibrated band breakdowns and concrete reasons why marks are won or lost — never fabricated guarantees or inflated scores.
2. **Exam-day readiness:** Preserve calm focus, clear timers, and scannable hierarchy during timed reading, listening, writing, and speaking sessions.
3. **One coherent world across public and app:** The landing page and the study workspace belong to the same editorial/academic product, not two disconnected themes.
4. **Zero functional regression:** Every visual upgrade must keep all existing vanilla JS behaviors, API flows, accessibility focus states, and mobile responsiveness intact.
