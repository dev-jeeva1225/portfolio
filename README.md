# Jeevan Allu, portfolio

React 19, TypeScript, Vite, Tailwind CSS v4 and Motion. Static output, no backend.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs to dist/
```

## Edit content

All text lives in `src/content.ts`. The hero animation is `src/MappingGrid.tsx`.
Replace `public/resume.pdf` to update the resume download.

## Deploy (free)

**Vercel:** push this folder to a GitHub repo, then import it at vercel.com/new.
Vercel detects Vite; build command `npm run build`, output `dist`.

**Netlify:** same flow, or drag the `dist/` folder onto app.netlify.com/drop.

**GitHub Pages:** name the repo `JeevanAllu.github.io`, build, and publish `dist/`
(for example with the `actions/deploy-pages` workflow). Asset paths are relative,
so it also works from a project subpath.

## Add it to LinkedIn

1. Profile, then "Add profile section", then "Featured", then "Add a link": paste your site URL.
2. Edit intro, then "Website" (under Contact info): add the same URL.
