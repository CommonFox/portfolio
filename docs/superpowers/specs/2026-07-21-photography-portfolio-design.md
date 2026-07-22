# Photography Portfolio — Design

## Purpose

A showcase-only photography portfolio website. No e-commerce, client delivery, or booking — just a polished presentation of the photographer's work, plus a way for visitors to get in touch.

## Stack & Hosting

- **Framework:** [Astro](https://astro.build). Chosen over Next.js/React (unnecessary complexity for a site with no app logic) and plain HTML/CSS/JS (would require hand-rolling image optimization). Astro ships zero JS by default and has built-in image optimization (responsive `srcset`, lazy loading, format conversion), which matters directly for a photo-heavy site. Interactive gallery behavior (hover-preview, lightbox) is added as small script/islands, not a full client framework.
- **Hosting:** [Netlify](https://netlify.com), free tier. Auto-deploys on every push to `main`.
- **Source control:** GitHub repo, cloned on both laptop and desktop; `git pull`/`git push` keeps the two machines in sync.

## Site Structure

Single home page — the gallery is the entire site. No separate About or Contact pages.

A persistent, small contact element (corner or footer) shows name + email + social links. Static content, no form/backend logic.

## Gallery — Desktop

Split-screen layout:

- **Left pane (~42% width):** A centered block of square thumbnails in a uniform grid, loose gaps (~16px) between images, sharp/square corners (no border-radius). Centered within the pane both horizontally and vertically — not stretched edge-to-edge or top-aligned. This reads as an "arts editorial" gallery-wall feel rather than a dense contact sheet.
- **Right pane (~58% width):** Full-bleed preview image, `object-fit: cover`, fills the pane.

**Interaction:**
- Hovering a thumbnail swaps the right-pane preview image live.
- Clicking a thumbnail locks that image as the preview and opens a fullscreen lightbox for closer viewing (e.g. larger resolution, no chrome, dismissible via click/escape).

## Gallery — Mobile / Narrow Screens

The split-screen concept is dropped entirely below the desktop breakpoint. Mobile shows only the centered thumbnail grid (single or two-column, full-width); tapping a thumbnail opens the fullscreen lightbox directly (no hover state exists on touch, so there's no separate "preview pane" step).

## Visual Style

- **Background:** Near-black / dark charcoal.
- **Text:** White / light-gray, sans-serif.
- **Principle:** Photos are the focal point — UI chrome (nav, labels, contact info) stays minimal and out of the way.

## Content Workflow

Photos are not ready yet; the initial build uses placeholder images to validate structure and layout.

Photos are stored as image files directly in the repo (e.g. `src/assets/photos/`), not in a CMS or database — appropriate given the modest expected volume and comfort with git. Adding a new photo means dropping a file into the folder (Astro's content/image tooling picks it up; minimal or no additional metadata required beyond the file itself). No dedicated ordering/categorization system, since the gallery is a single continuous collection, not organized into categories or series.

## Out of Scope

- Client galleries / private proofing
- E-commerce / print sales
- Booking or inquiry forms
- Categories, collections, or project/series pages
- CMS or database-backed content
- About/bio page

## Testing / QA Approach

Static site with no backend — verification is primarily visual/manual:
- Check gallery renders correctly and lightbox/hover behavior works across desktop and mobile viewport sizes.
- Run Lighthouse (or similar) for performance/accessibility sanity, given image weight is the main performance risk.
- No automated test suite planned initially, consistent with a small static showcase site.
