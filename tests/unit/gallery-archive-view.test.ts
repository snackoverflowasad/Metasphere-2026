import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GalleryArchiveView } from "@/components/gallery/GalleryArchiveView";
import type { GalleryYearSnapshot } from "@/types/database";

describe("GalleryArchiveView", () => {
  it("shows year navigation and a distinct section for each conference edition", () => {
    const editions: GalleryYearSnapshot[] = [
      { editionId: "edition-2026", year: 2026, photos: [] },
      { editionId: "edition-2024", year: 2024, photos: [] },
    ];
    const markup = renderToStaticMarkup(
      createElement(GalleryArchiveView, { editions })
    );

    expect(markup).toContain('aria-label="Gallery years"');
    expect(markup).toContain('href="#gallery-2026"');
    expect(markup).toContain('href="#gallery-2024"');
    expect(markup).toContain('id="gallery-2026"');
    expect(markup).toContain('id="gallery-2024"');
    expect(markup).toContain("MetaSphere 2026 Gallery");
    expect(markup).toContain("MetaSphere 2024 Gallery");
    expect(markup.indexOf("gallery-2026")).toBeLessThan(
      markup.indexOf("gallery-2024")
    );
  });

  it("renders a clear empty state when no edition memories are available", () => {
    const markup = renderToStaticMarkup(
      createElement(GalleryArchiveView, { editions: [] })
    );

    expect(markup).toContain("No conference memories have been published yet.");
  });
});
