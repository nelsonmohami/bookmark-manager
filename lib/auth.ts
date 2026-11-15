import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import { defaultTagsFor } from "@/features/tags/default-tags";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Runs for every sign-up method (email, Google, and guest accounts).
        after: async (user) => {
          await prisma.tag.createMany({
            data: defaultTagsFor(user.id),
            skipDuplicates: true,
          });
        },
      },
    },
  },
  // Must be last: lets server actions set the session cookie.
  plugins: [nextCookies()],
});
