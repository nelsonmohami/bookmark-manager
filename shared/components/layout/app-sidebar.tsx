"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";
import { ArchiveIcon, BookBookmarkIcon, HouseIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "../ui/button";

const navItems = [
  { title: "Home", href: "/", icon: HouseIcon, archived: false },
  { title: "Archived", href: "/?archived=true", icon: ArchiveIcon, archived: true },
];

export function AppSidebar() {
  const {toggleSidebar} = useSidebar();
  const pathname = usePathname();
  const showingArchived = useSearchParams().get("archived") === "true";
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
      </SidebarContent>
    </Sidebar>
  );
}
