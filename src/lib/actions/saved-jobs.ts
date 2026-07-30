"use server";

import { db } from "@/db";
import { savedJobs, opportunities, companies, opportunitySkills, skills } from "@/db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export interface SavedJobResult {
  id: string;
  opportunityId: string;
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
  postedAt: Date;
  savedAt: Date;
  skills: string[];
}

export async function saveJob(opportunityId: string): Promise<{ success: boolean }> {
  const session = await auth();
  const userId = session.userId;

  if (!userId) {
    throw new Error("Not authenticated");
  }

  // Check if already saved
  const existing = await db
    .select({ id: savedJobs.id })
    .from(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.opportunityId, opportunityId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    return { success: true };
  }

  await db.insert(savedJobs).values({
    userId,
    opportunityId,
  });

  revalidatePath("/saved");
  return { success: true };
}

export async function unsaveJob(opportunityId: string): Promise<{ success: boolean }> {
  const session = await auth();
  const userId = session.userId;

  if (!userId) {
    throw new Error("Not authenticated");
  }

  await db
    .delete(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.opportunityId, opportunityId)
      )
    );

  revalidatePath("/saved");
  return { success: true };
}

export async function isJobSaved(opportunityId: string): Promise<boolean> {
  const session = await auth();
  const userId = session.userId;

  if (!userId) return false;

  const rows = await db
    .select({ id: savedJobs.id })
    .from(savedJobs)
    .where(
      and(
        eq(savedJobs.userId, userId),
        eq(savedJobs.opportunityId, opportunityId)
      )
    )
    .limit(1);

  return rows.length > 0;
}

export async function getSavedJobs(): Promise<SavedJobResult[]> {
  const session = await auth();
  const userId = session.userId;

  if (!userId) return [];

  const rows = await db
    .select({
      savedId: savedJobs.id,
      opportunityId: savedJobs.opportunityId,
      savedAt: savedJobs.savedAt,
      title: opportunities.title,
      slug: opportunities.slug,
      company: companies.name,
      companySlug: companies.slug,
      companyLogo: companies.logo,
      location: opportunities.location,
      locationType: opportunities.locationType,
      salaryText: opportunities.salaryText,
      type: opportunities.type,
      experienceText: opportunities.experienceText,
      description: opportunities.description,
      industry: opportunities.industry,
      postedAt: opportunities.postedAt,
    })
    .from(savedJobs)
    .innerJoin(opportunities, eq(savedJobs.opportunityId, opportunities.id))
    .innerJoin(companies, eq(opportunities.companyId, companies.id))
    .where(eq(savedJobs.userId, userId))
    .orderBy(sql`${savedJobs.savedAt} DESC`);

  if (rows.length === 0) return [];

  // Get skills for each opportunity
  const oppIds = rows.map((r) => r.opportunityId);
  let skillsMap: Record<string, string[]> = {};

  const skillRows = await db
    .select({
      opportunityId: opportunitySkills.opportunityId,
      skillName: skills.name,
    })
    .from(opportunitySkills)
    .innerJoin(skills, eq(opportunitySkills.skillId, skills.id))
    .where(inArray(opportunitySkills.opportunityId, oppIds));

  for (const row of skillRows) {
    if (!skillsMap[row.opportunityId]) {
      skillsMap[row.opportunityId] = [];
    }
    skillsMap[row.opportunityId].push(row.skillName);
  }

  return rows.map((row) => ({
    id: row.savedId,
    opportunityId: row.opportunityId,
    title: row.title,
    slug: row.slug,
    company: row.company ?? "Unknown",
    companySlug: row.companySlug ?? "",
    companyLogo: row.companyLogo,
    location: row.location,
    locationType: row.locationType,
    salaryText: row.salaryText,
    type: row.type,
    experienceText: row.experienceText,
    description: row.description,
    industry: row.industry,
    postedAt: row.postedAt,
    savedAt: row.savedAt,
    skills: skillsMap[row.opportunityId] ?? [],
  }));
}

export async function getSavedJobIds(): Promise<string[]> {
  const session = await auth();
  const userId = session.userId;

  if (!userId) return [];

  const rows = await db
    .select({ opportunityId: savedJobs.opportunityId })
    .from(savedJobs)
    .where(eq(savedJobs.userId, userId));

  return rows.map((r) => r.opportunityId);
}
