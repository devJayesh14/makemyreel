/* ==========================================================================
   MakeMyReel — Core UI Interactions, Navigation, Tabs, FAQ & Forms
   ========================================================================== */

(function () {
  const SERVICE_META = {
    event: {
      label: "EVENT · PARTIES · LAUNCHES",
      svg: `<svg viewBox="0 0 100 100" width="88" height="88" fill="none" stroke="#ffffff" stroke-width="2.2">
        <polygon points="50,14 60,40 88,42 66,60 73,88 50,72 27,88 34,60 12,42 40,40" stroke-linejoin="round" />
      </svg>`
    },
    wedding: {
      label: "WEDDING · HALDI TO RECEPTION",
      svg: `<svg viewBox="0 0 100 100" width="92" height="92" fill="none" stroke="#ffffff" stroke-width="2.2">
        <ellipse cx="39" cy="50" rx="22" ry="28" />
        <ellipse cx="61" cy="50" rx="22" ry="28" />
      </svg>`
    },
    brand: {
      label: "BRAND FILM · SHOPS · CAFES",
      svg: `<svg viewBox="0 0 100 100" width="88" height="88" fill="none" stroke="#ffffff" stroke-width="2.2">
        <rect x="20" y="18" width="60" height="64" rx="10" />
        <polygon points="43,39 64,50 43,61" fill="#ffffff" stroke="none" />
      </svg>`
    }
  };

  function initMobileNav() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      });
    });
  }

  function initReveals() {
    const els = document.querySelectorAll(".reveal, .clapper");
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add(el.classList.contains("clapper") ? "is-clapped" : "is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target.classList.contains("clapper")) {
            entry.target.classList.add("is-clapped");
          } else {
            entry.target.classList.add("is-in");
          }
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    els.forEach((el) => observer.observe(el));
  }

  function bindTiltCards() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    document.querySelectorAll("[data-tilt]").forEach((el) => {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = "1";
      const maxDeg = Number(el.getAttribute("data-tilt")) || 6;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * maxDeg).toFixed(2);
        const ry = (px * maxDeg).toFixed(2);
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  function initServiceTabs() {
    const tabs = Array.from(document.querySelectorAll("[data-svc]"));
    const panels = Array.from(document.querySelectorAll("[data-svc-panel]"));
    const graphic = document.getElementById("svc-graphic");
    const phoneLabel = document.getElementById("svc-phone-label");
    const timecodeEl = document.getElementById("svc-timecode");
    if (!tabs.length || !panels.length) return;

    const AUTO_MS = 5500;
    let currentIdx = 0;
    let elapsed = 0;
    let autoPaused = false;
    let seconds = 0;

    function selectTab(key, manual) {
      currentIdx = Math.max(0, tabs.findIndex((t) => t.dataset.svc === key));
      elapsed = 0;
      if (manual) autoPaused = true;

      tabs.forEach((tab) => {
        const active = tab.dataset.svc === key;
        tab.setAttribute("aria-selected", String(active));
        const bar = tab.querySelector(".svc-tab-bar > span");
        if (bar) bar.style.width = active && autoPaused ? "100%" : "0%";
      });

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.svcPanel !== key;
      });

      const meta = SERVICE_META[key];
      if (meta && graphic && phoneLabel) {
        graphic.innerHTML = meta.svg;
        phoneLabel.textContent = meta.label;
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => selectTab(tab.dataset.svc, true));
      tab.addEventListener("keydown", (e) => {
        let next = idx;
        if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        else return;

        e.preventDefault();
        tabs[next].focus();
        selectTab(tabs[next].dataset.svc, true);
      });
    });

    // Live 00:00:SS timecode ticker
    if (timecodeEl) {
      setInterval(() => {
        seconds = (seconds + 1) % 60;
        timecodeEl.textContent = `00:00:${String(seconds).padStart(2, "0")}`;
      }, 1000);
    }

    // Auto-advance progress bar until user interacts
    const tickMs = 60;
    setInterval(() => {
      if (autoPaused) return;
      elapsed += tickMs;
      const pct = Math.min(100, (elapsed / AUTO_MS) * 100);
      const activeBar = tabs[currentIdx]?.querySelector(".svc-tab-bar > span");
      if (activeBar) activeBar.style.width = `${pct}%`;

      if (elapsed >= AUTO_MS) {
        const nextIdx = (currentIdx + 1) % tabs.length;
        selectTab(tabs[nextIdx].dataset.svc, false);
      }
    }, tickMs);
  }

  function initFaqDelegation() {
    const list = document.getElementById("faq-list");
    if (!list) return;

    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-q");
      if (!btn) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  }

  function initForms() {
    document.querySelectorAll("form[data-enquiry]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const status = form.querySelector(".form-status");
        const kind = form.getAttribute("data-enquiry");

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const data = Object.fromEntries(new FormData(form).entries());
        data.kind = kind;
        data.submittedAt = new Date().toISOString();

        try {
          const existing = JSON.parse(localStorage.getItem("mmr_enquiries") || "[]");
          existing.push(data);
          localStorage.setItem("mmr_enquiries", JSON.stringify(existing));
        } catch (_) {
          // Ignore storage quota errors in private browsing
        }

        if (status) {
          status.hidden = false;
          status.innerHTML =
            kind === "creator"
              ? `Thanks <strong>${window.MMRContent.escapeHtml(data.name || "")}</strong> — your creator application has been saved locally. You can also DM <a class="text-link" href="https://www.instagram.com/makemyreel_/" target="_blank" rel="noopener noreferrer">@makemyreel_</a>.`
              : `Request received for <strong>${window.MMRContent.escapeHtml(data.city || "Surat")}</strong> on <strong>${window.MMRContent.escapeHtml(data.date || "your chosen date")}</strong>. We confirm slots &amp; final pricing via Instagram DM <a class="text-link" href="https://www.instagram.com/makemyreel_/" target="_blank" rel="noopener noreferrer">@makemyreel_</a>.`;
        }

        form.reset();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initReveals();
    bindTiltCards();
    initServiceTabs();
    initFaqDelegation();
    initForms();
  });

  document.addEventListener("mmr:hydrated", () => {
    bindTiltCards();
  });
})();
