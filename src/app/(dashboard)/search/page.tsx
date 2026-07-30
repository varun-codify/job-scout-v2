"use client";

import { useState, useCallback, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/search/search-bar";
import { SearchFilters, type FilterState } from "@/components/search/search-filters";
import { SearchResults } from "@/components/search/search-results";
import { ResultsSkeleton } from "@/components/search/search-results";
import type { JobCardData } from "@/components/search/job-card";

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("query") ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get("query") ?? "");
  const [results, setResults] = useState<JobCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<FilterState>({
    types: [],
    locations: [],
    experience: [],
    salary: [],
    date: [],
  });
  const [sort, setSort] = useState(searchParams.get("sort") ?? "match");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch saved job IDs on mount
  useEffect(() => {
    fetch("/api/saved")
      .then((res) => res.json())
      .then((data) => {
        if (data.jobs) {
          setSavedJobIds(new Set(data.jobs.map((j: { opportunityId: string }) => j.opportunityId)));
        }
      })
      .catch(() => {});
  }, []);

  const runSearch = useCallback(
    async (q: string, activeFilters: FilterState, activeSort: string) => {
      setLoading(true);

      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(async () => {
        try {
          const params = new URLSearchParams();
          if (q.trim()) params.set("query", q.trim());
          if (activeFilters.types.length) params.set("types", activeFilters.types.join(","));
          if (activeFilters.locations.length) params.set("locations", activeFilters.locations.join(","));
          if (activeFilters.experience.length) params.set("experience", activeFilters.experience.join(","));
          if (activeFilters.salary.length) params.set("salary", activeFilters.salary.join(","));
          if (activeFilters.date.length) params.set("date", activeFilters.date.join(","));
          if (activeSort !== "match") params.set("sort", activeSort);
          params.set("pageSize", "50");

          const res = await fetch(`/api/opportunities/search?${params.toString()}`);
          const data = await res.json();

          setResults(data.jobs ?? []);
          setTotal(data.total ?? 0);
        } catch (error) {
          console.error("Search failed:", error);
          setResults([]);
          setTotal(0);
        } finally {
          setLoading(false);
          timerRef.current = null;
        }
      }, 300);
    },
    []
  );

  // Re-run search when debounced query, filters, or sort change
  useEffect(() => {
    runSearch(debouncedQuery, filters, sort);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [debouncedQuery, filters, sort, runSearch]);

  // Run initial search if query present in URL
  useEffect(() => {
    const q = searchParams.get("query");
    if (q) {
      setQuery(q);
      setDebouncedQuery(q);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = useCallback((q: string) => {
    setQuery(q);
    setDebouncedQuery(q);
    router.push(`/search?query=${encodeURIComponent(q)}`, { scroll: false });
  }, [router]);

  const handleQueryChange = useCallback((q: string) => {
    setQuery(q);
  }, []);

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  const handleSortChange = useCallback((newSort: string) => {
    setSort(newSort);
    router.push(`/search?sort=${newSort}${query ? `&query=${encodeURIComponent(query)}` : ""}`, { scroll: false });
  }, [router, query]);

  const handleSaveToggle = useCallback(
    (jobId: string, saved: boolean) => {
      setSavedJobIds((prev) => {
        const next = new Set(prev);
        if (saved) {
          next.add(jobId);
        } else {
          next.delete(jobId);
        }
        return next;
      });
    },
    []
  );

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="max-w-3xl mx-auto w-full">
        <SearchBar
          onSearch={handleSearch}
          query={query}
          setQuery={handleQueryChange}
        />
      </div>

      {/* Results Area */}
      <div className="flex gap-6">
        <SearchFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />
        <div className="flex-1 min-w-0">
          <SearchResults
            jobs={results}
            query={debouncedQuery}
            loading={loading}
            total={total}
            savedJobIds={savedJobIds}
            sort={sort}
            onSortChange={handleSortChange}
            onSaveToggle={handleSaveToggle}
          />
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <SearchPageContent />
    </Suspense>
  );
}
