/* ==========================================================================
   MakeMyReel — Content Loader & Hydration (Offline + HTTP Safe)
   ========================================================================== */

(function () {
  const DEFAULT_CONTENT = {
    reels: [
      {
        id: "demo",
        tag: "Brand film",
        category: "brand",
        title: "Demo",
        blurb: "Quick brand showcase cut vertical for fast feed retention.",
        duration: "00:24",
        accent: "#e0592c",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "drift-jam",
        tag: "Event",
        category: "event",
        title: "Drift jam",
        blurb: "High-energy automotive & music meetup edited on-site before wrap.",
        duration: "00:32",
        accent: "#d94f24",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "marathon-brands",
        tag: "Event",
        category: "event",
        title: "Marathon Brands",
        blurb: "Morning run community highlights delivered the same morning.",
        duration: "00:29",
        accent: "#c84920",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "brand-cover",
        tag: "Event",
        category: "event",
        title: "Brand cover",
        blurb: "Pop-up launch recap with crowd reactions and founder soundbites.",
        duration: "00:27",
        accent: "#e0592c",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "cafe-opening",
        tag: "Brand film",
        category: "brand",
        title: "Cafe opening",
        blurb: "Pour-over closeups, ambiance pans, and opening-day buzz.",
        duration: "00:21",
        accent: "#b9421d",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "varmala-moment",
        tag: "Wedding",
        category: "wedding",
        title: "Varmala moment",
        blurb: "Couple entry and varmala highlight sent before the reception ended.",
        duration: "00:35",
        accent: "#e0592c",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "birthday-night",
        tag: "Event",
        category: "event",
        title: "Birthday night",
        blurb: "Candles, toast, and dance floor cuts synced to the party track.",
        duration: "00:26",
        accent: "#d94f24",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "saree-drop",
        tag: "Brand film",
        category: "brand",
        title: "Saree drop",
        blurb: "Festive collection lookbook filmed in natural Surat daylight.",
        duration: "00:19",
        accent: "#c84920",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "new-car-delivery",
        tag: "Event",
        category: "event",
        title: "New car delivery",
        blurb: "Showroom reveal, keys handover, and family reaction in 9:16.",
        duration: "00:22",
        accent: "#e0592c",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      },
      {
        id: "mehendi-evening",
        tag: "Wedding",
        category: "wedding",
        title: "Mehendi evening",
        blurb: "Bright floral decor, dhol beats, and candid family performances.",
        duration: "00:31",
        accent: "#b9421d",
        instagram: "https://www.instagram.com/makemyreel_/",
        visible: true
      }
    ],
    packages: [
      {
        id: "quick-reel",
        name: "Quick reel",
        price: "₹2,499",
        summary: "One moment, one great reel.",
        featured: false,
        features: ["Up to 1.5 hours", "1 edited reel", "One revision"]
      },
      {
        id: "event-pack",
        name: "Event pack",
        price: "₹7,999",
        summary: "Most booked for parties and functions.",
        featured: true,
        badge: "MOST BOOKED",
        features: ["Up to 5 hours", "5 edited reels", "Same-day delivery"]
      },
      {
        id: "wedding-all",
        name: "Wedding all package",
        price: "₹24,999",
        summary: "Full-day coverage of one function.",
        featured: false,
        features: ["Up to 8 hours", "10 edited reels", "A highlight reel"]
      }
    ],
    faq: [
      {
        id: "outside-surat",
        question: "Do you shoot outside Surat?",
        answer:
          "Yes. We are based in Surat and travel across Gujarat — including Ahmedabad, Vadodara, Navsari, Valsad, Bharuch, and Vapi. Travel charges are quoted upfront before you confirm."
      },
      {
        id: "with-photographer",
        question: "Can you work alongside our wedding photographer?",
        answer:
          "Yes. We stay out of the main crew's frame and focus on quick, vertical moments made for social media."
      },
      {
        id: "how-fast",
        question: "How fast do I get the reel?",
        answer:
          "Same day. Short shoots usually get their reels before we leave the venue. For longer functions we send reels in batches so you can post while the event is still going."
      },
      {
        id: "how-to-book",
        question: "How do I book?",
        answer:
          "Fill out the booking form or DM @makemyreel_ on Instagram with your date, venue, and occasion. An advance locks your slot, and the balance is due on shoot day."
      }
    ],
    contact: {
      instagram: "makemyreel_",
      instagramUrl: "https://www.instagram.com/makemyreel_/",
      location: "Surat, Gujarat"
    }
  };

  let cachedPromise = null;

  function loadContent() {
    if (cachedPromise) return cachedPromise;
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (!isHttp) {
      cachedPromise = Promise.resolve(DEFAULT_CONTENT);
      return cachedPromise;
    }

    cachedPromise = fetch("data/content.json", { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : DEFAULT_CONTENT))
      .catch(() => DEFAULT_CONTENT);
    return cachedPromise;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderPackages(packages) {
    const grid = document.getElementById("packages-grid");
    if (!grid) return;

    grid.innerHTML = packages
      .map((pkg) => {
        const featuredClass = pkg.featured ? " is-featured" : "";
        const btnClass = pkg.featured ? "btn-primary" : "btn-ghost";
        const badge = pkg.badge ? `<span class="pkg-badge">${escapeHtml(pkg.badge)}</span>` : "";
        const items = (pkg.features || [])
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join("");

        return `
          <article class="pkg-card${featuredClass}" data-tilt="7">
            <div class="pkg-top">
              <span class="pkg-name">${escapeHtml(pkg.name)}</span>
              ${badge}
            </div>
            <div class="pkg-price">${escapeHtml(pkg.price)}</div>
            <p class="pkg-summary">${escapeHtml(pkg.summary)}</p>
            <ul class="pkg-features">${items}</ul>
            <a class="btn ${btnClass}" href="book.html?package=${encodeURIComponent(pkg.id)}">Choose ${escapeHtml(pkg.name)}</a>
          </article>
        `;
      })
      .join("");
  }

  function renderFaq(faqs) {
    const list = document.getElementById("faq-list");
    if (!list) return;

    list.innerHTML = faqs
      .map(
        (item, idx) => `
          <div class="faq-item">
            <button class="faq-q" type="button" aria-expanded="false" aria-controls="faq-a-${idx}">
              <span>${escapeHtml(item.question)}</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-a" id="faq-a-${idx}" hidden>
              ${escapeHtml(item.answer)}
            </div>
          </div>
        `
      )
      .join("");
  }

  function hydrateBookingSelects(packages) {
    const pkgSelect = document.querySelector('select[name="package"]');
    const occSelect = document.querySelector('select[name="occasion"]');
    const params = new URLSearchParams(window.location.search);

    if (pkgSelect) {
      pkgSelect.innerHTML =
        `<option value="">Select</option>` +
        packages
          .map(
            (pkg) =>
              `<option value="${escapeHtml(pkg.id)}">${escapeHtml(pkg.name)} (${escapeHtml(pkg.price)})</option>`
          )
          .join("");

      const prePkg = params.get("package");
      if (prePkg) pkgSelect.value = prePkg;
    }

    if (occSelect) {
      const preOcc = params.get("occasion");
      if (preOcc) occSelect.value = preOcc;
    }
  }

  function hydrateContact(contact) {
    if (!contact) return;
    document.querySelectorAll("[data-ig-link]").forEach((el) => {
      if (contact.instagramUrl) el.setAttribute("href", contact.instagramUrl);
    });
  }

  window.MMRContent = {
    load: loadContent,
    escapeHtml
  };

  document.addEventListener("DOMContentLoaded", () => {
    loadContent().then((data) => {
      renderPackages(data.packages || []);
      renderFaq(data.faq || []);
      hydrateBookingSelects(data.packages || []);
      hydrateContact(data.contact);
      document.dispatchEvent(new CustomEvent("mmr:hydrated", { detail: data }));
    });
  });
})();
