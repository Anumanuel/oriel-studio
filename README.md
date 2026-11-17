# Oriel — Architecture & Build Studio (5-page demo)

A static, no-build demo site for **Oriel**, a fictional architecture & design-build studio
from Lisbon (with studios in Zürich and Dubai). Tagline: *Architecture shaped by light.*

**Live demo:** https://anumanuel.github.io/oriel-studio/

> Signature idea — **"You are the sun."** The home hero is a cantilevered villa built from
> ~26 000 WebGL particles. Every particle carries the normal of the surface it belongs to,
> so the pointer acts as the sun and light rakes across the façades. Scrolling dissolves the
> house into rising embers.

| Page | Signature moment |
| --- | --- |
| `index.html` — Home | WebGL particle villa lit by the cursor · scroll-lit intro statement · pinned horizontal disciplines · counters + SVG rings · process path with a travelling sun (MotionPath) · WebGL RGB-shift hover · draggable testimonials · mouse-following gradient mesh |
| `about.html` — Studio | 4 parallax depth layers (scroll + pointer) · timeline drawn on scroll with counting years · 3D tilt + glare value cards with living SVG illustrations · team grid (greyscale → colour, drifting portraits) · promises that **MorphSVG** the shape |
| `services.html` — Services | self-drawing axonometric line drawing with a sun crossing its arc · sticky stacking service cards · Residential/Commercial pricing toggle with animated numbers + spinning gradient border · jQuery FAQ |
| `work.html` — Work | jQuery filter state + **GSAP Flip** re-layout · WebGL hover distortion · full-screen case studies (clip-path expand from the card, draggable gallery, concept/built comparison slider, Esc to close, deep links like `work.html#kiln-house`) · "next project" teaser |
| `contact.html` — Contact | interactive dotted regional SVG map with pulsing pins, flowing arcs and tooltips · floating-label form with live jQuery validation, budget slider and animated success state · live "open now" studio hours |

---

## 1. Run it locally

