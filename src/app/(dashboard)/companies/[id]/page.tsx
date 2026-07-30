"use client";

import { use, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Building2 } from "lucide-react";
import Link from "next/link";
import { CompanyHeader } from "@/components/companies/company-header";
import { CompanyJobs } from "@/components/companies/company-jobs";
import { CompanyInsights } from "@/components/companies/company-insights";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { staggerContainer } from "@/lib/animations";
import { getCompany, getCompanyJobs, getSimilarCompanies } from "@/lib/actions/companies";
import type { CompanyResult, CompanyJobResult } from "@/lib/actions/companies";

export default function CompanyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [company, setCompany] = useState<CompanyResult | null>(null);
  const [jobs, setJobs] = useState<CompanyJobResult[]>([]);
  const [similarCompanies, setSimilarCompanies] = useState<CompanyResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const companyData = await getCompany(id);
        if (companyData) {
          setCompany(companyData);
          const [jobsData, similarData] = await Promise.all([
            getCompanyJobs(companyData.id),
            getSimilarCompanies(companyData.id, companyData.industry),
          ]);
          setJobs(jobsData);
          setSimilarCompanies(similarData);
        }
      } catch (error) {
        console.error("Failed to load company:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-8">
        <Link
          href="/companies"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Companies
        </Link>
        <div className="space-y-6">
          <div className="flex gap-6">
            <Skeleton className="h-20 w-20 rounded-2xl" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-96" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-24 rounded-md" />
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Company not found"
          description="The company you're looking for doesn't exist."
        />
        <EmptyState
          icon={Building2}
          title="Company not found"
          description="This company may not be in our database yet."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back link */}
      <Link
        href="/companies"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Companies
      </Link>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        <CompanyHeader company={company} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <CompanyJobs jobs={jobs} />
          </div>
          <div className="space-y-6">
            <CompanyInsights
              company={company}
              similarCompanies={similarCompanies}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
