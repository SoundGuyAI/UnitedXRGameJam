# UnitedXR Unofficial Game Jam

An [IWSDK](https://iwsdk.dev) (Immersive Web SDK) game project for the UnitedXR Unofficial Game Jam. It runs in a desktop browser, on a phone, and in WebXR (Quest browser or any WebXR headset).

## Try it

| What | Link |
| --- | --- |
| Live build (from `main`) | https://soundguyai.github.io/UnitedXRGameJam/ |
| PR previews | `https://soundguyai.github.io/UnitedXRGameJam/pr-preview/pr-<number>/`, also posted as a comment on each PR |
| Open PRs | https://github.com/SoundGuyAI/UnitedXRGameJam/pulls |

## Index

- [Design docs](docs/design/README.md)
  - [Ideas](docs/design/ideas/README.md)
  - [Concept art per level](docs/design/concept-art/README.md)
- [Prompt log](docs/prompts/README.md): agents list the prompts they were given and who contributed them
- [Agent guide](AGENTS.md)

## Develop

```sh
npm install
npm run dev        # dev server with the IWER XR emulator
npm run typecheck
npm run build      # outputs dist/
npm run test:e2e   # Playwright smoke tests (builds, serves dist/, needs Chrome)
```

Node 22.12 or newer (see `.nvmrc`).

## How it ships

- `ci.yml`: typecheck, build and Playwright e2e tests on every PR and on `main`. The live site only deploys from `main`, after a PR that passed CI is merged.
- `preview.yml`: every PR is built and published to `gh-pages` under `pr-preview/pr-<number>/`, and removed when the PR closes.
- `pages.yml`: pushes to `main` are built and published to the root of the `gh-pages` branch.

GitHub Pages must be set to deploy from the `gh-pages` branch, root folder (Settings, Pages).

## Screens

Main menu, then Start Game, then a level select with 6 empty levels. Each level has a button back to the main menu. The Enter XR button shows on desktop and Quest browsers and is hidden on phones. In the Quest browser the start button reads "Start Game (Flat)" until you enter VR.

## Contributions

The game has a Contributions page. Every PR adds an entry and a short video with voice and subtitles, see [docs/contributions](docs/contributions/README.md).
