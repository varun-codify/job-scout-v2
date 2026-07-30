import { NextResponse } from "next/server";
import { getSavedJobs } from "@/lib/actions/saved-jobs";

export async function GET() {
  try {
    const jobs = await getSavedJobs();
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Get saved jobs error:", error);
    // Handle auth error
    if (error instanceof Error && error.message === "Not authenticated") {
      return NextResponse.json({ jobs: [] });
    }
    return NextResponse.json(
      { error: "Failed to fetch saved jobs" },
      { status: 500 }
    );
  }
}
