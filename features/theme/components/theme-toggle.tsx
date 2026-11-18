"use client";

import { useTheme } from "next-themes";
import { Button } from "@/shared/components/ui/button";
import { MoonIcon, SunIcon } from "@phosphor-icons/react";
import { ThemeSwitcher } from "@/shared/components/kibo-ui/theme-switcher";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return <ThemeSwitcher 
    defaultValue="system" 
    onChange={setTheme} 
    value={resolvedTheme as "light" | "dark" | "system"} 
  />;
}


