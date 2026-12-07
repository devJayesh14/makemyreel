# MakeMyReel — Static HTML / CSS / JS Codebase

Clean, dependency-free HTML5, CSS3, and vanilla JavaScript codebase modeled after **MakeMyReel** (`makemyreel.co.in`).

## Project Structure

```text
makemyreel/
├── index.html                    # Landing page (Hero, 3D Carousel, Camera Scroll, Tabs, Spool, Packages, FAQ, Call Sheet CTA)
├── about.html                    # Agency overview & coverage details
├── work.html                     # Filterable 9:16 portfolio grid + preview modal
├── creators.html                 # Creator requirements & application form
├── book.html                     # Shoot booking form (supports ?package= and ?occasion= query params)
├── css/
│   └── styles.css                # Complete dark terracotta design system & responsive layouts
├── js/
│   ├── content.js                # Loads data/content.json (with offline fallback) & hydrates packages/FAQ/selects
│   ├── site.js                   # Mobile menu, scroll reveals, 3D tilt, service tabs, FAQ accordion & form handling
│   ├── reels.js                  # 3D curved horizontal carousel, /work category filters & <dialog> reel preview modal
│   └── scenes.js                 # Dependency-free HTML5 Canvas scenes (hero phone, scroll camera, film spool, spotlight beam)
├── data/
│   └── content.json              # Editable reels, packages, FAQ, and contact configuration
└── assets/
    ├── makemyreel-logo.svg       # Circular terracotta clapperboard emblem
    └── makemyreel-logo-square.svg# Square favicon mark
```

## Running Locally

You can open `index.html` directly in any modern browser, or serve the folder with any static server:

```bash
npx serve .
# or
python -m http.server 8080
```
