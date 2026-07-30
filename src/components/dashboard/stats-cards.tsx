"use client";

import { motion } from "framer-motion";
import {
  Briefcase,
  TrendingUp,
  Building2,
  Star,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeInUp, staggerContainer } from "@/lib/animations";

interface StatsData {
  totalOpportunities: number;
  savedCount: number;
  applicationsCount: number;
  profileStrength: number;
}

interface StatsCardsProps {
  data?: StatsData;
  loading?: boolean;
}

export function StatsCards({ data, loading }: StatsCardsProps) {
  const stats = data
    ? [
        {
          icon: Briefcase,
          label: "Active Opportunities",
          value: data.totalOpportunities.toString(),
          change: "In database",
          positive: true,
        },
        {
          icon: TrendingUp,
          label: "Applications Sent",
          value: data.applicationsCount.toString(),
          change: "Total",
          positive: true,
        },
        {
          icon: Building2,
          label: "Saved Jobs",
          value: data.savedCount.toString(),
          change: "Bookmarked",
          positive: true,
        },
        {
          icon: Star,
          label: "Profile Strength",
          value: `${data.profileStrength}%`,
          change: `${data.profileStrength > 50 ? "+" : ""}${data.profileStrength}%`,
          positive: data.profileStrength >= 50,
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-border/50 bg-card/30 p-4"
          >
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-6 w-16 mt-3" />
            <Skeleton className="h-3 w-20 mt-2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={fadeInUp}
          className="group relative rounded-xl border border-border/50 bg-card/30 p-4 transition-all hover:bg-card/50"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <stat.icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {stat.label}
              </span>
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div className="text-2xl font-semibold tracking-tight">
              {stat.value}
            </div>
            <span
              className={`text-[10px] font-medium ${
                stat.positive ? "text-emerald-500" : "text-amber-500"
              }`}
            >
              {stat.change}
            </span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
