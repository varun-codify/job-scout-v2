"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal, RotateCcw, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const jobTypes = [
  { value: "full-time", label: "Full-Time" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
  { value: "contract", label: "Contract" },
];

const locationTypes = [
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "On-site" },
];

const experienceLevels = [
  { value: "0-1", label: "Entry (0-1 yrs)" },
  { value: "1-3", label: "Junior (1-3 yrs)" },
  { value: "3-5", label: "Mid (3-5 yrs)" },
  { value: "5-8", label: "Senior (5-8 yrs)" },
  { value: "8+", label: "Lead (8+ yrs)" },
];

const salaryRanges = [
  { value: "0-5", label: "₹0 - ₹5L" },
  { value: "5-10", label: "₹5L - ₹10L" },
  { value: "10-20", label: "₹10L - ₹20L" },
  { value: "20-30", label: "₹20L - ₹30L" },
  { value: "30+", label: "₹30L+" },
];

const datePosted = [
  { value: "24h", label: "Past 24 hours" },
  { value: "3d", label: "Past 3 days" },
  { value: "7d", label: "Past week" },
  { value: "14d", label: "Past 2 weeks" },
  { value: "30d", label: "Past month" },
];

interface FilterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function FilterSection({ title, children, defaultOpen = true }: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/50 pb-4 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {title}
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && <div className="space-y-1 mt-1">{children}</div>}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
}

function FilterChip({ label, selected, onClick }: FilterChipProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center rounded-lg px-3 py-1.5 text-xs transition-all",
        selected
          ? "bg-indigo-500/10 text-indigo-400 font-medium"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}

export interface FilterState {
  types: string[];
  locations: string[];
  experience: string[];
  salary: string[];
  date: string[];
}

const defaultFilters: FilterState = {
  types: [],
  locations: [],
  experience: [],
  salary: [],
  date: [],
};

interface SearchFiltersProps {
  className?: string;
  filters?: FilterState;
  onFilterChange?: (filters: FilterState) => void;
}

export function SearchFilters({ className, filters, onFilterChange }: SearchFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(defaultFilters);

  const activeFilters = filters ?? localFilters;
  const setActiveFilters = onFilterChange ?? setLocalFilters;

  const toggleFilter = (field: keyof FilterState, value: string) => {
    const prev = activeFilters[field];
    setActiveFilters({
      ...activeFilters,
      [field]: prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value],
    });
  };

  const clearAll = () => {
    setActiveFilters(defaultFilters);
  };

  const totalActive =
    activeFilters.types.length +
    activeFilters.locations.length +
    activeFilters.experience.length +
    activeFilters.salary.length +
    activeFilters.date.length;

  const content = (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="text-sm font-semibold">Filters</span>
          {totalActive > 0 && (
            <Badge className="h-5 px-1.5 text-[10px] bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
              {totalActive}
            </Badge>
          )}
        </div>
        {totalActive > 0 && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <ScrollArea className="h-[calc(100vh-12rem)] px-3">
        <div className="space-y-0">
          <FilterSection title="Job Type">
            {jobTypes.map((type) => (
              <FilterChip
                key={type.value}
                label={type.label}
                selected={      activeFilters.types.includes(type.value)}
                onClick={() => toggleFilter("types", type.value)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Location">
            {locationTypes.map((loc) => (
              <FilterChip
                key={loc.value}
                label={loc.label}
                selected={      activeFilters.locations.includes(loc.value)}
                onClick={() => toggleFilter("locations", loc.value)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Experience">
            {experienceLevels.map((exp) => (
              <FilterChip
                key={exp.value}
                label={exp.label}
                selected={      activeFilters.experience.includes(exp.value)}
                onClick={() => toggleFilter("experience", exp.value)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Salary Range">
            {salaryRanges.map((sal) => (
              <FilterChip
                key={sal.value}
                label={sal.label}
                selected={      activeFilters.salary.includes(sal.value)}
                onClick={() => toggleFilter("salary", sal.value)}
              />
            ))}
          </FilterSection>

          <FilterSection title="Date Posted" defaultOpen={false}>
            {datePosted.map((d) => (
              <FilterChip
                key={d.value}
                label={d.label}
                selected={      activeFilters.date.includes(d.value)}
                onClick={() => toggleFilter("date", d.value)}
              />
            ))}
          </FilterSection>
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <>
      {/* Desktop Filters */}
      <div className={cn("hidden lg:block w-60 shrink-0", className)}>
        <div className="sticky top-0 rounded-xl border border-border/50 bg-card/50">
          {content}
        </div>
      </div>

      {/* Mobile Filters */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="lg:hidden gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {totalActive > 0 && (
              <Badge className="h-4 px-1 text-[9px] bg-indigo-500/10 text-indigo-400">
                {totalActive}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="px-4 py-4 border-b border-border/50">
            <SheetTitle className="text-sm font-semibold">Filters</SheetTitle>
          </SheetHeader>
          {content}
        </SheetContent>
      </Sheet>
    </>
  );
}
