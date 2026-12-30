# Change Request & Modification Report — AK Barakah Planner

All portal modifications are tracked sequentially by Change Request (CR) ID and linked to GitHub Issues, Pull Requests, and automated CI test runs.

---

## CR29122026 — Release `v1.9.2` (2026-12-29)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #40
- **Branch:** `feat/vscode-test-preview-config`
- **Requested Modifications:**
  1. **VS Code 1-Click Testing & Preview Config (`.vscode/tasks.json`, `launch.json`, `extensions.json`):** Added pre-configured VS Code tasks to run all 26 unit tests (`Run All Unit Tests`), watch tests live on save, validate `index.html` inline JS & DOM IDs (`tools/validate-html.mjs`), start a local preview server (`http://localhost:8080`), and press **F5** to launch & debug directly in Edge/Chrome.
  2. **Recommended Extension:** Added `ritwickdey.LiveServer` recommendation for instant auto-reload preview.
  3. **Code Hygiene:** Cleaned up stray `// test` comment in `src/calendarSync.js`.
- **Affected Files:** `.vscode/tasks.json`, `.vscode/launch.json`, `.vscode/extensions.json`, `tools/validate-html.mjs`, `src/calendarSync.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR28122026 — Release `v1.9.1` (2026-12-28)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #38
- **Branch:** `feat/vps-ssh-aapanel-deploy`
- **Requested Modifications:**
  1. **Hostinger VPS SSH (`rsync`) CD Pipeline:** Upgraded `.github/workflows/deploy-hostinger.yml` from shared FTP to encrypted **SSH (`rsync`)** deploying directly to aaPanel site `/www/wwwroot/barakah.ahmedkarkar.com/` on Hostinger KVM 8 VPS (`72.62.35.212`), preserving aaPanel `.user.ini` / `.well-known/` files and setting `www:www` ownership.
  2. **Pre-Deploy Quality Gate & Approval Preserved:** Still runs all 26 unit tests + inline JS check and pauses at protected `production-hostinger` Environment for your explicit approval before uploading.
  3. **Updated VPS Deployment Guide (`HOSTINGER_DEPLOY.md`):** Step-by-step GoDaddy `A` record, aaPanel Static site + Let's Encrypt SSL, and 1-command SSH deploy key setup.
- **Affected Files:** `.github/workflows/deploy-hostinger.yml`, `HOSTINGER_DEPLOY.md`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026-6 — Release `v1.9.0` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #36
- **Branch:** `feat/dynamic-adhan-past-iqamah-timer`
- **Requested Modifications:**
  1. **Live Time Past After Adhan (`⏳ +HH:MM:SS`):** Real-time counter ticking up every second from the most recent prayer Adhan (with clean midnight rollover from yesterday's Isha).
  2. **Dynamic Pray Start / Iqamah Countdown (`🕌 الإقامة`):** Live phase-aware card that smoothly transitions between **Iqamah Countdown** (with real-time progress bar filling from Adhan to Pray Start) → **Prayer Started (`أقيمت الصلاة`)** → **Next Prayer + Iqamah Time**, plus live sync inside both Desktop & iPhone Pop-out windows and browser tab title.
  3. **Dynamic Per-Prayer Iqamah Adjustment (`⚙ Adjust Iqamah`):** Adjust minutes after Adhan individually for **Fajr (20m)**, **Dhuhr (15m)**, **Asr (15m)**, **Maghrib (10m)**, and **Isha (15m)** — updates live countdowns and all 5 prayer pills immediately, plus optional Quranic voice alert (`اذكر الله، أقيمت الصلاة الآن`) when Iqamah starts.
  4. **Unit-Tested Engine:** Added `src/iqamahEngine.js` & `tests/iqamahEngine.test.js` (4 new tests — 26 total passing).
- **Affected Files:** `src/iqamahEngine.js`, `tests/iqamahEngine.test.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026-5 — Release `v1.8.3` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #34
- **Branch:** `feat/egyptian-azkar-voice-audio`
- **Requested Modifications:**
  1. **Authentic Egyptian Arabic (`🇪🇬 ar-EG`) Voice Priority:** Upgraded speech voice selection (`rankArabicVoices`) to prioritize **Egyptian Arabic Natural voices** (`Microsoft Shakir Online (Natural) - Arabic (Egypt)`, `Microsoft Salma Online (Natural) - Arabic (Egypt)`, `Microsoft Hoda - Arabic (Egypt)`) above generic `ar-SA` voices, with warm natural recitation pitch (`0.96`) and clear active-voice status banner.
  2. **Real Human Voice per Zikr (`🎙 Rec` + `📁 MP3`):** Added 1-click **Mic Recording** and **Real Audio Upload (`.mp3` / `.m4a` / `.wav`)** directly on every Zikr card (saved persistently in browser IndexedDB) so any Zikr can play an authentic human Egyptian Sheikh or your own voice — zero robotic TTS and zero music.
  3. **Automated Tests:** Added Egyptian voice ranking unit test in `tests/reminderEngine.test.js` (22 total passing tests).
