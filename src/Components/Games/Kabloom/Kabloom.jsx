import { useEffect, useReducer, useState } from "react";
import Parse from "parse";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardTag, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import logo from "@/assets/Games/kabloomLogo.png";
import { kabloomPuzzles } from "./kabloomPuzzles";
import { initialKabloomRun, kabloomReducer } from "./kabloomGame";

export default function Kabloom() {
  const [run, dispatch] = useReducer(kabloomReducer, initialKabloomRun);
  const [playlist, setPlaylist] = useState(kabloomPuzzles);
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const { phase, puzzleIndex, seconds, used, feedback } = run;
  const puzzle = playlist[puzzleIndex];
  const roundIndex = used.length;
  const questionCount = puzzle.rounds.length;
  const showResults = phase === "summit" || phase === "erupted";

  useEffect(() => {
    if (phase !== "playing") return;
    const interval = setInterval(() => {
      dispatch({ type: "tick", puzzleIndex, roundIndex, now: performance.now() });
    }, 100);
    return () => clearInterval(interval);
  }, [phase, puzzleIndex, roundIndex]);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const guess = new FormData(form).get("guess");
    dispatch({ type: "submit", puzzle, puzzleIndex, roundIndex, guess, now: performance.now() });
    form.reset();
  }

  async function generateGame() {
    setGenerating(true);
    setGenerationError("");
    try {
      const previousTitles = playlist.slice(-40).map(({ title }) => title);
      const generated = await Parse.Cloud.run("generateKabloomGame", { previousTitles });
      setPlaylist((games) => [...games, generated]);
      dispatch({ type: "generated", now: performance.now() });
    } catch {
      setGenerationError("Couldn’t generate a game. Try again or restart the playlist.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section
      className="min-h-[70svh] rounded-xl border-2 border-foreground bg-stone-950 bg-cover bg-center px-4 py-8 shadow-[4px_4px_0_var(--foreground)] sm:px-8 sm:py-12"
      style={{ backgroundImage: `linear-gradient(140deg, #180b09e8, #32100677), url(${logo})` }}
      aria-labelledby="kabloom-title"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-9">
        <h1 id="kabloom-title" className="loud-title text-4xl text-white drop-shadow-md sm:text-6xl">Kabloom</h1>
        <Card className="border-orange-200/50 bg-stone-950/90 text-white shadow-[5px_5px_0_#9a3412] sm:p-7">
          <CardTag>{phase === "end" ? "Playlist complete" : puzzle.title}</CardTag>

          {phase === "ready" && (
            <>
              <CardTitle>Climb to the summit</CardTitle>
              <p>Clear seven questions in 25 seconds each. Every correct answer can only be used once, so save your options for the harder clues. Keep guessing until the clock runs out.</p>
              <p className="text-sm text-orange-100">{puzzle.note}</p>
              <Button className="self-start" onClick={() => dispatch({ type: "start", now: performance.now() })}>Start Game</Button>
            </>
          )}

          {phase === "playing" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge variant="secondary">Question {roundIndex + 1} of {questionCount}</Badge>
                <span
                  role="timer"
                  aria-label="Time remaining"
                  className={`loud-number text-2xl tabular-nums ${seconds <= 5 ? "text-orange-300" : ""}`}
                >
                  {seconds}s
                </span>
              </div>
              <progress
                value={roundIndex}
                max={questionCount}
                aria-label="Questions cleared"
                className="h-2 w-full accent-orange-400"
              />
              <CardTitle className="text-2xl sm:text-3xl">{puzzle.rounds[roundIndex].prompt}</CardTitle>
              <p className="text-sm text-orange-100">{puzzle.note}</p>
              <form onSubmit={submit} className="flex flex-col gap-2">
                <label htmlFor="kabloom-answer" className="font-bold">Your answer</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="kabloom-answer" name="guess" type="text" autoComplete="off" autoFocus
                    required maxLength={80} aria-describedby="kabloom-feedback"
                  />
                  <Button type="submit" size="lg">Submit</Button>
                </div>
                <p id="kabloom-feedback" role="status" className="font-bold text-orange-200">{feedback}</p>
              </form>
              {used.length > 0 && (
                <p className="text-sm text-orange-100">
                  <strong>Used:</strong> {used.map((id) => puzzle.answers.find((answer) => answer.id === id).name).join(", ")}
                </p>
              )}
            </>
          )}

          {showResults && (
            <>
              <CardTitle>{phase === "summit" ? "You reached the summit!" : "The volcano erupted!"}</CardTitle>
              <p>{roundIndex} of {questionCount} questions cleared.</p>
              {phase === "erupted" && <p className="text-orange-100">Time ran out on “{puzzle.rounds[roundIndex].prompt}”</p>}
              <Button
                className="self-start"
                onClick={() => dispatch({ type: "next", puzzleCount: playlist.length, now: performance.now() })}
              >
                Play Again
              </Button>
            </>
          )}

          {phase === "end" && (
            <>
              <CardTitle>You’ve reached the end</CardTitle>
              <div className="flex flex-wrap gap-3">
                <Button disabled={generating} onClick={generateGame}>
                  {generating ? "Generating…" : "Generate Game"}
                </Button>
                <Button
                  variant="outline"
                  disabled={generating}
                  onClick={() => {
                    setGenerationError("");
                    dispatch({ type: "restart", now: performance.now() });
                  }}
                >
                  Restart
                </Button>
              </div>
              {generationError && <p role="alert" className="text-orange-200">{generationError}</p>}
            </>
          )}
        </Card>
      </div>
    </section>
  );
}
