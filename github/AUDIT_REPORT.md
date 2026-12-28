# GitHub Profile & Repository Audit — `@moniesh95`

**Audited on:** 2026-12-28  
**Public Repos Found:** 13  
**Actionable Fixes Identified:** 6 high-impact improvements

---

## 1. Profile Metadata Upgrades
Current state (`api.github.com/users/moniesh95`):
| Field | Current | Recommended |
| :--- | :--- | :--- |
| **Bio** | `Work Hard` | `AI & Agentic AI Engineer · Building LLM apps, intelligent agents & Python tools · B.Tech CSE-IoT` |
| **Location** | *(empty)* | `Vijayawada, India` |
| **Website / Blog** | *(empty)* | Your deployed Portfolio URL (e.g., `https://moniesh95.github.io/portfolio/`) |
| **Company** | *(empty)* | `PSCMR College of Engineering & Technology` |
| **Hireable** | *(empty)* | `✓ Available for hire` |
| **Profile README** | Short list, only 3 certs | Replace with auto-generated `github/README.md` + `header-light.svg` / `header-dark.svg` |

---

## 2. Critical Bugs & Fixes Found in Existing Repos

### 🔴 `moniesh95/Resume` — Python Script Saved as `.html`
- **Issue:** `Resume.html` starts with `html_content = """<!DOCTYPE html>...` and ends with Python `with open(...)` code. Browsers render raw code instead of a resume! It also still has `[University Name]` and placeholder certifications.
- **Fix:** Replace with your new dynamic `resume/` app from this workspace (or link directly to it).

### 🟡 `moniesh95/text-summarizer` — Model Name Mismatch
- **Issue:** `README.md` documents `gemini-2.5-flash`, while `app.py` (line 11) initializes `genai.GenerativeModel("gemini-3.6-flash")`.
- **Fix:** Align `README.md` and `app.py` to use the exact same working Gemini model string, and add a screenshot/GIF of the Streamlit app!

### 🟡 `moniesh95/joyful-echo-v1` — Version Typo & Language Tag
- **Issue 1:** `pubspec.yaml` line 4 has a typo: `version: 1.0.0+1zz` (should be `1.0.0+1`).
- **Issue 2:** Because `build/` is committed, GitHub classifies this Flutter/Dart app as **JavaScript**!
- **Fix:** Fix the version string, add `/build/` to `.gitignore`, untrack `build/` if not needed for Vercel, and add a `screenshots/` preview to `README.md`.

### ⚪ Empty Repositories (3)
- `metal-craft` — Great e-commerce description, currently **0 files**. Push the code, or mark private until ready so recruiters don't click into an empty repo.
- `SIH-2026` — Currently **0 files**. Add a `README.md` outlining your Smart India Hackathon problem statement & plan, or keep private during prep.
- `Build` — Appears to be an accidental duplicate/empty repo. Safe to **delete**!

---

## 3. Portfolio Hygiene: Consolidate 6 Small Practice Repos
These 6 single-script Python workshops dilute your best AI work:
- `Build_an_RPG_Character`
- `Build_a_Caesar_Cipher`
- `Apply_discount_function`
- `Build_an_employee_profile`
- `Bill_Splitter`
- `Movie-ticket-booking`

**Recommended strategy:**
- Keep them as public history if you want, **OR** merge them into one clean `python-foundations-lab` repository with a nice index README and archive/hide the originals.
- **Pin only your top 4 repos** on your GitHub profile:
  1. `moniesh95` (your dynamic profile system!)
  2. `text-summarizer` (Live LLM app)
  3. `joyful-echo-v1` (Live offline chatbot)
  4. `metal-craft` *(once code is pushed!)*

---

## 4. Repository Topics to Add (Boosts Discoverability)
- **`text-summarizer`:** `python`, `streamlit`, `gemini-api`, `llm`, `generative-ai`, `prompt-engineering`, `nlp`
- **`joyful-echo-v1`:** `flutter`, `dart`, `chatbot`, `offline-first`, `mobile-app`, `vercel`
- **`moniesh95`:** `portfolio`, `resume`, `github-profile`, `github-actions`, `editorial-design`