- **Affected Files:** `src/reminderEngine.js`, `tests/reminderEngine.test.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026-4 — Release `v1.8.2` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #32
- **Branch:** `feat/quran-word-notification-voice`
- **Requested Modifications:**
  1. **Quranic Remembrance Notification Voice (`📖 اذكر الله`):** Every task reminder and voice notification now opens calmly with an authentic Quranic remembrance word (default **`اذكر الله`**, selectable globally or per-task from 6 Quranic phrases: `اذكر الله`, `ألا بذكر الله تطمئن القلوب`, `فاذكروني أذكركم`, `بسم الله توكلت على الله`, `ربِّ اشرح لي صدري ويسِّر لي أمري`, `وقل ربِّ زدني علماً`) — 100% pure voice, zero music.
  2. **Smart Bilingual AR → EN Speech Queue:** Speaks the Arabic Quranic phrase in a natural Arabic voice (`ar-SA`), pauses gently, then speaks the task name in its matching Arabic or English voice (`src/reminderEngine.js` + 2 new unit tests — 21 passing total).
- **Affected Files:** `src/reminderEngine.js`, `tests/reminderEngine.test.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026-3 — Release `v1.8.1` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #30
- **Branch:** `feat/clean-ui-themes-no-music-zikr`
- **Requested Modifications:**
  1. **Simplified Themes & Display UX:** Replaced the crowded 4-bar header with a calm, clean **1-row top bar** (`AK` logo, live Next Prayer countdown, 5 minimal 1-click theme dots, `🪟 Pop-out`, `Today`, and a unified **`⚙️ Display & Settings`** drawer). Opening the drawer neatly organizes Theme & Font Size, Display Mode & Apps, Location, and Adhan in 4 clean cards — hidden by default so the planner & AK 24h Wheel appear immediately without clutter.
  2. **100% Music-Free Azkar & Voice-First Reminders:** Removed all musical bells/chimes from Spoken Azkar (`🎙 Voice Only — بدون موسيقى`), Soft Task Reminders (`🗣 Spoken Voice` or `🔕 Silent Visual`), and offline Adhan fallback.
- **Affected Files:** `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026-2 — Release `v1.8.0` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #28
- **Branch:** `feat/soft-task-reminders-azkar-speaker`
- **Requested Modifications:**
  1. **Soft Task Reminders (`🔔` per-task adjustable time & gentle alert):** Set an optional reminder time directly when adding a task, or click **`🔔`** on any task to open the **Soft Reminder Editor** (adjust exact time `HH:MM`, choose **Soft Chime + Voice**, **Soft Chime Only**, or **Soft Voice Only**, preview immediately, or clear). Uses a gentle harmonic Web Audio bell + Web Speech announcement + OS notification, automatically skipping completed tasks and running through the unthrottled background Worker.
  2. **Adjustable Spoken Azkar Studio (`📿 الأذكار الصوتية بالسماعة`):** Preloaded with 7 authentic Arabic Azkar plus custom Zikr creation — every Zikr can be individually adjusted (enable/disable, edit Arabic/English text, choose **🕒 Fixed Time** or **🔁 Repeat Every 15–120 min**, set repetitions **×1 / ×3 / ×7 / ×10**, and click **▶ Speak** anytime). Includes an automatic Arabic/English **Speaker Voice Picker**, calm speed & volume controls, optional soft intro bell, **🌙 Quiet Hours**, and instant **⏹ Stop** control.
  3. **Automated Test Coverage:** Added `src/reminderEngine.js` and `tests/reminderEngine.test.js` (4 new tests — 19 total passing).
- **Affected Files:** `src/reminderEngine.js`, `tests/reminderEngine.test.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR24122026 — Release `v1.7.2` (2026-12-24)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #26
- **Branch:** `feat/iphone-widget-pro-redesign`
- **Requested Modifications:**
  1. **Pro iOS Dark-Glass & 5-Theme Home Screen Widget (`ios-widget/ak-barakah-widget.js`):** Replaced the flat white Small widget with a sleek iOS **Midnight Dark-Glass** gradient (`#192438` → `#0d1424`) matching dark iPhone widgets, plus instant theme switching (`midnight`, `emerald`, `ocean`, `desert`, `dawn`) via Scriptable's Widget **Parameter** field.
  2. **Edge-to-Edge Watch-Face AK 24h Wheel:** Enlarged the wheel radius to `44.5%` of the canvas with 24-hour perimeter ticks, clean inside numerals, glowing gold Next Prayer arrow & rim dot, and luminous live time needle.
  3. **Upgraded Small / Medium / Large Layouts:** Small widget now shows **AK** + Hijri/Fasting badge on top, big center Wheel, and **gold Next Prayer + live countdown** at the bottom; Medium & Large widgets feature highlighted Next Prayer spotlights and 5-prayer pills.
  4. **Exact Saudi Umm al-Qura GPS Auto-Detection & 15-Min Auto-Refresh:** Automatically applies `Fajr 18.5° / Isha +90m` when GPS detects Saudi Arabia.
