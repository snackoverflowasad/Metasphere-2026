import type { Metadata } from "next";
import { requireAdminPageSession } from "@/lib/auth/session";
import { resolveEditionYearParam } from "@/lib/cms/admin-data";
import { loadAdminGalleryData } from "@/lib/cms/admin-modules";
import { GalleryManager } from "./GalleryManager";

export const metadata: Metadata = {
  title: "Photo Gallery",
};

interface GalleryPageProps {
  searchParams: Promise<{ edition?: string | string[] }>;
}

export default async function AdminGalleryPage({
  searchParams,
}: GalleryPageProps) {
  const params = await searchParams;
  const year = resolveEditionYearParam(params.edition);
  const [actor, data] = await Promise.all([
    requireAdminPageSession(),
    loadAdminGalleryData(year),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {data.context.editionSubtitle} — Photo Gallery
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload and publish conference photos for this edition.
        </p>
      </div>

      <GalleryManager
        editionId={data.context.editionId}
        editionYear={data.context.editionYear}
        photos={data.galleryPhotos}
        actorRole={actor.role}
        isFallbackRecord={data.context.source === "fallback"}
      />
    </div>
  );
}
