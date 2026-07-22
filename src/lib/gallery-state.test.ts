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
