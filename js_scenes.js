/* ==========================================================================
   MakeMyReel — Dependency-Free 3D Projected HTML5 Canvas Scenes
   ========================================================================== */

(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h, dpr };
  }

  function observeVisible(el, onState) {
    if (!("IntersectionObserver" in window)) {
      onState(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        onState(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
  }

  /* --------------------------------------------------------------------------
     1. Hero 3D Phone + Orbiting Vertical Reel Cards + Perspective Grid
     -------------------------------------------------------------------------- */
  function initHeroScene() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let active = true;
    let time = 0;
    let mx = 0;
    let my = 0;

    observeVisible(canvas, (v) => (active = v));

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    canvas.addEventListener("pointerleave", () => {
      mx = 0;
      my = 0;
    });

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function draw() {
      if (active) {
        const { w, h, dpr } = sizeCanvas(canvas);
        ctx.clearRect(0, 0, w, h);

        // Perspective terracotta floor grid
        const horizon = h * 0.68;
        ctx.save();
        ctx.strokeStyle = "rgba(224, 89, 44, 0.2)";
        ctx.lineWidth = 1 * dpr;

        for (let i = -6; i <= 6; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * (w * 0.055), horizon);
          ctx.lineTo(w * 0.5 + i * (w * 0.19), h);
          ctx.stroke();
        }
        for (let r = 0; r <= 5; r++) {
          const p = (r / 5) * (r / 5);
          const y = horizon + p * (h - horizon);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.restore();

        const cx = w * 0.5 + mx * 12 * dpr;
        const cy = h * 0.48 + my * 10 * dpr;

        // Orbiting background reel cards
        const orbitCards = [
          { angle: time * 0.7, tag: "EVENT" },
          { angle: time * 0.7 + 2.1, tag: "WEDDING" },
          { angle: time * 0.7 + 4.2, tag: "BRAND" }
        ];

        const backCards = [];
        const frontCards = [];

        orbitCards.forEach((c) => {
          const ox = Math.cos(c.angle) * (w * 0.27);
          const oz = Math.sin(c.angle);
          const oy = Math.sin(c.angle * 1.3) * (h * 0.04);
          const item = { ...c, ox, oy, oz };
          if (oz < 0) backCards.push(item);
          else frontCards.push(item);
        });

        function drawMiniCard(c) {
          const scale = 0.78 + (c.oz + 1) * 0.14;
          const cw = 64 * dpr * scale;
          const ch = 104 * dpr * scale;
          const x = cx + c.ox - cw / 2;
          const y = cy + c.oy - ch / 2;

          ctx.save();
          ctx.globalAlpha = 0.55 + (c.oz + 1) * 0.2;
          const grad = ctx.createLinearGradient(x, y, x, y + ch);
          grad.addColorStop(0, "rgba(224, 89, 44, 0.34)");
          grad.addColorStop(1, "rgba(20, 14, 11, 0.95)");
          ctx.fillStyle = grad;
          roundRect(x, y, cw, ch, 10 * dpr);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 240, 230, 0.24)";
          ctx.lineWidth = 1.2 * dpr;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = `600 ${Math.round(8 * dpr * scale)}px "JetBrains Mono", monospace`;
          ctx.fillText(c.tag, x + 8 * dpr, y + 18 * dpr);

          // Tiny play triangle
          ctx.beginPath();
          const px = x + cw * 0.5;
          const py = y + ch * 0.54;
          ctx.moveTo(px - 5 * dpr, py - 7 * dpr);
          ctx.lineTo(px + 8 * dpr, py);
          ctx.lineTo(px - 5 * dpr, py + 7 * dpr);
          ctx.closePath();
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.fill();
          ctx.restore();
        }

        backCards.forEach(drawMiniCard);

        // Central 3D tilted smartphone
        const pw = Math.min(w * 0.34, 178 * dpr);
        const ph = pw * 1.92;
        const bob = Math.sin(time * 1.8) * 6 * dpr;

        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.rotate(mx * 0.06);

        // Phone glow
        const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, ph * 0.72);
        glow.addColorStop(0, "rgba(224, 89, 44, 0.38)");
        glow.addColorStop(1, "rgba(224, 89, 44, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(-ph, -ph, ph * 2, ph * 2);

        // Phone body
        const px = -pw / 2;
        const py = -ph / 2;
        const screenGrad = ctx.createLinearGradient(px, py, px, py + ph);
        screenGrad.addColorStop(0, "#3a1b11");
        screenGrad.addColorStop(0.55, "#190e0a");
        screenGrad.addColorStop(1, "#0d0908");
        ctx.fillStyle = screenGrad;
        roundRect(px, py, pw, ph, 22 * dpr);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 240, 230, 0.34)";
        ctx.lineWidth = 2.2 * dpr;
        ctx.stroke();

        // Notch / speaker pill
        ctx.fillStyle = "#090605";
        roundRect(-pw * 0.18, py + 10 * dpr, pw * 0.36, 7 * dpr, 4 * dpr);
        ctx.fill();

        // Animated waveform circle inside phone
        const pulse = 1 + Math.sin(time * 3) * 0.08;
        ctx.beginPath();
        ctx.arc(0, -10 * dpr, 28 * dpr * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(224, 89, 44, 0.85)";
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-7 * dpr, -20 * dpr);
        ctx.lineTo(12 * dpr, -10 * dpr);
        ctx.lineTo(-7 * dpr, 0);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        // Phone overlay captions
        ctx.fillStyle = "#f5efea";
        ctx.font = `600 ${Math.round(13 * dpr)}px "Inter Tight", sans-serif`;
        ctx.fillText("Garba night", px + 14 * dpr, py + ph - 38 * dpr);

        ctx.fillStyle = "#e0592c";
        ctx.font = `500 ${Math.round(10 * dpr)}px "JetBrains Mono", monospace`;
        ctx.fillText("@makemyreel_", px + 14 * dpr, py + ph - 20 * dpr);

        ctx.restore();

        frontCards.forEach(drawMiniCard);

        if (!reducedMotion) time += 0.018;
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* --------------------------------------------------------------------------
     2. Scroll-Driven Exploded Camera + Aperture Focus
     -------------------------------------------------------------------------- */
  function initCameraScene() {
    const section = document.getElementById("camera");
    const canvas = document.getElementById("camera-canvas");
    const fill = document.getElementById("camera-progress-fill");
    const stages = Array.from(document.querySelectorAll("[data-cam-stage]"));
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");

    let active = true;
    let progress = 0;
    observeVisible(section, (v) => (active = v));

    function updateProgress() {
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      progress = Math.max(0, Math.min(1, -rect.top / total));

      if (fill) fill.style.height = `${Math.round(progress * 100)}%`;

      const stageIdx = progress < 0.38 ? 0 : progress < 0.74 ? 1 : 2;
      stages.forEach((el, idx) => {
        el.classList.toggle("is-active", idx === stageIdx);
      });
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    function draw() {
      if (active) {
        const { w, h, dpr } = sizeCanvas(canvas);
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const zoom = 1 + Math.max(0, progress - 0.72) * 3.4;
        const explode = Math.max(0, 1 - progress * 2.1);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(zoom, zoom);

        // Camera body (warm off-white rounded chassis)
        const bw = 200 * dpr;
        const bh = 128 * dpr;
        const bodyShiftX = -explode * 68 * dpr;

        ctx.save();
        ctx.translate(bodyShiftX, 0);

        // Top viewfinder & shutter dial
        ctx.fillStyle = "#191513";
        ctx.beginPath();
        ctx.roundRect(-bw * 0.16, -bh * 0.66 - explode * 26 * dpr, bw * 0.34, bh * 0.18, 6 * dpr);
        ctx.fill();

        ctx.fillStyle = "#e0592c";
        ctx.beginPath();
        ctx.roundRect(bw * 0.25, -bh * 0.58 - explode * 22 * dpr, bw * 0.13, bh * 0.1, 3 * dpr);
        ctx.fill();

        // Main chassis
        const bodyGrad = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
        bodyGrad.addColorStop(0, "#ede6df");
        bodyGrad.addColorStop(1, "#bfb5ac");
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 22 * dpr);
        ctx.fill();

        // Terracotta badge on corner
        ctx.beginPath();
        ctx.arc(-bw * 0.33, -bh * 0.24, 14 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "#c84920";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.round(5.5 * dpr)}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("MMR", -bw * 0.33, -bh * 0.22);
        ctx.restore();

        // Exploded lens rings
        const ringOffsets = [
          { x: -explode * 16 * dpr, r: 58 * dpr, color: "#9c948c" },
          { x: explode * 28 * dpr, r: 62 * dpr, color: "#1c1816" },
          { x: explode * 76 * dpr, r: 66 * dpr, color: "#2d2623" },
          { x: explode * 124 * dpr, r: 70 * dpr, color: "#b9421d" }
        ];

        ringOffsets.forEach((ring, idx) => {
          ctx.save();
          ctx.translate(ring.x, 0);
          ctx.beginPath();
          ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
          ctx.fillStyle = ring.color;
          ctx.fill();
          ctx.lineWidth = 2 * dpr;
          ctx.strokeStyle = idx === 3 ? "#e0592c" : "rgba(255,255,255,0.16)";
          ctx.stroke();
          ctx.restore();
        });

        // Inner dark optical glass + iris blades (opens as user scrolls)
        const glassX = explode * 124 * dpr;
        ctx.save();
        ctx.translate(glassX, 0);

        ctx.beginPath();
        ctx.arc(0, 0, 56 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = "#0e0a08";
        ctx.fill();

        // Iris blades
        const apertureOpen = Math.min(1, Math.max(0.18, progress * 1.35));
        const bladeCount = 8;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 52 * dpr, 0, Math.PI * 2);
        ctx.clip();

        for (let i = 0; i < bladeCount; i++) {
          const a = (i / bladeCount) * Math.PI * 2 + progress * 0.6;
          ctx.save();
          ctx.rotate(a);
          ctx.fillStyle = i % 2 === 0 ? "#1f1815" : "#2b1b15";
          ctx.fillRect(10 * dpr * apertureOpen, -56 * dpr, 60 * dpr, 58 * dpr);
          ctx.restore();
        }

        // Center aperture glow
        ctx.beginPath();
        ctx.arc(0, 0, 14 * dpr + apertureOpen * 16 * dpr, 0, Math.PI * 2);
        const irisGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32 * dpr);
        irisGlow.addColorStop(0, "rgba(245, 239, 234, 0.85)");
        irisGlow.addColorStop(1, "rgba(224, 89, 44, 0.15)");
        ctx.fillStyle = irisGlow;
        ctx.fill();
        ctx.restore();

        // Lens barrel markings
        ctx.fillStyle = "rgba(245, 239, 234, 0.8)";
        ctx.font = `600 ${Math.round(6.5 * dpr)}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.fillText("MAKEMYREEL · 24MM", 0, -44 * dpr);
        ctx.fillText("F/1.4 · SURAT", 0, 49 * dpr);

        ctx.restore();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* --------------------------------------------------------------------------
     3. Rotating Terracotta Film Reel Spool + Undulating Filmstrip
     -------------------------------------------------------------------------- */
  function initSpoolScene() {
    const canvas = document.getElementById("spool-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let active = true;
    let angle = 0;
    observeVisible(canvas, (v) => (active = v));

    const frames = ["MAKEMYREEL", "EVENT", "WEDDING", "BRAND FILM"];

    function draw() {
      if (active) {
        const { w, h, dpr } = sizeCanvas(canvas);
        ctx.clearRect(0, 0, w, h);

        // Undulating filmstrip exiting the spool
        const startX = w * 0.36;
        const baseY = h * 0.62;
        const segments = 34;
        const stripW = (w * 0.66) / segments;

        for (let i = 0; i < segments; i++) {
          const x = startX + i * stripW;
          const wave = Math.sin(i * 0.24 - angle * 2.1) * (h * 0.14);
          const y = baseY + wave - i * (h * 0.004);
          const fh = 58 * dpr;

          ctx.fillStyle = "#181210";
          ctx.fillRect(x, y - fh / 2, stripW + 1, fh);

          // Sprocket holes
          ctx.fillStyle = "#f5efea";
          ctx.fillRect(x + 2, y - fh / 2 + 4 * dpr, stripW * 0.5, 4 * dpr);
          ctx.fillRect(x + 2, y + fh / 2 - 8 * dpr, stripW * 0.5, 4 * dpr);

          // Colored frame tiles every 6 segments
          if (i % 6 === 1) {
            const label = frames[Math.floor(i / 6) % frames.length];
            const isOrange = Math.floor(i / 6) % 2 === 1;
            ctx.fillStyle = isOrange ? "#c84920" : "#efe8e2";
            ctx.fillRect(x, y - fh * 0.28, stripW * 5, fh * 0.56);

            ctx.fillStyle = isOrange ? "#ffffff" : "#15110f";
            ctx.font = `700 ${Math.round(7.5 * dpr)}px "JetBrains Mono", monospace`;
            ctx.fillText(label, x + 6 * dpr, y + 3 * dpr);
          }
        }

        // Terracotta Reel Spool on the left
        const sx = w * 0.34;
        const sy = h * 0.48;
        const sr = Math.min(w, h) * 0.27;

        ctx.save();
        ctx.translate(sx, sy);

        // Back flange shadow
        ctx.beginPath();
        ctx.ellipse(16 * dpr, 0, sr * 0.82, sr, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#6c230d";
        ctx.fill();

        // Front flange
        ctx.save();
        ctx.scale(0.84, 1);
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        const spoolGrad = ctx.createRadialGradient(-sr * 0.3, -sr * 0.3, 10, 0, 0, sr);
        spoolGrad.addColorStop(0, "#e0592c");
        spoolGrad.addColorStop(1, "#9a3313");
        ctx.fillStyle = spoolGrad;
        ctx.fill();

        // 5 cutout holes
        ctx.globalCompositeOperation = "destination-out";
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * sr * 0.54, Math.sin(a) * sr * 0.54, sr * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";

        // Metallic center hub
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = "#bdb5ae";
        ctx.fill();

        ctx.restore();
        ctx.restore();

        if (!reducedMotion) angle += 0.014;
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* --------------------------------------------------------------------------
     4. Spotlight Beam & Drifting Dust Motes (Final CTA)
     -------------------------------------------------------------------------- */
  function initBeamScene() {
    const canvas = document.getElementById("beam-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let active = true;
    observeVisible(canvas, (v) => (active = v));

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: -0.0002 - Math.random() * 0.0004,
      a: 0.2 + Math.random() * 0.55
    }));

    function draw() {
      if (active) {
        const { w, h, dpr } = sizeCanvas(canvas);
        ctx.clearRect(0, 0, w, h);

        // Diagonal warm spotlight cone
        const grad = ctx.createLinearGradient(w * 0.85, 0, w * 0.25, h);
        grad.addColorStop(0, "rgba(224, 89, 44, 0.24)");
        grad.addColorStop(1, "rgba(224, 89, 44, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(w * 0.72, 0);
        ctx.lineTo(w, 0);
        ctx.lineTo(w * 0.45, h);
        ctx.lineTo(w * 0.05, h);
        ctx.closePath();
        ctx.fill();

        // Floating dust particles
        motes.forEach((m) => {
          if (!reducedMotion) {
            m.x = (m.x + m.vx + 1) % 1;
            m.y = (m.y + m.vy + 1) % 1;
          }
          ctx.beginPath();
          ctx.arc(m.x * w, m.y * h, m.r * dpr, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 240, 230, ${m.a})`;
          ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeroScene();
    initCameraScene();
    initSpoolScene();
    initBeamScene();
  });
})();
