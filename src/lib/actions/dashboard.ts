"use server";

import { db } from "@/db";
import {
  opportunities,
  companies,
  opportunitySkills,
  skills,
  savedJobs,
  applications,
} from "@/db/schema";
import { eq, desc, and, sql, inArray } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";

export interface DashboardOpportunity {
  id: string;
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
  industry: string;
  featured: boolean;
  postedAt: Date;
  skills: string[];
  matchScore: number;
}

export interface DashboardData {
  recentOpportunities: DashboardOpportunity[];
  trendingOpportunities: DashboardOpportunity[];
  savedCount: number;
  applicationsCount: number;
  totalOpportunities: number;
}

export async function getDashboardData(): Promise<DashboardData> {
  const session = await auth();
  const userId = session.userId;

  // Fetch recent opportunities (latest 8)
  const recentRows = await db
    .select({
      id: opportunities.id,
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
      industry: opportunities.industry,
      featured: opportunities.featured,
      postedAt: opportunities.postedAt,
    })
    .from(opportunities)
    .leftJoin(companies, eq(opportunities.companyId, companies.id))
    .where(eq(opportunities.status, "active"))
    .orderBy(desc(opportunities.postedAt))
    .limit(8);

  // Fetch trending opportunities (featured or most recent in last 14 days)
  const fourteenDaysAgo = new Date(Date.now() - 14 * 86400000);
  const trendingRows = await db
    .select({
      id: opportunities.id,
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
      industry: opportunities.industry,
      featured: opportunities.featured,
      postedAt: opportunities.postedAt,
    })
    .from(opportunities)
    .leftJoin(companies, eq(opportunities.companyId, companies.id))
    .where(
      and(
        eq(opportunities.status, "active"),
        sql`${opportunities.postedAt} >= ${fourteenDaysAgo}`
      )
    )
    .orderBy(desc(opportunities.featured), desc(opportunities.postedAt))
    .limit(6);

  // Get skills for all opportunities
  const allOppIds = [
    ...recentRows.map((r) => r.id),
    ...trendingRows.map((r) => r.id),
  ];
  const uniqueIds = Array.from(new Set(allOppIds));

  let skillsMap: Record<string, string[]> = {};
  if (uniqueIds.length > 0) {
    const skillRows = await db
      .select({
        opportunityId: opportunitySkills.opportunityId,
        skillName: skills.name,
      })
      .from(opportunitySkills)
      .innerJoin(skills, eq(opportunitySkills.skillId, skills.id))
      .where(inArray(opportunitySkills.opportunityId, uniqueIds));

    for (const row of skillRows) {
      if (!skillsMap[row.opportunityId]) {
        skillsMap[row.opportunityId] = [];
      }
      skillsMap[row.opportunityId].push(row.skillName);
    }
  }

  // Count saved jobs and applications for the current user
  let savedCount = 0;
  let applicationsCount = 0;

  if (userId) {
    const savedResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(savedJobs)
      .where(eq(savedJobs.userId, userId));

    savedCount = Number(savedResult[0]?.count ?? 0);

    // applications.userId is UUID, but we only have clerkId text
    // For now, count total applications (placeholder logic)
    const appResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(applications);

    applicationsCount = Number(appResult[0]?.count ?? 0);
  }

  // Count total active opportunities
  const totalResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(opportunities)
    .where(eq(opportunities.status, "active"));

  const totalOpportunities = Number(totalResult[0]?.count ?? 0);

  const mapRow = (row: typeof recentRows[0], score: number): DashboardOpportunity => ({
    id: row.id,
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
    industry: row.industry ?? "",
    featured: row.featured,
    postedAt: row.postedAt,
    skills: skillsMap[row.id] ?? [],
    matchScore: score,
  });

  return {
    recentOpportunities: recentRows.map((r) => mapRow(r, r.featured ? 90 : 75)),
    trendingOpportunities: trendingRows.map((r) => mapRow(r, r.featured ? 92 : 80)),
    savedCount,
    applicationsCount,
    totalOpportunities,
  };
}
