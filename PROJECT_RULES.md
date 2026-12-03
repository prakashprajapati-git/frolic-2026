# FROLIC — Master 1:1 Visual Clone & Build Spec

## 1. Visual Fidelity Rule (CRITICAL)
- Build FROLIC as a **1:1 visual match** to SPIRIT using `_ref/spirit-html/index.html` as the exact structural/layout blueprint and `src/spirit.css` as the loaded stylesheet.
- Reuse SPIRIT's exact `clamp(...)` responsive sizing, section structure, SVG clip-paths (`#spirit-footer-panel`), custom classes (`font-display`, `font-condensed`, `font-helvetica`, `wordmark`, `bg-arena-field`, `text-arena-cream`, `text-arena-red`, `ease-field`, `animate-marquee`), and color palette (`#0C0908`, `#050303`, `#170F0D`, `#FBEEE0`, `#FFECD8`, `#F5F1EA`, `#DB1F17`, `#E0341F`).
- **Asset Paths:** Reference copied UI SVGs with a leading slash (`/assets/images/rule.svg`, `/assets/images/rule-long.svg`, `/assets/images/asterisk.svg`, `/assets/images/contours.svg`, `/assets/images/instagram.svg`, `/assets/images/youtube.svg`, `/assets/images/countdown-lip.png`) so they work on nested routes.
- **ONLY change:**
  1. Event branding: `SPIRIT` / `IIT Guwahati` -> `FROLIC` (Annual 3-Day Inter-Branch Sports Festival). Replace the hero `SPIRIT 2026` SVG wordmark with a crisp monumental `FROLIC` display wordmark matching the exact scale (`clamp(313px, 74.3879vw, 1519px)`).
  2. Photos, posters, and videos: Never hotlink `spiritiitg.in` URLs or copy IITG photos/mascots/logos. Use clean styled dark/editorial placeholders or `/images/...` paths ready for FROLIC media.
  3. Inter-branch structure & dynamic pages: Tailor content to FROLIC's 7 branches, Boys/Girls categories, 3-Day Schedule, Live Leaderboard, and Admin Panel—styled using SPIRIT's exact visual components.

## 2. FROLIC Domain Rules
- **7 Branches:** CSE, ME, CE, EEE, ECE, BCA, MCA.
- **Sports & Gender Categories (Boys and Girls NEVER play against each other):**
  - **Both Boys & Girls (separate competitions/points):** Chess, Volleyball, Basketball, Tug of War, Badminton.
  - **Other Sports:** Football, Cricket, Table Tennis, Shot Put (plus configurable sports in `src/data/sports.js`).
- **Duration:** 3 Days (`Day 1`, `Day 2`, `Day 3`).
- **Cut completely:** Contingent registration, accommodation, payment portals, and external college onboarding.

## 3. Tech Stack & Routes
- React + Vite + Tailwind CSS v4 + `src/spirit.css` + `react-router-dom` + `gsap` + `lenis` + `lucide-react` + `react-hot-toast` + `@supabase/supabase-js`.
- **Public Routes:** `/`, `/events`, `/schedule`, `/leaderboard`, `/teams`, `/gallery`, `/posters`, `/sponsors`, `/about`, `/faq`
- **Admin Routes:** `/admin/login`, `/admin`
- Build ONLY the files requested in each prompt. Never overwrite `vite.config.js`, `index.html`, or `src/spirit.css`.