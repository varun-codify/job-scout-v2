"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  Search,
  TrendingUp,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { getCompanies, getCompanyIndustries } from "@/lib/actions/companies";
import type { CompanyResult } from "@/lib/actions/companies";
const trendColors: Record<string, string> = {
  rapidly_growing: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  growing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  stable: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  declining: "bg-red-500/10 text-red-400 border-red-500/20",
};

const trendLabels: Record<string, string> = {
  rapidly_growing: "Rapidly Growing",
  growing: "Growing",
  stable: "Stable",
  declining: "Declining",
};

export default function CompaniesPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyResult[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [companyData, industryData] = await Promise.all([
          getCompanies(),
          getCompanyIndustries(),
        ]);
        setCompanies(companyData);
        setIndustries(industryData);
      } catch (error) {
        console.error("Failed to load companies:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = useMemo(
    () =>
      companies.filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase());
        const matchesIndustry =
          !selectedIndustry || c.industry === selectedIndustry;
        return matchesSearch && matchesIndustry;
      }),
    [companies, search, selectedIndustry]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Companies"
          description="Explore company profiles, hiring trends, and open positions"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-[160px] border-border/50 bg-card/50 p-5">
              <div className="flex gap-4">
                <Skeleton className="h-14 w-14 rounded-2xl" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Companies"
        description="Explore company profiles, hiring trends, and open positions"
      />

      {/* Search + Industry Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 rounded-xl border-border/50 bg-card/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedIndustry(null)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
              !selectedIndustry
                ? "bg-indigo-500/10 text-indigo-400"
                : "bg-muted text-muted-foreground hover:bg-accent"
            )}
          >
            All
          </button>
          {industries.map((industry) => (
            <button
              key={industry}
              onClick={() => setSelectedIndustry(industry)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                selectedIndustry === industry
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              )}
            >
              {industry}
            </button>
          ))}
        </div>
      </div>

      {/* Company Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-card/50 p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-6 text-lg font-semibold">No companies found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filtered.map((company) => (
            <motion.div
              key={company.id}
              variants={fadeInUp}
              onClick={() => router.push(`/companies/${company.slug}`)}
              className="group cursor-pointer"
            >
              <Card className="relative h-full overflow-hidden border-border/50 bg-card/50 p-5 transition-all duration-300 hover:border-border hover:bg-card/80 hover:shadow-xl hover:shadow-black/5">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
                    <span className="text-lg font-bold text-indigo-400">
                      {company.logo ?? company.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold">{company.name}</h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {company.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] px-1.5 py-0",
                          trendColors[company.hiringTrend] ?? ""
                        )}
                      >
                        <TrendingUp className="h-3 w-3 mr-0.5" />
                        {trendLabels[company.hiringTrend] ?? company.hiringTrend}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0"
                      >
                        {company.openJobs} open
                      </Badge>
                      {company.headquarters && (
                        <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {company.headquarters.split(",")[0]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
