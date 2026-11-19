import { afterAll, beforeEach } from "vitest";
import { getTestDatabaseUrl } from "./support/test-database";
import { TEST_USERS } from "./support/users";

// Must be set before anything imports lib/db, which reads DATABASE_URL.
process.env.DATABASE_URL = getTestDatabaseUrl();

const { prisma } = await import("@/lib/db");

// Every test starts from an empty database, so tests can't affect each other.
beforeEach(async () => {
  // Deleting users cascades to their bookmarks and tags.
  await prisma.user.deleteMany();
  await prisma.user.createMany({ data: TEST_USERS });
});

afterAll(async () => {
  await prisma.$disconnect();
});
