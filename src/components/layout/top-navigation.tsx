"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { CommandPalette } from "./command-palette";
import { UserMenu } from "./user-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/search": "Search Jobs",
  "/internships": "Internships",
  "/companies": "Companies",
  "/saved": "Saved Jobs",
  "/applications": "Applications",
  "/alerts": "Job Alerts",
  "/profile": "Profile",
  "/settings": "Settings",
};

interface TopNavigationProps {
  onMobileMenuToggle: () => void;
}

export function TopNavigation({ onMobileMenuToggle }: TopNavigationProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentTitle = Object.entries(routeTitles).find(([path]) =>
    pathname.startsWith(path)
  )?.[1] ?? "Dashboard";

  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border/50 bg-background/80 backdrop-blur-xl px-4 sm:px-6 transition-all duration-300",
        scrolled && "shadow-sm"
      )}
    >
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuToggle}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
        aria-label="Toggle menu"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Page title (mobile) / Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <h1 className="text-sm font-semibold truncate">{currentTitle}</h1>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Command palette */}
      <div className="hidden sm:block w-full max-w-sm">
        <CommandPalette />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        )}

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-medium text-white">
                3
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
              <span className="text-sm font-semibold">Notifications</span>
              <button className="text-xs text-indigo-400 hover:text-indigo-300">
                Mark all read
              </button>
            </div>
            <div className="py-2">
              {[
                {
                  title: "New match found",
                  description: "Senior React Developer at Stripe - 92% match",
                  time: "2m ago",
                },
                {
                  title: "Application viewed",
                  description: "Google viewed your application",
                  time: "1h ago",
                },
                {
                  title: "Skill gap alert",
                  description: "3 new skills trending in your field",
                  time: "3h ago",
                },
              ].map((notif, i) => (
                <button
                  key={i}
                  className="w-full px-4 py-3 text-left transition-colors hover:bg-accent"
                >
                  <div className="text-sm font-medium">{notif.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {notif.description}
                  </div>
                  <div className="text-[10px] text-muted-foreground/60 mt-1">
                    {notif.time}
                  </div>
                </button>
              ))}
            </div>
            <div className="border-t border-border/50 p-2">
              <button className="w-full rounded-lg px-3 py-1.5 text-center text-xs text-muted-foreground transition-colors hover:bg-accent">
                View all notifications
              </button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
}
