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
