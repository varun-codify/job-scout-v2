"use client";

import { User } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your professional profile and preferences"
      />
      <EmptyState
        icon={User}
        title="Profile setup coming soon"
        description="Complete your profile to get better match scores and personalized recommendations."
      />
    </div>
  );
}
