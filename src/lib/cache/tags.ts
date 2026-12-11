import { revalidateTag } from "next/cache";

/**
 * Returns the canonical Next.js cache tag for a conference edition year.
 */
export function editionCacheTag(year: number): string {
  return `edition:${year}`;
}

export function galleryArchiveCacheTag(): string {
  return "gallery-archive";
}

/**
 * Invalidates cached edition data immediately using Next.js 16's 2-argument `revalidateTag`.
 */
export function revalidateEdition(year: number): void {
  revalidateTag(editionCacheTag(year), { expire: 0 });
}

export function revalidateGalleryArchive(): void {
  revalidateTag(galleryArchiveCacheTag(), { expire: 0 });
}
