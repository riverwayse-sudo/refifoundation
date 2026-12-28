#!/usr/bin/env node
// End-to-end verification for the ESPN-backed live-score feed.
// A local mock uses ESPN's scoreboard response shape; no third-party service
// or credentials are contacted.

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createServer as createProbe } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { rmSync } from "node:fs";

const expectedPaths = ["/eng.1/scoreboard", "/uefa.champions/scoreboard", "/nga.1/scoreboard"];
const hits = new Map();
let scenario = "healthy";

const event = (id, home, away, scoreHome, scoreAway, statusName, state, detail) => ({
  id: String(id),
  date: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  competitions: [{
    competitors: [
      { homeAway: "home", score: scoreHome, team: { id: "10", displayName: home, logo: null } },
      { homeAway: "away", score: scoreAway, team: { id: "20", displayName: away, logo: null } },
    ],
    status: { type: { name: statusName, state, detail, completed: state === "post" } },
  }],
});

function startMockProvider() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const path = new URL(req.url, "http://localhost").pathname;
      hits.set(path, (hits.get(path) || 0) + 1);
      if (scenario === "all-fail" || (scenario === "partial-fail" && path.startsWith("/nga.1/"))) {
        res.writeHead(503, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "simulated provider outage" }));
        return;
      }
      if (scenario === "malformed" && path.startsWith("/eng.1/")) {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ events: {} }));
        return;
      }
      if (scenario === "malformed-events" && path.startsWith("/eng.1/")) {
        const events = [
          null,
          {},
          { id: "1100", date: "2026-12-22T15:00:00Z", competitions: [{ competitors: {} }] },
          event(1001, "Arsenal", "Chelsea", "2", "1", "STATUS_IN_PROGRESS", "in", "63'"),
        ];
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ events }));
        return;
      }
      if (scenario === "stale-events" && path.startsWith("/eng.1/")) {
        const events = [
          event(1201, "Current Fixture", "Visitor FC", "0", "0", "STATUS_SCHEDULED", "pre", "Not Started"),
          { ...event(1202, "Old Fixture", "Visitor FC", "2", "1", "STATUS_FINAL", "post", "Final"), date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() },
        ];
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ events }));
        return;
      }
      if (scenario === "status-edge-cases" && path.startsWith("/eng.1/")) {
        const events = [
          event(1101, "Postponed FC", "Visitor FC", "0", "0", "STATUS_POSTPONED", "post", "Postponed"),
          event(1102, "Cancelled FC", "Visitor FC", "0", "0", "STATUS_CANCELED", "post", "Canceled"),
          event(1103, "Suspended FC", "Visitor FC", "1", "0", "STATUS_SUSPENDED", "in", "Suspended"),
          event(1104, "Delayed FC", "Visitor FC", "0", "0", "STATUS_DELAYED", "in", "Delayed"),
        ];
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ events }));
        return;
      }
      const events = path.startsWith("/eng.1/")
        ? [event(1001, "Arsenal", "Chelsea", "2", "1", "STATUS_IN_PROGRESS", "in", "63'")]
        : path.startsWith("/nga.1/")
          ? [event(1002, "Enyimba", "Kano Pillars", "0", "0", "STATUS_SCHEDULED", "pre", "Not Started")]
          : [event(1003, "Real Madrid", "Bayern Munich", "1", "1", "STATUS_HALFTIME", "in", "Halftime")];
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ events }));
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createProbe();
    probe.on("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}`)));
  });
}

