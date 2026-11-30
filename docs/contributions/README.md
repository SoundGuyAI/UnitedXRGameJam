# Contributions

The game has a Contributions page (main menu, Contributions). It lists every merged PR: what it added and who contributed it. Each feature or PR also ships a short video with voice and subtitles so people know what it is about.

## What every PR adds

1. An entry in `CONTRIBUTIONS` in [`src/contributions.ts`](../../src/contributions.ts): PR number, title, what it added, contributor, agent.
2. A short video (aim for under a minute): a motion graphic or another video, with a voice track and subtitles. PR 2 is the example: `PR2_VIDEO` in the same file holds one card and one subtitle line per voice clip, and the clips are `public/audio/pr2-N.mp3`. A different format is fine if it has voice and subtitles and plays inside the game.
3. A line in the PR description saying what the video covers.
4. An entry in [the prompt log](../prompts/PROMPT_LOG.md).

## Scope

A contribution can be for the whole game or for one specific level, and each level can be designed differently. It must work on flat screens (mobile and desktop) and in XR. A design-only PR (ideas) also includes a short motion video with voice and subtitles.

## Entries so far

- PR 1: project setup, menus, CI, Pages, PR previews, e2e tests. By Oded Sharon with Instinct.
- PR 2: intro level with voice and subtitles, title banner, game jam background, QR code, GitHub link, contributions page and video. By Oded Sharon with Instinct.
