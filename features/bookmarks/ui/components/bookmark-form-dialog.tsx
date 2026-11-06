"use client";

import { useState } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { BookmarkWithTags } from "../../types";
import { useBookmarkForm } from "../hooks/useBookmarkForm";

type BookmarkFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, the form edits this bookmark instead of creating one. */
  bookmark?: BookmarkWithTags;
};

const capitalize = (tag: string) => tag.charAt(0).toUpperCase() + tag.slice(1);

const parseTags = (value: string) =>
  value
    .split(",")
    .map((tag) => capitalize(tag.trim()))
    .filter(Boolean);

type TagsInputProps = {
  id: string;
  tags: string[];
  invalid: boolean;
  onChange: (tags: string[]) => void;
  onBlur: () => void;
};

/** Comma-separated tags input. Keeps raw text while typing so commas aren't stripped. */
function TagsInput({ id, tags, invalid, onChange, onBlur }: TagsInputProps) {
  const [text, setText] = useState<string | null>(null);

  return (
    <Input
      id={id}
      placeholder="Design, Tools (comma separated)"
      aria-invalid={invalid}
      value={text ?? tags.join(", ")}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseTags(e.target.value));
      }}
      onBlur={() => {
        setText(null);
        onBlur();
      }}
    />
  );
}

export function BookmarkFormDialog({
  open,
  onOpenChange,
  bookmark,
}: BookmarkFormDialogProps) {

  const {
    control,
    errors,
    isPending,
    isEdit,
    register,
    handleSubmit,
    onSubmit,
  } = useBookmarkForm({ bookmark, isFormOpen: open, onOpenChange });


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit bookmark" : "Add bookmark"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the details of this bookmark."
              : "Save a new link to your collection."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
          <div className="grid gap-2">
            <Label htmlFor="bookmark-title">Title</Label>
            <Input
              id="bookmark-title"
              aria-invalid={!!errors.title}
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bookmark-url">URL</Label>
            <Input
              id="bookmark-url"
              type="url"
              placeholder="https://example.com"
              aria-invalid={!!errors.url}
              {...register("url")}
            />
            {errors.url && (
              <p className="text-sm text-destructive">{errors.url.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bookmark-description">Description</Label>
            <Textarea
              id="bookmark-description"
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bookmark-tags">Tags</Label>
            <Controller
              control={control}
              name="tags"
              render={({ field }) => (
                <TagsInput
                  key={`${open}-${bookmark?.id ?? "new"}`}
                  id="bookmark-tags"
                  tags={field.value ?? []}
                  invalid={!!errors.tags}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            {errors.tags && (
              <p className="text-sm text-destructive">
                {errors.tags.message ?? "Invalid tags"}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEdit ? "Save changes" : "Add bookmark"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
