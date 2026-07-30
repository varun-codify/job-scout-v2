"use client";

import { Bell } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function AlertsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Alerts"
        description="Get notified when new opportunities match your preferences"
      />
      <EmptyState
        icon={Bell}
        title="No alerts configured"
        description="Set up job alerts to get real-time notifications when opportunities matching your profile are posted. Configure your preferences in Settings."
      />
    </div>
  );
}
