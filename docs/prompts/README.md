# Prompt log

Agents working in this repo must keep a record of the prompts they were given, and who contributed each one. This keeps credit clear for a jam project made by several people and several agents.

## What agents must do

After every task that came from a person's prompt, add an entry to [PROMPT_LOG.md](PROMPT_LOG.md) in the same commit or pull request as the work. Do not wait to be asked.

Each entry has:

1. **Date** (YYYY-MM-DD) and the pull request or commit it led to.
2. **Contributor**: the person who wrote the prompt, by name or GitHub handle. If you do not know who wrote it, write "unknown" and do not guess.
3. **Agent**: which agent or tool did the work.
4. **Prompt**: the prompt text as given, verbatim. Shorten very long pasted material with "[...]" and say what was cut. Leave out secrets, tokens and private personal details.
5. **Result**: one or two lines on what changed.

If several people contributed to one prompt (for example a follow-up that changed the request), list each of them and what they added.

Prompts used to make images, audio or other assets also go in the log, with a link to the asset. Concept art entries link back here.

Keep the log in order, newest at the bottom. Do not rewrite old entries.
