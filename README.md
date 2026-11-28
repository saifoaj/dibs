# Dibs

**Call dibs on your own thinking.** AI does the chores. You keep what matters.

Dibs is a Chrome extension for ChatGPT, Claude and Gemini. You tell it the thinking you want to keep for yourself: your essays, your maths, your messages to family. Chores go straight through. When you are about to give away something you called dibs on, Dibs stops you for a second and asks for your own take first.

<img src="extension/icons/icon256.png" width="96" alt="Dibs icon: a blue D on ruled paper" />

## Why

People are handing AI more than their chores.

- In three preregistered experiments (1,372 people), participants followed an AI that was secretly wrong about 80% of the time, did worse than people with no AI, and felt more confident. The authors call it cognitive surrender. ([Shaw and Nave, Wharton, 2026](https://blog.ssrn.com/2026/07/13/a-closer-look-thinking-fast-slow-and-artificial-how-ai-is-reshaping-human-reasoning-and-the-rise-of-cognitive-surrender-by/))
- High-school students who practised maths with plain GPT-4 scored 17% lower than classmates once it was taken away. A version that gave hints instead of answers removed most of the harm. ([Bastani et al., PNAS, 2025](https://papers.ssrn.com/abstract=4895486))
- About 47% of university students' conversations with Claude were direct requests for an answer or finished content. ([Anthropic Education Report, 2025](https://www.anthropic.com/research/anthropic-education-report-how-university-students-use-claude))

AI tools cannot tell a chore from the thinking you came to university to learn, so they do both. Study modes exist, but each is opt-in, tied to one vendor, and easy to leave. Nothing sits at the moment you hand the work over.

## How it works

1. **Call dibs.** On install you pick what you want to keep, from suggestions or in your own words.
2. **Ask as usual.** When you press send, a small AI model sorts the prompt in about half a second:
   - **Chore** (formatting, references, lookups, "explain this concept"): sent untouched.
   - **Your thinking is already in it** (you pasted your own attempt and want feedback): sent untouched.
   - **Something you called dibs on**: Dibs stops you.
3. **Your take first.** A ruled page asks for one rough line of your own. From there you choose:
   - **Coach me on my take.** The AI says what is strongest, names the biggest gap and asks one question. It does not write the answer.
   - **Build on my take.** The AI does the task from your argument or method, marks every gap it had to fill, and ends with the decision that is still yours.
   - **Hold to give it away.** Hold for a second and a half and the original prompt goes through. Always allowed.
   - **I'll do it myself.** Close the page and get on with it.
4. **Dibs holds for the whole chat.** After you keep dibs once, a follow-up like "ok just write it" gets the pause too. Your own thinking and questions about concepts still pass. Give it away and Dibs leaves that chat alone.
5. **Tallies.** Your dibs page shows tally marks for what you kept and what you gave away this week.

The design follows the evidence on what changes behaviour: friction that people choose for themselves, with the option to back out, cut app use by 57% in a six-week field study, while a warning message alone did nothing ([Grüning et al., PNAS, 2023](https://heibib.ub.uni-heidelberg.de/search/Record/1868867595)). Forced friction is the design users like least, so Dibs never blocks.

## Phones and desktop apps

A browser extension cannot reach inside the ChatGPT or Claude apps. The dibs page has a **Copy my dibs as instructions** button: paste the text once into the AI's own settings and it asks for your take first, everywhere.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions`, switch on **Developer mode**, click **Load unpacked** and choose the `extension` folder.
3. The set-up page opens. Call dibs on a few things.
4. Optional, for smarter sorting: paste a Gemini API key on the dibs page (extension icon, then **Open my dibs**), or copy `extension/config.example.js` to `extension/config.local.js` and put the key there. Without a key, Dibs sorts with built-in rules.

## Privacy

- Dibs never stores what you type. It keeps counts only, in your browser.
- With a Gemini key, the text of a prompt is sent to Google's Gemini API once, to be sorted. Without a key nothing leaves your browser.
- No account, no server, no analytics.

## What is in here

| Path | What it is |
|---|---|
| `extension/manifest.json` | Chrome extension manifest (Manifest V3, no build step) |
| `extension/src/brain.js` | The sorter (Gemini with a rules fallback), the coach and build prompts, the tallies |
| `extension/src/content.js` | Catches the send on each site and shows the pause |
| `extension/src/overlay-css.js` | The ruled-page look of the pause |
| `extension/src/welcome.*`, `dashboard.*`, `popup.*` | Set-up page, dibs page, toolbar popup |
| `mock/` | A stand-in chat page for testing: `node mock/server.js`, then open http://127.0.0.1:4173/chat.html |
| `research/cognitive-surrender.md` | The research behind the idea, with sources |

## Built with

- Plain JavaScript, HTML and CSS. No frameworks.
- Google Gemini API (`gemini-3.5-flash-lite`) to sort prompts.
- Claude Code for development.

## Tested, and not yet

- Tested on ChatGPT, signed in: the pause, coaching, chores passing through, closing without sending.
- "Build on my take" and "Hold to give it away" are tested on the mock page.
- Claude and Gemini: the extension recognises their pages, but sending there is not yet tested.
- Chrome only. Phone apps and desktop apps are out of reach for a browser extension.
- No user study yet.
