import { z } from "zod";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { TagNormalizer } from "@/features/tags/tag-normalizer";
import type {
  BookmarkDraft,
  BookmarkReader,
  BookmarkWriter,
} from "../domain/bookmark-repository";
import type { FaviconResolver } from "../domain/favicon-resolver";
import { bookmarkIdSchema, bookmarkSchema, type BookmarkInput } from "../schemas";

/** Use cases that change bookmarks. Depends only on abstractions. */
export class BookmarkService {
  constructor(
    private readonly reader: BookmarkReader,
    private readonly writer: BookmarkWriter,
    private readonly favicons: FaviconResolver,
    private readonly tagNormalizer: TagNormalizer,
  ) {}

  async create(input: BookmarkInput): Promise<{ id: string }> {
    const draft = this.toDraft(input, null);
    return await this.writer.create(draft);
  }

  async update(id: string, input: BookmarkInput): Promise<void> {
    this.assertId(id);
    const current = await this.reader.findById(id);
    if (!current) throw new NotFoundError("Bookmark");

    // Keep the stored favicon unless the URL changed.
    const keepFavicon = (url: string) =>
      url === current.url ? current.favicon : null;
    await this.writer.update(id, this.toDraft(input, keepFavicon));
  }

  async pin(id: string, pinned: boolean): Promise<void> {
    this.assertId(id);
    return await this.writer.setPinned(id, pinned);
  }

  async archive(id: string, isArchived: boolean): Promise<void> {
    this.assertId(id);
    return await this.writer.setArchived(id, isArchived);
  }

  async visit(id: string): Promise<{ url: string }> {
    this.assertId(id);
    return await this.writer.recordVisit(id);
  }

  async delete(id: string): Promise<void> {
    this.assertId(id);
    return await this.writer.delete(id);
  }

  private assertId(id: string): void {
    if (!bookmarkIdSchema.safeParse(id).success) {
      throw new NotFoundError("Bookmark");
    }
  }

  /**
   * Validates input and builds a draft. `existingFavicon` returns the favicon
   * to reuse for a URL, or null to resolve a fresh one.
   */
  private toDraft(
    input: BookmarkInput,
    existingFavicon: ((url: string) => string | null) | null,
  ): BookmarkDraft {
    const parsed = bookmarkSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(z.flattenError(parsed.error).fieldErrors);
    }
    const { title, url, description, tags } = parsed.data;

    return {
      title,
      url,
      description: description || null,
      favicon: existingFavicon?.(url) ?? this.favicons.resolve(url),
      tags: this.tagNormalizer.normalize(tags),
    };
  }
}
