import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isGitHubOAuthConfigured } from "@/lib/auth";
import {
  findCachedBuildingByUsername,
  generateOrRotatePulseKey,
  upsertDeveloperBuilding,
} from "@/lib/cityRepository";
import { fetchGitHubDeveloper } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { oauthConfigured: isGitHubOAuthConfigured },
    { status: 200 }
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const sessionUsername = (
      session?.user as { username?: string } | undefined
    )?.username;

    let body: { demoUsername?: string } = {};
    try {
      body = (await req.json()) as { demoUsername?: string };
    } catch {
      body = {};
    }

    let targetUsername = sessionUsername;

    // Allow generating a key for a demo/selected developer when OAuth isn't configured yet
    if (!targetUsername && !isGitHubOAuthConfigured && body.demoUsername) {
      targetUsername = body.demoUsername.trim().replace(/^@/, "");
    }

    if (!targetUsername) {
      return NextResponse.json(
        {
          error:
            "Authentication required. Connect with GitHub to claim your building and generate a Pulse API key.",
        },
        { status: 401 }
      );
    }

    // Ensure the developer has a building before assigning a key
    let existing = await findCachedBuildingByUsername(targetUsername);
    if (!existing) {
      const fetched = await fetchGitHubDeveloper(targetUsername);
      if (fetched) {
        existing = await upsertDeveloperBuilding(fetched);
      }
    }

    if (!existing) {
      return NextResponse.json(
        { error: `No building found for @${targetUsername}.` },
        { status: 404 }
      );
    }

    const result = await generateOrRotatePulseKey(existing.username);
    if (!result) {
      return NextResponse.json(
        { error: "Unable to generate Pulse API key." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        pulseApiKey: result.pulseApiKey,
        username: result.building.username,
        gridX: result.building.gridX,
        gridZ: result.building.gridZ,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[POST /api/user/key]", err);
    return NextResponse.json(
      { error: "Failed to generate Pulse API key." },
      { status: 500 }
    );
  }
}
