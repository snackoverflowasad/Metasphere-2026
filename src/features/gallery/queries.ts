import "server-only";
import { unstable_cache } from "next/cache";
import type {
  GalleryPhotoSnapshot,
  GalleryYearSnapshot,
  PublicationStatus,
} from "@/types/database";
import { galleryArchiveCacheTag } from "@/lib/cache/tags";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabase } from "@/lib/supabase/server";

async function fetchGalleryYearGroups(
  year: number | undefined,
  includeDrafts: boolean
): Promise<GalleryYearSnapshot[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = includeDrafts
    ? await createServerSupabase()
    : createPublicSupabaseClient();
  const allowedStatuses: PublicationStatus[] = includeDrafts
    ? ["draft", "published", "archived"]
    : ["published", "archived"];

  let editionsQuery = supabase
    .from("conference_editions")
    .select("id, year, status")
    .in("status", allowedStatuses)
    .order("year", { ascending: false });

  if (year !== undefined) {
    editionsQuery = editionsQuery.eq("year", year);
  }

  const { data: editions, error: editionsError } = await editionsQuery;
  if (editionsError) {
    throw new Error(`Failed to load gallery editions: ${editionsError.message}`);
  }
  if (!editions?.length) {
    return [];
  }

  const editionIds = editions.map((edition) => edition.id);
  const { data: photos, error: photosError } = await supabase
    .from("gallery_photos")
    .select("*")
    .in("edition_id", editionIds)
    .in("status", allowedStatuses)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (photosError) {
    throw new Error(`Failed to load gallery photos: ${photosError.message}`);
  }

  const photosByEdition = new Map<string, GalleryPhotoSnapshot[]>();
  for (const photo of photos ?? []) {
    const editionPhotos = photosByEdition.get(photo.edition_id) ?? [];
    editionPhotos.push({
      id: photo.id,
      storagePath: photo.storage_path,
      imageUrl: supabase.storage
        .from("conference-public")
        .getPublicUrl(photo.storage_path).data.publicUrl,
      caption: photo.caption,
      altText: photo.alt_text,
      photoDate: photo.photo_date,
      sortOrder: photo.sort_order,
      status: photo.status,
    });
    photosByEdition.set(photo.edition_id, editionPhotos);
  }

  return editions.flatMap((edition) => {
    const editionPhotos = photosByEdition.get(edition.id) ?? [];
    if (editionPhotos.length === 0 && edition.status !== "archived") {
      return [];
    }

    return [
      {
        editionId: edition.id,
        year: edition.year,
        photos: editionPhotos,
      },
    ];
  });
}

export async function getGalleryYearGroups(options?: {
  year?: number;
  includeDrafts?: boolean;
}): Promise<GalleryYearSnapshot[]> {
  const year = options?.year;
  const includeDrafts = Boolean(options?.includeDrafts);
  const fetchPublic = () => fetchGalleryYearGroups(year, false);

  if (includeDrafts) {
    return fetchGalleryYearGroups(year, true);
  }

  if (!isSupabaseConfigured()) {
    return [];
  }

  const loadCached = unstable_cache(
    fetchPublic,
    ["gallery-year-groups", year === undefined ? "all" : String(year)],
    {
      tags: [galleryArchiveCacheTag()],
      revalidate: 3600,
    }
  );

  try {
    return await loadCached();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("incrementalCache missing")
    ) {
      return fetchPublic();
    }
    throw error;
  }
}