- **Affected Files:** `ios-widget/ak-barakah-widget.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026-6 — Release `v1.7.1` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #24
- **Branch:** `feat/iphone-popout-clear-wheel`
- **Requested Modifications:**
  1. **Professional Native iPhone Pop-out Wheel Sheet (`#mobilePopout`):** On iPhone/mobile screens, tapping **`🪟 Pop-out`** now launches a sleek full-screen app sheet with iOS safe-area padding, a large edge-to-edge **AK 24-Hour Wheel hero card**, live Next Prayer glow, 5-theme swatch dots, `A- / A+` font sizing, Hide/Show Wheel toggle, Adhan & Save PNG controls — completely replacing the unscaled iOS `about:blank` browser popup tab.
  2. **Crystal-Clear AK 24-Hour Radial Wheel Redesign (`520×460`):** Larger watch-face dial (`r=142`), 24-hour perimeter tick marks, inside dial numerals (`24:00`, `06:00`, `12:00`, `18:00`), **collision-free rounded prayer callout pills with leader lines** (zero overlap between Maghrib/Isha or Dhuhr/12:00), highlighted Next Prayer badge, and glowing live time needle.
  3. **Upgraded Desktop Pop-out:** Added proper viewport meta tag, matching luxury `520×460` Wheel + compact legend + Next Prayer highlight + auto-resize.
- **Affected Files:** `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026-5 — Release `v1.7.0` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #22
- **Branch:** `feat/hostinger-cicd-deploy`
- **Requested Modifications:**
  1. **Hostinger Approval-Gated CD Pipeline (`.github/workflows/deploy-hostinger.yml`):** Automatically triggers whenever a new GitHub Release (`v*`) is published (or via manual workflow dispatch), runs the full unit-test & JS syntax quality gate, then **pauses at the `production-hostinger` GitHub Environment** awaiting explicit reviewer approval before uploading.
  2. **Clean Subfolder FTPS Deployment:** Packages only production web assets (`index.html`, `manifest.json`, `sw.js`, `apple-touch-icon.png`, `icons/`, `ios-widget/`, `CHANGELOG.md`) and syncs them securely via encrypted FTPS to the configured Hostinger subfolder (`HOSTINGER_SERVER_DIR`, e.g. `/public_html/barakah/` or `./`).
  3. **Bilingual Setup & Operations Guide (`HOSTINGER_DEPLOY.md`):** Step-by-step EN + AR guide for configuring Hostinger FTP credentials as encrypted GitHub Environment Secrets and approving future version rollouts.
- **Affected Files:** `.github/workflows/deploy-hostinger.yml`, `HOSTINGER_DEPLOY.md`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026-4 — Release `v1.6.1` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #20
- **Branch:** `fix/popout-auto-resize`
- **Requested Modifications:**
  1. **Pop-Out Auto-Resize to Content:** Clicking **`🙈 Hide Wheel` / `👁 Show Wheel`** or changing font size (**`A-` / `A+`**) inside the Pop-out floating window now immediately resizes the window height to tightly match its visible contents (no leftover blank space when the Wheel is hidden, and full auto-expand when shown again).
  2. **Persistent Wheel Preference & Clear Toggle State:** Remembers whether the Pop-out Wheel is shown or hidden across sessions and opens directly at the compact height when hidden.
- **Affected Files:** `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026-3 — Release `v1.6.0` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #18
- **Branch:** `feat/popout-wheel-themes-fontsize`
- **Requested Modifications:**
  1. **Pop-Out Floating Window with Live AK 24-Hour Radial Wheel:** The always-on-top Pop-out window (Document PiP / Popup) now displays the full live **AK 24-Hour Prayer & Work Clock Wheel** (5 red prayer arrows, Work 8–5 arc, Fajr Barakah arc, Suhoor arc, live time hand) alongside the Next-Prayer countdown, 5 prayer chips, and Adhan Test/Stop controls.
  2. **In-Pop-Out Theme Switcher:** 5 clickable theme dots (`Emerald`, `Fajr Dawn`, `Ocean`, `Desert Gold`, `Midnight`) right inside the Pop-out window that sync live with the main app.
  3. **Font Size Controls (`A-` / `A` / `A+`):** Live font-size scaling (`85%`–`135%`) both inside the Pop-out floating window AND globally in the main app's Theme bar (persisted in `localStorage`).
  4. **Dynamic Activity-Aware Design:** Live **"Right Now / الآن" Activity Spotlight Banner** that adapts to your exact current Prayer/Work/Quran/Fasting phase with a live block progress bar, **4 interactive Activity Score Cards** (`💼 Work`, `📖 Quran`, `🌙 Fasting`, `📱 Digital`), pulsing **`● NOW`** highlight on the active hourly block and next prayer pill, subtle Islamic geometric header accent, and live activity badge inside the Pop-out window.
