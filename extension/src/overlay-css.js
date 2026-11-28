// Styles for the pause sheet and the small slips, injected into a shadow root so the host site can't touch them.
// The look is a page from a ruled exercise book: the product's job is to hand you back a blank page.
self.DIBS_CSS = `
:host { all: initial; }
* { box-sizing: border-box; }

.root {
  --paper: #fcfcfa;
  --feint: #bcd4ea;
  --margin: #d9483b;
  --ink: #1b2a4a;
  --quink: #2338a8;
  --pencil: #5f6b85;
  --row: 32px;
  --gutter: 76px;
  --book: "Gill Sans", "Gill Sans MT", "Gill Sans Nova", Calibri, "Trebuchet MS", sans-serif;
  --hand: Charter, "Bitstream Charter", "Iowan Old Style", Georgia, serif;
  font-family: var(--book);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

.veil {
  position: fixed; inset: 0;
  background: rgba(27, 42, 74, 0.5);
  backdrop-filter: blur(3px) saturate(0.6);
  animation: veil-in 240ms ease-out both;
}

.sheet {
  position: fixed;
  top: 9vh; left: 50%;
  width: min(740px, calc(100vw - 32px));
  max-height: 84vh;
  overflow: auto;
  transform: translateX(-50%);
  padding: var(--row) 44px var(--row) var(--gutter);
  background-color: var(--paper);
  /* feint ruling on a 32px grid; every line of text below sits on it */
  background-image: linear-gradient(to bottom, transparent calc(var(--row) - 1px), var(--feint) calc(var(--row) - 1px));
  background-size: 100% var(--row);
  background-position: 0 -4px;
  background-attachment: local;
  box-shadow: 0 1px 0 rgba(27, 42, 74, 0.08), 0 18px 40px -12px rgba(15, 23, 48, 0.55), 0 2px 6px rgba(15, 23, 48, 0.2);
  animation: sheet-in 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
/* the red margin line */
.sheet::before {
  content: ""; position: absolute; top: 0; bottom: 0; left: calc(var(--gutter) - 20px);
  width: 2px; background: var(--margin); opacity: 0.75;
}

h1 {
  margin: 0; font-family: var(--book); font-weight: 600;
  font-size: 54px; line-height: calc(var(--row) * 2); letter-spacing: -0.015em; color: var(--ink);
}
p, label { margin: 0; font-size: 19px; line-height: var(--row); }
.lede b { font-weight: 600; }
.asked { color: var(--pencil); font-family: var(--hand); font-style: italic; font-size: 17.5px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.asked q { quotes: "“" "”"; }
label { display: block; margin-top: var(--row); font-weight: 600; }

textarea {
  display: block; width: 100%; height: calc(var(--row) * 3); margin: 0; padding: 0;
  border: 0; outline: 0; resize: none; background: transparent;
  font-family: var(--hand); font-size: 19px; line-height: var(--row); color: var(--quink);
  caret-color: var(--margin);
}
textarea:focus-visible { background-color: rgba(35, 56, 168, 0.035); }

.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0 20px; margin-top: var(--row); }
.actions .coach, .actions .build { margin: 9px 0; }
.actions .hand { margin-right: 8px; }
button { font: inherit; font-size: 17px; color: inherit; cursor: pointer; border: 0; background: none; padding: 0; }
button:focus-visible { outline: 3px solid var(--quink); outline-offset: 4px; }

.coach {
  height: 46px; padding: 0 22px; border-radius: 2px;
  background: var(--quink); color: var(--paper); font-weight: 600; letter-spacing: 0.01em;
  transition: background 140ms ease, opacity 140ms ease;
}
.coach:hover:not(:disabled) { background: var(--ink); }
.coach:disabled, .build:disabled { opacity: 0.35; cursor: not-allowed; }
.build {
  height: 46px; padding: 0 20px; border-radius: 2px;
  background: transparent; color: var(--quink); font-weight: 600; letter-spacing: 0.01em;
  box-shadow: inset 0 0 0 2px var(--quink);
  transition: background 140ms ease, color 140ms ease;
}
.build:hover:not(:disabled) { background: var(--quink); color: var(--paper); }
.break { flex-basis: 100%; height: 0; }

.hand, .self { position: relative; line-height: var(--row); color: var(--pencil); }
.hand:hover, .self:hover { color: var(--ink); }
.hand { user-select: none; -webkit-user-select: none; touch-action: none; }
.hand i { position: absolute; left: 0; right: 0; bottom: 3px; height: 2px; background: var(--feint); overflow: hidden; }
.hand i::after { content: ""; position: absolute; inset: 0; background: var(--margin); transform: scaleX(0); transform-origin: left; }
.hand.holding { color: var(--ink); }
.hand.holding i::after { transform: scaleX(1); transition: transform var(--hold, 1500ms) linear; }
.self { text-decoration: underline; text-decoration-color: var(--feint); text-underline-offset: 5px; text-decoration-thickness: 2px; }

.week { color: var(--pencil); font-size: 16px; }
.hint { color: var(--pencil); font-size: 15px; }

/* small paper slips: "sent straight through", "sorting" */
.slip {
  position: fixed; top: 64px; left: 50%; translate: -50% 0;
  padding: 9px 16px 9px 26px; background: var(--paper); color: var(--ink);
  font-family: var(--book); font-size: 15px; line-height: 22px;
  box-shadow: 0 8px 22px -8px rgba(15, 23, 48, 0.5), 0 1px 3px rgba(15, 23, 48, 0.25);
  animation: slip-in 200ms ease-out both;
}
.slip::before { content: ""; position: absolute; top: 0; bottom: 0; left: 12px; width: 2px; background: var(--margin); opacity: 0.75; }
.slip.out { opacity: 0; transition: opacity 260ms ease; }

@keyframes veil-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sheet-in { from { opacity: 0; transform: translate(-50%, -28px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes slip-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 560px) {
  .root { --gutter: 52px; }
  .sheet { padding-right: 22px; top: 4vh; max-height: 92vh; }
  h1 { font-size: 42px; }
}
@media (prefers-reduced-motion: reduce) {
  .veil, .sheet, .slip { animation: none; }
  .hand.holding i::after { transition-duration: var(--hold, 1500ms); }
}
`;
