import { NextRequest, NextResponse } from "next/server";
import {
  findCachedBuildingByUsername,
  upsertDeveloperBuilding,
} from "@/lib/cityRepository";
import { fetchGitHubDeveloper } from "@/lib/github";

export const dynamic = "force-dynamic";

const CACHE_TTL_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { username?: string; refresh?: boolean };
    const rawUsername = body?.username?.trim().replace(/^@/, "");

    if (!rawUsername) {
      return NextResponse.json(
        { error: "Please enter a GitHub username." },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z0-9-]{1,39}$/.test(rawUsername)) {
      return NextResponse.json(
        { error: "Invalid GitHub username format." },
        { status: 400 }
      );
    }

    // Serve fresh cached building if updated recently and not force-refreshed
    const cached = await findCachedBuildingByUsername(rawUsername);
    if (
      cached &&
      !body.refresh &&
      Date.now() - Date.parse(cached.updatedAt) < CACHE_TTL_MS
    ) {
      return NextResponse.json({ building: cached, cached: true }, { status: 200 });
    }

    try {
      const developer = await fetchGitHubDeveloper(rawUsername);
      if (developer) {
        const building = await upsertDeveloperBuilding(developer);
        return NextResponse.json({ building, cached: false }, { status: 200 });
      }

      if (cached) {
        return NextResponse.json({ building: cached, cached: true }, { status: 200 });
      }

      return NextResponse.json(
        { error: `GitHub user "@${rawUsername}" was not found.` },
        { status: 404 }
      );
    } catch (fetchErr) {
      // If GitHub API rate-limited or offline, still return cached building if we have one
      if (cached) {
        return NextResponse.json({ building: cached, cached: true }, { status: 200 });
      }
      throw fetchErr;
    }
  } catch (err) {
    console.error("[POST /api/search]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to search GitHub developer.",
      },
      { status: 500 }
    );
  }
}
