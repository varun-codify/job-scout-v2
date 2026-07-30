"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Command,
  ArrowRight,
  Clock,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const suggestions = [
  { text: "Remote React Developer", type: "trending" },
  { text: "AI/ML Internship", type: "trending" },
  { text: "Entry Level Product Manager", type: "trending" },
  { text: "Cybersecurity Freshers", type: "trending" },
  { text: "Senior Frontend Engineer", type: "trending" },
];

interface SearchBarProps {
  onSearch: (query: string) => void;
  query: string;
  setQuery: (query: string) => void;
}

export function SearchBar({ onSearch, query, setQuery }: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = suggestions.filter((s) =>
    s.text.toLowerCase().includes(query.toLowerCase())
  );
  const allItems = [
    ...(query.trim()
      ? [{ text: `Search "${query}"`, type: "action" as const }]
      : []),
    ...filteredSuggestions.map((s) => ({ text: s.text, type: s.type as "trending" | "action" })),
    ...history.map((h) => ({ text: h, type: "history" as const })),
  ];

  const handleSearch = useCallback(
    (term: string) => {
      if (!term.trim()) return;
      onSearch(term);
      setHistory((prev) => [term, ...prev.filter((h) => h !== term)].slice(0, 5));
      setFocused(false);
      inputRef.current?.blur();
    },
    [onSearch]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!focused || allItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, allItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const idx = selectedIndex >= 0 ? selectedIndex : 0;
        if (allItems[idx]) {
          handleSearch(allItems[idx].text);
        }
      } else if (e.key === "Escape") {
        setFocused(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [focused, allItems, selectedIndex, handleSearch]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(-1);
  }, [query]);

  return (
    <div className="relative">
      <div
        className={cn(
          "relative flex items-center gap-2 rounded-2xl border bg-card/50 transition-all duration-300",
          focused
            ? "border-indigo-500/50 shadow-lg shadow-indigo-500/5 ring-1 ring-indigo-500/20"
            : "border-border/50 hover:border-border hover:shadow-sm"
        )}
      >
        <Search className="ml-4 h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder="Search jobs, skills, companies..."
          className="flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground/50"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="mr-2 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <kbd className="mr-3 hidden h-6 items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
          <Command className="h-3 w-3" />K
        </kbd>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {focused && allItems.length > 0 && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-border/50 bg-background shadow-xl z-50"
          >
            <div className="py-2">
              {query.trim() && (
                <button
                  onMouseDown={() => handleSearch(query)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-accent"
                >
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Search for{" "}
                    <span className="font-medium">&ldquo;{query}&rdquo;</span>
                  </span>
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                </button>
              )}

              {filteredSuggestions.length > 0 && (
                <div className="px-4 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Trending Searches
                </div>
              )}
              {filteredSuggestions.map((s) => (
                <button
                  key={s.text}
                  onMouseDown={() => handleSearch(s.text)}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent"
                >
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  {s.text}
                </button>
              ))}

              {history.length > 0 && (
                <>
                  <div className="border-t border-border/50 mt-2 pt-2">
                    <div className="px-4 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Recent Searches
                    </div>
                    {history.map((h) => (
                      <button
                        key={h}
                        onMouseDown={() => handleSearch(h)}
                        className="flex w-full items-center gap-3 px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent"
                      >
                        <Clock className="h-4 w-4" />
                        {h}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
