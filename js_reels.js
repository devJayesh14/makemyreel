/* ==========================================================================
   MakeMyReel — 3D Carousel, Filterable Work Grid & Reel Preview Modal
   ========================================================================== */

(function () {
  let allReels = [];
  let activeFilter = "all";
  let modalAnimFrame = 0;

  function openModal(reel) {
    const dialog = document.getElementById("reel-modal");
    if (!dialog) return;

    document.getElementById("modal-tag").textContent = reel.tag || "Reel";
    document.getElementById("modal-title").textContent = reel.title || "Reel";
    document.getElementById("modal-duration").textContent = reel.duration || "00:25";
    document.getElementById("modal-blurb").textContent =
      reel.blurb || "Shot vertical on site and delivered the same day.";
    document.getElementById("modal-book").href = `book.html?occasion=${encodeURIComponent(
      reel.category || "event"
    )}`;
    document.getElementById("modal-ig").href =
      reel.instagram || "https://www.instagram.com/makemyreel_/";

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    startModalCanvas(reel);
  }

  function closeModal() {
    const dialog = document.getElementById("reel-modal");
    if (!dialog) return;
    if (modalAnimFrame) cancelAnimationFrame(modalAnimFrame);
    modalAnimFrame = 0;
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function startModalCanvas(reel) {
    const canvas = document.getElementById("modal-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const accent = reel.accent || "#e0592c";
    let t = 0;

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(rect.width * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Animated equalizer bars & cinematic glow
      const cx = w * 0.5;
      const cy = h * 0.45;
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.65);
      grad.addColorStop(0, accent + "55");
      grad.addColorStop(1, "rgba(10,8,7,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const bars = 18;
      const bw = (w * 0.54) / bars;
      const startX = w * 0.23;
      const baseY = h * 0.72;
      ctx.fillStyle = "rgba(255, 240, 230, 0.25)";
      for (let i = 0; i < bars; i++) {
        const bh = (Math.sin(t * 2.8 + i * 0.55) * 0.5 + 0.5) * (h * 0.11) + 8;
        ctx.fillRect(startX + i * bw, baseY - bh * 0.5, bw * 0.55, bh);
      }

      t += 0.03;
      modalAnimFrame = requestAnimationFrame(draw);
    }

    if (modalAnimFrame) cancelAnimationFrame(modalAnimFrame);
    draw();
  }

  function initCarousel(reels) {
    const viewport = document.getElementById("reels-viewport");
    const track = document.getElementById("reels-track");
    if (!viewport || !track || !reels.length) return;

    const visible = reels.filter((r) => r.visible !== false);
    const tripled = [...visible, ...visible, ...visible];

    track.innerHTML = tripled
      .map(
        (r, i) => `
          <button class="reel-tile" type="button" data-reel-idx="${i % visible.length}" aria-label="Preview ${window.MMRContent.escapeHtml(r.title)}">
            <div class="reel-tile-top">
              <span class="reel-tag">${window.MMRContent.escapeHtml(r.tag)}</span>
              <span class="reel-badge-icon" aria-hidden="true">
                <img src="assets/makemyreel-logo.svg" alt="" />
              </span>
            </div>
            <div class="reel-play-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24"><polygon points="7,5 19,12 7,19" /></svg>
            </div>
            <div class="reel-tile-bottom">
              <div class="reel-tile-title">${window.MMRContent.escapeHtml(r.title)}</div>
              <div class="reel-tile-meta">9:16 · ${window.MMRContent.escapeHtml(r.duration || "00:25")}</div>
            </div>
          </button>
        `
      )
      .join("");

    const tileWidth = 258; // 236px + 22px gap
    const setWidth = visible.length * tileWidth;
    let offset = setWidth;
    let paused = false;
    let dragging = false;
    let dragMoved = false;
    let startX = 0;
    let startOffset = 0;

    function updateCurve() {
      const vRect = viewport.getBoundingClientRect();
      const centerX = vRect.left + vRect.width / 2;
      const tiles = track.children;

      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        const rect = tile.getBoundingClientRect();
        const tileCenter = rect.left + rect.width / 2;
        const norm = Math.max(-1.4, Math.min(1.4, (tileCenter - centerX) / (vRect.width * 0.5)));
        const rotY = (-norm * 14).toFixed(2);
        const depth = (-Math.abs(norm) * 34).toFixed(1);
        tile.style.transform = `translateZ(${depth}px) rotateY(${rotY}deg)`;
      }
    }

    let lastTs = performance.now();
    function tick(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!paused && !dragging) {
        offset += 38 * dt;
        if (offset >= setWidth * 2) offset -= setWidth;
      }
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      updateCurve();
      requestAnimationFrame(tick);
    }

    viewport.addEventListener("mouseenter", () => (paused = true));
    viewport.addEventListener("mouseleave", () => {
      paused = false;
      dragging = false;
    });

    viewport.addEventListener("pointerdown", (e) => {
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      startOffset = offset;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) dragMoved = true;
      offset = startOffset - dx;
      if (offset < 0) offset += setWidth;
      if (offset >= setWidth * 2) offset -= setWidth;
    });

    window.addEventListener("pointerup", () => {
      dragging = false;
    });

    track.addEventListener("click", (e) => {
      if (dragMoved) return;
      const tile = e.target.closest("[data-reel-idx]");
      if (!tile) return;
      const item = visible[Number(tile.dataset.reelIdx)];
      if (item) openModal(item);
    });

    requestAnimationFrame(tick);
  }

  function initWorkPage(reels) {
    const filtersEl = document.getElementById("work-filters");
    const gridEl = document.getElementById("work-grid");
    if (!filtersEl || !gridEl) return;

    const visible = reels.filter((r) => r.visible !== false);
    const counts = {
      all: visible.length,
      brand: visible.filter((r) => r.category === "brand").length,
      event: visible.filter((r) => r.category === "event").length,
      wedding: visible.filter((r) => r.category === "wedding").length
    };

    const defs = [
      { key: "all", label: "All" },
      { key: "brand", label: "Brand films" },
      { key: "event", label: "Events" },
      { key: "wedding", label: "Weddings" }
    ];

    filtersEl.innerHTML = defs
      .map(
        (d) => `
          <button class="filter-btn" type="button" data-filter="${d.key}" aria-pressed="${d.key === activeFilter}">
            ${d.label}<span>${String(counts[d.key]).padStart(2, "0")}</span>
          </button>
        `
      )
      .join("");

    gridEl.innerHTML = visible
      .map(
        (r, i) => `
          <button class="work-card" type="button" data-category="${window.MMRContent.escapeHtml(r.category)}" data-reel-id="${window.MMRContent.escapeHtml(r.id)}">
            <div class="work-hud">
              <span class="rec-dot">REC</span>
              <span>${String(i + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}</span>
            </div>
            <div class="reel-play-btn" aria-hidden="true">
              <svg viewBox="0 0 24 24"><polygon points="7,5 19,12 7,19" /></svg>
            </div>
            <div>
              <span class="reel-tag" style="margin-bottom:10px;">${window.MMRContent.escapeHtml(r.tag)}</span>
              <div class="reel-tile-title">${window.MMRContent.escapeHtml(r.title)}</div>
              <div class="reel-tile-meta">${window.MMRContent.escapeHtml(r.duration || "00:25")} · 9:16</div>
            </div>
          </button>
        `
      )
      .join("");

    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      filtersEl.querySelectorAll(".filter-btn").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.filter === activeFilter));
      });
      gridEl.querySelectorAll(".work-card").forEach((card) => {
        const show = activeFilter === "all" || card.dataset.category === activeFilter;
        card.classList.toggle("is-hidden", !show);
      });
    });

    gridEl.addEventListener("click", (e) => {
      const card = e.target.closest("[data-reel-id]");
      if (!card) return;
      const reel = visible.find((r) => r.id === card.dataset.reelId);
      if (reel) openModal(reel);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const closeBtn = document.getElementById("modal-close");
    const dialog = document.getElementById("reel-modal");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (dialog) {
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) closeModal();
      });
    }
  });

  document.addEventListener("mmr:hydrated", (e) => {
    allReels = (e.detail && e.detail.reels) || [];
    initCarousel(allReels);
    initWorkPage(allReels);
  });
})();
