/**
 * Development seed: loads prisma/seed-data.json into the database.
 * Safe to run repeatedly (upserts by id). Refuses to run in production.
 *
 * Run with: npm run db:seed
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { slugify } from "../shared/lib/slugify";
import seedData from "./seed-data.json";

if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to seed: NODE_ENV is production.");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set.");
}

// lib/db.ts is `server-only` and can't run in a script, so build a client here.
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  for (const bookmark of seedData.bookmarks) {
    const { id, tags, createdAt, lastVisited, ...fields } = bookmark;

    const data = {
      ...fields,
      createdAt: new Date(createdAt),
      lastVisited: lastVisited ? new Date(lastVisited) : null,
    };
    const tagConnections = tags.map((name) => ({
      where: { slug: slugify(name) },
      create: { name, slug: slugify(name) },
    }));

    await prisma.bookmark.upsert({
      where: { id },
      create: { id, ...data, tags: { connectOrCreate: tagConnections } },
      // Replace tags on re-run so the seed file stays the source of truth.
      update: { ...data, tags: { set: [], connectOrCreate: tagConnections } },
    });
  }

  const [bookmarks, tags] = await Promise.all([
    prisma.bookmark.count(),
    prisma.tag.count(),
  ]);
  console.log(`Seeded ${bookmarks} bookmarks and ${tags} tags.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
