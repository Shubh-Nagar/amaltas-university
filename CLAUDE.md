# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev               # Vite dev server on http://localhost:5173
npm run build             # production build → dist/
npm run preview           # serve the production build
npm test                  # vitest run (jsdom, globals, setup in src/test/setup.js)
npx vitest run src/lib/chatLogger.test.js   # single test file
npx vitest run -t "name"                    # tests matching a name
npm run optimize:images   # make resized .webp copies of new photos in public/assets and point src/ at them
npm run chat:replay -- "path/to/chat log.xlsx" [--all]   # replay exported chatbot logs through assistantKB
```

No linter is configured. Node 18+.

## Architecture

Website for Amaltas University, Dewas, built as a client-rendered React 18 SPA (Vite, React Router v6). There is no backend and no SSR.

- **Routing:** all routes are in `src/App.jsx`. Every page except `Home` is `React.lazy` code-split. Adding a page means adding a lazy import plus a `<Route>`, and usually also an entry in `public/sitemap.xml` and a link in `Navbar.jsx` / `Footer.jsx`.
- **Deployment:** Apache/LiteSpeed. `public/.htaccess` (copied into `dist/`) holds the SPA fallback to `index.html`. Without it every non-root route returns 404. It also sets long cache headers, which rely on the hashed asset filenames set in `vite.config.js`. Vendor chunks are split out manually there too.
- **Content lives in `src/data/`, not in components.** For example, `content.js` holds programmes, institutions, leaders and contact details. `events.js` (`ALL_EVENTS`, newest first) feeds both the Events page and the homepage strip. Other data files: `research.js`, `jobs.js`, `workshops.js`, `admissions.js`, and `schema.js` (JSON-LD builders such as `breadcrumbSchema`). Most event and news text is in Hindi.
- **Images** are served from `public/assets/images of university/...`. Paths are written URL-encoded in code (`%20`). Pages such as `happenings/NewsAndPress.jsx` keep a hard-coded gallery array, so adding news means copying files into `news-press/` and adding them to the top of that array. Large photos should get WebP copies via `npm run optimize:images`. It leaves the originals in place.
- **SEO:** every page renders `<SEO title description path jsonLd />` (`components/SEO.jsx`, react-helmet-async). It sets the canonical URL, Open Graph and Twitter tags, and JSON-LD.
- **Shared UI:** `components/Layout.jsx` (`PageHero`, `ScrollToTop`) and `components/Primitives.jsx` (`Reveal` scroll-reveal, `Tilt`, count-ups). Styling is one global design system in `src/index.css`, plus inline styles that use colour tokens from `src/theme.js` (`C.navy`, `C.emerald`, `C.gold`…).
- **"Priya" assistant** (`components/AmaltasAssistant.jsx`) is a rule-based chatbot, not an LLM. All intents and answers, in English, Hindi and Hinglish, are in `src/data/assistantKB.js` (`reply(state, input)`, `createState()`). After editing the KB, run its tests and `chat:replay` against real logs.
- **Google Apps Script integrations:** the web-app code is in `scripts/*.gs`. The site talks to it through `src/lib/`: chat logging (`chatLogger.js`, which redacts emails and phone numbers), alumni registration (`alumniApi.js`) and the visitor counter (`visitorCounter.js`). Each is configured by an env var in `.env.local` (see `.env.example`: `VITE_CHAT_LOG_URL`, `VITE_ALUMNI_URL`, `VITE_VISITOR_URL`) and turns itself off when the var is empty. Requests are `no-cors` `text/plain` POSTs to avoid a CORS preflight.
- **Certificate download** (`pages/CertificateDownload.jsx`, `lib/certificateMatch.js`) generates PDFs in the browser with `xlsx` + `pdf-lib`. This is why that page must stay lazy-loaded.
- The production build strips `console`/`debugger` and has no source maps (decisions from the PageSpeed audit in `seo-analysis-review/`). `__BUILD_DATE__` is injected at build time.

## Content note

Marketing claims and figures for this medical-education site need verifying with the university before publishing (from the README).
