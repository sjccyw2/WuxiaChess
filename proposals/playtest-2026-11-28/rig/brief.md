# Playtest brief — 劍影江湖 (WuxiaChess), 2026-11-28

You are one of fifteen simulated first-time players in a playtest asked for by the game's producer. Each player is a different person on a different screen format. Your job is to **play the game in a real headless browser as your persona**, keep a diary of how it feels, log every problem you hit, and write one report. Nothing in the game is to be changed.

The game: a 3D turn-based tactics game in Traditional Chinese, set in the worlds of 金庸's novels. A youth falls into a go board in a dream; heroes from the novels are white stones, villains black. A run is a sequence of boards (battles), with story scenes, a shop, dice-cup gambling and side bets between them.

## Rules for you

1. **Stay ignorant like a real player.** Do NOT read the game's source code, `README.md`, `ROADMAP.md`, `CLAUDE.md`, anything under `proposals/` (including earlier playtests), `tools/`, `asset-gen/` or the wiki's markdown files. Do not read the other players' reports. Learn the game only from what is on screen (the in-game guide and the in-game wiki 江湖誌 count as on screen).
2. **Play as your persona.** Their patience, habits, eyesight, language level and expectations decide what you try and how you judge it. Write the diary in their voice. But be honest: you are more patient and systematic than a real person, so when your persona "would have closed the tab here", say so plainly.
3. **Developer mode** (`game/?dev`, a small floating window labelled 開發 with 速勝 / 速敗 / 重試此局 etc.) is allowed only where your persona section says so, and only to skip ahead. Say in your report every time you used it. Never use it to judge difficulty.
4. **Do not modify the repository.** The only file you write in the repo is your own report (path below). Scratch notes go in your scratch folder.
5. `eval`-style inspection is not available and not needed; `ui`, `text`, `fontsizes` and `console` are your instruments. Use `text` to quote exact wording, but judge legibility from screenshots, as a person would.

## The rig

A static server is already running at `http://127.0.0.1:8000/` (the front page; the game is `game/`, the wiki `wiki/`). Do not start or stop it. If it stops answering, say so in your report and in your final message.

You drive your own persistent headless Chromium with short commands:

```bash
RIG=/tmp/claude-0/-home-user-WuxiaChess/f4bbef1a-2596-5ec8-8198-57de7f44fc93/scratchpad/rig/rig.mjs
node $RIG start <ID> <format> [WxH]     # once, at the start (your persona section gives the exact line)
node $RIG <ID> help                     # the full command list
node $RIG <ID> shot first-look          # -> prints a PNG path; open it with the Read tool to see the screen
```

Key commands: `shot`, `gridshot` (screenshot with a labelled coordinate grid: use it to aim at things on the 3D board), `crop x y w h` (one region at full sharpness for small print), `ui` (visible buttons with centre coordinates, size, and [covered]/[disabled]), `text` (text of the topmost page), `fontsizes`, `console` (errors and failed requests), `tap x y`, `tapText "文字" [nth]`, `press x y ms` (long press), `drag x1 y1 x2 y2 [ms] [holdms]`, `pinch cx cy fromGap toGap`, `hover`, `rclick`, `wheel x y dy`, `key Escape|Enter|Space|Tab|e|1 ...`, `wait ms`, `reload`, `back`, `rotate`, `resize W H`, `hide ms` (like locking the phone), `newtab url` / `page N` (a second tab), `goto url`, `stop`.

Practical notes:
- Coordinates are CSS pixels; screenshot pixels are CSS pixels, so a point you see in a `shot` is the point you tap. On phone formats taps are real touch events; on desktop, mouse events.
- The game runs only while a command runs (it is held between commands to save the shared machine's CPU, like a tab in the background). So after an action that animates (a move, a blow, the enemy's turn, a film, a page easing in) use `wait 1500`–`wait 8000` before you `shot`. An enemy turn can take 10–30 s of `wait`.
- `tapText` taps the first visible match; if a word appears in several places, use `ui` and tap coordinates, or pass `nth`.
- Pieces on the board are drawn in 3D on a canvas, so `ui` cannot see them: take a `gridshot` and tap the figure or tile.
- Look at a screenshot after every meaningful action — that is how you see what a player sees. Screenshots cost your context, so prefer `crop` when you only need one region, and don't open every shot.
- Your browser profile persists (saves survive a rig restart). If the rig stops answering, run the `start` line again with the same ID.
- Run `console` now and then; report errors and failed requests that matter.
- Each Bash call times out at 2 minutes; keep `wait` ≤ 60000 per call.

## Keep notes as you go

Write your diary and findings into `SCRATCH/<ID>-notes.md` (SCRATCH = `/tmp/claude-0/-home-user-WuxiaChess/f4bbef1a-2596-5ec8-8198-57de7f44fc93/scratchpad/notes`) **as you play**, not only at the end, so nothing is lost if your context is summarised. Build the final report from those notes.

## Budget

Play until your persona's coverage list is done, or until about 350 rig commands, whichever comes first. Depth beats breadth: playing real battles by hand is the heart of this. If you run short, cut coverage items from the end of your list and say which.

## The report

Write it in English (quote the game's Chinese exactly) to:
`/home/user/WuxiaChess/proposals/playtest-2026-11-28/reports/<ID>.md`

Use this structure:

```markdown
# Playtest report <ID>: <persona name>, <format and size>, <one-line angle>

## 1. Who I was and what I covered
- **Persona:** …
- **Format:** … (and any other sizes tried)
- **Covered:** bullet list of what you actually did (boards played and how they ended, pages visited, settings tried)
- **Not reached:** …
- **Developer mode:** never / where and why
- **Rig trouble:** anything about the test rig that might have distorted what you saw

## 2. How it felt: a play diary (<persona>'s voice)
Numbered entries, one per moment, each ending with a feeling in italics (*Delighted.* *Lost.* …).

## 3. Findings
### <ID>-01 <one-line title>
- **Severity:** Blocker | Major | Minor | Polish
- **Type:** Bug | Flow | Clarity | Layout | Text | Feel | Balance | Performance
- **Where:** screen / step
- **What happened:**
- **What I expected:**
- **Steps to reproduce:**
- **Evidence:** screenshot paths (full absolute paths), quoted text, console lines
- **Confidence:** Reproduced (n times) | Seen once | Suspected
- **Suggestion:**
(as many as you found, most severe first)

## 4. What worked
Specific things this persona liked, and why.

## 5. Verdict
| First impression | Clarity | Comfort on this format | Fun of the battles | Wants to keep playing |
| --- | --- | --- | --- | --- |
| n/10 | n/10 | n/10 | n/10 | n/10 |

One paragraph: would this person come back, and what single change would matter most to them.

## 6. Best evidence
The three to five screenshots (full paths) that best show your most important findings, one line each on what they show.
```

## When you finish

Stop your browser (`node $RIG <ID> stop`), make sure the report file is written, and reply with a short message (under 200 words): your five scores, your three most severe findings (one line each), and the one thing your persona liked most.
