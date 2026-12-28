import assert from "node:assert/strict";
import test from "node:test";
import { isLiveFeed, isLiveMatch } from "../src/lib/football/feed-validation.ts";

const match = {
  fixtureId: 42,
  competition: "Premier League",
  country: "England",
  kickoff: "2026-12-28T15:00:00.000Z",
  elapsedMinutes: null,
  status: "LIVE",
  statusLabel: "63'",
  home: { id: 1, name: "Arsenal", logo: null },
  away: { id: 2, name: "Chelsea", logo: null },
  homeScore: 2,
  awayScore: 1,
  updatedAt: "2026-12-28T15:01:00.000Z",
};

test("accepts a structurally valid feed", () => {
  assert.equal(isLiveFeed({ configured: true, matches: [match], updatedAt: match.updatedAt }), true);
});

test("accepts a valid empty feed", () => {
  assert.equal(isLiveFeed({ configured: true, matches: [], message: "No fixtures" }), true);
});

test("rejects non-object feed payloads and missing match arrays", () => {
  assert.equal(isLiveFeed(null), false);
  assert.equal(isLiveFeed([]), false);
  assert.equal(isLiveFeed({ configured: true }), false);
});

test("rejects malformed nested teams and unknown statuses", () => {
  assert.equal(isLiveMatch({ ...match, home: null }), false);
  assert.equal(isLiveMatch({ ...match, away: { ...match.away, name: "" } }), false);
  assert.equal(isLiveMatch({ ...match, status: "MAYBE" }), false);
});

test("rejects malformed match records instead of passing unsafe data to rendering", () => {
  assert.equal(isLiveFeed({ configured: true, matches: [match, null] }), false);
  assert.equal(isLiveFeed({ configured: true, matches: [{ ...match, homeScore: "2" }] }), false);
});

test("rejects negative and fractional fixture values", () => {
  assert.equal(isLiveMatch({ ...match, fixtureId: 0 }), false);
  assert.equal(isLiveMatch({ ...match, elapsedMinutes: -1 }), false);
  assert.equal(isLiveMatch({ ...match, elapsedMinutes: 1.5 }), false);
  assert.equal(isLiveMatch({ ...match, homeScore: -1 }), false);
  assert.equal(isLiveMatch({ ...match, awayScore: 0.5 }), false);
});

test("rejects invalid timestamps and metadata types", () => {
  assert.equal(isLiveFeed({ configured: true, matches: [match], updatedAt: "not-a-date" }), false);
  assert.equal(isLiveFeed({ configured: true, matches: [match], message: 42 }), false);
});
