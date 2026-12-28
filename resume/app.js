/* Dynamic Resume Studio — reads profile.json + optional resume.private.json */
(function () {
  "use strict";

  const state = {
    profile: null,
    privateData: {},
    layout: "editorial",
    certsScope: "featured",
    showPhone: true,
  };

  async function loadJson(path, fallback) {
    try {
      const res = await fetch(path, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch (_) {
      // Expected on file:// origin — use synced local JS bundle
    }
    return fallback;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanUrlLabel(url) {
    return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }

  function render() {
    const p = state.profile;
    const id = p.identity;
    const phone = state.showPhone && state.privateData?.phone ? state.privateData.phone : null;
    const isATS = state.layout === "ats";

    document.body.className = isATS ? "mode-ats" : "mode-editorial";
    document.title = `${id.fullName} — Resume (${isATS ? "ATS" : "Editorial"})`;

    const nameParts = id.fullName.split(" ");
    const last = nameParts.pop();
    const nameHtml = `${esc(nameParts.join(" "))} <em>${esc(last)}</em>`;

    const contactItems = [
      `<span>${esc(id.location.display)}</span>`,
      `<a href="mailto:${esc(id.email)}">${esc(id.email)}</a>`,
      phone ? `<span>${esc(phone)}</span>` : null,
      `<a href="${esc(id.links.github)}" target="_blank" rel="noopener noreferrer">${esc(cleanUrlLabel(id.links.github))}</a>`,
      `<a href="${esc(id.links.linkedin)}" target="_blank" rel="noopener noreferrer">${esc(cleanUrlLabel(id.links.linkedin))}</a>`,
    ].filter(Boolean);

    const contactHtml = isATS
      ? contactItems.join(" · ")
      : contactItems.map((c) => `<div>${c}</div>`).join("");

    const selectedCerts =
      state.certsScope === "featured"
        ? p.certifications.filter((c) => c.featured)
        : p.certifications;

    const certsHeading =
      state.certsScope === "featured"
        ? `Selected Certifications (${selectedCerts.length} of ${p.certifications.length})`
        : `All Verified Certifications (${selectedCerts.length})`;

    const projectsHtml = p.featuredProjects
      .filter((pr) => pr.featured || state.certsScope === "all")
      .map(
        (pr) => `
        <div class="r-project">
          <div class="r-project-head">
            <span class="r-project-title">${esc(pr.title)}</span>
            <span class="r-project-meta">${esc(pr.year)} · ${esc(pr.status)}</span>
          </div>
          <div class="r-project-sub">${esc(pr.subtitle)}</div>
          <ul class="r-bullets">
            ${pr.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
          </ul>
          <div class="r-stack-line">Stack: ${esc(pr.stack.join(" · "))}</div>
          <div class="r-project-links">
            <a href="${esc(pr.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
            ${pr.liveUrl ? ` · <a href="${esc(pr.liveUrl)}" target="_blank" rel="noopener noreferrer">Live: ${esc(cleanUrlLabel(pr.liveUrl))}</a>` : ""}
          </div>
        </div>`
      )
      .join("");

    const skillsHtml = p.skillGroups
      .map(
        (g) => `
        <div class="r-skill-group">
          <div class="r-skill-cat">${esc(g.category)}${isATS ? ": " : ""}</div>
          <div class="r-skill-tags">
            ${g.items.map((item) => `<span class="r-skill-tag">${esc(item)}</span>`).join("")}
          </div>
        </div>`
      )
      .join("");

    const eduHtml = p.education
      .map(
        (e) => `
        <div class="r-edu-item">
          <div class="r-edu-deg">${esc(isATS ? e.degree : e.shortDegree)}</div>
          <div class="r-edu-school">${esc(e.institution)}, ${esc(e.location)}</div>
          <div class="r-edu-period">${esc(e.period)}</div>
        </div>`
      )
      .join("");

    const certsHtml = selectedCerts
      .map((c) => {
        const realId =
          c.credentialId &&
          !c.credentialId.startsWith("Verify") &&
          c.credentialId !== "Certificate of Excellence"
            ? ` · ID: ${c.credentialId}`
            : "";
        const hrs = c.hours ? ` · ${c.hours}h` : "";
        return `
        <div class="r-cert-item">
          <div class="r-cert-title">${esc(c.title)}</div>
          <div class="r-cert-meta">${esc(c.issuer)} · ${esc(c.displayDate)}${esc(hrs)}${esc(realId)}</div>
        </div>`;
      })
      .join("");

    const langsHtml = p.languages
      .map((l) => `<span><strong>${esc(l.name)}</strong> (${esc(l.level)})</span>`)
      .join(" · ");

    const refsLine = state.privateData?.referencesLine || "Verifiable credential PDFs available upon request.";

    const sheet = document.getElementById("resumeSheet");

    if (isATS) {
      sheet.innerHTML = `
        <header class="r-header">
          <h1 class="r-name">${nameHtml}</h1>
          <div class="r-role">${esc(id.role)}</div>
          <div class="r-contact">${contactHtml}</div>
        </header>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">Summary</h2></div>
          <p class="r-summary">${esc(id.editorialSummary)}</p>
        </section>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">Education</h2></div>
          ${eduHtml}
        </section>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">Technical Skills</h2></div>
          ${skillsHtml}
        </section>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">Projects</h2></div>
          ${projectsHtml}
        </section>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">${esc(certsHeading)}</h2></div>
          <div class="r-certs-grid">${certsHtml}</div>
        </section>

        <section class="r-section">
          <div class="r-sec-head"><h2 class="r-sec-title">Languages</h2></div>
          <div class="r-langs">${langsHtml}</div>
        </section>

        <footer class="r-footer">
          <span>${esc(id.fullName)}</span>
          <span>${esc(refsLine)}</span>
          <span>Updated ${esc(p.lastUpdated)}</span>
        </footer>
      `;
    } else {
      sheet.innerHTML = `
        <header class="r-header">
          <div>
            <h1 class="r-name">${nameHtml}</h1>
            <div class="r-role">${esc(id.role)} · ${esc(id.availability.label)}</div>
          </div>
          <div class="r-contact">${contactHtml}</div>
        </header>

        <p class="r-summary">${esc(id.editorialSummary)}</p>

        <div class="r-grid">
          <div class="r-main-col">
            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">01</span>
                <h2 class="r-sec-title">Selected Projects</h2>
              </div>
              ${projectsHtml}
            </section>

            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">02</span>
                <h2 class="r-sec-title">${esc(certsHeading)}</h2>
              </div>
              <div class="r-certs-list">${certsHtml}</div>
            </section>
          </div>

          <aside class="r-side-col">
            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">03</span>
                <h2 class="r-sec-title">Capabilities</h2>
              </div>
              ${skillsHtml}
            </section>

            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">04</span>
                <h2 class="r-sec-title">Education</h2>
              </div>
              ${eduHtml}
            </section>

            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">05</span>
                <h2 class="r-sec-title">Languages</h2>
              </div>
              <div class="r-langs">${langsHtml}</div>
            </section>

            <section class="r-section">
              <div class="r-sec-head">
                <span class="r-sec-idx">06</span>
                <h2 class="r-sec-title">Focus Areas</h2>
              </div>
              <ul class="r-bullets">
                ${p.focusAreas.map((f) => `<li>${esc(f)}</li>`).join("")}
              </ul>
            </section>
          </aside>
        </div>

        <footer class="r-footer">
          <span>${esc(id.fullName)} · Portfolio: ${esc(cleanUrlLabel(id.links.portfolio))}</span>
          <span>${esc(refsLine)}</span>
          <span>${esc(p.lastUpdated)}</span>
        </footer>
      `;
    }
  }

  function bindControls() {
    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        document.querySelectorAll("[data-layout]").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    document.querySelectorAll("[data-certs]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.certsScope = btn.dataset.certs;
        document.querySelectorAll("[data-certs]").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    const togglePhone = document.getElementById("togglePhone");
    togglePhone.addEventListener("change", (e) => {
      state.showPhone = e.target.checked;
      render();
    });

    document.getElementById("printBtn").addEventListener("click", () => window.print());
  }

  async function boot() {
    state.profile = await loadJson("../data/profile.json", window.PROFILE_DATA);
    state.privateData = await loadJson("../data/resume.private.json", window.RESUME_PRIVATE || {});
    state.showPhone = Boolean(state.privateData?.showPhoneByDefault ?? true);
    document.getElementById("togglePhone").checked = state.showPhone;
    bindControls();
    render();
  }

  boot().catch((err) => {
    console.error(err);
    document.getElementById("resumeSheet").innerHTML = `<p style="font-family:monospace">Error loading resume data: ${err.message}</p>`;
  });
})();
