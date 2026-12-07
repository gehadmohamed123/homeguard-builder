# HomeGuard Bundle Builder

React prototype of a multi-step security-system builder with a live review panel.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Features

- 4-step accordion, data-driven from `src/data/products.json`
- Per-variant quantities; the card stepper edits the selected variant
- Review panel synced with the cards; total and savings recalculate live
- "Save my system for later" stores the configuration in localStorage and restores it on reload
- Responsive: desktop, tablet and mobile layouts

## Decisions and tradeoffs

- The design shows Wyze Cam Pan v3 x2 at $47.98 in the review panel, but the card price is $34.98 each. I calculate from the card price, so the total differs from the Figma total.
- The tablet design labels the first Next button "Next: Choose your sensors", but the following step is the plan, so the button says "Next: Choose your plan".
- Chip thumbnails and product images are exported from Figma.

## Not finished

- Steps 2, 3 and 4 show placeholder content; the task focuses on the cameras step and the review panel.
- No backend (bonus); data comes from a local JSON file.