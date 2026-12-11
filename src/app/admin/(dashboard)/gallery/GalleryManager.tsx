"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import type {
  AdminRole,
  GalleryPhotoSnapshot,
} from "@/types/database";
import {
  createGalleryPhotoAction,
  deleteGalleryPhotoAction,
  updateGalleryPhotoAction,
} from "@/features/gallery/actions";
import { PublishControls } from "@/components/admin/PublishControls";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface GalleryManagerProps {
  editionId: string;
  editionYear: number;
  photos: GalleryPhotoSnapshot[];
  actorRole: AdminRole;
  isFallbackRecord: boolean;
}

export function GalleryManager({
  editionId,
  editionYear,
  photos,
  actorRole,
  isFallbackRecord,
}: GalleryManagerProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showError = (error: unknown) =>
    setFeedback({
      type: "error",
      message: error instanceof Error ? error.message : "The request failed.",
    });

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("editionId", editionId);
    formData.set("editionYear", String(editionYear));

    try {
      const result = await createGalleryPhotoAction(formData);
      if (!result.ok) {
        setFeedback({ type: "error", message: result.error });
        return;
      }

      form.reset();
      setFeedback({
        type: "success",
        message: "Photo uploaded as a draft. Publish it to show it publicly.",
      });
      router.refresh();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async (
    photo: GalleryPhotoSnapshot,
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    const formData = new FormData(event.currentTarget);

    try {
      const result = await updateGalleryPhotoAction(photo.id, {
        editionId,
        editionYear,
        altText: String(formData.get("altText") ?? ""),
        caption: String(formData.get("caption") ?? ""),
        photoDate: String(formData.get("photoDate") ?? ""),
        sortOrder: Number(formData.get("sortOrder")),
      });
      if (!result.ok) {
        setFeedback({ type: "error", message: result.error });
        return;
      }

      setFeedback({ type: "success", message: "Photo details saved." });
      router.refresh();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (photo: GalleryPhotoSnapshot) => {
    if (!window.confirm("Delete this gallery photo and its stored image?")) {
      return;
    }

    setFeedback(null);
    setBusy(true);
    try {
      const result = await deleteGalleryPhotoAction(
        photo.id,
        editionId,
        editionYear
      );
      if (!result.ok) {
        setFeedback({ type: "error", message: result.error });
        return;
      }

      setFeedback({ type: "success", message: "Gallery photo deleted." });
      router.refresh();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {isFallbackRecord && (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          Showing read-only seed data. Connect and migrate Supabase before adding
          gallery photos.
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "error"
              ? "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              : "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          }
        >
          {feedback.message}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-orange-600" />
            Add Gallery Photo
          </CardTitle>
          <CardDescription>
            Upload PNG, JPEG, or WEBP images up to 10 MB. New photos start as
            drafts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="gallery-file">Image</Label>
                <Input
                  id="gallery-file"
                  name="file"
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  required
                  disabled={busy || isFallbackRecord}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gallery-alt-text">Alternative text</Label>
                <Input
                  id="gallery-alt-text"
                  name="altText"
                  maxLength={250}
                  required
                  disabled={busy || isFallbackRecord}
                  placeholder="Describe the important visual content"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gallery-caption">Caption</Label>
                <Textarea
                  id="gallery-caption"
                  name="caption"
                  maxLength={500}
                  disabled={busy || isFallbackRecord}
                  placeholder="Optional caption"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="gallery-photo-date">Photo date</Label>
                  <Input
                    id="gallery-photo-date"
                    name="photoDate"
                    type="date"
                    disabled={busy || isFallbackRecord}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gallery-sort-order">Display order</Label>
                  <Input
                    id="gallery-sort-order"
                    name="sortOrder"
                    type="number"
                    min={0}
                    max={9999}
                    defaultValue={photos.length}
                    required
                    disabled={busy || isFallbackRecord}
                  />
                </div>
              </div>
            </div>
            <Button
              type="submit"
              disabled={busy || isFallbackRecord}
              variant="primary"
            >
              <ImagePlus className="h-4 w-4" />
              {busy ? "Uploading..." : "Upload Photo"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {photos.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-slate-500">
            No photos have been added to this edition yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {photos.map((photo) => (
            <Card key={photo.id}>
              <CardContent className="space-y-4 p-4">
                <img
                  src={photo.imageUrl}
                  alt={photo.altText}
                  className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-cover"
                />
                <form
                  onSubmit={(event) => handleUpdate(photo, event)}
                  className="space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`alt-${photo.id}`}>Alternative text</Label>
                      <Input
                        id={`alt-${photo.id}`}
                        name="altText"
                        defaultValue={photo.altText}
                        maxLength={250}
                        required
                        disabled={busy || isFallbackRecord}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`caption-${photo.id}`}>Caption</Label>
                      <Input
                        id={`caption-${photo.id}`}
                        name="caption"
                        defaultValue={photo.caption ?? ""}
                        maxLength={500}
                        disabled={busy || isFallbackRecord}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`date-${photo.id}`}>Photo date</Label>
                      <Input
                        id={`date-${photo.id}`}
                        name="photoDate"
                        type="date"
                        defaultValue={photo.photoDate ?? ""}
                        disabled={busy || isFallbackRecord}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`order-${photo.id}`}>Display order</Label>
                      <Input
                        id={`order-${photo.id}`}
                        name="sortOrder"
                        type="number"
                        min={0}
                        max={9999}
                        defaultValue={photo.sortOrder}
                        required
                        disabled={busy || isFallbackRecord}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                      type="submit"
                      size="sm"
                      variant="outline"
                      disabled={busy || isFallbackRecord}
                    >
                      <Save className="h-4 w-4" />
                      Save details
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                      <PublishControls
                        table="gallery_photos"
                        recordId={photo.id}
                        editionYear={editionYear}
                        currentStatus={photo.status}
                        actorRole={actorRole}
                        isFallbackRecord={isFallbackRecord}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={busy || isFallbackRecord}
                        onClick={() => handleDelete(photo)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
