import { Suspense } from "react";
import { AppHeader } from "@/shared/components/layout/app-header";
import { AppSidebar } from "@/shared/components/layout/app-sidebar";
import { AppSidebarProvider } from "@/shared/components/layout/app-sidebar-provider";
import { SidebarInset } from "@/shared/components/ui/sidebar";
import { listTags } from "@/features/tags/queries";

/** Signed-in shell. Kept out of the root layout so login and signup don't load user data. */
export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [tags, archivedTags] = await Promise.all([
    listTags(),
    listTags(true),
  ]);

  return (
    <AppSidebarProvider>
      {/* Sidebar and header read URL search params on the client, which needs a Suspense boundary. */}
      <Suspense>
        <AppSidebar tags={tags} archivedTags={archivedTags} />
      </Suspense>
      <SidebarInset>
        <Suspense>
          <AppHeader />
        </Suspense>
        {children}
      </SidebarInset>
    </AppSidebarProvider>
  );
}
