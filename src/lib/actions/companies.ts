"use server";

import { db } from "@/db";
import { companies, opportunities, opportunitySkills, skills } from "@/db/schema";
import { eq, ilike, or, and, inArray, count, sql } from "drizzle-orm";

export interface CompanyResult {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  domain: string | null;
  description: string;
  longDescription: string | null;
  industry: string;
  size: string | null;
  headquarters: string | null;
  founded: number | null;
  funding: string | null;
  rating: string | null;
  hiringTrend: string;
  benefits: string[] | null;
  culture: string[] | null;
  openJobs: number;
}

export interface CompanyJobResult {
  id: string;
  title: string;
  slug: string;
  location: string;
  locationType: string;
  salaryText: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  type: string;
  experienceText: string | null;
  description: string;
  postedAt: Date;
  skills: string[];
  matchScore: number;
}

export async function getCompanies(
  search?: string,
  industry?: string | null
): Promise<CompanyResult[]> {
  const conditions: ReturnType<typeof sql>[] = [];

  if (search?.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    conditions.push(
      or(
        ilike(companies.name, q),
        ilike(companies.description, q)
      ) as any
    );
  }

  if (industry) {
    conditions.push(eq(companies.industry, industry));
  }

  const baseQuery = db
    .select({
      id: companies.id,
      name: companies.name,
      slug: companies.slug,
      logo: companies.logo,
      domain: companies.domain,
      description: companies.description,
      longDescription: companies.longDescription,
      industry: companies.industry,
      size: companies.size,
      headquarters: companies.headquarters,
      founded: companies.founded,
      funding: companies.funding,
      rating: companies.rating,
      hiringTrend: companies.hiringTrend,
      benefits: companies.benefits,
      culture: companies.culture,
      openJobs: count(opportunities.id).as("open_jobs"),
    })
    .from(companies)
    .leftJoin(opportunities, eq(companies.id, opportunities.companyId));

  const query =
    conditions.length > 0
      ? baseQuery.where(and(...conditions) as any)
      : baseQuery;

  const rows = await (query as any)
    .groupBy(companies.id)
    .orderBy(companies.name);

  return rows as unknown as CompanyResult[];
}

export async function getCompany(slug: string): Promise<CompanyResult | null> {
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      slug: companies.slug,
      logo: companies.logo,
      domain: companies.domain,
      description: companies.description,
      longDescription: companies.longDescription,
      industry: companies.industry,
      size: companies.size,
      headquarters: companies.headquarters,
      founded: companies.founded,
      funding: companies.funding,
      rating: companies.rating,
      hiringTrend: companies.hiringTrend,
      benefits: companies.benefits,
      culture: companies.culture,
      openJobs: count(opportunities.id).as("open_jobs"),
    })
    .from(companies)
    .leftJoin(opportunities, eq(companies.id, opportunities.companyId))
    .where(eq(companies.slug, slug))
    .groupBy(companies.id)
    .limit(1);

  return (rows[0] as unknown as CompanyResult) ?? null;
}

export async function getCompanyJobs(companyId: string): Promise<CompanyJobResult[]> {
  const oppRows = await db
    .select({
      id: opportunities.id,
      title: opportunities.title,
      slug: opportunities.slug,
      location: opportunities.location,
      locationType: opportunities.locationType,
      salaryText: opportunities.salaryText,
      salaryMin: opportunities.salaryMin,
      salaryMax: opportunities.salaryMax,
      type: opportunities.type,
      experienceText: opportunities.experienceText,
      description: opportunities.description,
      postedAt: opportunities.postedAt,
    })
    .from(opportunities)
    .where(
      and(
        eq(opportunities.companyId, companyId),
        eq(opportunities.status, "active")
      ) as any
    )
    .orderBy(opportunities.postedAt);

  // Get skills for each opportunity
  const oppIds = oppRows.map((r) => r.id);
  let skillsMap: Record<string, string[]> = {};

  if (oppIds.length > 0) {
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
  }

  return oppRows.map((row) => ({
    ...row,
    skills: skillsMap[row.id] ?? [],
    matchScore: Math.floor(Math.random() * 30) + 70, // Placeholder match score
  }));
}

export async function getCompanyIndustries(): Promise<string[]> {
  const rows = await db
    .select({
      industry: companies.industry,
    })
    .from(companies)
    .groupBy(companies.industry)
    .orderBy(companies.industry);

  return rows.map((r) => r.industry);
}

export async function getSimilarCompanies(
  companyId: string,
  industry: string,
  limit: number = 3
): Promise<CompanyResult[]> {
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      slug: companies.slug,
      logo: companies.logo,
      domain: companies.domain,
      description: companies.description,
      longDescription: companies.longDescription,
      industry: companies.industry,
      size: companies.size,
      headquarters: companies.headquarters,
      founded: companies.founded,
      funding: companies.funding,
      rating: companies.rating,
      hiringTrend: companies.hiringTrend,
      benefits: companies.benefits,
      culture: companies.culture,
      openJobs: count(opportunities.id).as("open_jobs"),
    })
    .from(companies)
    .leftJoin(opportunities, eq(companies.id, opportunities.companyId))
    .where(
      and(eq(companies.industry, industry), sql`${companies.id} != ${companyId}`)
    )
    .groupBy(companies.id)
    .limit(limit);

  return rows as unknown as CompanyResult[];
}
