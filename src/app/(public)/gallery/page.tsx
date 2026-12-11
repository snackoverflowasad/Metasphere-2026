import type { Metadata } from "next";
import {
  getEditionSnapshot,
  isAuthorizedDraftPreview,
} from "@/features/conference/queries";
import { getGalleryYearGroups } from "@/features/gallery/queries";
import { buildPublicPageMetadata } from "@/lib/seo/metadata";
import { GalleryArchiveView } from "@/components/gallery/GalleryArchiveView";

export async function generateMetadata(): Promise<Metadata> {
  const edition = await getEditionSnapshot();
  return buildPublicPageMetadata({
    edition,
    path: "/gallery",
    pageTitle: "Photo Gallery",
    description: "Browse published MetaSphere conference memories by year.",
  });
}

export default async function GalleryPage() {
  const isPreview = await isAuthorizedDraftPreview();
  const editions = await getGalleryYearGroups({ includeDrafts: isPreview });
  return <GalleryArchiveView editions={editions} />;
}
