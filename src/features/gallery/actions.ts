"use server";

import type { Json } from "@/types/database";
import { requireAdminSession } from "@/lib/auth/session";
import {
  revalidateEdition,
  revalidateGalleryArchive,
} from "@/lib/cache/tags";
import {
  type ActionResult,
  checkStatusPermission,
  mapActionError,
  recordVersionAndAudit,
} from "@/lib/cms/mutations";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  editionYearSchema,
  validateUploadFile,
  verifyUploadMagicBytes,
} from "@/lib/validation/common";
import {
  galleryPhotoMetadataSchema,
  galleryPhotoReferenceSchema,
  type GalleryPhotoMetadataInput,
} from "./schemas";

const GALLERY_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function getTextField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function verifyEdition(
  editionId: string,
  editionYear: number,
  supabase: Awaited<ReturnType<typeof createServerSupabase>>
): Promise<string | null> {
  const { data, error } = await supabase
    .from("conference_editions")
    .select("id, year")
    .eq("id", editionId)
    .maybeSingle();

  if (error) {
    return `Failed to verify conference edition: ${error.message}`;
  }
  if (!data || data.year !== editionYear) {
    return "The selected conference edition does not match the photo.";
  }

  return null;
}

export async function createGalleryPhotoAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const actor = await requireAdminSession();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, error: "Select an image to upload." };
    }

    const parsedMetadata = galleryPhotoMetadataSchema.safeParse({
      editionId: getTextField(formData, "editionId"),
      editionYear: Number(getTextField(formData, "editionYear")),
      altText: getTextField(formData, "altText"),
      caption: getTextField(formData, "caption"),
      photoDate: getTextField(formData, "photoDate"),
      sortOrder: Number(getTextField(formData, "sortOrder")),
    });
    if (!parsedMetadata.success) {
      return {
        ok: false,
        error:
          parsedMetadata.error.issues[0]?.message ??
          "Invalid gallery photo details.",
      };
    }
    const metadata = parsedMetadata.data;

    const permissionError = checkStatusPermission(
      actor,
      "gallery_photos",
      "draft"
    );
    if (permissionError) {
      return { ok: false, error: permissionError };
    }

    const validation = validateUploadFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.ok) {
      return { ok: false, error: validation.error };
    }
    if (!GALLERY_IMAGE_MIME_TYPES.has(file.type.trim().toLowerCase())) {
      return {
        ok: false,
        error: "Gallery photos must be PNG, JPEG, or WEBP images.",
      };
    }

    const supabase = await createServerSupabase();
    const editionError = await verifyEdition(
      metadata.editionId,
      metadata.editionYear,
      supabase
    );
    if (editionError) {
      return { ok: false, error: editionError };
    }

    const fileBytes = new Uint8Array(await file.arrayBuffer());
    const magicCheck = verifyUploadMagicBytes(
      fileBytes,
      file.name,
      file.type
    );
    if (!magicCheck.ok) {
      return { ok: false, error: magicCheck.error };
    }
    if (!GALLERY_IMAGE_MIME_TYPES.has(magicCheck.canonicalMime)) {
      return {
        ok: false,
        error: "Gallery photos must be PNG, JPEG, or WEBP images.",
      };
    }

    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/_{2,}/g, "_");
    const storagePath = `${metadata.editionYear}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("conference-public")
      .upload(storagePath, fileBytes, {
        contentType: magicCheck.canonicalMime,
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, error: uploadError.message };
    }

    const { data: row, error: insertError } = await supabase
      .from("gallery_photos")
      .insert({
        edition_id: metadata.editionId,
        storage_path: storagePath,
        caption: metadata.caption,
        alt_text: metadata.altText,
        photo_date: metadata.photoDate,
        sort_order: metadata.sortOrder,
        status: "draft",
      })
      .select("*")
      .single();

    if (insertError || !row) {
      const { error: cleanupError } = await supabase.storage
        .from("conference-public")
        .remove([storagePath]);
      const cleanupMessage = cleanupError
        ? ` Image cleanup also failed: ${cleanupError.message}`
        : "";
      return {
        ok: false,
        error: `${insertError?.message ?? "Failed to save gallery photo."}${cleanupMessage}`,
      };
    }

    await recordVersionAndAudit({
      supabase,
      actor,
      action: "create",
      tableName: "gallery_photos",
      recordId: row.id,
      beforeData: null,
      afterData: row as unknown as Json,
    });

    revalidateEdition(metadata.editionYear);
    revalidateGalleryArchive();
    return { ok: true, id: row.id };
  } catch (error) {
    return mapActionError(error);
  }
}

export async function updateGalleryPhotoAction(
  id: string,
  input: GalleryPhotoMetadataInput
): Promise<ActionResult> {
  try {
    const actor = await requireAdminSession();
    const parsedId = galleryPhotoReferenceSchema.shape.id.safeParse(id);
    if (!parsedId.success) {
      return { ok: false, error: "Valid gallery photo UUID is required." };
    }

    const parsed = galleryPhotoMetadataSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error:
          parsed.error.issues[0]?.message ?? "Invalid gallery photo details.",
      };
    }
    const metadata = parsed.data;
    const supabase = await createServerSupabase();

    const editionError = await verifyEdition(
      metadata.editionId,
      metadata.editionYear,
      supabase
    );
    if (editionError) {
      return { ok: false, error: editionError };
    }

    const { data: beforeRow, error: lookupError } = await supabase
      .from("gallery_photos")
      .select("*")
      .eq("id", parsedId.data)
      .maybeSingle();
    if (lookupError) {
      return { ok: false, error: lookupError.message };
    }
    if (!beforeRow || beforeRow.edition_id !== metadata.editionId) {
      return { ok: false, error: "Gallery photo not found in this edition." };
    }

    const permissionError = checkStatusPermission(
      actor,
      "gallery_photos",
      beforeRow.status,
      beforeRow.status
    );
    if (permissionError) {
      return { ok: false, error: permissionError };
    }

    const { data: afterRow, error: updateError } = await supabase
      .from("gallery_photos")
      .update({
        caption: metadata.caption,
        alt_text: metadata.altText,
        photo_date: metadata.photoDate,
        sort_order: metadata.sortOrder,
      })
      .eq("id", parsedId.data)
      .eq("edition_id", metadata.editionId)
      .select("*")
      .single();

    if (updateError || !afterRow) {
      return {
        ok: false,
        error: updateError?.message ?? "Failed to update gallery photo.",
      };
    }

    await recordVersionAndAudit({
      supabase,
      actor,
      action: "update",
      tableName: "gallery_photos",
      recordId: afterRow.id,
      beforeData: beforeRow as unknown as Json,
      afterData: afterRow as unknown as Json,
    });

    revalidateEdition(metadata.editionYear);
    revalidateGalleryArchive();
    return { ok: true, id: afterRow.id };
  } catch (error) {
    return mapActionError(error);
  }
}

export async function deleteGalleryPhotoAction(
  id: string,
  editionId: string,
  editionYear: number
): Promise<ActionResult> {
  try {
    const actor = await requireAdminSession();
    const parsed = galleryPhotoReferenceSchema.safeParse({
      id,
      editionId,
      editionYear,
    });
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid gallery photo.",
      };
    }

    const supabase = await createServerSupabase();
    const editionError = await verifyEdition(
      parsed.data.editionId,
      parsed.data.editionYear,
      supabase
    );
    if (editionError) {
      return { ok: false, error: editionError };
    }

    const { data: beforeRow, error: lookupError } = await supabase
      .from("gallery_photos")
      .select("*")
      .eq("id", parsed.data.id)
      .eq("edition_id", parsed.data.editionId)
      .maybeSingle();
    if (lookupError) {
      return { ok: false, error: lookupError.message };
    }
    if (!beforeRow) {
      return { ok: false, error: "Gallery photo not found in this edition." };
    }

    const permissionError = checkStatusPermission(
      actor,
      "gallery_photos",
      beforeRow.status,
      beforeRow.status
    );
    if (permissionError) {
      return { ok: false, error: permissionError };
    }

    const { data: deletedRow, error: deleteError } = await supabase
      .from("gallery_photos")
      .delete()
      .eq("id", parsed.data.id)
      .eq("edition_id", parsed.data.editionId)
      .select("*")
      .single();
    if (deleteError || !deletedRow) {
      return {
        ok: false,
        error: deleteError?.message ?? "Failed to delete gallery photo.",
      };
    }

    await recordVersionAndAudit({
      supabase,
      actor,
      action: "delete",
      tableName: "gallery_photos",
      recordId: deletedRow.id,
      beforeData: beforeRow as unknown as Json,
      afterData: null,
    });

    revalidateEdition(parsed.data.editionYear);
    revalidateGalleryArchive();

    const { error: storageError } = await supabase.storage
      .from("conference-public")
      .remove([deletedRow.storage_path]);
    if (storageError) {
      return {
        ok: false,
        error: `Gallery record deleted, but image cleanup failed: ${storageError.message}`,
      };
    }

    return { ok: true, id: deletedRow.id };
  } catch (error) {
    return mapActionError(error);
  }
}
