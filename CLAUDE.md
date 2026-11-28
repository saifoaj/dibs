# Dibs: notes for Claude

## How to work here
- Verify by running it: the mock chat page and the real sites (ChatGPT, Claude, Gemini). Don't claim something works until it has been seen working.
- Small steps; commit after each working step.
- Explain in plain English: what changed and how to see it. The owner is new to coding agents.
- Never commit secrets. The Gemini key lives in `extension/config.local.js`, which is gitignored.

## The product (settled: do not propose other concepts or names)
**Brand words:** you *call dibs* on thinking you want to keep; the list is *your dibs*; the pause says "You called dibs."; you *keep* or *give away*; chores are *sent straight through*. Tagline: "Call dibs on your own thinking." Voice: a friend who backs you, never a teacher who checks you. Internal code still says `keepList`.
A Chrome extension that stops you handing AI the thinking you want to keep, while chores go straight through.
- You keep a **keep list** (essays, maths, coding logic, personal messages...). On ChatGPT / Claude / Gemini, pressing send is intercepted.
- A small AI sorter decides: **chore** (sent untouched), **thinking** (you included your own attempt: sent), or **keep** (pause).
- The pause is a ruled exercise-book page: "You called dibs." It asks for your own take first, then offers **Coach me on my take** (coach-don't-answer), **Build on my take**, **Hold to give it away** (1.5 s hold) and **I'll do it myself**.
- A second way through the pause: **Build on my take** (AI does the task from your argument or method and marks every gap it filled). This is the answer to "people will just hand it over at 2am": your own take becomes the fastest route.
- **Dibs holds for the whole chat:** after you keep dibs once, follow-ups like "ok just write it" get a "Still yours." pause; your own thinking and concept questions pass. Giving it away ends it for that chat. Held in memory per tab only.
- **Copy my dibs as instructions** (dibs page): text to paste into ChatGPT/Claude settings so it works in phone and desktop apps.
- First-run page `src/welcome.html` lets you choose your keep list from 8 suggestions plus your own.
- The dibs page shows tally marks: kept vs given away. No prompt text is ever stored.
- The research behind it: [research/cognitive-surrender.md](research/cognitive-surrender.md).
- Build with craft: a distinct, deliberate design (the ruled exercise-book page), never generic UI.

## Stack and state
- `extension/` plain Manifest V3, no build step. `src/brain.js` (sorter + tallies), `src/content.js` (send interception + pause sheet), `src/overlay-css.js`, `src/dashboard.*` (keep list), `src/popup.*`.
- Sorter: Gemini `gemini-3.5-flash-lite` (about 0.5 s, 12/12 on test prompts) with a built-in rules fallback. Key lives in gitignored `extension/config.local.js` (see `extension/config.example.js`), or is pasted on the dibs page. Free tier of the non-lite Gemini models is only 20 requests/day.
- Test page: `node mock/server.js` then http://127.0.0.1:4173/chat.html (rules sorter only, no key).
- **Verified on real, logged-in ChatGPT:** pause appears, typing in the sheet works, Escape closes without sending, chores pass straight through, "Coach me on my take" replaces the box content and ChatGPT coaches. Hold-to-hand-over verified on the mock page only.
- **Not yet verified:** sending on Claude and Gemini (their page structure matches our selectors), the toolbar popup.
- Lessons from live testing: ChatGPT has three different message boxes (logged out, logged in, editable blocks inside answers); send by replaying the Enter key, not by clicking the button, or ChatGPT keeps the sent text as a draft; wait ~90 ms after select-all before pasting into a rich editor.
- Dev loop: `config.local.js` has `dev: true`, so `window.postMessage({dibs:'dev-reload'}, '*')` on any supported page reloads the extension; then refresh the page.
- Next: test sending on Claude and Gemini; a "Polish my own words" option for personal messages was proposed and declined for now.

## Tooling on this machine
- `gh` and `uv` installed in `~/.local/bin` (no Homebrew). Node 24.
- Use `uv` for Python (system python3 is 3.9).
