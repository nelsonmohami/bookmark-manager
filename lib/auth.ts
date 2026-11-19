import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins";
import { prisma } from "@/lib/db";
import { adoptGuestData, deleteStaleGuests, seedGuestBookmarks } from "@/features/auth/guest-data";
import { defaultTagsFor } from "@/features/tags/default-tags";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/anonymous": { window: 60, max: 5 },
    },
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
          if (!user.isAnonymous) return;
          await deleteStaleGuests();
          await seedGuestBookmarks(user.id);
        },
      },
    },
  },
  plugins: [
    anonymous({
      generateName: () => "Guest",
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        await adoptGuestData(anonymousUser.user.id, newUser.user.id);
      },
    }),
    // Must be last: lets server actions set the session cookie.
    nextCookies(),
  ],
});
