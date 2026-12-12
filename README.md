# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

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
