import { describe, expect, it } from "vitest";
import { galleryPhotoMetadataSchema } from "@/features/gallery/schemas";

const validInput = {
  editionId: "10000000-0000-4000-8000-000000000001",
  editionYear: 2026,
  altText: "Conference audience",
  caption: "Opening session",
  photoDate: "2026-08-21",
  sortOrder: 0,
};

describe("gallery photo metadata schema", () => {
  it("trims text and normalizes optional caption and date", () => {
    const result = galleryPhotoMetadataSchema.safeParse({
      ...validInput,
      altText: "  Conference audience  ",
      caption: "  Opening session  ",
      photoDate: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.altText).toBe("Conference audience");
      expect(result.data.caption).toBe("Opening session");
      expect(result.data.photoDate).toBeNull();
    }
  });

  it("rejects missing alternative text and invalid calendar dates", () => {
    expect(
      galleryPhotoMetadataSchema.safeParse({
        ...validInput,
        altText: " ",
      }).success
    ).toBe(false);
    expect(
      galleryPhotoMetadataSchema.safeParse({
        ...validInput,
        photoDate: "2026-02-31",
      }).success
    ).toBe(false);
  });
});
