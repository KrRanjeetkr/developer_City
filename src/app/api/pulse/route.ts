import { NextRequest, NextResponse } from "next/server";
import {
  getActivePulseCoders,
  recordPulseHeartbeat,
} from "@/lib/cityRepository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pulses = await getActivePulseCoders();
    return NextResponse.json({ pulses }, { status: 200 });
  } catch (err) {
    console.error("[GET /api/pulse]", err);
    return NextResponse.json(
      { error: "Failed to load active pulses" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") ?? "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const pulseApiKey = match?.[1]?.trim();

    if (!pulseApiKey) {
      return NextResponse.json(
        { error: "Missing Authorization: Bearer <pulseApiKey> header." },
        { status: 401 }
      );
    }

    let activeRepo: string | null = null;
    let activeLanguage: string | null = null;
    try {
      const body = (await req.json()) as {
        activeRepo?: string;
        repo?: string;
        activeLanguage?: string;
        language?: string;
      };
      activeRepo = body.activeRepo ?? body.repo ?? null;
      activeLanguage = body.activeLanguage ?? body.language ?? null;
    } catch {
      // Allow empty POST body heartbeats
    }

    const updated = await recordPulseHeartbeat(
      pulseApiKey,
      activeRepo,
      activeLanguage
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Invalid or unknown Pulse API key." },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        username: updated.username,
        activeRepo: updated.activeRepo,
        activeLanguage: updated.activeLanguage,
        lastPulseAt: updated.lastPulseAt,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[POST /api/pulse]", err);
    return NextResponse.json(
      { error: "Failed to record pulse heartbeat." },
      { status: 500 }
    );
  }
}
