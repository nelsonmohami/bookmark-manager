import "server-only";
import { prisma } from "@/lib/db";
import { TagNormalizer } from "@/features/tags/tag-normalizer";
import { GoogleFaviconResolver } from "./infrastructure/google-favicon-resolver";
import { MetaDescriptionResolver } from "./infrastructure/meta-description-resolver";
import { PrismaBookmarkRepository } from "./infrastructure/prisma-bookmark-repository";
import { BookmarkQueryService } from "./services/bookmark-query-service";
import { BookmarkService } from "./services/bookmark-service";

// Composition root: the only place that knows the concrete implementations.
const repository = new PrismaBookmarkRepository(prisma);

export const bookmarkService = new BookmarkService(
  repository,
  repository,
  new GoogleFaviconResolver(),
  new TagNormalizer(),
  new MetaDescriptionResolver(),
);

export const bookmarkQueryService = new BookmarkQueryService(repository);
