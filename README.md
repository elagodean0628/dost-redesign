# DOST Homepage Redesign (Audit & Redesign of dost.gov.ph)

Zero-dependency static site: semantic HTML5, mobile-first CSS3, deferred vanilla JS.

## Structure
```
dost-redesign/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## Run
Open `index.html` in a browser. No build step, no network requests (system font stack, inline SVG only).

## Features
- Skip link, `:focus-visible` ring, 44x44px touch targets, WCAG 2.2 AA color tokens
- Live Philippine Standard Time (Asia/Manila)
- Accessibility toggle: 112.5% root font size + high contrast (`aria-pressed`)
- Mobile drawer (`aria-expanded`, Escape closes), search toggle
- Live search filter over Quick Services and News with `aria-live="polite"` feedback
- Imagery is lightweight inline SVG (16:9, explicit width/height, zero CLS)

## Notes
- Nav anchors: Home `#main-content`, About DOST `#impact`, Programs `#programs`, Services `#quick-services`, News `#news`, Resources `#resources`, Opportunities `#footer`.
- Impact figures are placeholders, not official statistics.

## Package
`zip -r dost-redesign.zip dost-redesign/`
