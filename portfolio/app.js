/* Dynamic Portfolio Engine — reads data/profile.json with local bundle fallback */
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  let state = {
    profile: null,
    activeCategory: "All",
    searchQuery: "",
    liveRepos: {},
  };

  async function loadProfile() {
    // Prefer live JSON fetch (HTTP / GitHub Pages), fallback cleanly to profile.bundle.js (file://)
    try {
      const res = await fetch("../data/profile.json", { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (_) {
      // Expected on file:// origin — use synced bundle fallback
    }
    if (window.PROFILE_DATA) return window.PROFILE_DATA;
    throw new Error("Could not load profile.json or profile.bundle.js.");
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => toast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    toast(label);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initTheme() {
    const saved = localStorage.getItem("moniesh-theme") || "light";
    setTheme(saved);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(next);
      localStorage.setItem("moniesh-theme", next);
    });
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("#themeLabel").textContent = theme === "dark" ? "Charcoal" : "Paper";
  }

  function renderHero(profile) {
    const id = profile.identity;
    document.title = `${id.fullName} — ${id.role}`;
    $("#navMonogram").textContent = id.monogram;
    $("#navName").textContent = id.displayName;
    $("#availabilityText").textContent = id.availability.label;
    $("#heroLocation").textContent = id.location.display;
    $("#heroRole").textContent = id.role;

    const parts = id.fullName.split(" ");
    const last = parts.pop();
    $("#heroTitle").innerHTML = `${escapeHtml(parts.join(" "))} <span class="italic-accent">${escapeHtml(last)}</span>`;
    $("#heroTagline").textContent = id.tagline;
    $("#syncStamp").textContent = `UPDATED ${profile.lastUpdated}`;

    const img = $("#heroAvatar");
    const fallback = $("#avatarFallback");
    fallback.textContent = id.monogram;
    img.src = id.avatarUrl;
    img.onerror = () => {
      img.style.display = "none";
      fallback.style.display = "flex";
    };

    $("#copyEmailBtn").addEventListener("click", () => copyText(id.email, "Email copied to clipboard"));

    const social = [
      { label: "GitHub ↗", url: id.links.github },
      { label: "LinkedIn ↗", url: id.links.linkedin },
      { label: "Certificates Vault ↗", url: id.links.certificatesFolder },
      { label: id.email, url: `mailto:${id.email}` },
    ];
    $("#heroSocialStrip").innerHTML = social
      .map((s) => `<a href="${escapeHtml(s.url)}" ${s.url.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(s.label)}</a>`)
      .join("");

    $("#metricsGrid").innerHTML = profile.headlineMetrics
      .map(
        (m) => `
        <div class="metric-cell">
          <div class="mono-label">${escapeHtml(m.label)}</div>
          <div class="metric-value">${escapeHtml(m.value)}</div>
          <div class="metric-detail">${escapeHtml(m.detail)}</div>
        </div>`
      )
      .join("");
  }

  function renderAbout(profile) {
    $("#aboutSummary").textContent = profile.identity.editorialSummary;
    $("#aboutShortBio").textContent = profile.identity.shortBio;
    $("#focusList").innerHTML = profile.focusAreas
      .map(
        (item, idx) => `
        <li>
          <span class="focus-num">0${idx + 1}</span>
          <span>${escapeHtml(item)}</span>
        </li>`
      )
      .join("");
  }

  function statusBadgeClass(status) {
    if (status === "Live") return "badge-live";
    if (status === "New") return "badge-new";
    return "badge-wip";
  }

  function renderProjects(profile) {
    const grid = $("#projectsGrid");
    grid.innerHTML = profile.featuredProjects
      .map((p) => {
        const repoSlug = p.repoUrl.split("/").pop();
        const live = state.liveRepos[repoSlug];
        const stars = live && live.stargazers_count > 0 ? ` · ${live.stargazers_count}★` : "";
        return `
        <article class="project-card" data-project-id="${escapeHtml(p.id)}" tabindex="0" role="button" aria-label="View details for ${escapeHtml(p.title)}">
          <div>
            <div class="project-top">
              <span class="mono-label">${escapeHtml(p.index)} / ${escapeHtml(p.category)}</span>
              <span class="badge ${statusBadgeClass(p.status)}">${escapeHtml(p.status)}</span>
            </div>
            <h3 class="project-title">${escapeHtml(p.title)}</h3>
            <p class="project-sub">${escapeHtml(p.subtitle)}</p>
            <p class="project-desc">${escapeHtml(p.summary)}</p>
          </div>
          <div>
            <div class="tag-row">
              ${p.stack.slice(0, 4).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
            </div>
            <div class="project-footer">
              <span class="mono-label">${escapeHtml(p.metrics + stars)}</span>
              <div class="project-links">
                <a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Repo ↗</a>
                ${p.liveUrl ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Live ↗</a>` : ""}
              </div>
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".project-card").forEach((card) => {
      const open = () => openProjectModal(card.dataset.projectId);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    $("#practiceGrid").innerHTML = (profile.practiceRepos || [])
      .map(
        (r) => `
        <a class="lab-item" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
          <span class="lab-name">${escapeHtml(r.name)} ↗</span>
          <span class="lab-desc">${escapeHtml(r.description)}</span>
        </a>`
      )
      .join("");
  }

  function openProjectModal(id) {
    const p = state.profile.featuredProjects.find((x) => x.id === id);
    if (!p) return;
    $("#modalMeta").textContent = `${p.index} · ${p.category} · ${p.year} · ${p.status}`;
    $("#modalTitle").textContent = p.title;
    $("#modalSubtitle").textContent = p.subtitle;
    $("#modalSummary").textContent = p.summary;
    $("#modalHighlights").innerHTML = p.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    $("#modalStack").innerHTML = p.stack.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("");

    let actions = `<a class="btn btn-secondary" href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">View Source on GitHub ↗</a>`;
    if (p.liveUrl) {
      actions = `<a class="btn btn-primary" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Launch Live App ↗</a>` + actions;
    }
    $("#modalActions").innerHTML = actions;
    $("#projectModal").hidden = false;
  }

  function initModal() {
    const modal = $("#projectModal");
    $("#modalClose").addEventListener("click", () => (modal.hidden = true));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") modal.hidden = true;
    });
  }

  function renderCertFilters(profile) {
    const counts = { All: profile.certifications.length };
    profile.certifications.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    const order = ["All", "AI & Agents", "Data & ML", "Programming & Web", "IoT & Quantum", "Professional"];
    const categories = order.filter((k) => counts[k]);

    $("#certTotalCount").textContent = profile.certifications.length;
    $("#driveVaultLink").href = profile.identity.links.certificatesFolder;

    $("#certFilters").innerHTML = categories
      .map(
        (cat) => `
        <button class="pill-btn ${cat === state.activeCategory ? "active" : ""}" data-cat="${escapeHtml(cat)}" type="button">
          ${escapeHtml(cat)} (${counts[cat]})
        </button>`
      )
      .join("");

    $("#certFilters").querySelectorAll(".pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.cat;
        renderCertFilters(state.profile);
        renderCertTable(state.profile);
      });
    });
  }

  function renderCertTable(profile) {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = profile.certifications.filter((c) => {
      const catOk = state.activeCategory === "All" || c.category === state.activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        (c.instructor || "").toLowerCase().includes(q) ||
        (c.credentialId || "").toLowerCase().includes(q)
      );
    });

    $("#certShowingCount").textContent = `Showing ${filtered.length} of ${profile.certifications.length} credentials`;
    if (!filtered.length) {
      $("#certTableBody").innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--ink-3);padding:32px;">No matching credentials found.</td></tr>`;
      return;
    }

    $("#certTableBody").innerHTML = filtered
      .map((c, idx) => {
        const meta = [c.instructor, c.hours ? `${c.hours} hrs` : null, c.note || null].filter(Boolean).join(" · ");
        const hasRealId = c.credentialId && !c.credentialId.startsWith("Verify") && c.credentialId !== "Certificate of Excellence";
        const shortId = hasRealId
          ? c.credentialId.length > 16
            ? c.credentialId.slice(0, 14) + "…"
            : c.credentialId
          : "";
        return `
        <tr>
          <td class="mono-label">${String(idx + 1).padStart(2, "0")}</td>
          <td class="cert-title-cell">
            <strong>${escapeHtml(c.title)}${c.featured ? '<span class="cert-star" title="Featured credential">★</span>' : ""}</strong>
            <small>${escapeHtml(meta)}</small>
          </td>
          <td>${escapeHtml(c.issuer)}</td>
          <td><span class="cat-tag">${escapeHtml(c.category)}</span></td>
          <td class="mono-label" style="white-space:nowrap;">${escapeHtml(c.displayDate)}</td>
          <td>
            <div class="verify-cell">
              ${hasRealId ? `<button class="copy-id-btn" data-id="${escapeHtml(c.credentialId)}" title="Copy full ID: ${escapeHtml(c.credentialId)}">${escapeHtml(shortId)}</button>` : ""}
              ${c.verifyUrl ? `<a class="verify-link" href="${escapeHtml(c.verifyUrl)}" target="_blank" rel="noopener noreferrer">Verify ↗</a>` : `<span class="mono-label">On File</span>`}
            </div>
          </td>
        </tr>`;
      })
      .join("");

    $("#certTableBody").querySelectorAll(".copy-id-btn").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.id, `Copied ID: ${btn.dataset.id}`));
    });
  }

  function renderSkills(profile) {
    $("#skillsGrid").innerHTML = profile.skillGroups
      .map(
        (g) => `
        <div class="skill-card">
          <div class="skill-card-head">
            <div>
              <span class="mono-label">${escapeHtml(g.code)} · ${escapeHtml(g.description)}</span>
              <h3>${escapeHtml(g.category)}</h3>
            </div>
          </div>
          <div class="skill-list">
            ${g.items.map((item) => `<span class="skill-chip">${escapeHtml(item)}</span>`).join("")}
          </div>
        </div>`
      )
      .join("");
  }

  function renderEducation(profile) {
    $("#eduTimeline").innerHTML = profile.education
      .map(
        (e) => `
        <div class="edu-item">
          <div class="edu-period">${escapeHtml(e.period)}</div>
          <div>
            <h3 class="edu-degree">${escapeHtml(e.degree)}</h3>
            <p class="edu-school">${escapeHtml(e.institution)} · ${escapeHtml(e.location)}</p>
            <p class="edu-focus">${escapeHtml(e.focus)}</p>
          </div>
        </div>`
      )
      .join("");

    $("#langList").innerHTML = profile.languages
      .map(
        (l) => `
        <li>
          <span>${escapeHtml(l.name)}</span>
          <span class="lang-level">${escapeHtml(l.level)}</span>
        </li>`
      )
      .join("");
  }

  function renderFooter(profile) {
    const id = profile.identity;
    $("#footerEmailLink").href = `mailto:${id.email}`;
    $("#footerCopy").textContent = `© 2026 ${id.fullName}`;
    $("#footerLinks").innerHTML = `
      <a href="${escapeHtml(id.links.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="${escapeHtml(id.links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="../resume/index.html">Resume</a>
      <a href="${escapeHtml(id.links.certificatesFolder)}" target="_blank" rel="noopener noreferrer">Drive Vault</a>
    `;
  }

  async function enrichFromGitHub(username) {
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`);
      if (!res.ok) return;
      const repos = await res.json();
      repos.forEach((r) => { state.liveRepos[r.name] = r; });
      $("#githubSyncStatus").innerHTML = `<span class="mono-label" style="color:var(--emerald);">● LIVE GITHUB · ${repos.length} REPOS</span>`;
      renderProjects(state.profile);
    } catch (_) {
      // Quiet offline fallback
    }
  }

  async function boot() {
    initTheme();
    initModal();
    state.profile = await loadProfile();
    renderHero(state.profile);
    renderAbout(state.profile);
    renderProjects(state.profile);
    renderCertFilters(state.profile);
    renderCertTable(state.profile);
    renderSkills(state.profile);
    renderEducation(state.profile);
    renderFooter(state.profile);

    $("#certSearch").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCertTable(state.profile);
    });

    enrichFromGitHub(state.profile.identity.links.githubUsername);
  }

  boot().catch((err) => {
    console.error(err);
    document.body.innerHTML = `<div style="padding:48px;font-family:monospace;">Error loading profile data: ${err.message}</div>`;
  });
})();
