"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Bookmark, Clock, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { JobCard, type JobCardData } from "@/components/search/job-card";
import { staggerContainer } from "@/lib/animations";

export default function SavedPage() {
  const [savedJobs, setSavedJobs] = useState<JobCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/saved");
        const data = await res.json();
        // Transform to JobCardData format
        const jobs: JobCardData[] = (data.jobs ?? []).map(
          (j: {
            id: string;
            opportunityId: string;
            title: string;
            slug: string;
            company: string;
            companySlug: string;
            companyLogo: string | null;
            location: string;
            locationType: string;
            salaryText: string | null;
            type: string;
            experienceText: string | null;
            description: string;
            industry: string;
            postedAt: string;
            savedAt: string;
            skills: string[];
          }) => ({
            id: j.opportunityId,
            title: j.title,
            slug: j.slug,
            company: j.company,
            companySlug: j.companySlug,
            companyLogo: j.companyLogo,
            location: j.location,
            locationType: j.locationType,
            salaryText: j.salaryText,
            type: j.type,
            experienceText: j.experienceText,
            description: j.description,
            industry: j.industry,
            featured: false,
            postedAt: j.postedAt,
            skills: j.skills,
            matchScore: 80,
          })
        );
        setSavedJobs(jobs);
      } catch (error) {
        console.error("Failed to load saved jobs:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSaveToggle = useCallback(
    (jobId: string, saved: boolean) => {
      if (!saved) {
        setSavedJobs((prev) => prev.filter((j) => j.id !== jobId));
      }
    },
    []
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Saved Jobs"
          description="Opportunities you've bookmarked for later"
        />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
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
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (savedJobs.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Saved Jobs"
          description="Opportunities you've bookmarked for later"
        />
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Start saving jobs you're interested in by clicking the bookmark icon on any opportunity. Browse the search page to find opportunities."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Jobs"
        description="Opportunities you've bookmarked for later"
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          {savedJobs.length} saved {savedJobs.length === 1 ? "job" : "jobs"}
        </div>
      </PageHeader>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {savedJobs.map((job, index) => (
          <JobCard
            key={job.id}
            job={job}
            index={index}
            saved={true}
            onSaveToggle={handleSaveToggle}
          />
        ))}
      </motion.div>
    </div>
  );
}
