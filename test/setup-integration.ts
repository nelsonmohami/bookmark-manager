import { afterAll, beforeEach } from "vitest";
import { getTestDatabaseUrl } from "./support/test-database";

// Must be set before anything imports lib/db, which reads DATABASE_URL.
process.env.DATABASE_URL = getTestDatabaseUrl();

const { prisma } = await import("@/lib/db");

// Every test starts from an empty database, so tests can't affect each other.
beforeEach(async () => {
  await prisma.bookmark.deleteMany();
  await prisma.tag.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
