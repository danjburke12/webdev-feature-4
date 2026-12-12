const QUESTION_MS = 25_000;

export const initialKabloomRun = {
  phase: "ready",
  puzzleIndex: 0,
  used: [],
};

const normalize = (value) => value.normalize("NFKD").toLowerCase()
  .replace(/\p{M}/gu, "")
  .replace(/\p{Pd}/gu, " ")
  .replace(/\p{P}/gu, "")
  .trim()
  .replace(/\s+/g, " ");

function startQuestion(run, now) {
  return { ...run, phase: "playing", deadline: now + QUESTION_MS, seconds: QUESTION_MS / 1000, feedback: "" };
}

export function kabloomReducer(run, event) {
  if (event.type === "start" && run.phase === "ready") return startQuestion(run, event.now);

  if (event.type === "next" && (run.phase === "summit" || run.phase === "erupted")) {
    const puzzleIndex = run.puzzleIndex + 1;
    return puzzleIndex === event.puzzleCount
      ? { ...run, phase: "end" }
      : startQuestion({ ...initialKabloomRun, puzzleIndex }, event.now);
  }

  if (event.type === "restart" && run.phase === "end") return startQuestion(initialKabloomRun, event.now);
  if (event.type === "generated" && run.phase === "end") {
    return startQuestion({ ...initialKabloomRun, puzzleIndex: run.puzzleIndex + 1 }, event.now);
  }

  if (run.phase !== "playing" || event.puzzleIndex !== run.puzzleIndex || event.roundIndex !== run.used.length) {
    return run;
  }

  if (event.now >= run.deadline) return { ...run, phase: "erupted", seconds: 0 };
  if (event.type === "tick") {
    const seconds = Math.ceil((run.deadline - event.now) / 1000);
    return seconds === run.seconds ? run : { ...run, seconds };
  }

  if (event.type !== "submit") return run;
  const guess = normalize(event.guess);
  if (!guess) return run;
  const answer = event.puzzle.answers.find(({ name, aliases }) =>
    normalize(name) === guess || aliases.some((alias) => normalize(alias) === guess)
  );
  if (answer && run.used.includes(answer.id)) {
    return { ...run, feedback: `You already used ${answer.name}. Try another answer.` };
  }
  if (!answer || !event.puzzle.rounds[run.used.length].valid.includes(answer.id)) {
    return { ...run, feedback: "That answer doesn’t fit this question. Try again." };
  }

  const used = [...run.used, answer.id];
  if (used.length === event.puzzle.rounds.length) return { ...run, used, phase: "summit" };
  return startQuestion({ ...run, used }, event.now);
}
