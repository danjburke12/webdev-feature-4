import { useEffect, useReducer, useState } from "react";
import Parse from "parse";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardTag, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import logo from "@/assets/Games/krillionLogo.png";
import oceanBackground from "@/assets/Games/krillionBackground.webp";
import {
  formatKrillionScore, initialGame, krillionReducer, loadKrillionPosition, saveKrillionPosition,
} from "./krillionGame";

const oceanPanel = "border-white/40 bg-[#03132b]/85 text-white shadow-[5px_5px_0_#071a34]";

function RoundResult({ result }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="font-bold wrap-break-word">{result.answer || "No valid answer"}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={result.points ? "default" : "outline"}>{result.tier}</Badge>
        <span className="font-bold">+{result.points} points</span>
      </div>
      <p className="text-slate-200">{result.reason}</p>
    </div>
  );
}

export function FinalScore({ rounds, results, total, onGenerateGame, loading, loadError }) {
  const [copyMessage, setCopyMessage] = useState("");

  async function copyScore() {
    setCopyMessage("");
    try {
      await navigator.clipboard.writeText(formatKrillionScore(total, results));
      setCopyMessage("Score copied.");
    } catch {
      setCopyMessage("Couldn’t copy the score. Try again.");
    }
  }

  return (
    <Card className={`items-start gap-6 ${oceanPanel}`}>
      <CardTag>Game complete</CardTag>
      <CardTitle>Final Score</CardTitle>
      <p className="loud-number text-4xl tabular-nums sm:text-5xl">{total} / {rounds.length * 100}</p>
      <ol className="w-full divide-y-2 divide-white/25 border-y-2 border-white/25">
        {results.map((result, i) => (
          <li key={rounds[i].id} className="grid gap-2 py-4">
            <h3 className="font-bold">{i + 1}. {rounds[i].prompt}</h3>
            <RoundResult result={result} />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="lg" onClick={copyScore}>Copy Score</Button>
        <Button size="lg" variant="outline" onClick={onGenerateGame} disabled={loading}>
          {loading ? "Generating…" : "Generate Game"}
        </Button>
        <span role="status" className="text-sm font-bold">{copyMessage}</span>
      </div>
      {loadError && <p role="alert" className="font-bold">{loadError}</p>}
    </Card>
  );
}

export default function Krillion() {
  const [game, dispatch] = useReducer(krillionReducer, initialGame);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const { id: gameId, phase, rounds, index, seconds, answer, results, invalidReason } = game;
  const round = rounds?.[index];
  const total = results.reduce((score, result) => score + result.points, 0);
  const timerPaused = phase === "judging" || phase === "retry";

  useEffect(() => {
    if (phase !== "answering") return;
    const interval = setInterval(() => {
      dispatch({ type: "tick", index, now: performance.now() });
    }, 100);
    return () => clearInterval(interval);
  }, [phase, index]);

  const roundId = round?.id;
  useEffect(() => {
    if (phase !== "judging") return;
    let active = true;
    Parse.Cloud.run("judgeKrillionAnswer", { gameId, roundId, answer })
      .then((result) => {
        if (active) dispatch({ type: "judged", result, now: performance.now() });
      })
      .catch(() => {
        if (active) dispatch({ type: "judgeFailed" });
      });
    return () => { active = false; };
  }, [phase, gameId, roundId, answer]);

  async function loadGame(generate = false) {
    if (loading) return;
    setLoading(true);
    setLoadError("");
    try {
      const playerId = Parse.User.current()?.id;
      const puzzle = await Parse.Cloud.run(generate ? "generateKrillionGame" : "getKrillionGame", {
        gameId: generate ? gameId : loadKrillionPosition(playerId),
      });
      if (!puzzle?.id || !Array.isArray(puzzle.rounds) || puzzle.rounds.length !== 7) {
        setLoadError("Krillion needs the latest Cloud Code before you can play.");
        return;
      }
      saveKrillionPosition(playerId, puzzle.id);
      dispatch({ type: "start", puzzle, now: performance.now() });
    } catch (error) {
      if (error?.code === Parse.Error.SCRIPT_FAILED && /^Invalid function\b/i.test(error.message)) {
        setLoadError("Krillion is unavailable until its Cloud Code is deployed to Back4App.");
      } else if (error?.code === Parse.Error.INVALID_SESSION_TOKEN) {
        setLoadError("Your session has expired. Sign out and sign back in to play.");
      } else {
        setLoadError(generate ? "Couldn’t generate a game. Try again." : "The game couldn’t load. Try starting again.");
      }
    } finally {
      setLoading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const response = new FormData(event.currentTarget).get("answer");
    dispatch({ type: "submit", index, answer: response, now: performance.now() });
  }

  return (
    <div
      className="relative isolate min-h-[70svh] w-full rounded-xl border-2 border-foreground bg-[#03132b] bg-cover bg-center px-4 py-8 shadow-[4px_4px_0_var(--foreground)] sm:px-8 sm:py-10"
      style={{ backgroundImage: `url(${oceanBackground})` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[#03132b] transition-opacity duration-700 motion-reduce:transition-none"
        style={{ opacity: 0.30 + results.length * 0.06 }}
      />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <h1 className="loud-title text-4xl text-white drop-shadow-[0_2px_6px_#03132b] sm:text-6xl">Krillion</h1>

        {phase === "start" && (
          <Card className={`${oceanPanel} sm:grid sm:grid-cols-[1fr_12rem] sm:items-center`}>
            <div className="flex flex-col items-start gap-4">
              <CardTitle>How to play</CardTitle>
              <p className="text-lg">
                Find an answer few other players would think of. You get 25 seconds per round, with the clock
                paused while each guess is checked. Try again after an invalid guess. Your first valid guess
                locks in your score, up to 100 points per round.
              </p>
              <Button size="lg" onClick={() => loadGame()} disabled={loading}>
                {loading ? "Loading game…" : "Start Game"}
              </Button>
              {loadError && <p role="alert" className="font-bold">{loadError}</p>}
            </div>
            <img src={logo} alt="" className="hidden aspect-square w-full rounded-md border-2 border-foreground object-cover sm:block" />
          </Card>
        )}

        {round && phase !== "finished" && (
          <Card key={round.id} className={`gap-6 ${oceanPanel}`}>
            <CardTag>Round {index + 1} of {rounds.length}</CardTag>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="secondary">Score {total}</Badge>
              {(phase === "answering" || timerPaused) && (
                <div className="flex items-center gap-2">
                  <span role="timer" aria-label="Time remaining" className="loud-number text-2xl tabular-nums">
                    {seconds}s
                  </span>
                  {timerPaused && <Badge variant="outline">Paused</Badge>}
                </div>
              )}
            </div>
            <div>
              <CardTitle className="text-2xl sm:text-3xl">{round.prompt}</CardTitle>
              <div role="status">
                {invalidReason && <p className="mt-3"><strong>No echo.</strong> {invalidReason} Try another guess.</p>}
              </div>
            </div>

            {phase === "answering" && (
              <form className="flex flex-col gap-2" onSubmit={submit}>
                <label htmlFor="krillion-answer" className="font-bold">Your answer</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input id="krillion-answer" name="answer" type="text" required maxLength={200} autoComplete="off" autoFocus />
                  <Button type="submit" size="lg">Submit</Button>
                </div>
              </form>
            )}

            {phase === "judging" && <p role="status" className="font-bold wrap-break-word">Checking “{answer}”…</p>}
            {phase === "retry" && (
              <div className="flex flex-col items-start gap-3">
                <p role="alert" className="wrap-break-word">“{answer}” couldn’t be checked. Retry to judge the same answer.</p>
                <Button onClick={() => dispatch({ type: "retry" })}>Retry Judging</Button>
              </div>
            )}
            {phase === "result" && (
              <div className="flex flex-col items-start gap-4">
                <div aria-live="polite"><RoundResult result={results[index]} /></div>
                <Button onClick={() => dispatch({ type: "continue", now: performance.now() })}>
                  {index + 1 === rounds.length ? "See Final Score" : "Next Round"}
                </Button>
              </div>
            )}
          </Card>
        )}

        {phase === "finished" && (
          <FinalScore
            rounds={rounds}
            results={results}
            total={total}
            onGenerateGame={() => loadGame(true)}
            loading={loading}
            loadError={loadError}
          />
        )}
      </div>
    </div>
  );
}
