"use client";

import { GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function InternshipsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Internships"
        description="Discover internship opportunities from top companies"
      />
      <EmptyState
        icon={GraduationCap}
        title="Internships coming soon"
        description="We're indexing thousands of internship opportunities. Check back soon to find the perfect internship for your career."
      />
    </div>
  );
}
