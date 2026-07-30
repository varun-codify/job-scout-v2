"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { CompanyResult } from "@/lib/actions/companies";
import { fadeInUp } from "@/lib/animations";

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

interface CompanyHeaderProps {
  company: CompanyResult;
}

export function CompanyHeader({ company }: CompanyHeaderProps) {
  return (
    <motion.div variants={fadeInUp} className="space-y-6">
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row items-start gap-6">
        {/* Logo */}
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
          <span className="text-2xl font-bold text-indigo-400">
            {company.logo ?? company.name.charAt(0)}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {company.name}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {company.description}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {company.domain && (
                <Button size="sm" variant="outline" className="gap-2">
                  <Globe className="h-4 w-4" />
                  Website
                </Button>
              )}
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <Badge
              variant="outline"
              className={trendColors[company.hiringTrend] ?? ""}
            >
              <TrendingUp className="h-3 w-3 mr-1" />
              {trendLabels[company.hiringTrend] ?? company.hiringTrend}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {company.industry}
            </Badge>
            {company.size && (
              <Badge variant="outline" className="text-xs">
                {company.size} employees
              </Badge>
            )}
            {company.funding && (
              <Badge variant="outline" className="text-xs">
                {company.funding}
              </Badge>
            )}
            {company.rating && (
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-400 border-amber-500/20"
              >
                ★ {company.rating}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border/50 bg-card/50 p-4">
          <div className="text-xs text-muted-foreground">Open Positions</div>
          <div className="mt-1 text-sm font-semibold">{company.openJobs}</div>
        </div>
        {company.headquarters && (
          <div className="rounded-xl border border-border/50 bg-card/50 p-4">
            <div className="text-xs text-muted-foreground">Headquarters</div>
            <div className="mt-1 text-sm font-semibold truncate">
              {company.headquarters}
            </div>
          </div>
        )}
        {company.founded && (
          <div className="rounded-xl border border-border/50 bg-card/50 p-4">
            <div className="text-xs text-muted-foreground">Founded</div>
            <div className="mt-1 text-sm font-semibold">{company.founded}</div>
          </div>
        )}
        {company.funding && (
          <div className="rounded-xl border border-border/50 bg-card/50 p-4">
            <div className="text-xs text-muted-foreground">Funding</div>
            <div className="mt-1 text-sm font-semibold truncate">
              {company.funding}
            </div>
          </div>
        )}
      </div>

      {/* Description */}
      <div className="rounded-xl border border-border/50 bg-card/50 p-5">
        <h3 className="text-sm font-semibold mb-2">About {company.name}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {company.longDescription ?? company.description}
        </p>
        {company.benefits && company.benefits.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {company.benefits.map((benefit) => (
              <span
                key={benefit}
                className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400"
              >
                {benefit}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
