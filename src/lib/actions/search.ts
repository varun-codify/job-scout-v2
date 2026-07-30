"use server";

import { db } from "@/db";
import { opportunities, companies, opportunitySkills, skills } from "@/db/schema";
import { and, or, ilike, inArray, sql, eq, gte, lte, desc, asc } from "drizzle-orm";

export interface SearchFilters {
  query?: string;
  types?: string[];
  locations?: string[];
  experience?: string[];
  salary?: string[];
  date?: string[];
  company?: string;
  skills?: string[];
  page?: number;
  pageSize?: number;
  sort?: "match" | "newest" | "oldest" | "salary-high" | "salary-low";
}

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  company: string;
  companySlug: string;
  companyLogo: string | null;
  location: string;
  locationType: string;
  salaryText: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  type: string;
  experienceText: string | null;
  description: string;
  industry: string;
  featured: boolean;
  postedAt: Date;
  skills: string[];
  matchScore: number;
}

export interface SearchResponse {
  jobs: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function searchOpportunities(
  filters: SearchFilters
): Promise<SearchResponse> {
  const {
    query,
    types = [],
    locations = [],
    experience = [],
    salary = [],
    date = [],
    page = 1,
    pageSize = 20,
    sort = "match",
  } = filters;

  const conditions: ReturnType<typeof sql>[] = [];

  // Status filter - only active jobs
  conditions.push(eq(opportunities.status, "active"));

  // Text search
  if (query?.trim()) {
    const q = `%${query.trim().toLowerCase()}%`;
    conditions.push(
      or(
        ilike(opportunities.title, q),
        ilike(opportunities.description, q),
        ilike(opportunities.industry, q),
        ilike(companies.name, q)
      ) as any
    );
  }

  // Job type filter
  if (types.length > 0) {
    conditions.push(inArray(opportunities.type, types as any[]) as any);
  }

  // Location type filter
  if (locations.length > 0) {
    conditions.push(inArray(opportunities.locationType, locations as any[]) as any);
  }

  // Experience filter
  if (experience.length > 0) {
    const expConditions = experience.map((range) => {
      const [minStr, maxStr] = range.split("-");
      const min = parseInt(minStr);
      const max = maxStr === "+" ? 100 : parseInt(maxStr);
      return and(
        gte(opportunities.experienceMin ?? -1, min) as any,
        lte(opportunities.experienceMin ?? 100, max) as any
      ) as any;
    });
    conditions.push(or(...expConditions) as any);
  }

  // Salary filter
  if (salary.length > 0) {
    const salConditions = salary.map((range) => {
      const [minStr, maxStr] = range.split("-");
      if (maxStr === "+") {
        return gte(opportunities.salaryMin ?? 0, parseInt(minStr) * 100000);
      }
      return and(
        gte(opportunities.salaryMin ?? 0, parseInt(minStr) * 100000) as any,
        lte(opportunities.salaryMin ?? 0, parseInt(maxStr) * 100000) as any
      ) as any;
    });
    conditions.push(or(...salConditions) as any);
  }

  // Company name filter
  if (filters.company?.trim()) {
    const q = `%${filters.company.trim().toLowerCase()}%`;
    conditions.push(ilike(companies.name, q) as any);
  }

  // Skills filter
  if (filters.skills && filters.skills.length > 0) {
    // Find opportunity IDs that have ALL the requested skills
    const skillFilterOppIds = await db
      .select({ opportunityId: opportunitySkills.opportunityId })
      .from(opportunitySkills)
      .innerJoin(skills, eq(opportunitySkills.skillId, skills.id))
      .where(inArray(skills.name, filters.skills))
      .groupBy(opportunitySkills.opportunityId)
      .having(
        sql`count(*) = ${filters.skills.length}`
      );

    if (skillFilterOppIds.length > 0) {
      conditions.push(
        inArray(opportunities.id, skillFilterOppIds.map((r) => r.opportunityId)) as any
      );
    } else {
      // No opportunities match all skills — force empty result
      conditions.push(sql`1=0`);
    }
  }

  // Date posted filter
  if (date.length > 0) {
    const dateConditions = date.map((range) => {
      const hours = parseInt(range.replace("d", "").replace("h", ""));
      const ms = range.includes("h") ? hours * 3600000 : hours * 86400000;
      return gte(
        opportunities.postedAt,
        new Date(Date.now() - ms)
      );
    });
    conditions.push(or(...dateConditions) as any);
  }

  // Get total count
  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(opportunities)
    .leftJoin(companies, eq(opportunities.companyId, companies.id))
    .where(and(...conditions) as any);

  const total = Number(countResult[0]?.count ?? 0);
  const totalPages = Math.ceil(total / pageSize);
  const offset = (page - 1) * pageSize;

  // Build order by
  let orderBy;
  switch (sort) {
    case "newest":
      orderBy = desc(opportunities.postedAt);
      break;
    case "oldest":
      orderBy = asc(opportunities.postedAt);
      break;
    case "salary-high":
      orderBy = desc(opportunities.salaryMin);
      break;
    case "salary-low":
      orderBy = asc(opportunities.salaryMin);
      break;
    default:
      // Featured first, then newest
      orderBy = sql`${opportunities.featured} DESC, ${opportunities.postedAt} DESC`;
  }

  const rows = await db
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
      salaryMin: opportunities.salaryMin,
      salaryMax: opportunities.salaryMax,
      type: opportunities.type,
      experienceText: opportunities.experienceText,
      description: opportunities.description,
      industry: opportunities.industry,
      featured: opportunities.featured,
      postedAt: opportunities.postedAt,
    })
    .from(opportunities)
    .leftJoin(companies, eq(opportunities.companyId, companies.id))
    .where(and(...conditions) as any)
    .orderBy(orderBy)
    .limit(pageSize)
    .offset(offset);

  // Get skills for each opportunity
  const opportunityIds = rows.map((r) => r.id);
  let skillsMap: Record<string, string[]> = {};

  if (opportunityIds.length > 0) {
    const skillRows = await db
      .select({
        opportunityId: opportunitySkills.opportunityId,
        skillName: skills.name,
      })
      .from(opportunitySkills)
      .innerJoin(skills, eq(opportunitySkills.skillId, skills.id))
      .where(inArray(opportunitySkills.opportunityId, opportunityIds));

    for (const row of skillRows) {
      if (!skillsMap[row.opportunityId]) {
        skillsMap[row.opportunityId] = [];
      }
      skillsMap[row.opportunityId].push(row.skillName);
    }
  }

  // Compute a simple match score based on title/description match quality
  const searchTerms = query?.trim().toLowerCase().split(/\s+/) ?? [];

  const jobs: SearchResult[] = rows.map((row) => {
    let matchScore = 0;
    if (row.featured) matchScore += 20;
    if (searchTerms.length > 0) {
      const titleLower = row.title.toLowerCase();
      const descLower = row.description.toLowerCase();
      const matchesInTitle = searchTerms.filter((t) => titleLower.includes(t)).length;
      const matchesInDesc = searchTerms.filter((t) => descLower.includes(t)).length;
      matchScore += Math.min((matchesInTitle / searchTerms.length) * 60, 60);
      matchScore += Math.min((matchesInDesc / searchTerms.length) * 20, 20);
    } else {
      // Default score for browsing (no search query)
      matchScore = row.featured ? 90 : 75;
    }

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      company: row.company ?? "Unknown",
      companySlug: row.companySlug ?? "",
      companyLogo: row.companyLogo,
      location: row.location,
      locationType: row.locationType,
      salaryText: row.salaryText,
      salaryMin: row.salaryMin,
      salaryMax: row.salaryMax,
      type: row.type,
      experienceText: row.experienceText,
      description: row.description,
      industry: row.industry,
      featured: row.featured,
      postedAt: row.postedAt,
      skills: skillsMap[row.id] ?? [],
      matchScore: Math.min(Math.round(matchScore), 100),
    };
  });

  return {
    jobs,
    total,
    page,
    pageSize,
    totalPages,
  };
}