async function startSite(env) {
  rmSync(".next/cache", { recursive: true, force: true });
  const port = await freePort();
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    env: { ...process.env, ...env },
    stdio: "ignore",
  });
  const origin = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${origin}/matches`);
      if (response.ok) return { child, origin };
    } catch { /* wait for server */ }
    await sleep(400);
  }
  child.kill("SIGKILL");
  throw new Error("site did not become ready");
}

async function stopSite(child) {
  child.kill("SIGTERM");
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    sleep(3000).then(() => child.kill("SIGKILL")),
  ]);
}

async function runScenario(port, scenarioName, label, expected) {
  scenario = scenarioName;
  hits.clear();
  const site = await startSite({
    FOOTBALL_API_BASE: `http://127.0.0.1:${port}`,
    FOOTBALL_REFRESH_SECONDS: "120",
  });
  try {
    if (scenarioName === "healthy") {
      const pageResponse = await fetch(`${site.origin}/matches`);
      const pageHtml = await pageResponse.text();
      const pagePassed = pageResponse.ok && pageHtml.includes("Arsenal") && !pageHtml.includes("Checking live fixtures…");
      console.log(`  ${pagePassed ? "ok  " : "FAIL"} match centre server-renders initial fixtures before hydration`);
      if (!pagePassed) process.exitCode = 1;
    }
    const response = await fetch(`${site.origin}/api/matches/live`);
    const body = await response.json();
    const passed = expected(body, response);
    console.log(`  ${passed ? "ok  " : "FAIL"} ${label}`);
    if (!passed) process.exitCode = 1;
    return body;
  } finally {
    await stopSite(site.child);
    rmSync(".next/cache", { recursive: true, force: true });
  }
}

async function main() {
  console.log("building…");
  await run("npx", ["next", "build"]);

  const { server, port } = await startMockProvider();
  try {
    await runScenario(port, "healthy", "healthy feed maps fixtures and competition states", (body) => {
      const names = body.matches.map((match) => match.home.name);
      const statuses = body.matches.map((match) => match.status);
      const totalHits = [...hits.values()].reduce((sum, count) => sum + count, 0);
      return body.configured === true
        && body.matches.length === 3
        && names.includes("Arsenal")
        && body.matches.some((match) => match.homeScore === 2 && match.awayScore === 1)
        && ["LIVE", "HT", "NS"].every((status) => statuses.includes(status))
        && expectedPaths.every((path) => hits.get(path) === 1)
        && totalHits === 3
        && !body.message;
    });

    // A second read in the same server process must reuse Next's fetch cache.
    scenario = "healthy";
    hits.clear();
    const cacheSite = await startSite({
      FOOTBALL_API_BASE: `http://127.0.0.1:${port}`,
      FOOTBALL_REFRESH_SECONDS: "120",
    });
    try {
      await fetch(`${cacheSite.origin}/api/matches/live`);
      const before = [...hits.values()].reduce((sum, count) => sum + count, 0);
      await fetch(`${cacheSite.origin}/api/matches/live`);
      const after = [...hits.values()].reduce((sum, count) => sum + count, 0);
      const passed = before === 3 && after === 3;
      console.log(`  ${passed ? "ok  " : "FAIL"} cached request does not refetch upstream`);
      if (!passed) process.exitCode = 1;
    } finally {
      await stopSite(cacheSite.child);
      rmSync(".next/cache", { recursive: true, force: true });
    }

    await runScenario(port, "partial-fail", "partial provider outage preserves successful competitions", (body) =>
      body.configured === true && body.matches.length === 2
      && Boolean(body.message) && body.matches.every((match) => match.home.name !== "Enyimba"));

    await runScenario(port, "malformed", "malformed provider payload is rejected without fabricated fixtures", (body) =>
      body.configured === true && body.matches.length === 2
      && Boolean(body.message) && body.matches.every((match) => match.home.name !== "Home team"));

    await runScenario(port, "malformed-events", "malformed event records are skipped while valid fixtures survive", (body) =>
      body.configured === true && body.matches.length === 3
      && body.matches.some((match) => match.home.name === "Arsenal")
      && !body.message);

    await runScenario(port, "stale-events", "historical fixtures outside the display window are excluded", (body) =>
      body.configured === true && body.matches.length === 3
      && body.matches.some((match) => match.home.name === "Current Fixture")
      && body.matches.every((match) => match.home.name !== "Old Fixture"));

    await runScenario(port, "all-fail", "complete provider outage returns honest unavailable state", (body) =>
      body.configured === true && body.matches.length === 0 && Boolean(body.message));

    await runScenario(port, "status-edge-cases", "postponed, cancelled, suspended and delayed states are not mislabeled full-time", (body) => {
      const statuses = new Map(body.matches.map((match) => [match.home.name, match.status]));
      return statuses.get("Postponed FC") === "PST"
        && statuses.get("Cancelled FC") === "CANC"
        && statuses.get("Suspended FC") === "INT"
        && statuses.get("Delayed FC") === "INT";
    });
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error("Live-feed verification failed:", error);
  process.exitCode = 1;
});
