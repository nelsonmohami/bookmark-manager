"use client";

import { useTheme } from "next-themes";
import { Button } from "@/shared/components/ui/button";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      size="icon"
      variant="outline"
      aria-label="Toggle theme"
    >
      <SunIcon size={24} className="hidden dark:block" />
      <MoonIcon size={24} className="dark:hidden" />
    </Button>
  );
}
