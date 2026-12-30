/* Talks to the daily leaderboard. The addresses are relative, so they work under
   the /flipstack/ path. From disk, or with no server, there is no leaderboard
   and the game plays on. */
const Board = (function () {
  const online = location.protocol === "http:" || location.protocol === "https:";

  async function call(path, body) {
    if (!online) throw new Error("offline");
    const res = await fetch(path, {
      ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
      signal: AbortSignal.timeout?.(8000),
    });
    if (!res.ok) throw Object.assign(new Error("refused"), { status: res.status });
    return res.json();
  }

  return {
    online,
    address: "https://jogar.deficientezinho.pt/flipstack/", // for sharing, from anywhere
    // the run token of a new attempt, or null: it cannot be posted then
    start: (day) => call("api/run", { day, puzzle: Daily.VERSION }).then((r) => r.token, () => null),
    solve: (token, flips, player) => call("api/solve", { token, flips, player }),
    post: (ticket, n, player) => call("api/scores", { ticket, n, player }),
    top: (day) => call("api/scores/" + day).then((r) => r.board),
  };
})();
