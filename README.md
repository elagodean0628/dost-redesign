# DOST Homepage Redesign (Audit & Redesign of dost.gov.ph)

Zero-dependency static site: semantic HTML5, mobile-first CSS3, deferred vanilla JS. Deployed on Vercel.

## Structure
```
dost-redesign/
├── index.html            (critical CSS inlined in <style>, JSON-LD, canonical, Open Graph)
├── styles.css            (identical copy of the inlined <style> block)
├── script.js             (deferred; clock and scroll-spy start on idle)
├── vercel.json           (security headers, cache, llms.txt / ard.json content types)
├── llms.txt
├── .well-known/ard.json
├── assets/               (lab, lab-207w, field, weather, setup, s4cp as .webp, quality 75)
└── scripts/optimize-images.mjs
```

## Run
Open `index.html` in a browser. No build step.

## Features
- Skip link, `:focus-visible` ring, 44x44px touch targets, WCAG 2.2 AA color tokens
- Live Philippine Standard Time (Asia/Manila), width reserved so it never shifts layout
- Accessibility toggle: 112.5% root font size + high contrast (`aria-pressed`)
- Mobile drawer (`aria-expanded`, Escape closes), search toggle
- Live search filter over Quick Services and News with `aria-live="polite"` feedback
- Photos are `.webp` with explicit `width`/`height`; the hero image has a 207w/287w `srcset` and a preload

## Navigation anchors
Home `#main-content`, About DOST `#impact`, Programs `#programs`, Services `#quick-services`, News `#news`, Resources `#resources`.

## Performance
- Critical CSS is inlined in `<style>`; there is no render-blocking stylesheet. Edit `styles.css`, then paste its exact contents into the `<style>` block in `index.html`.
- Only `img.c-a` (hero lab photo) has `fetchpriority="high"`; other images do not compete for bandwidth.

## Security headers (`vercel.json`)
CSP with SHA-256 hashes for the inline `<style>` and the JSON-LD block (no `'unsafe-inline'`), `require-trusted-types-for 'script'`, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, COOP, Permissions-Policy.

If you change the `<style>` block or the JSON-LD block, recompute the hashes and update `vercel.json`:
```
node -e "const c=require('crypto'),f=require('fs').readFileSync('index.html','utf8');for(const m of f.matchAll(/<(style|script type=\"application\/ld\+json\")>([\s\S]*?)<\/(?:style|script)>/g))console.log(m[1],'sha256-'+c.createHash('sha256').update(m[2]).digest('base64'))"
```

## Images
To re-encode from original png/jpg files placed in `assets/`: `npm i -D sharp && node scripts/optimize-images.mjs`

## Notes
- Impact figures are placeholders, not official statistics.
- `llms.txt` and `.well-known/ard.json` describe the page for agents.

## Deploy
`npx vercel --prod`
