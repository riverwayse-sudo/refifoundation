'use client';

import { useEffect, useRef, useState } from "react";
import type { LiveMatch } from "@/lib/football/types";

type Feed = { configured: boolean; matches: LiveMatch[]; updatedAt?: string; message?: string; budgetExhausted?: boolean };

// Polling only re-reads a cached feed, so the interval does not add provider
// requests. 90 seconds keeps the display fresh without hammering the route.
const POLL_MS = 90_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTeam(value: unknown): boolean {
  return isRecord(value)
    && typeof value.name === "string"
    && (value.id === null || typeof value.id === "number")
    && (value.logo === null || typeof value.logo === "string");
}

function isLiveMatch(value: unknown): value is LiveMatch {
  return isRecord(value)
    && typeof value.fixtureId === "number"
    && typeof value.competition === "string"
    && (value.country === null || typeof value.country === "string")
    && typeof value.kickoff === "string"
    && ["LIVE", "HT", "FT", "NS", "PST", "CANC", "INT", "UNKNOWN"].includes(String(value.status))
    && typeof value.statusLabel === "string"
    && (value.elapsedMinutes === null || typeof value.elapsedMinutes === "number")
    && typeof value.updatedAt === "string"
    && isTeam(value.home)
    && isTeam(value.away)
    && (value.homeScore === null || typeof value.homeScore === "number")
    && (value.awayScore === null || typeof value.awayScore === "number");
}

// Validate the API boundary before rendering. A proxy error page, non-2xx
// response, or malformed payload must become a refresh error, not a React crash.
async function requestFeed(signal: AbortSignal): Promise<Feed> {
  const response = await fetch("/api/matches/live", { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Match feed request failed: ${response.status}`);

  const payload: unknown = await response.json();
  if (!isRecord(payload)
    || typeof payload.configured !== "boolean"
    || !Array.isArray(payload.matches)
    || !payload.matches.every(isLiveMatch)) {
    throw new Error("Match feed returned an invalid response.");
  }

  return payload as Feed;
}

function Team({ name, logo }: { name: string; logo: string | null }) {
  return <div className="refi-match-team">{logo ? <img src={logo} alt="" width={30} height={30} loading="lazy" /> : <span className="refi-match-crest" aria-hidden="true">{name.slice(0, 1)}</span>}<span>{name}</span></div>;
}

function MatchCard({ match }: { match: LiveMatch }) {
  const isLive = match.status === "LIVE" || match.status === "HT" || match.status === "INT";
  return (
    <article className="refi-match-card">
      <div className="refi-match-meta"><span>{match.competition}{match.country ? ` · ${match.country}` : ""}</span><span className={isLive ? "refi-match-status is-live" : "refi-match-status"}>{isLive && <i aria-hidden="true" />}{match.status === "LIVE" && match.elapsedMinutes !== null ? `${match.elapsedMinutes}'` : match.status === "HT" ? "Half-time" : match.status === "FT" ? "Full-time" : match.statusLabel}</span></div>
      <div className="refi-match-scoreline"><Team name={match.home.name} logo={match.home.logo} /><strong>{match.homeScore ?? "–"} <span>:</span> {match.awayScore ?? "–"}</strong><Team name={match.away.name} logo={match.away.logo} /></div>
    </article>
  );
}

export default function LiveMatchCentre() {
  const [feed, setFeed] = useState<Feed>({ configured: false, matches: [] });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const mounted = useRef(true);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // One effect owns fetching, so the initial load and every poll share the same
  // cancellation path. The request is aborted on cleanup, which also covers the
  // pause toggle.
  useEffect(() => {
    if (paused) return;
    const controller = new AbortController();

    const load = () => {
      // Visibility changes and the interval can fire close together. Keep one
      // browser request in flight so an older response cannot overwrite newer
      // data and repeated events cannot pile up requests.
      if (activeRequest.current) return;
      activeRequest.current = controller;
      requestFeed(controller.signal)
        .then((result) => {
          if (controller.signal.aborted || !mounted.current) return;
          setFeed(result);
          setRefreshError(result.message || null);
          setLastUpdated(result.updatedAt || new Date().toISOString());
        })
        .catch(() => {
          if (controller.signal.aborted || !mounted.current) return;
          // Preserve the last successful scores. A transient network failure
          // must not make valid, timestamped data disappear.
          setRefreshError("We could not refresh the match feed. Showing the last available update.");
        })
        .finally(() => {
          if (activeRequest.current === controller) activeRequest.current = null;
          if (!controller.signal.aborted && mounted.current) setLoading(false);
        });
    };

    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    const onVisible = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      controller.abort();
      if (activeRequest.current === controller) activeRequest.current = null;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [paused, reloadKey]);

  return (
    <section className="refi-match-centre">
      <div className="refi-match-centre-head">
        <div>
          <p className="refi-eyebrow refi-blue-label">Football centre</p>
          <h2 className="refi-serif">Live match updates</h2>
          <p>Premier League, UEFA Champions League and Nigerian league fixtures.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "flex-start", maxWidth: "100%" }}>
          <div className="refi-match-refresh"><span className={feed.matches.length ? "refi-match-pulse" : "refi-match-pulse is-idle"} />{paused ? "Paused" : "Auto-refresh · 90 sec"}</div>
          <button type="button" className="refi-match-refresh" onClick={() => setPaused((current) => !current)} aria-pressed={paused}>{paused ? "Resume" : "Pause"}</button>
          <button type="button" className="refi-match-refresh" onClick={() => setReloadKey((key) => key + 1)}>Refresh now</button>
        </div>
      </div>
      {loading ? <p className="refi-match-notice" role="status">Checking live fixtures…</p> :
        !feed.configured ? <div className="refi-match-notice"><strong>Live scores are unavailable.</strong><p>{refreshError || feed.message || "The match feed will appear here once the data provider is configured."}</p></div> :
        feed.budgetExhausted ? <div className="refi-match-notice"><strong>Today&apos;s live-score limit has been reached.</strong><p>{feed.message}</p></div> :
        feed.message && feed.matches.length === 0 ? <div className="refi-match-notice"><strong>Live scores are temporarily unavailable.</strong><p>{feed.message}</p></div> :
        feed.matches.length === 0 ? <div className="refi-match-notice"><strong>No live matches at the moment.</strong><p>Check back during scheduled fixtures. Scores are refreshed automatically.</p></div> :
        <div className="refi-match-grid">{feed.matches.map((match) => <MatchCard key={match.fixtureId} match={match} />)}</div>}
      {refreshError && feed.matches.length > 0 && <p className="refi-match-notice" role="status">{refreshError}</p>}
      {lastUpdated && <p className="refi-match-updated">Last checked {new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(lastUpdated))} WAT</p>}
    </section>
  );
}
