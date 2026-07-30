"use client";

import { Briefcase } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function ApplicationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Track and manage your job applications"
      />
      <EmptyState
        icon={Briefcase}
        title="No applications yet"
        description="When you apply to opportunities through Job Scout AI, they'll appear here with status tracking. Head to the search page to find your next opportunity."
      />
    </div>
  );
}
