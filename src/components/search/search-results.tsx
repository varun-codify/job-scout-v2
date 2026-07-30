"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpDown,
  SearchX,
  Search,
} from "lucide-react";
import { JobCard, type JobCardData } from "./job-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
interface SearchResultsProps {
  jobs: JobCardData[];
  query: string;
  loading?: boolean;
  total?: number;
  savedJobIds?: Set<string>;
  sort?: string;
  onSortChange?: (sort: string) => void;
  onSaveToggle?: (jobId: string, saved: boolean) => void;
}

export function ResultsSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-border/50 bg-card/50 p-5"
        >
          <div className="flex gap-4">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-md" />
                <Skeleton className="h-5 w-20 rounded-md" />
                <Skeleton className="h-5 w-24 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyResults({ query }: { query: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-card/50 p-12 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
        <SearchX className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="mt-6 text-lg font-semibold">No results found</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">
        {query
          ? `We couldn't find any opportunities matching "${query}". Try adjusting your search or filters.`
          : "Start typing to search through thousands of opportunities."}
      </p>
      {query && (
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {["Try different keywords", "Remove some filters", "Broaden location"].map(
            (tip) => (
              <span
                key={tip}
                className="inline-flex items-center rounded-full border border-border/50 bg-background px-3 py-1 text-xs text-muted-foreground"
              >
                {tip}
              </span>
            )
          )}
        </div>
      )}
    </motion.div>
  );
}

function InitialState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-card/50 p-12 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
        <Search className="h-8 w-8 text-indigo-400" />
      </div>
      <h3 className="mt-6 text-lg font-semibold">Discover your next opportunity</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">
        Search across thousands of jobs, internships, and freelance opportunities.
        Use the filters to narrow down exactly what you&apos;re looking for.
      </p>
    </motion.div>
  );
}

const sortOptions = [
  { value: "match", label: "Best Match" },
  { value: "newest", label: "Most Recent" },
  { value: "oldest", label: "Oldest First" },
  { value: "salary-high", label: "Highest Salary" },
  { value: "salary-low", label: "Lowest Salary" },
];

export function SearchResults({
  jobs,
  query,
  loading,
  total = 0,
  savedJobIds,
  sort: externalSort,
  onSortChange,
  onSaveToggle,
}: SearchResultsProps) {
  const [localSort, setLocalSort] = useState("match");
  const sort = externalSort ?? localSort;
  const setSort = onSortChange ?? setLocalSort;
  const [visibleCount, setVisibleCount] = useState(10);

  if (loading) return <ResultsSkeleton />;

  if (!query) return <InitialState />;

  if (jobs.length === 0) return <EmptyResults query={query} />;

  const visibleJobs = jobs.slice(0, visibleCount);

  return (
    <div className="space-y-4">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{total}</span>{" "}
          opportunities found
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 text-xs">
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortOptions.find((o) => o.value === sort)?.label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {sortOptions.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => setSort(option.value)}
                className="text-xs"
              >
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Job Cards */}
      <div className="space-y-3">
        {visibleJobs.map((job, index) => (
          <JobCard
            key={job.id}
            job={job}
            index={index}
            saved={savedJobIds?.has(job.id) ?? false}
            onSaveToggle={onSaveToggle}
          />
        ))}
      </div>

      {/* Load More */}
      {visibleCount < jobs.length && (
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setVisibleCount((prev) => prev + 10)}
            className="rounded-xl"
          >
            Show More Results ({jobs.length - visibleCount} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}
