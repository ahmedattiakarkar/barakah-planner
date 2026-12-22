# Change Request & Modification Report — AK Barakah Planner

All portal modifications are tracked sequentially by Change Request (CR) ID and linked to GitHub Issues, Pull Requests, and automated CI test runs.

---

## CR22122026 — Release `v1.3.0` (2026-12-22)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #9
- **Branch:** `feat/adhan-location-compare`
- **Requested Modifications (6 Items):**
  1. **Automatic Adhan Sound Alert:** Live next-prayer countdown + automatic Adhan audio playback when each prayer time arrives (Makkah / Madinah audio + 100% offline Web Audio fallback chime + custom local `.mp3` upload + Desktop Notifications + Test/Stop controls).
  2. **Automatic & Manual Country/City Selection:** Cascading Country → City selector (12 countries, 25+ cities), Automatic GPS detection (`navigator.geolocation` + auto timezone), and Custom Latitude/Longitude/Timezone entry.
  3. **Multi-Scale Comparison Studio:** Interactive side-by-side comparison across **Days**, **Weeks**, **Months**, and **Years** (prayer/fasting duration deltas, fasting/White-Day counts, task/Quran scores, and dual SVG charts).
  4. **AK 24-Hour Radial Clock Presentation Mode:** Fullscreen slide-style presentation viewer (`🎬 Presentation Mode`) with interactive step-by-step walkthrough highlighting each prayer & focus zone, live clock, and keyboard navigation (`←` / `→` / `Esc`).
  5. **Task Quick-Select Dropdown List:** Categorized task preset dropdown (`Quran & Worship`, `Work 8–5`, `Fasting & Health`, `Personal & Planning`) plus custom task entry.
  6. **Auto-Updating Daily Quran & QZ / Ertiqa Tracker:** Automatic daily Quran Wird progression engine (auto-calculates today's Hifz / Recent Review / Old Review target by date), customizable starting Juz/Surah pace, auto-refresh QZ/Ertiqa sync controls, and privacy-safe local Student ID storage.
  - **Plus:** Built-in `📋 CR Report` portal tab tracking `CR22122026` with Markdown export and Print/PDF report support.
- **Affected Files:** `index.html`, `src/prayerTimes.js`, `src/compareEngine.js`, `tests/prayerTimes.test.js`, `tests/compareEngine.test.js`, `CHANGELOG.md`

---

## Previous Releases
- **`v1.2.0` (2026-12-21):** AK geometric branding & favicon, 5 one-click themes, 4 interactive radial time wheels (Day 24h Clock, Week, Month, Year), and two-way Google Calendar / MS Outlook `.ics` sync (PR #8, Issue #7).
- **`v1.1.0` (2026-12-21):** Working Time `08:00–17:00` alignment, Daily Digital/Social option, Additional Custom Checklists, Enhanced Task Manager, and privacy-safe Daily Quran QZ/Ertiqa links (PR #6, Issue #5).
- **`v1.0.0` (2026-12-21):** Initial release — Sunnah Fasting Engine (Mon/Thu + 13, 14, 15 Hijri + Eid/Tashriq exclusions), Astronomical Prayer Engine, Year/Month/Day views, GitHub Actions CI, and GitHub Pages live deployment (PR #3, PR #4).
