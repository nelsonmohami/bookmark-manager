import { z } from "zod";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { TagNormalizer } from "@/features/tags/tag-normalizer";
import type {
  BookmarkDraft,
  BookmarkReader,
  BookmarkWriter,
} from "../domain/bookmark-repository";
import type { DescriptionResolver } from "../domain/description-resolver";
import type { FaviconResolver } from "../domain/favicon-resolver";
import {
  bookmarkIdSchema,
  bookmarkSchema,
  DESCRIPTION_MAX_LENGTH,
  NO_DESCRIPTION,
  type BookmarkInput,
} from "../schemas";

/** Use cases that change bookmarks. Depends only on abstractions. */
export class BookmarkService {
  constructor(
    private readonly reader: BookmarkReader,
    private readonly writer: BookmarkWriter,
    private readonly favicons: FaviconResolver,
    private readonly tagNormalizer: TagNormalizer,
    private readonly descriptions: DescriptionResolver,
  ) {}

  async create(input: BookmarkInput): Promise<{ id: string }> {
    const draft = await this.toDraft(input, null);
    return await this.writer.create(draft);
  }

  async update(id: string, input: BookmarkInput): Promise<void> {
    this.assertId(id);
    const current = await this.reader.findById(id);
    if (!current) throw new NotFoundError("Bookmark");

    // Keep the stored favicon unless the URL changed.
    const keepFavicon = (url: string) =>
      url === current.url ? current.favicon : null;
    await this.writer.update(id, await this.toDraft(input, keepFavicon, id));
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
  private async toDraft(
    input: BookmarkInput,
    existingFavicon: ((url: string) => string | null) | null,
    ownId: string | null = null,
  ): Promise<BookmarkDraft> {
    const parsed = bookmarkSchema.safeParse(input);
    if (!parsed.success) {
      throw new ValidationError(z.flattenError(parsed.error).fieldErrors);
    }
    const { title, url, tags } = parsed.data;
    await this.assertUrlAvailable(url, ownId);
    const description = await this.resolveDescription(url, parsed.data.description);

    return {
      title,
      url,
      description,
      favicon: existingFavicon?.(url) ?? this.favicons.resolve(url),
      tags: this.tagNormalizer.normalize(tags),
    };
  }

  /** Rejects a URL already used by another bookmark (including archived ones). */
  private async assertUrlAvailable(url: string, ownId: string | null): Promise<void> {
    const existing = await this.reader.findByUrl(url);
    if (existing && existing.id !== ownId) {
      throw new ValidationError({
        url: [
          existing.isArchived
            ? "This URL is already bookmarked (in your archive)"
            : "This URL is already bookmarked",
        ],
      });
    }
  }

  /** Uses the given description, else the site's meta description, else a placeholder. */
  private async resolveDescription(url: string, given: string): Promise<string> {
    if (given) return given;
    const fetched = (await this.descriptions.resolve(url))?.trim();
    return fetched ? fetched.slice(0, DESCRIPTION_MAX_LENGTH) : NO_DESCRIPTION;
  }
}
