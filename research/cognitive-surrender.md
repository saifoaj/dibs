# Research brief: AI and cognitive surrender
_The evidence behind Dibs. Every number has a source; secondary write-ups are flagged._

## The thesis
AI is great for repetitive chores that waste time. It's harmful when people hand it the things that make them *them*: learning, thinking, creating, relating, experiencing. The problem isn't AI use. It's **using AI for the wrong things without noticing.**

## What the evidence says

### 1. "Cognitive surrender" is now a measured phenomenon
- **Shaw & Nave (Wharton, 2026)**, "Thinking: Fast, Slow, and Artificial". 3 preregistered experiments, N = 1,372, 9,593 trials. They propose AI as "**System 3**", alongside intuition (System 1) and deliberation (System 2).
  - **Offloading** = a tool supports reasoning you still control (calculator). **Surrender** = you adopt the AI's judgment as your own with minimal scrutiny.
  - With AI that was secretly wrong, people followed it **~80% of the time**. Accuracy fell to **~31%**, versus ~46% with no AI at all. Confidence went **up** even when the AI was wrong.
  - Higher trust in technology predicted surrender. Higher "need for cognition" and fluid intelligence predicted resisting it.
  - A time limit did not reduce surrender. **Money plus instant right/wrong feedback doubled the rejection of bad advice (20% → 42%)**, but didn't eliminate surrender.
  - Authors' advice: **form your own view first, then use AI to challenge it**, and "think carefully about which domains you accept reduced agency in."
  - Sources: [PsyPost](https://www.psypost.org/high-trust-in-ai-leaves-individuals-vulnerable-to-cognitive-surrender-study-finds/), [SSRN blog](https://blog.ssrn.com/2026/07/13/a-closer-look-thinking-fast-slow-and-artificial-how-ai-is-reshaping-human-reasoning-and-the-rise-of-cognitive-surrender-by/), [Wharton](https://executiveeducation.wharton.upenn.edu/thought-leadership/wharton-at-work/2026/05/thinking-fast-slow-and-artificially/). Working paper, not yet peer-reviewed.

### 2. AI help can make you worse once it's taken away
- **Bastani et al., PNAS 2025.** ~1,000 Turkish high-school maths students. With plain GPT-4, practice scores rose 48%, but **unassisted exam scores were 17% lower than the control group**: students used it as a crutch. A version giving **hints, not answers**, raised practice scores 127% and **largely removed the harm**. [Stanford SCALE](https://scale.stanford.edu/ai/repository/generative-ai-can-harm-learning), [SSRN](https://papers.ssrn.com/abstract=4895486)
- **Doctors too.** Lancet Gastro & Hep 2025: endoscopists' unassisted adenoma detection fell **28.4% → 22.4%** after months of using AI. Observational, and workload rose too, so it's suggestive rather than causal. [Warwick](https://wrap.warwick.ac.uk/id/eprint/191005), [UCSF commentary](https://codex.ucsf.edu/news/editors-pick-ai-exposure-and-clinicians-deskilling-colonoscopy)

### 3. Brains and memory engage less
- **MIT Media Lab, "Your Brain on ChatGPT" (2025)**, n = 54, EEG while writing essays. LLM users showed the **weakest brain connectivity** (no tool > search engine > LLM). They struggled to quote their own essays, and reduced engagement persisted when they switched back to writing unaided. Authors call it "**cognitive debt**." Small, not peer-reviewed; headlines overstate it. [MIT](https://www.media.mit.edu/publications/your-brain-on-chatgpt/)

### 4. Thinking shifts from doing to rubber-stamping
- **Microsoft Research + CMU (CHI 2025)**, 319 knowledge workers, 936 real examples. More trust in AI → less critical thinking. Effort shifts from problem-solving to "integrating the AI's answer", and on **low-stakes tasks people stop checking**. Self-reported. [Microsoft Research](https://www.microsoft.com/en-us/research/?p=1135061)
- **Gerlich (Societies, 2025)**, 666 UK participants. More AI use correlates with lower critical thinking, **mediated by cognitive offloading**. **Younger people offload most and score lowest.** Correlational. [SSRN](https://papers.ssrn.com/abstract=5082524)

### 5. Students are already delegating
- **Anthropic Education Report (Apr 2025)**, 574,740 academic conversations: **~47% were direct "give me the answer/content" requests** with little back-and-forth. [Anthropic](https://www.anthropic.com/research/anthropic-education-report-how-university-students-use-claude)

### 6. People *want* to keep these abilities
- **Pew (Sep 2025)**, 5,023 US adults: **53% say AI will make people worse at thinking creatively** (16% better). **50% say it will hurt people's ability to form meaningful relationships** (5% better). **Under-30s are the most worried: 61% and 58%.** [Pew](https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/)

## What works against it (design evidence)
| Finding | Implication for our product |
|---|---|
| **Cognitive forcing functions** (make the person commit to an answer before seeing the AI's) reduce over-reliance. But **users rate them least favourably**, and they help most the people already inclined to think (Buçinca et al., CSCW 2021). [Harvard](https://www.eecs.harvard.edu/~kgajos/papers/2021/bucinca2021trust.shtml) | Friction works, but nobody wants it imposed. **It must be self-chosen.** |
| **Self-nudge friction works at scale.** The "one sec" app: users pick which apps to protect, and get a pause plus the option to back out. **App openings fell 57% over 6 weeks.** The option to dismiss and the short delay did the work; **a warning message alone did nothing** (Grüning et al., PNAS 2023). [Heidelberg record](https://heibib.ub.uni-heidelberg.de/search/Record/1868867595) | Let users choose what to protect. Use **real friction (an action)**, not lectures. |
| **Hints, not answers**, kept the learning gains and removed the harm (Bastani 2025). | Growth tasks get hints and challenges, never finished answers. |
| **Feedback on your own accuracy doubled rejection of bad AI advice** (Shaw & Nave). | Show people their own surrender pattern. |
| **"AI should challenge, not obey."** AI as provocateur: questions your assumptions and offers counter-views instead of finishing the task (Sarkar, CACM 2024). [arXiv](https://arxiv.org/html/2411.02263v2) | The AI's job in "keep" mode is to provoke, not produce. |

## Existing solutions and their gap
- **ChatGPT Study Mode, Claude Learning Mode, Gemini Guided Learning** all withhold direct answers. But they're **opt-in, per session, single-vendor and study-only**. Students switch back to normal mode when frustrated, and the evidence that they work is thin. [EdTech Insiders](https://edtechinsiders.substack.com/p/study-modes-the-new-ai-battleground), [Pearson](https://pearson.com/international-schools/international-schools-blog/2026/02/what-is-gemini_s-guided-learning-and-chatgpts-study-mode-.html)
- **Screen-time apps** (one sec, Opal) handle attention, but **nothing does this for AI reliance**.
- **The gap:** nothing sits *at the moment of delegation*, across whatever AI you use, knows **what you personally want to stay good at**, and lets chores through untouched.
