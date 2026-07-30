"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  MapPin,
  Briefcase,
  Clock,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export interface JobCardData {
  id: string;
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
  featured: boolean;
  postedAt: Date | string;
  skills: string[];
  matchScore: number;
}

interface JobCardProps {
  job: JobCardData;
  index: number;
  saved?: boolean;
  onSaveToggle?: (jobId: string, saved: boolean) => void;
}

export function JobCard({ job, index, saved = false, onSaveToggle }: JobCardProps) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(saved);
  const [hovered, setHovered] = useState(false);
  const [isPending, startTransition] = useTransition();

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

  const postedDate = job.postedAt instanceof Date ? job.postedAt : new Date(job.postedAt);
  const timeAgo = getTimeAgo(postedDate);

  const handleSaveToggle = () => {
    const newSaved = !isSaved;
    setIsSaved(newSaved);
    onSaveToggle?.(job.id, newSaved);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/saved/${job.id}`, {
          method: newSaved ? "POST" : "DELETE",
        });
        if (!res.ok) {
          // Revert on error
          setIsSaved(!newSaved);
        }
      } catch {
        setIsSaved(!newSaved);
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => router.push(`/jobs/${job.slug}`)}
      className="group relative overflow-hidden rounded-xl border border-border/50 bg-card/50 transition-all duration-300 hover:border-border hover:bg-card/80 hover:shadow-xl hover:shadow-black/5 cursor-pointer"
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          {/* Company Logo */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
            <span className="text-sm font-bold text-indigo-400">
              {job.companyLogo ?? job.company.charAt(0)}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            {/* Top Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold truncate">{job.title}</h3>
                  {job.featured && (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {job.company}
                </p>
              </div>

              {/* Match Score */}
              <div className="flex flex-col items-center shrink-0">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold",
                    job.matchScore >= 90
                      ? "bg-emerald-500/10 text-emerald-400"
                      : job.matchScore >= 70
                      ? "bg-indigo-500/10 text-indigo-400"
                      : "bg-amber-500/10 text-amber-400"
                  )}
                >
                  {job.matchScore}%
                </div>
                <span className="text-[9px] text-muted-foreground mt-0.5">Match</span>
              </div>
            </div>

            {/* Details Row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {job.location}
              </span>
              {job.salaryText && (
                <span className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3" />
                  {job.salaryText}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {timeAgo}
              </span>
            </div>

            {/* Skills */}
            {job.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.skills.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
                {job.skills.length > 3 && (
                  <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    +{job.skills.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Badges */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  locationTypeColors[job.locationType] ?? "bg-gray-500/10 text-gray-400"
                )}
              >
                {job.locationType}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  typeColors[job.type] ?? "bg-gray-500/10 text-gray-400"
                )}
              >
                {job.type}
              </Badge>
              {job.experienceText && (
                <span className="text-[10px] text-muted-foreground">
                  {job.experienceText}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hover Actions */}
      <motion.div
        initial={false}
        animate={{
          height: hovered ? "auto" : 0,
          opacity: hovered ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 border-t border-border/50 px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="default"
              className="h-8 text-xs gap-1.5"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              Quick Apply
              <ArrowUpRight className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleSaveToggle();
              }}
              disabled={isPending}
            >
              <Bookmark
                className={cn(
                  "h-4 w-4 transition-colors",
                  isSaved ? "fill-indigo-400 text-indigo-400" : ""
                )}
              />
            </Button>
          </div>
          <span className="text-[10px] text-muted-foreground">
            {job.industry}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function getTimeAgo(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  const weeks = Math.floor(diff / 604800000);
  const months = Math.floor(diff / 2592000000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 5) return `${weeks}w ago`;
  return `${months}mo ago`;
}
