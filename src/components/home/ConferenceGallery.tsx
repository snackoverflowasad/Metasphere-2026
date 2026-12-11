import type { GalleryPhotoSnapshot } from "@/types/database";

export interface ConferenceGalleryProps {
  editionYear: number;
  photos?: GalleryPhotoSnapshot[];
  headingLevel?: "h1" | "h2";
  sectionId?: string;
}

export function ConferenceGallery({
  editionYear,
  photos = [],
  headingLevel = "h2",
  sectionId = "event-gallery",
}: ConferenceGalleryProps) {
  const Heading = headingLevel;

  return (
    <section
      id={sectionId}
      aria-labelledby={`${sectionId}-title`}
      className="bg-white/60 py-16 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-orange-700">
            Conference moments
          </p>
          <Heading
            id={`${sectionId}-title`}
            className="text-3xl font-bold text-gray-900 sm:text-4xl"
          >
            MetaSphere {editionYear} Gallery
          </Heading>
        </div>

        {photos.length === 0 ? (
          <p
            role="status"
            className="rounded-xl border border-orange-100 bg-white px-6 py-10 text-center text-gray-600 shadow-sm"
          >
            Gallery photos will appear here once they are published.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="overflow-hidden rounded-xl border border-orange-100 bg-white shadow-sm"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.altText}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                {(photo.caption || photo.photoDate) && (
                  <figcaption className="space-y-1 px-4 py-3 text-sm text-gray-700">
                    {photo.caption && <p>{photo.caption}</p>}
                    {photo.photoDate && (
                      <time
                        dateTime={photo.photoDate}
                        className="block text-xs text-gray-500"
                      >
                        {photo.photoDate}
                      </time>
                    )}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
