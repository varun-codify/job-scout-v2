"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  ArrowRight,
  Sparkles,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { WelcomeHeader } from "@/components/dashboard/welcome-header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { getDashboardData, type DashboardData } from "@/lib/actions/dashboard";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getDashboardData();
        setData(result);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const locationTypeColors: Record<string, string> = {
    remote: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    hybrid: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    onsite: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  };

  const typeColors: Record<string, string> = {
    "full-time": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    internship: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    freelance: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    contract: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  };

  if (error) {
    return (
      <div className="space-y-8">
        <WelcomeHeader />
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-card/50 p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <h3 className="mt-6 text-lg font-semibold">Something went wrong</h3>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <WelcomeHeader />
      <StatsCards
        data={
          data
            ? {
                totalOpportunities: data.totalOpportunities,
                savedCount: data.savedCount,
                applicationsCount: data.applicationsCount,
                profileStrength: 72,
              }
            : undefined
        }
        loading={loading}
      />

      {/* Recent Opportunities */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Opportunities</h2>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-xs"
            onClick={() => router.push("/search")}
          >
            View all <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="h-[120px] border-border/50 bg-card/50 p-4">
                <div className="flex gap-4">
                  <Skeleton className="h-12 w-12 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : data && data.recentOpportunities.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {data.recentOpportunities.slice(0, 6).map((job) => (
              <motion.div
                key={job.id}
                variants={fadeInUp}
                onClick={() => router.push(`/jobs/${job.slug}`)}
              >
                <Card className="group relative overflow-hidden border-border/50 bg-card/50 p-4 transition-all duration-300 hover:border-border hover:bg-card/80 hover:shadow-lg hover:shadow-black/5 cursor-pointer h-full">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
                      <span className="text-sm font-bold text-indigo-400">
                        {job.companyLogo ?? job.company.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold">{job.title}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {job.company}
                          </p>
                        </div>
                        {job.featured && (
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-3 w-3" />
                          {job.location}
                        </span>
                        {job.salaryText && (
                          <span>{job.salaryText}</span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${
                            locationTypeColors[job.locationType] ??
                            "bg-gray-500/10 text-gray-400"
                          }`}
                        >
                          {job.locationType}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 ${
                            typeColors[job.type] ??
                            "bg-gray-500/10 text-gray-400"
                          }`}
                        >
                          {job.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <Card className="border-border/50 bg-card/50 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No opportunities found in the database.
            </p>
          </Card>
        )}
      </section>

      {/* Trending Opportunities */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-indigo-400" />
            Trending This Week
          </h2>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="h-[140px] border-border/50 bg-card/50 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-3" />
                <Skeleton className="h-4 w-1/3 mt-2" />
              </Card>
            ))}
          </div>
        ) : data && data.trendingOpportunities.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {data.trendingOpportunities.slice(0, 3).map((job, i) => (
              <motion.div
                key={job.id}
                variants={fadeInUp}
                onClick={() => router.push(`/jobs/${job.slug}`)}
              >
                <Card className="group relative overflow-hidden border-border/50 bg-card/50 p-5 transition-all duration-300 hover:border-indigo-500/30 hover:bg-card/80 hover:shadow-lg hover:shadow-indigo-500/5 cursor-pointer h-full">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 ring-1 ring-purple-500/20">
                      <span className="text-xs font-bold text-purple-400">
                        {job.companyLogo ?? job.company.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold truncate">
                        {job.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {job.company}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] px-1.5 py-0 bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                        >
                          {job.matchScore}% Match
                        </Badge>
                        {job.salaryText && (
                          <span className="text-[10px] text-muted-foreground">
                            {job.salaryText}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {job.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {job.skills.slice(0, 2).map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 2 && (
                        <span className="text-[9px] text-muted-foreground">
                          +{job.skills.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </section>

      {/* Activity Feed */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Recent Activity
          </h2>
        </div>
        <Card className="border-border/50 bg-card/50">
          <div className="divide-y divide-border/50">
            {data && data.recentOpportunities.length > 0 ? (
              <>
                <div className="flex items-start gap-3 p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10">
                    <TrendingUp className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{data.totalOpportunities}</span> active opportunities available
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      From the database
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
                    <Building2 className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{data.recentOpportunities.length}</span> new opportunities posted recently
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Check them out in search
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{data.trendingOpportunities.length}</span> trending opportunities this week
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Featured and recently posted
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-3 p-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    {loading
                      ? "Loading activity..."
                      : "No recent activity to show"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {loading ? "Please wait" : "Start searching for opportunities"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