ES modules and the import map need a real web server (opening the file directly won't work).

```bash
# any of these, from the project folder
npx serve .                 # → http://localhost:3000
python -m http.server 8000  # → http://localhost:8000
```

No `npm install` is needed: every library loads from a version-pinned CDN.

## 2. Deploy

The folder **is** the site. There is no build step.

- **Vercel:** `npx vercel` in the folder (framework preset: *Other*, no build command, output directory `.`), or drag the folder into vercel.com/new.
- **Netlify:** drag the folder onto app.netlify.com/drop, or `npx netlify deploy --dir . --prod`.
- **GitHub Pages** (current live demo): Settings → Pages → *Deploy from a branch* → `main` / root.
  Every asset path is relative, so the site also works from a `/<repo>/` subfolder.

Each page's `<link rel="canonical">`, `og:url` and `og:image` tags currently point at
`https://anumanuel.github.io/oriel-studio/`. If you move the site to another domain, replace that URL.

## 3. Structure

```
index.html  about.html  services.html  work.html  contact.html
assets/
  css/  base.css (tokens + reset) · layout.css (header, menu, footer) · components.css
        animations.css (keyframes + pre-animation states) · pages/*.css
  js/   main.js (boot) · modules/ preloader · smooth-scroll · cursor · nav · transitions
        reveal · magnetic · marquee · footer · accordion
        webgl/ hero-scene.js · image-distort.js
        pages/ home · about · services · work · contact
  svg/  logo.svg · favicon.svg · sun.svg · map-dots.svg
  img/  og-cover.jpg
```

The header, overlay menu and footer markup is written into every HTML file (not injected by JS).
Only `aria-current="page"` and the transition label differ per page.

## 4. Customise

### Colours (5 tokens)
Edit the top of `assets/css/base.css`:

| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | `#141210` | dark base, text on light |
| `--bone` | `#EFECE6` | light base, text on dark |
| `--kiln` | `#D4532A` | accent: large type, UI fills (put **ink** text on it, for AA contrast) |
| `--sand` | `#C9BBA5` | subtle secondary: lines, glows |
| `--stone` | `#6B665E` | muted text on bone (4.5 : 1) |

Keep the `--*-rgb` triplets in sync; they power the translucent variants. The WebGL hero has
its own copies of these colours near the top of `createHeroScene()` in `assets/js/webgl/hero-scene.js`.

### Fonts
Display **Clash Display** and body **Satoshi** (Fontshare), plus **Instrument Serif** italic
(Google Fonts) for single accent words. To change them, swap the `<link>` tags in each page's
`<head>` and the `--font-display / --font-body / --font-serif` tokens in `base.css`.
Load Fontshare families with **one link per family**: a combined request only returns the first.

### Content
- Copy lives in the HTML files.
- Work page case-study content (challenge, solution, results, gallery IDs) is in the
  `PROJECTS` array at the top of `assets/js/pages/work.js`. Card markup is in `work.html`.
- The logo is inline SVG (stroke paths) in each page's header and preloader, plus `assets/svg/logo.svg`.
- Contact details: search the project for `hello@oriel.studio`, `+351 213 040 118`,
  `351913040118` (WhatsApp) and `Rua da Junqueira`.

### Contact form → real email
The form works without a backend (demo mode simulates sending). To go live:

- **Formspree:** create a form, then set `data-endpoint="https://formspree.io/f/XXXX"` on
  `<form id="enquiry">` in `contact.html`. The script POSTs `FormData` with
  `Accept: application/json` and shows the success state on a `2xx` response.
- **EmailJS:** replace the `send()` function in `assets/js/pages/contact.js` with
  `emailjs.sendForm(serviceId, templateId, form)`.

The newsletter field in the footer validates and confirms but doesn't send; hook it up in
`assets/js/modules/footer.js`.

### Map pins
`assets/svg/map-dots.svg` was generated from Natural Earth land data (Europe → Gulf).
Pin and arc coordinates in `contact.html` use the same projection:

```
x = (lon + 18) × 0.788 × 10        y = (60 − lat) × 10        (viewBox 0 0 615 460)
```

## 5. Motion system

One hand, everywhere:

- **Ease:** `CustomEase "oriel"` = `cubic-bezier(.16, 1, .3, 1)` for reveals; `"orielInOut"` for wipes; `power2` for UI.
- **Durations:** reveals 1.1–1.4 s, staggers 0.03–0.08 s, hovers 0.3–0.45 s.
- **Smooth scroll:** Lenis, driven by `gsap.ticker` and synced to ScrollTrigger (one shared loop).

Opt-in data attributes:

| Attribute | Effect |
| --- | --- |
| `data-split` / `data-split="chars"` | SplitText line (or character) reveal |
| `data-reveal` | fade + rise, batched with stagger |
| `data-reveal-img` | clip-path mask reveal, image scales 1.2 → 1 |
| `data-speed="0.9"` | parallax (1 = normal speed) |
| `data-magnetic="0.3"` | magnetic pull; add `data-magnetic-inner` on a child for depth |
| `data-cursor="View"` | custom cursor grows and shows a label |
| `data-marquee="70"` | infinite marquee (px/s), reacts to scroll velocity and direction |
| `data-distort` + `data-distort-media` | WebGL ripple + RGB-shift hover on the image |
| `data-accordion` | jQuery accordion (`.faq__item[data-open]` starts open) |

## 6. Accessibility, fallbacks and performance

- **Progressive enhancement:** content is only hidden for animation under `html.js`, which a tiny inline
  script adds in `<head>`. If GSAP or a CDN fails, or nothing has booted after 6 s,
  `html.is-static` shows everything immediately. FAQ answers are in the HTML and only collapse once jQuery runs.
- **`prefers-reduced-motion`:** no preloader, transitions, smooth scroll, parallax or big reveals.
  The WebGL villa renders as one static, fully built frame.
- **Accessibility:** one `<h1>` per page, landmarks, skip link, visible `:focus-visible` rings, a
  keyboard-operable menu (focus trap + Esc), accordion, sliders (arrow keys), case-study dialog
  (focus trap + Esc) and map pins (Tab + Enter), plus live regions for the filter, form and slider.
- **Custom cursor:** fine pointers only; disabled on touch devices.
- **Performance:**
  - Only `transform`/`opacity` are animated; clip-path is used sparingly.
  - WebGL pixel ratio is capped at 2 (1.5 on mobile), and the scene uses ~11k particles on mobile instead of ~26k.
  - Rendering pauses off-screen and in hidden tabs, and GPU resources are disposed on page leave.
  - The GSAP plugins and Lenis load as one combined, pinned jsDelivr file.
  - Menu preview images are only fetched when the menu first opens.

## 7. Libraries (pinned)

| Library | Version | Source |
| --- | --- | --- |
| GSAP + ScrollTrigger, SplitText, DrawSVG, MorphSVG, MotionPath, Flip, Draggable, Inertia, CustomEase | 3.13.0 | jsDelivr (combined) |
| Lenis | 1.3.4 | jsDelivr |
| Three.js | 0.170.0 | jsDelivr via import map |
| jQuery | 3.7.1 | jsDelivr |

## 8. Placeholder images (swap for real photography)

All photos are from [Lorem Picsum](https://picsum.photos). They use `/id/<n>/<w>/<h>` URLs rather
than `/seed/<word>/` because seeds return random subjects (coffee cups, dogs). Each ID below was
picked by hand from the full catalogue for architectural, interior or landscape content. Replace
the URL with your own image at the same aspect ratio; `width`/`height` attributes are already set.

| Picsum ID | Subject | Used in |
| --- | --- | --- |
| 947 | Whitewashed house with domed tower | Home intro pill · Casa Alva (home + work + case) · menu preview |
| 954 | White stair behind a narrow window | Home intro pill · Studio hero · Services: Architecture · menu preview · gallery |
| 893 | Wave-like façade (b&w) | Home: Architecture card · menu preview · gallery |
| 625 | Sunlit dining room | Home: Interiors card · galleries |
| 1076 | Timber façade corner | Home: Design & Build card · Services: Design & Build · Holzwerk Campus |
| 1057 | Pine coast at dusk | Home: Landscape card · Work: next-project teaser |
| 508 | White vaulted nave | Home: Restoration card · Services: Restoration · gallery |
| 942 | Sculptural white wall on black | Meridian Pavilion (home + work + case) |
| 546 | Warm vaulted cloister | Claustro Hotel (home + work + case) |
| 1081 | White curved balconies | Terraços do Tejo (home + work + case) · menu preview |
| 949 | Spiral atrium under a dome | Studio hero · Biblioteca Espiral · menu preview |
| 679 | Spiral stair (round crop) | Studio hero · gallery |
| 1018 | Green cliffs and road | Studio timeline 2012 · Services: Landscape |
| 1036 | Alpine valley in snow | Studio timeline 2018 |
| 1027 · 91 · 832 · 1005 | Portraits | Studio team: Inês Calado · Tomás Reis · Mei Okada · Jonas Albrecht |
| 305 | Balcony table with flowers | Services: Interiors · galleries |
| 775 | Light shafts in a brick interior | Kiln House |
| 618 | Glass lattice roof | Mercado da Luz · gallery |
| 1031 | Dark glass tower | Atlas Exchange |
| 1068 · 682 · 952 · 621 · 616 · 953 · 1059 · 887 · 240 · 153 · 378 · 445 · 1048 · 1054 · 263 · 311 · 192 · 620 · 834 · 972 | Architectural details | Case-study galleries (`work.js`) |

Generated assets (not placeholders): `assets/img/og-cover.jpg` (share image), `assets/svg/*`
(logo, favicon, sun mark, dotted map) and the WebGL hero.

## 9. Content notes

Oriel, its people, clients, testimonials, projects and figures are all fictional demo content.
Social links point to the platforms' home pages.

---

Designed & developed by [Anush K R](https://anush-kr.vercel.app/).
