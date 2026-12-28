# Seelam Moniesh Srinivas — Dynamic Profile Ecosystem

An **Editorial Minimal (Swiss-grid)** personal identity system where **one single JSON file** drives your Portfolio, Resume, GitHub Profile README, and LinkedIn Makeover Kit automatically.

```
                    data/profile.json
                           │
         ┌─────────────────┼─────────────────┬─────────────────┐
         ▼                 ▼                 ▼                 ▼
  portfolio/index.html  resume/index.html  github/README.md  linkedin/LINKEDIN_KIT.md
  (Live Portfolio UI)   (Editorial + ATS)  (Adaptive SVG)    (Copy-Paste Sync Kit)
```

---

## Quick Preview (Local)

You can open both apps **directly by double-clicking** them — no server required (thanks to the synced `data/profile.bundle.js` fallback!):

- **Portfolio:** `portfolio/index.html`
- **Resume Studio:** `resume/index.html` *(click **Export / Print PDF** for clean A4 output!)*
- **GitHub README Preview:** `github/README.md` (with `header-light.svg` & `header-dark.svg`)
- **GitHub Repo Audit:** `github/AUDIT_REPORT.md`
- **LinkedIn Sync Kit:** `linkedin/LINKEDIN_KIT.md`

---

## How to Keep Everything Dynamically Synced

1. Edit **`data/profile.json`** (add a new project, certification, skill, or update your bio).
2. Run:
   ```powershell
   python scripts/sync_profile.py
   ```
3. That single command regenerates:
   - `data/profile.bundle.js` (syncs local Portfolio & Resume instantly)
   - `github/README.md` (syncs GitHub Profile README)
   - `linkedin/LINKEDIN_KIT.md` (syncs ready-to-paste LinkedIn kit)
4. When hosted on GitHub, `.github/workflows/sync-profile.yml` runs `sync_profile.py` automatically on every push to `data/profile.json`!

---

## Privacy by Design

- Your **phone number** lives **only** inside `data/resume.private.json` (and its generated `data/resume.private.js`), which are **both listed in `.gitignore`**.
- The public `data/profile.json`, `portfolio/`, `github/README.md`, and `linkedin/LINKEDIN_KIT.md` never expose your phone number.
- In `resume/index.html`, you can still toggle **Phone** ON/OFF before exporting your PDF.

---

## Deploying Live (When Ready)

1. Push this folder to a public GitHub repo (e.g. `moniesh95/moniesh95.github.io`) — make sure `.gitignore` keeps `resume.private.*` private!
2. Enable **GitHub Pages** on `main` branch (`/` root) — your Portfolio goes live at `https://moniesh95.github.io/portfolio/` and Resume at `https://moniesh95.github.io/resume/`.
3. Copy `github/README.md`, `github/header-light.svg`, and `github/header-dark.svg` into `moniesh95/moniesh95`.
4. Update LinkedIn using `linkedin/LINKEDIN_KIT.md`.
