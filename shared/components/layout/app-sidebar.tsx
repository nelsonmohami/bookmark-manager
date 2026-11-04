"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";
import { ArchiveIcon, BookBookmarkIcon, HouseIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "../ui/button";
import { TagFilters } from "@/features/tags/ui/components/tag-filters";
import type { TagWithCount } from "@/features/tags/domain/tag-repository";
import {
  parseSearchParams,
  serializeSearchParams,
} from "@/features/search/search-params";

const navItems = [
  { title: "Home", href: "/", icon: HouseIcon, archived: false },
  { title: "Archived", href: "/?archived=true", icon: ArchiveIcon, archived: true },
];

export function AppSidebar({
  tags,
  archivedTags,
}: {
  tags: TagWithCount[];
  archivedTags: TagWithCount[];
}) {
  const {toggleSidebar} = useSidebar();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = parseSearchParams(Object.fromEntries(searchParams));
  const showingArchived = filters.archived;
  const resetHref = `${pathname}${serializeSearchParams({ ...filters, tags: [] })}`;
  return (
    <Sidebar>
      <SidebarHeader className="flex-row justify-between">
        <Link href="/" className="flex items-center gap-2 px-2 py-1 font-bold">
          <BookBookmarkIcon size={20} className="text-white bg-primary rounded p-1" />
          <span className="text-sm font-medium font-weight-bold">
            Bookmark Manager
          </span>
        </Link>
        <Button variant="ghost" size="icon" className="lg:hidden"
          onClick={toggleSidebar}>
          <XIcon size="24"/>
        </Button>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem 
                  key={item.title}
                  onClick={() => toggleSidebar()}
                >
                  <SidebarMenuButton render={<Link href={item.href} />} isActive={pathname === "/" && item.archived === showingArchived}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <div className="flex items-center justify-between pr-2">
            <SidebarGroupLabel>TAGS</SidebarGroupLabel>
            {filters.tags.length > 0 && (
              <Link href={resetHref} className="text-xs text-muted-foreground underline">
                Reset
              </Link>
            )}
          </div>
          <SidebarGroupContent>
            <TagFilters
              tags={showingArchived ? archivedTags.filter((tag) => tag.count > 0) : tags}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
