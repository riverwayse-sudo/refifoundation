import { NextResponse } from "next/server";
import { fetchLiveMatches, REFRESH_SECONDS } from "@/lib/football/live";

export const runtime = "nodejs";

/**
 * Live match feed.
 *
 * The upstream calls are cached for REFRESH_SECONDS, so browser polling does
 * not translate into a request per visitor. ESPN's public scoreboard endpoints
 * are undocumented and have no published quota or availability guarantee; the
 * cache window limits request volume but is not a provider quota guarantee.
 */
export async function GET() {
  const feed = await fetchLiveMatches();

  const status = feed.configured === false ? 503 : 200;
  const headers = feed.configured
    ? { "Cache-Control": `public, s-maxage=${REFRESH_SECONDS}, stale-while-revalidate=${REFRESH_SECONDS * 2}` }
    : { "Cache-Control": "no-store" };

  return NextResponse.json(feed, { status, headers });
}
