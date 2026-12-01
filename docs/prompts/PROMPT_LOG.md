# Prompt log

Newest entries at the bottom. Rules are in [README.md](README.md).

## 2026-11-30: project setup

- **Contributor:** Oded Sharon
- **Agent:** Instinct (task agent)
- **Prompt:** Set up a new IWSDK project with a similar pipeline to Wall Tones: preview builds for PRs, a build for Pages from a branch, working on mobile, desktop and WebXR. Main menu titled "welcome to the UnitedXR Unofficial Game Jam", with a Start Game button leading to a level selection menu. All levels empty for now, each with a button to return to the main menu. Add an Enter XR button like in Wall Tones with the same flat logic as the Start button. Add an AGENTS.md and a docs folder with a design folder (a subfolder for ideas and a subfolder for concept art images per level), and an index page in the README linking to the live build and PR previews. Add a docs file that asks agents to also list the prompts and who contributed them.
- **Result:** Initial IWSDK project, CI, Pages deploy and PR preview workflows, docs skeleton, this log.

## 2026-11-30: prompt log request

- **Contributor:** Oded Sharon
- **Agent:** Instinct (task agent)
- **Prompt:** Also add a docs file that asks agents to list the prompts and who contributed them.
- **Result:** Added `docs/prompts/README.md` (the rules) and this log.

## 2026-11-30: e2e harness and intro level

- **Contributor:** Oded Sharon
- **Agent:** Instinct (task agent)
- **Prompt:** Add CI/CD and an e2e harness to PR 1 and merge it once it passes. Make PR 2 with a preview link: an intro level that explains in voice and subtitles the concept of this jam, where people connect their cloud agents to the repo and push PRs for me to test and merge. Also add a banner with the jam name on the first page, and a concept-art visual of people doing a game jam as the background on the flat screen. Note in AGENTS.md that e2e must be sharded if a shard ever takes more than 5 minutes.
- **Result:** PR 1: Playwright e2e job in CI, merged. PR 2: intro level (8 voice clips, Sulafat voice, plus subtitles), title banner on the main menu, game-jam background art on the flat screen (`public/art/jam-background.jpg`), e2e tests for all of it, the sharding rule.

## 2026-11-30: front page links, contributions, video, QR

- **Contributor:** Oded Sharon
- **Agent:** Instinct (task agent)
- **Prompt:** On the front page add a link to GitHub and a button that leads to the intro, and mention the instructions on what to do: the idea is for anyone to build something during UnitedXR, for example while waiting in transit or during a boring part of a panel. Add a contributions page to the game and mention it in the instructions. Add a note in AGENTS.md and the PR 2 description that each feature/PR should include a motion graphic or other video with voice and subtitles, shown in the game in a contributions section that lists who contributed what (PR 2 lists the intro and graphics). Add a QR code on the main page for people to scan at the event; it must show on his phone.
- **Result:** Instructions text, Intro, Contributions and GitHub buttons on the main menu. Contributions page and PR 2 video (5 Sulafat voice clips, animated card backdrop, subtitles). QR code to the live site, visible on phones. Rule in AGENTS.md and `docs/contributions/README.md`.

## 2026-11-30: design PR video, scope and platforms

- **Contributor:** Oded Sharon
- **Agent:** Instinct (task agent)
- **Prompt:** Design PRs (ideas) should also include a short motion video. Contributors can add things for the whole game or for specific levels, and each level can be designed differently. The game must work on flat screens (mobile and desktop) and in XR. Add this to AGENTS.md and the docs, and update PR 2.
- **Result:** Rules added to `AGENTS.md`, `docs/design/README.md` and `docs/contributions/README.md`.
