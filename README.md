# Web Dev Feature 6

A weather and news homepage built with React and Vite. It includes AI summaries, saved locations with a map, themes, account sign-in with protected routes, and a games section (Krillion and Kabloom).

**Live site:** https://danjburke12.github.io/webdev-feature-4/home

## Tech stack

- React 19, React Router, Vite
- Tailwind CSS and shadcn/ui (Radix)
- Leaflet for maps
- Back4App (Parse) for auth, data, and Cloud Code in `cloud/main.js`

## Running in development

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL (usually http://localhost:5173). The dev server serves from `/`, so there is no `/webdev-feature-4/` prefix locally.

Other scripts:

- `npm run build` builds to `dist/` for GitHub Pages (base path `/webdev-feature-4/`) and copies `index.html` to `404.html` so deep links work.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## News and weather

Each signed-in user saves locations by zip code (optionally with a neighborhood). The home page shows a tile and local news for each one, plus a map and an AI daily brief.

- **Weather:** the browser fetches current conditions and today's high and low from [Open-Meteo](https://open-meteo.com/), which needs no API key. Code is in `src/Common/Services/weatherService.jsx`.
- **News:** the `getLocalNews` Cloud Code function collects local stories from Google News RSS feeds. It stores them in the `newsFeed` table, reuses them for 30 minutes, and limits manual refreshes to one a minute per place. Code is in `src/Common/Services/newsService.jsx` and `cloud/main.js`.
- **Daily brief:** `getDailyBrief` writes a short AI summary of weather and news for up to five featured locations and caches it for 3 hours. It needs the `AI_API_KEY` environment variable on Back4App. `AI_API_URL` and `AI_MODEL` are optional.

## Krillion games

Edit `ORIGINAL_KRILLION_GAME` in [cloud/main.js](cloud/main.js) to change the built-in puzzle. Keep its stable game ID and exactly seven rounds with distinct round IDs.

```js
{
  id: "original",
  rounds: [
    {
      id: "jupiter-moon",
      prompt: "Name a natural satellite of Jupiter",
      answers: [
        ["Titan"],                     // Invalid, 0
        ["Europa"],                    // Plankton, 10
        ["Io"],                        // Schooler, 30
        ["Amalthea"],                  // Rare, 60
        [["Himalia", "Jupiter VI"]],    // Deep Cut, 85; one answer with an alias
        ["Carme"],                     // One in a Krillion, 100
      ],
    },
    // Add six more rounds in the same format.
  ],
}
```

Each group needs at least one example. Use a nested array for spellings or aliases that refer to the same answer. Set `closed: true` only when the groups contain the complete list of valid answers. Exact benchmark matches score in code, and unlisted guesses use the existing AI judge.

The original puzzle is the starting game. **Generate Game** creates and starts a fresh seven-round puzzle from any final score screen. The device stores each account’s current puzzle ID, so starting after a refresh opens that puzzle at round one.

Deploy `cloud/main.js` to Back4App and publish the matching frontend build. Generation uses the same server-side `AI_API_KEY`, `AI_API_URL`, and `AI_MODEL` settings as judging. Generated games use the `KrillionGeneratedGame` class with String fields `ownerId` and `previousId`, and an Array field `rounds`. Set class-level permissions to deny client access. Cloud Code uses the master key to read and write these records. If automatic class creation is disabled, create the class and fields in Back4App before testing generation.
