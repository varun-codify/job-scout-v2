"use client";

import { Settings } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account settings and preferences"
      />
      <EmptyState
        icon={Settings}
        title="Settings coming soon"
        description="Configure your notification preferences, privacy settings, and account details."
      />
    </div>
  );
}
