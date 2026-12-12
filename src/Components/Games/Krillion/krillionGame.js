const ROUND_SECONDS = 25;

const TIER_EMOJIS = {
  "One in a Krillion": "🌟",
  "Deep Cut": "🏮",
  Rare: "🦑",
  Schooler: "🐟",
  Plankton: "🫧",
  Invalid: "⏳",
};

export function formatKrillionScore(total, results) {
  const emojis = results.map(({ tier }) => TIER_EMOJIS[tier]).join("");
  return `Krillion 🦐\n\n${total}\n\n${emojis}`;
}

export const initialGame = { phase: "start", index: 0, results: [] };

const playlistKey = (playerId) => `krillion:playlist:${playerId}`;

export function loadKrillionPosition(playerId) {
  try {
    return playerId ? localStorage.getItem(playlistKey(playerId)) ?? undefined : undefined;
  } catch {
    return undefined;
  }
}

export function saveKrillionPosition(playerId, gameId) {
  try {
    if (playerId) localStorage.setItem(playlistKey(playerId), gameId);
  } catch {
    // The current game can still be played if browser storage is blocked.
  }
}

function openRound(game, index, now) {
  return {
    ...game,
    phase: "answering",
    index,
    deadline: now + ROUND_SECONDS * 1000,
    seconds: ROUND_SECONDS,
    answer: "",
    invalidReason: "",
  };
}

function finishRound(game, result) {
  return {
    ...game,
    phase: "result",
    results: [...game.results, { answer: game.answer, ...result }],
  };
}

function expireRound(game) {
  return finishRound({ ...game, seconds: 0 }, {
    tier: "Invalid",
    points: 0,
    reason: "Time ran out before a valid guess was found.",
  });
}

export function krillionReducer(game, event) {
  switch (event.type) {
    case "start":
      return openRound({ ...initialGame, ...event.puzzle }, 0, event.now);
    case "tick": {
      if (game.phase !== "answering" || event.index !== game.index) return game;
      const seconds = Math.ceil((game.deadline - event.now) / 1000);
      if (seconds <= 0) return expireRound(game);
      return seconds === game.seconds ? game : { ...game, seconds };
    }
    case "submit": {
      if (game.phase !== "answering" || event.index !== game.index) return game;
      if (event.now >= game.deadline) return expireRound(game);
      const answer = event.answer.trim();
      if (!answer) return game;
      const remainingMs = game.deadline - event.now;
      return {
        ...game,
        phase: "judging",
        answer,
        remainingMs,
        seconds: Math.ceil(remainingMs / 1000),
        invalidReason: "",
      };
    }
    case "judged":
      if (game.phase !== "judging") return game;
      if (event.result.tier !== "Invalid") return finishRound(game, event.result);
      return {
        ...game,
        phase: "answering",
        deadline: event.now + game.remainingMs,
        answer: "",
        invalidReason: event.result.reason,
      };
    case "judgeFailed":
      return game.phase === "judging" ? { ...game, phase: "retry" } : game;
    case "retry":
      return game.phase === "retry" ? { ...game, phase: "judging" } : game;
    case "continue":
      if (game.phase !== "result") return game;
      return game.index + 1 === game.rounds.length
        ? { ...game, phase: "finished" }
        : openRound(game, game.index + 1, event.now);
    default:
      return game;
  }
}
