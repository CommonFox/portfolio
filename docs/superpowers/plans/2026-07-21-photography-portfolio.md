# Photography Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a single-page photography portfolio: a split-screen gallery (centered thumbnail grid on the left, full-bleed preview on the right, fullscreen lightbox on click) with a minimal contact badge, hosted on Netlify and synced via GitHub between two machines.

**Architecture:** An Astro static site. Photo interaction (hover-to-preview, click-to-lock-and-lightbox) is driven by a small vanilla-TS client script that wraps a pure, unit-tested state module (`gallery-state.ts`). Photos live as JPG files in `src/assets/photos/`; a loader module (`photos.ts`) picks them up via `import.meta.glob` and Astro's built-in image pipeline generates optimized thumb/large variants at build time — no CMS, no database, no client-side data fetching.

**Tech Stack:** Astro 7 (TypeScript, strict), native `<dialog>` for the lightbox (no modal library), Vitest for unit tests, `sharp` for placeholder image generation, GitHub + Netlify for source control and hosting.

## Global Constraints

- Node **>=22.12.0** is required — Astro 7's CLI and tooling hard-fail below this (verified: `create-astro@5.2.2` and `@astrojs/cli-kit` both refuse Node 18). Use the `.nvmrc` created in Task 2 on every machine.
- Showcase-only site: no e-commerce, client galleries, booking forms, CMS, or database (per spec's Out of Scope section).
- Single continuous gallery — no categories, collections, or series pages.
- Visual style: near-black background (`#0a0a0a`), light-gray/white text (`#e5e5e5`), sans-serif, no rounded corners on grid thumbnails, loose (16px) gaps.
- Desktop gallery: left pane ~42% width (centered grid), right pane ~58% width (full-bleed preview).
- Mobile (`max-width: 768px`): split layout collapses to grid-only; tapping a thumbnail opens the lightbox directly.

---

## Task 1: Create GitHub repository and connect local repo

**Files:** none (repository/tooling setup only)

- [ ] **Step 1: Verify local repo is clean**

Run: `git status`
Expected: `nothing to commit, working tree clean` (the design spec commit from brainstorming should already be present via `git log --oneline`).

- [ ] **Step 2: Install the GitHub CLI**

Run: `brew install gh`
Expected: output ends with a line like `🍺  /usr/local/Cellar/gh/<version>: <N> files, <size>`.

- [ ] **Step 3: Authenticate**

Run: `gh auth login`
This is interactive — choose `GitHub.com` → `HTTPS` → `Login with a web browser`, then follow the one-time code shown in the terminal to authorize in your browser.
Expected: `gh auth status` afterward prints `✓ Logged in to github.com as <your-username>`.

- [ ] **Step 4: Create the remote repository and push**

Run: `gh repo create portfolio --public --source=. --remote=origin --push`
Expected: output includes `✓ Created repository <your-username>/portfolio on GitHub` and the push succeeds (`branch 'main' set up to track 'origin/main'`).

- [ ] **Step 5: Verify**

Run: `git remote -v`
Expected: `origin` listed with a `github.com/<your-username>/portfolio` URL for both `(fetch)` and `(push)`.

On the second machine, the setup is just: `git clone https://github.com/<your-username>/portfolio.git`.

---

## Task 2: Install nvm and pin the Node version for this project

**Files:**
- Create: `.nvmrc`

- [ ] **Step 1: Install nvm**

Run: `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.6/install.sh | bash`
Expected: output ends with `=> Close and reopen your terminal to start using nvm...` and nvm has been appended to `~/.zshrc`.

- [ ] **Step 2: Load nvm in the current shell and install Node 22**

Run:
```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm install 22
nvm use 22
```
Expected: `node --version` prints `v22.x.x` (verified working with `v22.23.1`).

- [ ] **Step 3: Pin the version for this project**

Create `.nvmrc`:
```
22
```

This means running `nvm use` from the project root (on either machine) automatically selects Node 22, instead of relying on it being the shell default.

- [ ] **Step 4: Commit**

```bash
git add .nvmrc
git commit -m "Pin Node 22 via .nvmrc"
git push
```

---

## Task 3: Scaffold the Astro project

**Files:**
- Creates (via scaffold tool): `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro`, `public/`, and supporting files.

**Interfaces:**
- Produces: an `npm run dev` script (dev server on `localhost:4321`), `npm run build` (outputs to `dist/`), `npm run preview`.

- [ ] **Step 1: Ensure Node 22 is active**

Run: `nvm use` (reads `.nvmrc` from Task 2)
Expected: `node --version` prints `v22.x.x`.

- [ ] **Step 2: Scaffold into the existing repo directory**

`create-astro`'s "is this directory empty?" check tolerates `.git`, `.gitignore`, and a `docs/` folder, but **not** `.nvmrc` — its presence alone makes the tool decide "not empty" and scaffold into a new randomly-named subdirectory instead of `.` (verified: reproduced with a minimal repro, root-caused to `.nvmrc` specifically). Since Task 2 already created `.nvmrc`, move it aside before scaffolding and restore it after:

```bash
mv .nvmrc /tmp/.nvmrc-holding
npm create astro@latest . -- --template minimal --install --no-git --typescript strict --yes
mv /tmp/.nvmrc-holding .nvmrc
```
This was verified to work cleanly into a non-empty directory (with existing `.git`, `.gitignore`, `docs/`, and `.nvmrc` moved out of the way) — it copies the template, does not touch existing files it doesn't own, and runs `npm install` automatically. `--no-git` is passed because this repo already has git initialized.
Expected: output ends with `✔  Project initialized!` and `next   Liftoff confirmed.`, and `ls` afterward shows both the scaffolded files (`package.json`, `astro.config.mjs`, `src/`, etc.) and `.nvmrc` back in place with its original content (`22`).

- [ ] **Step 3: Verify the dev server**

Run: `npm run dev` (then stop it with `q` + Enter, or Ctrl+C)
Expected: prints a `localhost:4321` URL; visiting it shows the default Astro starter page.

- [ ] **Step 4: Verify the production build**

Run: `npm run build`
Expected: ends with `[build] Complete!` and a `dist/` directory is created.

- [ ] **Step 5: Update package.json metadata**

Edit `package.json`, changing:
```json
  "name": "astro-test",
```
to:
```json
  "name": "portfolio",
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "Scaffold Astro project"
git push
```

---

## Task 4: Global dark theme styles and base layout

**Files:**
- Create: `src/styles/global.css`
- Create: `src/layouts/BaseLayout.astro`

**Interfaces:**
- Produces: `BaseLayout.astro` accepting a `title: string` prop and a default `<slot />` for page content. All later pages wrap their content in this layout.

- [ ] **Step 1: Create the global stylesheet**

Create `src/styles/global.css`:
```css
:root {
  color-scheme: dark;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background: #0a0a0a;
  color: #e5e5e5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

img {
  max-width: 100%;
}
```

- [ ] **Step 2: Create the base layout**

Create `src/layouts/BaseLayout.astro`:
```astro
---
import '../styles/global.css';

interface Props {
  title: string;
}

const { title } = Astro.props;
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
  </head>
  <body>
    <slot />
  </body>
</html>
```

- [ ] **Step 3: Wire it into the homepage**

Replace the contents of `src/pages/index.astro` (created by the scaffold) with:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Photography Portfolio">
  <p>Gallery coming in a later task.</p>
</BaseLayout>
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, visit `http://localhost:4321`
Expected: near-black background, light-gray text, "Gallery coming in a later task." visible.

- [ ] **Step 5: Commit**

```bash
git add src/styles src/layouts src/pages/index.astro
git commit -m "Add dark theme base layout"
git push
```

---

## Task 5: Placeholder photo assets and photo loader

**Files:**
- Create: `tools/generate-placeholders.mjs`
- Create (generated, then committed): `src/assets/photos/placeholder-01.jpg` through `placeholder-12.jpg`
- Create: `src/lib/photos.ts`
- Modify: `package.json` (add `sharp` devDependency, add `generate:placeholders` script)

**Interfaces:**
- Produces: `photos: Photo[]` from `src/lib/photos.ts`, where `Photo = { id: string; image: ImageMetadata; alt: string }`. Later tasks (Gallery component) import `photos` from this module.

- [ ] **Step 1: Install sharp as a devDependency**

Run: `npm install -D sharp`
(Astro already depends on `sharp` transitively for its own image pipeline, but pin it explicitly since `tools/generate-placeholders.mjs` imports it directly.)

- [ ] **Step 2: Write the placeholder generator script**

Create `tools/generate-placeholders.mjs`:
```js
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/assets/photos');
const COLORS = [
  '#3a3a3a', '#5c4b3a', '#2f4a3d', '#4a3a4f', '#3a4a5c', '#5c3a3a',
  '#4a4a2f', '#2f3a4a', '#4f3a4a', '#3a5c4b', '#4a3a3a', '#3a4a4a',
];

mkdirSync(OUT_DIR, { recursive: true });

for (const [index, color] of COLORS.entries()) {
  const num = String(index + 1).padStart(2, '0');
  const outPath = path.join(OUT_DIR, `placeholder-${num}.jpg`);
  await sharp({
    create: { width: 1200, height: 1200, channels: 3, background: color },
  })
    .jpeg({ quality: 80 })
    .toFile(outPath);
  console.log(`wrote ${outPath}`);
}
```

- [ ] **Step 3: Add an npm script and run it**

Edit `package.json` scripts block, adding:
```json
    "generate:placeholders": "node tools/generate-placeholders.mjs"
```

Run: `npm run generate:placeholders`
Expected: 12 lines like `wrote .../src/assets/photos/placeholder-01.jpg` (verified working — produces valid 1200x1200 JPGs).

- [ ] **Step 4: Write the photo loader**

Create `src/lib/photos.ts`:
```ts
import type { ImageMetadata } from 'astro';

export interface Photo {
  id: string;
  image: ImageMetadata;
  alt: string;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/photos/*.{jpg,jpeg,png}',
  { eager: true }
);

export const photos: Photo[] = Object.entries(modules)
  .map(([filePath, mod]) => {
    const filename = filePath.split('/').pop()!;
    const id = filename.replace(/\.[^.]+$/, '');
    return { id, image: mod.default, alt: id.replace(/-/g, ' ') };
  })
  .sort((a, b) => a.id.localeCompare(b.id));
```

This is the mechanism for the real content workflow described in the spec: dropping a new `.jpg`/`.jpeg`/`.png` file into `src/assets/photos/` makes it appear in `photos` automatically, no code change needed.

- [ ] **Step 5: Verify via a temporary smoke-test page**

Temporarily replace `src/pages/index.astro` body content with:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import { photos } from '../lib/photos';
---
<BaseLayout title="Photography Portfolio">
  <p>Loaded {photos.length} photos: {photos.map((p) => p.id).join(', ')}</p>
</BaseLayout>
```
Run: `npm run build`
Expected: build succeeds; `dist/index.html` contains `Loaded 12 photos: placeholder-01, placeholder-02, ...` (verified: `import.meta.glob` + this loader correctly picks up all 12 files, sorted).

Revert `src/pages/index.astro` back to the Task 4 version (the real gallery wiring happens in Task 9).

- [ ] **Step 6: Commit**

```bash
git add tools src/assets/photos src/lib/photos.ts package.json package-lock.json
git commit -m "Add placeholder photo generator and photo loader"
git push
```

---

## Task 6: Gallery interaction state (TDD)

**Files:**
- Create: `src/lib/gallery-state.ts`
- Test: `src/lib/gallery-state.test.ts`
- Modify: `package.json` (add `vitest` devDependency and `test` script)

**Interfaces:**
- Produces: `GalleryState`, `initGalleryState(defaultId: string): GalleryState`, `setPreview(state, id: string): GalleryState`, `selectPhoto(state, id: string): GalleryState`, `closeLightbox(state): GalleryState`. Task 7's client script imports all four.

- [ ] **Step 1: Install vitest**

Run: `npm install -D vitest`

Edit `package.json` scripts block, adding:
```json
    "test": "vitest run"
```

- [ ] **Step 2: Write the failing tests**

Create `src/lib/gallery-state.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { initGalleryState, setPreview, selectPhoto, closeLightbox } from './gallery-state';

describe('initGalleryState', () => {
  it('starts with the default photo previewed and nothing locked', () => {
    const state = initGalleryState('photo-1');
    expect(state).toEqual({ previewId: 'photo-1', lockedId: null, lightboxOpen: false });
  });
});

describe('setPreview', () => {
  it('updates previewId without touching lock or lightbox state', () => {
    const state = initGalleryState('photo-1');
    const next = setPreview(state, 'photo-2');
    expect(next).toEqual({ previewId: 'photo-2', lockedId: null, lightboxOpen: false });
  });
});

describe('selectPhoto', () => {
  it('locks the photo, sets it as preview, and opens the lightbox', () => {
    const state = initGalleryState('photo-1');
    const next = selectPhoto(state, 'photo-3');
    expect(next).toEqual({ previewId: 'photo-3', lockedId: 'photo-3', lightboxOpen: true });
  });
});

describe('closeLightbox', () => {
  it('closes the lightbox but keeps the locked preview', () => {
    const state = selectPhoto(initGalleryState('photo-1'), 'photo-3');
    const next = closeLightbox(state);
    expect(next).toEqual({ previewId: 'photo-3', lockedId: 'photo-3', lightboxOpen: false });
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run`
Expected: FAIL — `gallery-state.ts` does not exist yet (`Cannot find module './gallery-state'`).

- [ ] **Step 4: Implement the state module**

Create `src/lib/gallery-state.ts`:
```ts
export interface GalleryState {
  previewId: string;
  lockedId: string | null;
  lightboxOpen: boolean;
}

export function initGalleryState(defaultId: string): GalleryState {
  return { previewId: defaultId, lockedId: null, lightboxOpen: false };
}

export function setPreview(state: GalleryState, id: string): GalleryState {
  return { ...state, previewId: id };
}

export function selectPhoto(state: GalleryState, id: string): GalleryState {
  return { previewId: id, lockedId: id, lightboxOpen: true };
}

export function closeLightbox(state: GalleryState): GalleryState {
  return { ...state, lightboxOpen: false };
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run`
Expected: `Test Files  1 passed (1)`, `Tests  4 passed (4)` (verified — this exact test/implementation pair passes).

- [ ] **Step 6: Commit**

```bash
git add src/lib/gallery-state.ts src/lib/gallery-state.test.ts package.json package-lock.json
git commit -m "Add gallery interaction state with tests"
git push
```

---

## Task 7: Gallery component — grid, preview pane, lightbox

**Files:**
- Create: `src/components/Gallery.astro`
- Create: `src/scripts/gallery-client.ts`

**Interfaces:**
- Consumes: `photos` from `src/lib/photos.ts` (Task 5); `initGalleryState`, `setPreview`, `selectPhoto`, `closeLightbox` from `src/lib/gallery-state.ts` (Task 6).
- Produces: `Gallery.astro`, a component with no props, rendering the full split-screen gallery + lightbox `<dialog>`. Task 9 imports and places this on the homepage.

- [ ] **Step 1: Write the client-side interaction script**

Create `src/scripts/gallery-client.ts`:
```ts
import { initGalleryState, setPreview, selectPhoto, closeLightbox } from '../lib/gallery-state';

interface PhotoData {
  id: string;
  alt: string;
  thumbSrc: string;
  largeSrc: string;
}

function main() {
  const gallery = document.getElementById('gallery');
  const grid = document.getElementById('photo-grid');
  const previewImage = document.getElementById('preview-image') as HTMLImageElement | null;
  const lightbox = document.getElementById('lightbox') as HTMLDialogElement | null;
  const lightboxImage = document.getElementById('lightbox-image') as HTMLImageElement | null;
  const lightboxClose = document.getElementById('lightbox-close');

  if (!gallery || !grid || !previewImage || !lightbox || !lightboxImage || !lightboxClose) return;

  const photos: PhotoData[] = JSON.parse(gallery.dataset.photos ?? '[]');
  const photosById = new Map(photos.map((p) => [p.id, p]));
  if (photos.length === 0) return;

  let state = initGalleryState(photos[0].id);

  function render() {
    const photo = photosById.get(state.previewId);
    if (photo) {
      previewImage!.src = photo.largeSrc;
      previewImage!.alt = photo.alt;
    }
    if (state.lightboxOpen) {
      const lockedPhoto = state.lockedId ? photosById.get(state.lockedId) : undefined;
      if (lockedPhoto) {
        lightboxImage!.src = lockedPhoto.largeSrc;
        lightboxImage!.alt = lockedPhoto.alt;
      }
      if (!lightbox!.open) lightbox!.showModal();
    } else if (lightbox!.open) {
      lightbox!.close();
    }
  }

  grid.addEventListener('mouseover', (event) => {
    const thumb = (event.target as HTMLElement).closest<HTMLElement>('.thumb');
    if (!thumb) return;
    const id = thumb.dataset.id;
    if (!id) return;
    state = setPreview(state, id);
    render();
  });

  grid.addEventListener('mouseleave', () => {
    state = setPreview(state, state.lockedId ?? photos[0].id);
    render();
  });

  grid.addEventListener('click', (event) => {
    const thumb = (event.target as HTMLElement).closest<HTMLElement>('.thumb');
    if (!thumb) return;
    const id = thumb.dataset.id;
    if (!id) return;
    state = selectPhoto(state, id);
    render();
  });

  lightboxClose.addEventListener('click', () => {
    state = closeLightbox(state);
    render();
  });

  // Syncs state when the dialog is dismissed via Escape (native <dialog> behavior).
  lightbox.addEventListener('close', () => {
    state = closeLightbox(state);
  });

  render();
}

main();
```

- [ ] **Step 2: Write the Gallery component**

Create `src/components/Gallery.astro`:
```astro
---
import { getImage } from 'astro:assets';
import { photos } from '../lib/photos';

const galleryData = await Promise.all(
  photos.map(async (photo) => {
    const thumb = await getImage({ src: photo.image, width: 300, height: 300 });
    const large = await getImage({ src: photo.image, width: 1600 });
    return { id: photo.id, alt: photo.alt, thumbSrc: thumb.src, largeSrc: large.src };
  })
);

const defaultPhoto = galleryData[0];
---

<section class="gallery" id="gallery" data-photos={JSON.stringify(galleryData)}>
  <div class="grid-pane">
    <div class="grid" id="photo-grid">
      {galleryData.map((photo) => (
        <button class="thumb" type="button" data-id={photo.id} aria-label={`View ${photo.alt}`}>
          <img src={photo.thumbSrc} alt={photo.alt} width="300" height="300" loading="lazy" />
        </button>
      ))}
    </div>
  </div>
  <div class="preview-pane">
    {defaultPhoto && <img id="preview-image" src={defaultPhoto.largeSrc} alt={defaultPhoto.alt} />}
  </div>
</section>

<dialog id="lightbox" class="lightbox">
  <button id="lightbox-close" class="lightbox-close" type="button" aria-label="Close">&times;</button>
  <img id="lightbox-image" src="" alt="" />
</dialog>

<script src="../scripts/gallery-client.ts"></script>

<style>
  .gallery {
    display: flex;
    min-height: 100vh;
  }

  .grid-pane {
    width: 42%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    box-sizing: border-box;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    max-width: 480px;
  }

  .thumb {
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    display: block;
  }

  .thumb img {
    display: block;
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
  }

  .preview-pane {
    width: 58%;
    position: relative;
    background: #111;
  }

  .preview-pane img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .lightbox {
    border: none;
    padding: 0;
    max-width: 90vw;
    max-height: 90vh;
    background: transparent;
  }

  .lightbox::backdrop {
    background: rgba(0, 0, 0, 0.85);
  }

  .lightbox img {
    display: block;
    max-width: 90vw;
    max-height: 90vh;
    object-fit: contain;
  }

  .lightbox-close {
    position: fixed;
    top: 1.5rem;
    right: 1.5rem;
    background: none;
    border: none;
    color: white;
    font-size: 2rem;
    cursor: pointer;
    line-height: 1;
  }

  @media (max-width: 768px) {
    .gallery {
      flex-direction: column;
    }

    .preview-pane {
      display: none;
    }

    .grid-pane {
      width: 100%;
      padding: 1rem;
    }

    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      max-width: 100%;
    }
  }
</style>
```

- [ ] **Step 3: Temporarily mount it to verify**

Temporarily add `import Gallery from '../components/Gallery.astro';` and `<Gallery />` to `src/pages/index.astro` (full wiring happens in Task 9, but verify now).

Run: `npm run build`
Expected: build succeeds, no errors about missing `astro:assets` or unresolved imports.

Run: `npm run dev`, visit `http://localhost:4321`
Expected: centered 3-column grid of colored squares on the left (loose gaps, sharp corners), full-bleed colored image on the right. Hovering a thumbnail swaps the right-pane image. Clicking a thumbnail opens a centered lightbox with a dark backdrop; clicking the × or pressing Escape closes it. Resizing the browser below ~768px hides the right pane and switches the grid to 2 columns.

Revert the temporary `index.astro` changes — Task 9 does this wiring for real, alongside the contact badge.

- [ ] **Step 4: Commit**

```bash
git add src/components/Gallery.astro src/scripts/gallery-client.ts
git commit -m "Add split-screen gallery component with hover preview and lightbox"
git push
```

---

## Task 8: Contact badge component

**Files:**
- Create: `src/components/ContactBadge.astro`

**Interfaces:**
- Produces: `ContactBadge.astro` accepting props `{ name: string; email: string; socials?: { label: string; href: string }[] }`. Task 9 imports and places this on the homepage.

- [ ] **Step 1: Write the component**

Create `src/components/ContactBadge.astro`:
```astro
---
interface Social {
  label: string;
  href: string;
}

interface Props {
  name: string;
  email: string;
  socials?: Social[];
}

const { name, email, socials = [] } = Astro.props;
---

<footer class="contact-badge">
  <span class="name">{name}</span>
  <a href={`mailto:${email}`}>{email}</a>
  {socials.map((social) => (
    <a href={social.href} target="_blank" rel="noopener noreferrer">{social.label}</a>
  ))}
</footer>

<style>
  .contact-badge {
    position: fixed;
    bottom: 1rem;
    left: 1rem;
    display: flex;
    gap: 1rem;
    font-size: 0.8rem;
    color: #a3a3a3;
    z-index: 10;
  }

  .contact-badge a {
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid transparent;
  }

  .contact-badge a:hover {
    border-bottom-color: currentColor;
  }

  @media (max-width: 768px) {
    .contact-badge {
      position: static;
      padding: 1rem;
    }
  }
</style>
```

- [ ] **Step 2: Verify with placeholder props**

Temporarily add to `src/pages/index.astro`:
```astro
<ContactBadge name="Your Name" email="you@example.com" socials={[{ label: 'Instagram', href: 'https://instagram.com/yourhandle' }]} />
```
Run: `npm run dev`
Expected: a small name/email/Instagram row fixed to the bottom-left corner, visible over the gallery.

Revert — Task 9 wires it in for real.

- [ ] **Step 3: Commit**

```bash
git add src/components/ContactBadge.astro
git commit -m "Add contact badge component"
git push
```

---

## Task 9: Wire the homepage together

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `Gallery` (Task 7), `ContactBadge` (Task 8), `BaseLayout` (Task 4).

- [ ] **Step 1: Assemble the real homepage**

Replace `src/pages/index.astro` with:
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import Gallery from '../components/Gallery.astro';
import ContactBadge from '../components/ContactBadge.astro';
---
<BaseLayout title="Photography Portfolio">
  <Gallery />
  <ContactBadge
    name="Your Name"
    email="you@example.com"
    socials={[{ label: 'Instagram', href: 'https://instagram.com/yourhandle' }]}
  />
</BaseLayout>
```

Replace `"Your Name"`, `"you@example.com"`, and the Instagram link with your real details before deploying — this is placeholder content per the spec (real photos and contact info aren't ready yet).

- [ ] **Step 2: Run the full test suite and build**

Run: `npx vitest run`
Expected: `Tests  4 passed (4)` (Task 6's tests, unaffected by this change).

Run: `npm run build`
Expected: `[build] Complete!`, `dist/index.html` produced with no errors.

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, visit `http://localhost:4321`
Expected: full page renders — dark background, centered grid on the left, full-bleed preview on the right, contact badge bottom-left, hover/click/lightbox/mobile behavior all working as verified in Task 7.

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.astro
git commit -m "Wire gallery and contact badge into homepage"
git push
```

---

## Task 10: Deploy to Netlify

**Files:**
- Create: `netlify.toml`

- [ ] **Step 1: Add Netlify build configuration**

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"
```

- [ ] **Step 2: Commit**

```bash
git add netlify.toml
git commit -m "Add Netlify build configuration"
git push
```

- [ ] **Step 3: Connect the repo on Netlify**

In a browser, go to https://app.netlify.com, choose "Add new site" → "Import an existing project" → "Deploy with GitHub", authorize Netlify's GitHub app if prompted, and select the `portfolio` repository. Netlify will read `netlify.toml` automatically (build command and publish directory are already set).

Expected: after authorizing, Netlify starts a deploy immediately; watch the deploy log until it reaches "Site is live".

- [ ] **Step 4: Verify the live site**

Visit the `*.netlify.app` URL Netlify assigns.
Expected: the same gallery/lightbox/contact-badge behavior verified locally in Task 9, now live. Every future `git push` to `main` (from either machine) triggers a new automatic deploy.

- [ ] **Step 5: Run a Lighthouse check**

In Chrome, open DevTools on the live `*.netlify.app` URL → Lighthouse tab → run a report for Performance and Accessibility (mobile and desktop).
Expected: no major regressions flagged — since the site is entirely static with Astro's optimized/lazy-loaded images, performance should score well by default. This is a sanity check, not a hard gate; note any flagged issues (e.g. missing `alt` text, contrast) and fix them directly in the relevant component.

---

## Follow-up (not in this plan)

- Replace the 12 solid-color placeholders in `src/assets/photos/` with real photos (same filenames pattern, or any `.jpg`/`.jpeg`/`.png` — `photos.ts` picks them up automatically) and update `ContactBadge` props with real name/email/socials.
- Consider a custom domain on Netlify once the site is live with real content.
