import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ConferenceGallery } from "@/components/home/ConferenceGallery";

describe("ConferenceGallery", () => {
  it("renders a navigable empty state when no photos are published", () => {
    const markup = renderToStaticMarkup(
      createElement(ConferenceGallery, {
        editionYear: 2027,
        headingLevel: "h1",
      })
    );

    expect(markup).toContain('id="event-gallery"');
    expect(markup).toContain("<h1");
    expect(markup).toContain("MetaSphere 2027 Gallery");
    expect(markup).toContain(
      "Gallery photos will appear here once they are published."
    );
  });
});
