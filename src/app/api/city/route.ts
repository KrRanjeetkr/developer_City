import { NextResponse } from "next/server";
import { getAllBuildingsWithStats } from "@/lib/cityRepository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getAllBuildingsWithStats();
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("[GET /api/city]", err);
    return NextResponse.json(
      { error: "Failed to load Git City buildings" },
      { status: 500 }
    );
  }
}
