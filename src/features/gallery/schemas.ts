import { z } from "zod";
import { editionYearSchema, uuidSchema } from "@/lib/validation/common";

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const galleryPhotoMetadataSchema = z.object({
  editionId: uuidSchema("Valid edition UUID is required"),
  editionYear: editionYearSchema,
  altText: z
    .string()
    .trim()
    .min(1, "Alternative text is required")
    .max(250, "Alternative text must be at most 250 characters"),
  caption: z
    .string()
    .trim()
    .max(500, "Caption must be at most 500 characters")
    .transform((value) => value || null),
  photoDate: z
    .string()
    .trim()
    .refine((value) => value === "" || isIsoDate(value), {
      message: "Photo date must be a valid calendar date.",
    })
    .transform((value) => value || null),
  sortOrder: z.number().int().min(0).max(9999),
});

export type GalleryPhotoMetadataInput = z.input<
  typeof galleryPhotoMetadataSchema
>;
export type GalleryPhotoMetadata = z.output<typeof galleryPhotoMetadataSchema>;

export const galleryPhotoReferenceSchema = z.object({
  id: uuidSchema("Valid photo UUID is required"),
  editionId: uuidSchema("Valid edition UUID is required"),
  editionYear: editionYearSchema,
});
