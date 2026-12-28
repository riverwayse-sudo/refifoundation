export type GameSession = { token: string };

/**
 * Request a server-issued session for one game round.
 *
 * The caller owns the controller and must abort it when the round is replaced
 * or the launcher unmounts. A late response resolves to null after abort, even
 * when a fetch implementation does not reject promptly on its AbortSignal.
 */
export function requestGameSession(
  game: string,
  fetcher: typeof fetch = fetch,
): { controller: AbortController; promise: Promise<GameSession | null> } {
  const controller = new AbortController();

  const promise = fetcher("/api/games/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ game }),
    signal: controller.signal,
  })
    .then((response) => (response.ok ? response.json() : null))
    .then((body: { token?: unknown } | null) => {
      if (controller.signal.aborted) return null;
      return body && typeof body.token === "string" && body.token.length > 0
        ? { token: body.token }
        : null;
    })
    .catch(() => null);

  return { controller, promise };
}