- **Affected Files:** `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026-2 — Release `v1.5.0` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #16
- **Branch:** `feat/iphone-wheel-gadget`
- **Requested Modifications:**
  1. **iPhone Home Screen AK Wheel Widget (`ios-widget/ak-barakah-widget.js`):** Ready-to-run native iOS widget script for **Scriptable** supporting **Small**, **Medium**, and **Large** iPhone Home Screen widgets — draws the live **AK 24-Hour Radial Clock** (5 red prayer arrows, Work 8–5 arc, Fajr Barakah arc, Suhoor arc, live time hand, Hijri date, fasting badge & Auto-GPS).
  2. **In-App Wheel Gadget Mode (`🎛️ Wheel Gadget` / `?gadget=wheel`):** Clean standalone radial-clock gadget screen designed for iPhone StandBy / bedside clock / dedicated Home Screen shortcut.
  3. **Save Wheel as Lock-Screen / Widget PNG (`📸 Save PNG`):** Renders the live AK 24-Hour Wheel directly to a crisp PNG image for iPhone Photo Widget or Lock Screen wallpaper.
  4. **1-Tap iPhone Gadget Setup Modal (`📱 iPhone Widget`):** Copy the live Scriptable widget script in 1 tap with step-by-step EN + AR iPhone Home Screen widget setup instructions.
- **Affected Files:** `ios-widget/ak-barakah-widget.js`, `index.html`, `sw.js`, `CHANGELOG.md`

---

## CR23122026 — Release `v1.4.1` (2026-12-23)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #14
- **Branch:** `fix/ios-mobile-layout-pwa`
- **Requested Modifications:**
  1. **iPhone & Mobile Responsive Overhaul:** Fixed horizontal overflow on the Month/Day/Week/Year radial wheels (`min-width: 0`, fluid responsive SVGs, zero horizontal page scroll), made navigation tabs a smooth single-row scrollable bar on mobile, and added a collapsible **⚙ Settings (Location / Adhan / Theme)** drawer on phones so the main clock/calendar appears immediately above the fold!
  2. **iOS Home Screen App Support (PWA):** Generated crisp PNG icons (`apple-touch-icon.png` 180×180, `icons/icon-192.png`, `icons/icon-512.png`), added Apple Web App meta tags (`apple-mobile-web-app-capable`), and added an always-accessible **`📲 Install App`** button that automatically opens a clear step-by-step **iPhone Add-to-Home-Screen guide** on iOS (where Apple blocks automatic install popups).
- **Affected Files:** `index.html`, `manifest.json`, `sw.js`, `apple-touch-icon.png`, `icons/icon-192.png`, `icons/icon-512.png`, `CHANGELOG.md`

---

## CR22122026-2 — Release `v1.4.0` (2026-12-22)
- **Status:** Implemented & Verified ✅
- **GitHub Issue:** #11
- **Branch:** `feat/compact-mini-background`
- **Requested Modifications:**
  1. **3 Display Modes (`Full` • `📐 Compact` • `🗕 Minimize`):** Instant 1-click switch between Full Dashboard, Compact high-density layout, and ultra-slim Mini Floating Bar.
  2. **Pop-Out Always-On-Top Mini Widget (`🪟 Pop-out`):** Uses Document Picture-in-Picture API (Chrome/Edge) with clean popup fallback so the live prayer countdown, Adhan control, and quick-add task stay visible while working in other apps.
  3. **Background Operation Engine (`🟢 Background Mode`):** Dedicated unthrottled Web Worker timer so Adhan alerts & OS Desktop Notifications fire accurately even when minimized/in background tabs, live browser tab-title countdown (`⏰ Next Prayer • AK Barakah`), plus installable **PWA (`manifest.json` + `sw.js`)** so the app installs onto Windows/Mobile taskbar and works offline.
- **Affected Files:** `index.html`, `manifest.json`, `sw.js`, `CHANGELOG.md`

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
