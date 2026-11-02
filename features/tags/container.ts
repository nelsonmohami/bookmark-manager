import "server-only";
import { prisma } from "@/lib/db";
import { PrismaTagRepository } from "./infrastructure/prisma-tag-repository";
import { TagQueryService } from "./services/tag-query-service";

export const tagQueryService = new TagQueryService(
  new PrismaTagRepository(prisma),
);
