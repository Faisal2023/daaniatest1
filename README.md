# Landing page update — apply instructions

## 1. Delete the old landing page files (the "garbage")
From the repo root:

```
rm -rf landingpage
rm -rf public/landingpage
```

## 2. Copy these files into your repo, same paths
- `app/lib/slideshow.client.js`  (new)
- `app/routes/_index.tsx`        (replaces existing)
- `app/styles/landingpage.css`   (replaces existing)
- `app/entry.server.tsx`         (replaces existing)
- `package.json`                 (merge — only `dependencies` changed:
  added `gsap`, `three`, `tweakpane`)

## 3. Install and build
```
npm install
npm run build      # or: npx react-router build
```

Both the client and server (SSR) builds were verified clean in a sandbox
copy of your repo: `tsc --noEmit` passes, `eslint` passes with zero errors,
and both `vite build` and the SSR build completed with no errors.

## What changed and why

**Root cause of "still not working" last time:** Hydrogen enforces a strict
Content-Security-Policy by default. The previous fix loaded Three.js/GSAP
from `esm.sh` and `cdn.jsdelivr.net` at runtime — CSP silently blocks
scripts from domains that aren't explicitly allowed, so none of that code
ever actually ran in the browser.

**This version avoids that class of problem entirely:**
- `three`, `tweakpane`, and `gsap` (+ `ScrambleTextPlugin`) are now real
  npm dependencies, bundled into your own JS by Vite. No CDN script tags,
  no CSP `script-src` changes needed at all.
- The slider only loads via `import('~/lib/slideshow.client')` inside a
  `useEffect`, so it never executes during server-side rendering. Verified
  in the actual SSR build output: React Router's Vite plugin swaps the real
  module for an empty stub in the server bundle (that's what the
  `.client.js` suffix is for), and the stub is never called anyway since
  effects don't run on the server.
- `app/entry.server.tsx` now explicitly allows `imgSrc`/`fontSrc` from
  `https://assets.codepen.io`, since the slideshow's images and fonts are
  still hosted there. Without this, CSP was blocking them too — same
  silent-failure pattern as the scripts.
- Fixed a genuine bug in the original source: a broken nested `if` meant
  the "Scanlines" control in the (hidden) debug panel never updated live,
  and a `uAnalogDropout` uniform the shader reads was never fed a value.
  Both are wired up correctly now.
- WebGL context creation is wrapped in try/catch so an unsupported/blocked
  browser degrades to the static image instead of throwing.
- Removed dead code left over from the AI Studio export (unused helper
  functions, an unused Tailwind import with no matching setup) and fixed
  the lint errors it was throwing (`eslint` now reports 0 errors, only a
  handful of pre-existing informational `console.log` warnings).

## One thing worth doing next
The images and fonts still load from `assets.codepen.io` — a third party's
CDN, not yours. It works, but it's an external dependency outside your
control. Worth downloading those assets and serving them from your own
`public/` folder when you get a chance; at that point the `imgSrc`/
`fontSrc` CSP additions in `entry.server.tsx` can be removed too.
