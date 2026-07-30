import { NextRequest, NextResponse } from "next/server";
import { searchOpportunities } from "@/lib/actions/search";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const query = searchParams.get("query") ?? undefined;
  const types = searchParams.get("types")?.split(",").filter(Boolean);
  const locations = searchParams.get("locations")?.split(",").filter(Boolean);
  const experience = searchParams.get("experience")?.split(",").filter(Boolean);
  const salary = searchParams.get("salary")?.split(",").filter(Boolean);
  const date = searchParams.get("date")?.split(",").filter(Boolean);
  const page = parseInt(searchParams.get("page") ?? "1");
  const pageSize = parseInt(searchParams.get("pageSize") ?? "20");
  const company = searchParams.get("company") ?? undefined;
  const skills = searchParams.get("skills")?.split(",").filter(Boolean);
  const sort = (searchParams.get("sort") ?? "match") as
    | "match"
    | "newest"
    | "oldest"
    | "salary-high"
    | "salary-low";

  try {
    const results = await searchOpportunities({
      query,
      types,
      locations,
      experience,
      salary,
      date,
      company,
      skills,
      page: isNaN(page) ? 1 : page,
      pageSize: isNaN(pageSize) ? 20 : pageSize,
      sort,
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Failed to search opportunities" },
      { status: 500 }
    );
  }
}
