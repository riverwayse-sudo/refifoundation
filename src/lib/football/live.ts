import type { LiveMatch, MatchStatus } from "@/lib/football/types";

/**
 * ESPN's public site scoreboard endpoints are undocumented and are not a
 * supported developer API. Keep the provider boundary small so it can be
 * replaced without changing the matches page or its route.
 *
 * Responses are cached by Next.js; one refresh fetches each configured
 * competition once, regardless of visitor count.
 */

const API_BASE = (process.env.FOOTBALL_API_BASE?.trim() || "https://site.api.espn.com/apis/site/v2/sports/soccer").replace(/\/$/, "");

const COMPETITIONS = [
  { slug: "eng.1", name: "Premier League", country: "England" },
  { slug: "uefa.champions", name: "UEFA Champions League", country: "Europe" },
  { slug: "nga.1", name: "Nigerian Professional Football League", country: "Nigeria" },
] as const;

function resolveRefreshSeconds(): number {
  const configured = Number(process.env.FOOTBALL_REFRESH_SECONDS);
  return Number.isFinite(configured) && configured >= 1 ? Math.floor(configured) : 60;
}

export const REFRESH_SECONDS = resolveRefreshSeconds();

type ESPNCompetitor = {
  id?: string;
  homeAway?: "home" | "away";
  score?: string | number | null;
  team?: { id?: string; displayName?: string; name?: string; logo?: string };
};

type ESPNEvent = {
  id?: string;
  date?: string;
  name?: string;
  competitions?: Array<{
    competitors?: ESPNCompetitor[];
    status?: {
      type?: { name?: string; detail?: string; description?: string; state?: string; completed?: boolean };
      displayClock?: string;
      period?: number;
    };
  }>;
};

type ESPNScoreboard = { events?: ESPNEvent[]; error?: unknown };

export type LiveFeed = {
  configured: boolean;
  matches: LiveMatch[];
  updatedAt: string;
  message?: string;
};

function numeric(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function mapStatus(typeName = "", state = "", completed = false): MatchStatus {
  const value = typeName.toUpperCase();
  // Explicit exceptional states take precedence over ESPN's generic
  // completed/state flags. Postponed and cancelled events may be marked
  // completed by the provider but must never be presented as full-time.
  if (value.includes("SUSPENDED") || value.includes("DELAYED")) return "INT";
  if (value.includes("POSTPONED")) return "PST";
  if (value.includes("CANCEL")) return "CANC";
  if (completed || state === "post" || value.includes("FINAL")) return "FT";
  if (value.includes("HALFTIME")) return "HT";
  if (value.includes("IN_PROGRESS") || value.includes("INPROGRESS") || state === "in") return "LIVE";
  if (state === "pre" || value.includes("SCHEDULED")) return "NS";
  return "UNKNOWN";
}

function mapEvent(event: ESPNEvent, competition: typeof COMPETITIONS[number]): LiveMatch | null {
  // Treat every provider record as untrusted input. One malformed event must
  // not throw and discard the valid fixtures in the same scoreboard.
  if (!event || typeof event !== "object") return null;

  const fixtureId = numeric(event.id);
  const game = Array.isArray(event.competitions) ? event.competitions[0] : undefined;
  if (fixtureId === null || !game || !event.date || !Number.isFinite(Date.parse(event.date))) return null;

  const competitors = Array.isArray(game.competitors) ? game.competitors : [];
  const home = competitors.find((team) => team?.homeAway === "home");
  const away = competitors.find((team) => team?.homeAway === "away");
  if (!home || !away) return null;
  const homeName = home.team?.displayName || home.team?.name;
  const awayName = away.team?.displayName || away.team?.name;
  if (!homeName || !awayName) return null;

  const statusType = game.status?.type;
  const code = statusType?.name || "UNKNOWN";
  const label = statusType?.detail || statusType?.description || code;

  return {
    fixtureId,
    competition: competition.name,
    country: competition.country,
    kickoff: event.date,
    elapsedMinutes: null,
    status: mapStatus(code, statusType?.state || "", statusType?.completed || false),
    statusLabel: label,
    home: {
      id: numeric(home.team?.id || home.id),
      name: homeName,
      logo: home.team?.logo || null,
    },
    away: {
      id: numeric(away.team?.id || away.id),
      name: awayName,
      logo: away.team?.logo || null,
    },
    homeScore: numeric(home.score),
    awayScore: numeric(away.score),
    updatedAt: new Date().toISOString(),
  };
}

// Scoreboard endpoints can return old results alongside the current schedule.
const RECENT_RESULT_WINDOW_MS = 72 * 60 * 60 * 1000;
const UPCOMING_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

function isRelevantFixture(match: LiveMatch, now = Date.now()): boolean {
  const kickoff = Date.parse(match.kickoff);
  return kickoff >= now - RECENT_RESULT_WINDOW_MS && kickoff <= now + UPCOMING_WINDOW_MS;
}

let inFlight: Promise<LiveFeed> | null = null;

async function loadFeed(): Promise<LiveFeed> {
  const now = new Date().toISOString();
  try {
    const results = await Promise.allSettled(COMPETITIONS.map(async (competition) => {
      const response = await fetch(`${API_BASE}/${competition.slug}/scoreboard`, {
        headers: { accept: "application/json" },
        next: { revalidate: REFRESH_SECONDS, tags: ["live-matches"] },
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) throw new Error(`Scoreboard request failed: ${response.status}`);
      const payload = await response.json() as ESPNScoreboard;
      if (payload.error || !Array.isArray(payload.events)) {
        throw new Error("Scoreboard provider returned an invalid payload");
      }
      return { competition, events: payload.events };
    }));

    const successful = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
    if (successful.length === 0) throw new Error("All scoreboard requests failed");

    const matches = successful.flatMap(({ competition, events }) =>
      events.map((event) => mapEvent(event, competition))
        .filter((match): match is LiveMatch => match !== null && isRelevantFixture(match)),
    );
    matches.sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff));
    const failedCount = results.length - successful.length;
    return {
      configured: true,
      matches,
      updatedAt: new Date().toISOString(),
      ...(failedCount > 0 ? { message: "Some competition scores are temporarily unavailable." } : {}),
    };
  } catch {
    return {
      configured: true,
      matches: [],
      updatedAt: now,
      message: "Live scores are temporarily unavailable. Please check again shortly.",
    };
  }
}

export function footballConfigured(): boolean {
  // ESPN's public site endpoint does not require an API key. This indicates
  // that the feed is enabled, not that ESPN guarantees access or coverage.
  return true;
}

export async function fetchLiveMatches(): Promise<LiveFeed> {
  if (inFlight) return inFlight;
  inFlight = loadFeed().finally(() => { inFlight = null; });
  return inFlight;
}
