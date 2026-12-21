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

const event = (id, home, away, scoreHome, scoreAway, statusName, state, detail) => ({
  id: String(id),
  date: "2026-12-22T15:00:00Z",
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

async function main() {
  console.log("building…");
  await run("npx", ["next", "build"]);

  const { server, port } = await startMockProvider();
  const site = await startSite({
    FOOTBALL_API_BASE: `http://127.0.0.1:${port}`,
    FOOTBALL_REFRESH_SECONDS: "120",
  });

  try {
    const first = await fetch(`${site.origin}/api/matches/live`);
    const firstBody = await first.json();
    const second = await fetch(`${site.origin}/api/matches/live`);
    const secondBody = await second.json();

    const totalHits = [...hits.values()].reduce((sum, count) => sum + count, 0);
    const pathsCorrect = expectedPaths.every((path) => hits.get(path) === 1);
    const names = firstBody.matches.map((match) => match.home.name);
    const statuses = firstBody.matches.map((match) => match.status);

    const checks = [
      ["all three competition endpoints are requested once", pathsCorrect && totalHits === 3],
      ["feed is enabled without an API key", firstBody.configured === true],
      ["all competition matches are mapped", firstBody.matches.length === 3],
      ["team names and scores are mapped", names.includes("Arsenal") && firstBody.matches.some((match) => match.homeScore === 2 && match.awayScore === 1)],
      ["live, halftime and scheduled states are mapped", statuses.includes("LIVE") && statuses.includes("HT") && statuses.includes("NS")],
      ["cached request does not refetch upstream", [...hits.values()].reduce((sum, count) => sum + count, 0) === 3],
      ["no provider error is reported for valid data", !firstBody.message && !secondBody.message],
    ];

    for (const [name, passed] of checks) console.log(`  ${passed ? "ok  " : "FAIL"} ${name}`);
    const failed = checks.filter(([, passed]) => !passed);
    console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
    if (failed.length) process.exitCode = 1;
  } finally {
    await stopSite(site.child);
    server.close();
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
