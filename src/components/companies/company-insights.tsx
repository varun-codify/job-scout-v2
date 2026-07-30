"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Target,
  Heart,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CompanyResult } from "@/lib/actions/companies";
import { fadeInUp } from "@/lib/animations";
import { useRouter } from "next/navigation";

interface CompanyInsightsProps {
  company: CompanyResult;
  similarCompanies: CompanyResult[];
}

export function CompanyInsights({ company, similarCompanies }: CompanyInsightsProps) {
  const router = useRouter();

  const hiringVelocity =
    company.hiringTrend === "rapidly_growing"
      ? "Very Fast"
      : company.hiringTrend === "growing"
      ? "Fast"
      : "Moderate";

  return (
    <div className="space-y-6">
      {/* Culture & Benefits */}
      <motion.div variants={fadeInUp}>
        <Card className="border-border/50 bg-card/50 p-5">
          <h3 className="text-sm font-semibold mb-4">Culture & Perks</h3>
          <div className="space-y-4">
            {company.culture && company.culture.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Heart className="h-3.5 w-3.5" />
                  Culture
                </div>
                <div className="flex flex-wrap gap-2">
                  {company.culture.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-400"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {company.benefits && company.benefits.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Target className="h-3.5 w-3.5" />
                  Benefits
                </div>
                <div className="flex flex-wrap gap-2">
                  {company.benefits.map((benefit) => (
                    <span
                      key={benefit}
                      className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400"
                    >
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Hiring Trends */}
      <motion.div variants={fadeInUp}>
        <Card className="border-border/50 bg-card/50 p-5">
          <h3 className="text-sm font-semibold mb-4">Hiring Trends</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5" />
                Hiring Velocity
              </div>
              <span className="text-xs font-medium text-emerald-400">
                {hiringVelocity}
              </span>
            </div>
            {company.size && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  Team Size
                </div>
                <span className="text-xs font-medium">{company.size}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Target className="h-3.5 w-3.5" />
                Open Roles
              </div>
              <span className="text-xs font-medium">{company.openJobs}</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Similar Companies */}
      {similarCompanies.length > 0 && (
        <motion.div variants={fadeInUp}>
          <Card className="border-border/50 bg-card/50 p-5">
            <h3 className="text-sm font-semibold mb-4">Similar Companies</h3>
            <div className="space-y-3">
              {similarCompanies.map((similar) => (
                <button
                  key={similar.id}
                  onClick={() => router.push(`/companies/${similar.slug}`)}
                  className="flex w-full items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 ring-1 ring-indigo-500/20">
                    <span className="text-sm font-bold text-indigo-400">
                      {similar.logo ?? similar.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-medium">{similar.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {similar.industry} · {similar.openJobs} open positions
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
