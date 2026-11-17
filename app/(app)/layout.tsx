import { AppHeader } from "@/shared/components/layout/app-header";
import { AppSidebar } from "@/shared/components/layout/app-sidebar";
import { AppSidebarProvider } from "@/shared/components/layout/app-sidebar-provider";
import { SidebarInset } from "@/shared/components/ui/sidebar";
import { GuestBanner } from "@/features/auth/ui/guest-banner";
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
      <AppSidebar tags={tags} archivedTags={archivedTags} />
      <SidebarInset>
        <AppHeader />
        <GuestBanner />
        {children}
      </SidebarInset>
    </AppSidebarProvider>
  );
}
