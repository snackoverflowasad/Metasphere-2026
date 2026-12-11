import Link from "next/link";
import type { GalleryYearSnapshot } from "@/types/database";
import { ConferenceGallery } from "@/components/home/ConferenceGallery";

interface GalleryArchiveViewProps {
  editions: GalleryYearSnapshot[];
}

export function GalleryArchiveView({ editions }: GalleryArchiveViewProps) {
  return (
    <div className="space-y-10 pb-12">
      <header className="mx-auto max-w-4xl px-4 pt-12 text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-orange-700">
          Past conference memories
        </p>
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Conference Memories
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-gray-600">
          Browse published photos from MetaSphere conferences, organized by
          year.
        </p>
      </header>

      {editions.length === 0 ? (
        <p
          role="status"
          className="mx-auto max-w-3xl rounded-xl border border-orange-100 bg-white px-6 py-10 text-center text-gray-600 shadow-sm"
        >
          No conference memories have been published yet.
        </p>
      ) : (
        <>
          <nav aria-label="Gallery years" className="mx-auto max-w-7xl px-4">
            <ul className="flex flex-wrap justify-center gap-3">
              {editions.map((edition) => (
                <li key={edition.editionId}>
                  <Link
                    className="rounded-full border border-orange-200 bg-white px-4 py-2 font-semibold text-orange-800 transition hover:bg-orange-50"
                    href={`#gallery-${edition.year}`}
                  >
                    {edition.year}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {editions.map((edition) => (
            <ConferenceGallery
              key={edition.editionId}
              editionYear={edition.year}
              photos={edition.photos}
              headingLevel="h2"
              sectionId={`gallery-${edition.year}`}
            />
          ))}
        </>
      )}
    </div>
  );
}
