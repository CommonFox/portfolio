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
