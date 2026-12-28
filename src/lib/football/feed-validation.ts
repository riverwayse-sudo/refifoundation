import type { LiveMatch, MatchStatus } from "@/lib/football/types";

const MATCH_STATUSES = new Set<MatchStatus>([
  "LIVE", "HT", "FT", "NS", "PST", "CANC", "INT", "UNKNOWN",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNullableNonNegativeInteger(value: unknown): value is number | null {
  return value === null || (
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0
  );
}

function isTeam(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (value.id === null || (typeof value.id === "number" && Number.isFinite(value.id)))
    && typeof value.name === "string" && value.name.trim().length > 0
    && (value.logo === null || typeof value.logo === "string");
}

export function isLiveMatch(value: unknown): value is LiveMatch {
  if (!isRecord(value)) return false;
  return typeof value.fixtureId === "number" && Number.isSafeInteger(value.fixtureId) && value.fixtureId > 0
    && typeof value.competition === "string" && value.competition.length > 0
    && (value.country === null || typeof value.country === "string")
    && typeof value.kickoff === "string" && Number.isFinite(Date.parse(value.kickoff))
    && isNullableNonNegativeInteger(value.elapsedMinutes)
    && typeof value.status === "string" && MATCH_STATUSES.has(value.status as MatchStatus)
    && typeof value.statusLabel === "string"
    && isTeam(value.home) && isTeam(value.away)
    && isNullableNonNegativeInteger(value.homeScore) && isNullableNonNegativeInteger(value.awayScore)
    && typeof value.updatedAt === "string" && Number.isFinite(Date.parse(value.updatedAt));
}

export function isLiveFeed(value: unknown): value is {
  configured: boolean;
  matches: LiveMatch[];
  updatedAt?: string;
  message?: string;
  budgetExhausted?: boolean;
} {
  if (!isRecord(value) || typeof value.configured !== "boolean" || !Array.isArray(value.matches)) return false;
  if (!value.matches.every(isLiveMatch)) return false;
  if (value.updatedAt !== undefined && (typeof value.updatedAt !== "string" || !Number.isFinite(Date.parse(value.updatedAt)))) return false;
  if (value.message !== undefined && typeof value.message !== "string") return false;
  if (value.budgetExhausted !== undefined && typeof value.budgetExhausted !== "boolean") return false;
  return true;
}
