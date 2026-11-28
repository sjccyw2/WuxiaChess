# Playtest review, 2026-11-28

A second UI/UX review of the whole game, by fifteen simulated players: five on each screen format (phone portrait, phone landscape, desktop). Asked for by the producer. Nothing in the game was changed.

- This page: the consolidated review. Each finding has an id (`T-01` …) and names the players' own findings it merges (`P1-02`, `L3-01` …).
- `reports/`: the fifteen players' full reports, each with a play diary, numbered findings, a verdict and its best evidence. Screenshot paths inside them point at the session's scratch folder, which was not kept.
- `shots/`: sixteen screenshots that show the main findings (listed in section 9).
- `rig/`: the test rig (a browser driven by short commands, and a static server that can serve part of a file) and the brief every player was given, so the next playtest can be run the same way.
- What to build from it is `ROADMAP.md` item 0.72; the decisions it needs are Q-N180 to Q-N184, and new evidence is added to the open Q-N127, Q-N130 and Q-N131.

The first review is `proposals/playtest-2026-11-22/` (findings `R-01` …). Section 4 says which of its findings this one saw fixed and which it saw again.

## 1. The short version

**The game still makes a strong first impression and still loses people on the battle board, now mostly on phones.** The writing, the art, the attack preview (交鋒預覽), the enemy profiles (敵情查探), the save system and 韋小寶's dice cups were praised across the board. What hurt was operating the board with a thumb: the arts list sits on the targets, diagonal neighbours look adjacent on the slanted camera, taps that miss say little, and the enemy's turn is hard to follow. Between boards, the cup game's 再賭一把 took away four players' prizes.

| | First impression | Clarity | Comfort on the format | Fun of the battles | Wants to keep playing |
| --- | --- | --- | --- | --- | --- |
| Phone portrait (5) | 7.8 | 4.6 | **4.0** | 6.2 | 6.0 |
| Phone landscape (5) | 7.6 | 5.2 | 4.6 | 6.2 | 6.4 |
| Desktop (5) | 7.6 | 5.6 | 5.8 | 6.4 | 6.4 |
| **All fifteen** | **7.7** | **5.1** | **4.8** | **6.3** | **6.3** |
| *All nine, 2026-11-22* | *7.7* | *4.9* | *5.1* | *—* | *6.3* |

Scores are out of 10, each player's own. Fun of the battles was not asked last time. The players are different people from last time, with different briefs, so the two rows are not a measurement of progress; what they do say is that the overall picture has not moved: a 7.7 first impression, clarity around 5, and comfort on a phone the weakest number (4.0 upright, 4.6 sideways).

**The ten things to fix first**, in order:

1. **再賭一把 takes the place of the big round button right after a cup is won** (T-01). One tap there stakes the prize, with no question. Seven players met it and four lost an item to it. Read in the code: `bowl-dare` is a `gold-btn` in the same footer as 揭盅.
2. **The shop's first row cannot be bought from on desktop** (T-02). Reproduced and the cause found: the shop's header, 310 px tall with its vertical 通吃坊, lies over the first row and 本局紀錄 with a transparent background (`24-ink-pages.css:210`).
3. **The arts list covers the enemies you are aiming at** (T-03), on every format: eight players. Reproduced at 844 × 390 (every enemy on 青竹渡 was under it) and at 1280 × 800.
4. **The attack preview runs off short screens** (T-04): on a 375 × 667 phone 確認出招 and 重選目標 were below the bottom and the sheet would not scroll (the one Blocker); at 360 px tall half the button showed; at 900 × 1000 the centre column covers both 氣血 readouts.
5. **Taps on the board that do nothing, and adjacency that cannot be seen** (T-05, T-06). Diagonal neighbours look adjacent on the slanted camera (eleven players); tiles that look walkable do not take a tap (P1: seven times). The reach that flashes after an out-of-reach tap (your ruling on Q-N151) is real, but most players never saw it; see T-05 and Q-N180 before reading much into their count.
6. **The enemy's turn cannot be followed or hurried** (T-07, T-08). Who hit whom, enemies that vanish without a word, a camera left where the enemy turn put it, and no way to speed it up (Q-N131, now with ten more voices).
7. **A learned art is not put into an empty slot** (T-11): seven players, again (R-36). On desktop the click that should slot it can land on the 出陣 seal and start the battle (T-12).
8. **A win has no moment of its own** (T-09): four players; on two boards the last enemy fell in the enemy's turn and the game cut to the story.
9. **On phones, the HUD and the tutorial card swallow taps meant for the board** (T-10). In landscape the 選單's 主畫面 sits exactly where 結束回合 is (T-19).
10. **Text too small, with no setting** (T-25): Q-N130 is still open and the most-cited accessibility gap.

Close behind: a double tap on 略過 lands on the next page's button and twice sent a player back to the title (T-13); losing one board ends the run and nothing says so before it happens (T-17); the side bets read as bets (一賠二) but stake nothing (T-16, Q-N181); the wiki's front page still gives away the ending (T-28, Q-N127).

## 2. How the review was done

Each player was a separate agent driving its own headless Chromium through a small command rig (`rig/rig.mjs`): taps, long presses, drags, pinches, the wheel, keys, reloads, screen turns, a locked phone (`hide`), the back gesture and a second tab, looking at screenshots as it went. Each was told to stay ignorant of the source and the documents, to play as one named person, to keep a diary, and to log every problem with severity, steps, evidence and confidence. Between them they logged 203 findings, which merge into the 33 below.

| Id | Format | Persona | What they covered |
| --- | --- | --- | --- |
| P1 | Phone portrait, 390 × 844 | 美玲, 38, nurse, one thumb on the MRT, 金庸 TV fan, never played tactics | Cold start with the tutorial; boards 1 and 2 won by hand (rounds 5 and 4); shop, cups, 整備. No developer mode |
| P2 | Phone portrait, 360 × 780 | 阿Ben, 16, gacha player, skips everything, double-taps | Board 1 won by hand (round 10), board 2 four rounds; tried to break the shop and cups; a loss by 速敗 |
| P3 | Phone portrait, 430 × 932 | 林教授, 66, 金庸 scholar, reading glasses | Every line of story through ten boards (developer mode), board 1 won by hand, board 4 seven rounds, the ending film, the wiki |
| P4 | Phone portrait, 393 × 852 | Kenji, 29, tactics veteran, min-maxer | Board 1 won by hand (round 7), board 2 three rounds, a deliberate loss, the numbers behind the preview |
| P5 | Phone portrait, 375 × 667 | 小芸, 24, mobile UX designer, red-green colour-weak | Board 1 won by hand (round 10), board 2 three rounds; touch targets, interruptions, save slots |
| L1 | Phone landscape, 844 × 390 | 阿翔, 21, 原神 and 明日方舟 player, never read 金庸 | Cold start with the tutorial; boards 1 and 2 won by hand (rounds 10 and 5). No developer mode |
| L2 | Phone landscape, 932 × 430 | Sophie, 35, heritage speaker who reads slowly | Boards 1 and 2 won by hand; a list of every word not understood; later boards' briefings; the last board two rounds |
| L3 | Phone landscape, 740 × 360 | 老周, 52, taxi driver, interrupted constantly | Board 1 won by hand (round 8) with an interruption at every kind of moment; saves, two tabs. No developer mode |
| L4 | Phone landscape, 852 × 393 | 悠, 27, completionist | Board 1 lost on the round limit; every board's 軍情 in a run; the last board five rounds by hand (lost); the ending |
| L5 | Phone landscape, 915 × 412 | Daniel, 33, plays with the sound off while his daughter watches | Boards 1 and 2 won by hand, board 3 (poison) four rounds, board 5 two rounds; reading the enemy turn |
| D1 | Desktop, 1440 × 900 | 淑芬, 42, mouse only, grew up on 仙劍 and 三國志英傑傳 | Cold start; board 1 won by hand (round 8), board 2 two rounds. No developer mode |
| D2 | Desktop, 1920 × 1080 | Iris, 29, strategy streamer, keyboard first | Board 1 by hand to round 7; every key; a loss by 速敗; `?classic` |
| D3 | Desktop, 1440 × 900 and six other sizes | 子軒, 31, UI designer | Every main page at seven window sizes; the last board, the ending film and the run's last page; the wiki |
| D4 | Desktop, 1366 × 768 | Marcus, 46, board- and video-game designer | Board 1 won by hand (round 7), board 2 six rounds; the economy through board 4; the last board three rounds |
| D5 | Desktop, 1280 × 800 | 阿德, 30, librarian and fan-wiki editor | The wiki before playing; board 1 lost on the round limit; the game against the wiki; save slots and two tabs |

Developer mode was used only to skip ahead, and each report lists every use. P1, L1, L3, D1 and D5 never used it.

**What I checked myself.** I reproduced T-02 (and found its cause), T-03 at two sizes, and the out-of-reach tap of T-05 with a screenshot taken straight after the tap. I read the code behind T-01, P1-08 (a lost stake is taken back one copy at a time, so a second copy already held stays; most likely not a bug) and the Q-N151 ruling. Each finding says how sure it is.

**What this kind of review cannot tell you.**

- **Things on screen for under two seconds were mostly missed.** To fit fifteen browsers on a four-core machine, the rig held each page's animation frames between commands, as a browser does for a tab in the background; timers kept running. A player took a screenshot a few seconds after acting, so a signal that shows for 1.7 s (the reach flash of an out-of-reach tap) or a toast that leaves quickly was usually gone. Findings about short-lived feedback (T-05, part of T-07 and T-09) are weaker for it; T-05 says what I saw when I looked at once.
- **No sound.** The browsers were muted, so the soft 'denied' sound of an out-of-reach tap (Q-N156) and every other cue in sound went unheard.
- **No real device.** Drawing was done in software on a shared, heavily loaded machine (load average 12 to 15 while all fifteen ran), so nobody judged frame rate or loading time. Thumbs, notches and browser bars were reasoned about. The rig's pinch may not hold its centre the way two fingers do (P1-05 and L5-04 say so).
- **A budget of about 350 commands each.** Aiming on the 3D board was slow work, so most players finished one or two boards by hand; no one played a full run by hand, and the middle and late boards were seen mostly through 速勝.
- **One mix-up between players.** Two players (L3, L5) kept a helper script at a shared path; another overwrote it, and one tap, one wait and one screenshot from each went to D1's browser. I found nothing in D1's notes that a stray tap would explain, but one cannot be ruled out.
- A simulated player is more patient and more systematic than a real one. Where a report says "I would have closed the tab here", a real player probably would have.

## 3. How it felt

The fifteen diaries tell much the same story as the nine before them, with two new turns.

1. **Delight** at the title, the film and the first lines. "The opening film feels like a TVB opening" (美玲). Every hero "taken at the moment of greatest extremity in their novel, with lines that are exactly right" (林教授).
2. **Work** at 抓子 and 整備: a skill tree that scrolls away, a learned art that does not go into a slot, rule words nobody explains (Sophie listed more than thirty).
3. **Friction** on the board: the arts list over the targets, diagonals that look adjacent, a camera that orbits when a thumb meant to slide. Every phone player but one gave comfort 4 out of 10.
4. **Trust** in the attack preview and the enemy cards: "the clearest screen in the game" (美玲), "Into the Breach rule" (Marcus), "every preview came true" (Kenji).
5. **A flat win**, often in the enemy's turn, often not seen.
6. **The cup game**, new since the last review: the most-loved thing between boards (阿Ben, 阿翔, Iris all name it first) and, through 再賭一把, the place four players lost something they had just won.
7. **The saves**, also new: three players (阿德, 小芸, 老周) singled them out as the best thing in the game. "I could not lose progress without being warned."

Persona by persona:

- **美玲 (P1)** stayed for the characters and the attack preview, and would come back "a few more times, not daily": seven dead taps on squares that looked walkable, a camera that orbits under one thumb, and a sword lost to 再賭一把.
- **阿Ben (P2)** judged in five minutes and nearly left in two, when a double tap on 略過 put him back on the title and replayed the film. He came back for the cups and the loot. Two potions went on one double tap.
- **林教授 (P3)** read every scene of ten boards and called the ending film "real literature". He could not read the 11 px biographies, lost a 莽牯朱蛤 to the cup game, and cannot forgive that 楊過 and 小龍女 share a party and never speak.
- **Kenji (P4)** found the battles real puzzles and the enemy cards outstanding, and wants a damage breakdown: a preview of −38 for an art listed at 43 against a defence of 8 is a number he cannot reproduce.
- **小芸 (P5)** called the saves "a UX designer's dream" and the board on an iPhone SE "a fight with my fingers": tiles of 25 px, the attack preview off the bottom of the screen, no text size, no colour setting.
- **阿翔 (L1)** came for the art and stayed for the cups ("gacha in a wuxia costume"), and would probably not come back for a second evening of fighting the board with his thumbs.
- **Sophie (L2)** praised the preview for saying what will happen in words ("此擊將使支線失敗") and was left alone with 籌碼, 悟, 境界, 莊家運 and a hero at 0 氣血 that nothing explained.
- **老周 (L3)** never lost his place once a run had started ("the title button even names where you will land") and lost a manual to one fat-finger tap at the cup table.
- **悠 (L4)** found what a completionist wants: a known length, five 境界 that turn out to be 求敗's five swords, and an ending worth replaying for. On a sideways phone the HUD ate three taps meant for the board, and once the menu's 主畫面 took a tap meant for 結束回合.
- **Daniel (L5)** could answer his daughter's "what just happened?" on his own turn, thanks to the preview and the art banners, and not on the enemy's.
- **淑芬 (D1)** would come back tomorrow at lunch: the battles are "clear and fair". The shop's dead first row would make her think the game is broken, and a game that looks like a PC SRPG does not answer to right-click, double-click or a click on the dialogue.
- **Iris (D2)** found depth worth a stream and cannot stream it yet: no keyboard cursor on the board, and enemy turns of 7 to 20 seconds with no speed-up.
- **子軒 (D3)** called the go-stone buttons "a smart, ownable idea" and the ending film the peak of the look, and listed what is still patchwork: three or four portrait styles, five button styles, a run's last page that looks unfinished.
- **Marcus (D4)** sees an Into the Breach core and a middle with few decisions: early enemies that never press the leader, bets with no stake, a cup game that is a lottery, and silver that piles up.
- **阿德 (D5)** trusts the saves completely and read the ending in the wiki's first paragraph before he had played a board.

## 4. Since the review of 2026-11-22

**Seen fixed or much better:**

- **Saves and lost progress** (R-02, R-03): three slots, confirmations that name what will be replaced, 另開新局 with 先存檔, the second-tab guard. Every player who tried them praised them. A gap remains (T-21).
- **Closing a step of the game by accident** (R-01): no player was thrown out by a tap outside a page. T-13 is a different cause (a double tap).
- **A swipe that equipped an item** (R-04): a swipe now scrolls; P5 notes that the hold is not hinted (T-15).
- **The keyboard** (R-59, R-60): Enter presses the page's main button and E twice ends a turn; D2 found the remaining gaps (T-31).
- **The last board** (R-44, R-45): 求敗's five-sword gauge and his card were praised by L4 and D4. The danger is still steep (D4-02, L4-08), as designed.
- **The tutorial** (R-10): the three cold-start players (P1, L1, D1) followed it through their first board. Its card collides with the hero card on a sideways phone (T-10).

**Seen again** (the earlier id first): R-06 (nothing saved before 落子; L3-08), R-12 (rows, columns and compass words the board never shows; T-18), R-13 (no reason to pick a hero; L1-10), R-14 (the out-of-reach tap, now by design; T-05), R-18 (the camera; T-08), R-19 (the arts list covers the board; T-03), R-20 (hover tells little; T-30), R-21 (enemy turns; T-07, Q-N131), R-22 (no win moment; T-09), R-36 and R-37 (learning and slotting arts; T-11, T-14), R-41 (a manual's requirement not shown; P4-09), R-43 (the run's end unexplained; T-17), R-47 (settings; T-25), R-51 and R-52 (small text and small targets; T-25, T-26), R-53 (the wiki's spoiler; T-28), R-54 (the wiki's internals; T-29), R-56 (wide windows stretched; T-33).

## 5. Findings

Severity is the highest any player gave, adjusted where I checked. "Players" lists the players' own findings that merge into each one.

### A. The battle board

#### T-03 The arts list covers the enemies you are aiming at
- **Severity:** Major · **Players:** P4-01, L1-01, P2-02, D1-06, D4-08, D5-03, L3-06, L2-11 (eight) · **Confidence:** reproduced by me at 844 × 390 and 1280 × 800.
- After a walk the arts list opens beside the hero, about 320 px wide, and stays open while an art is aimed. Enemies stand in front of the hero, so the list sits on them. At 844 × 390 on 青竹渡 every enemy was under it, so a tap meant for an enemy went to the panel (`#arts-panel`, 400 px wide including a shaded margin). On a phone it does not close on a tap outside; players closed it by pinching, by Esc, or by rotating the camera five times (L1). Closing it with × at desktop size also changed what was armed (D4-08).
- **Suggestion:** once an art is picked, fold the list to a chip beside 結束回合 (the bottom chip 「王府快劍」 is already there) and give the board back; open it on the side away from the enemies; let a tap outside fold it.

#### T-04 The attack preview runs off short screens and collapses on narrow ones
- **Severity:** Blocker on a 375 × 667 phone · **Players:** P5-01, L3-04, L1-07, L5-10, D3-01 · **Confidence:** seen by five players at five sizes.
- On an iPhone SE-sized screen, 黃蓉's 蘭花拂穴手 on 鳳天南 had two extra-effect rows and a combo row; 確認出招 and 重選目標 were below the screen and the sheet would not scroll. Turning the phone did not help; only the browser's back got out (`shots/preview-off-screen-phone-se.webp`). At 740 × 360 half of 確認出招 showed. In landscape the forecast text overlaps (L1-07). At 900 × 1000 the centre column covers both 氣血 readouts and the two bars run together (`shots/preview-collapsed-900x1000.webp`).
- **Suggestion:** a scrolling body with a fixed footer for 重選目標 and 確認出招; extra effects folded on short screens; a minimum width for the two sides.

#### T-05 A tap that misses says little: out of reach, a diagonal, a tile that will not take a walk
- **Severity:** Major as the players felt it; see the caveat · **Players:** D1-03, D2-04, D2-05, D3-12, D4-01, L1-02, L3-02, L4-03, L5-03, P1-01, P2-08, P5-02 (twelve) · **Confidence:** the behaviour is as designed (Q-N151); its cost is uncertain.
- Since 0.46 (your ruling on Q-N151) a tap on an enemy out of reach shows no message: the hero's reach lights for 1.7 s and a soft 'denied' sound plays; a second tap opens 敵情查探. I reproduced it: the reach lights as a red cross of tiles **at the hero**, not at the enemy tapped, and goes after under two seconds (`shots/out-of-reach-reach-flash-desktop.webp`). The players, whose screenshots came seconds later and who heard nothing, mostly reported "nothing happens": L3 counted about 15 dead taps on board 1, P5 about 20, D4 about 25 clicks. A real player would have seen the flash and heard the sound, so these counts overstate the problem. What the rig cannot have invented: the flash is at the hero while the eye is on the enemy, and it does not say *why* (a diagonal, one tile short); D1 and P5 found the second tap opening a full page is a detour.
- Tiles that look walkable and do not take a tap (P1-01, seven times; D2-05) are a separate cause: crate tiles inside the movement outline, the slanted view, and tiles 25 to 45 px wide on a phone.
- **Suggestion and question:** Q-N180.

#### T-06 On the default slanted camera, diagonal neighbours look adjacent
- **Severity:** Major · **Players:** P1-06, P3-05, P5-02, L1-02, L3-02, L4-03, L5-03, D4-01, D5-03, P2-08, D3-12 (eleven) · **Confidence:** reproduced by many players on many boards.
- The rule (only straight lines count) is taught by the tutorial and is clear once known. The camera works against it: on the turned board a diagonal neighbour stands where a straight one would, and tall figures spill over the tiles around them, so the figure's body overlaps the red reach square while its base is outside it (L3-02, `shots/diagonal-looks-adjacent-portrait.webp`). Three players found that 俯視 (top-down) fixed it at once (D3, D4, L5).
- **Suggestion:** Q-N182 (the default camera on phones, and tile outlines on by default). Cheaper: when an art is picked, mark the enemies it can hit, and the tiles to stand on to hit the one tapped.

#### T-08 The camera fights a thumb
- **Severity:** Major on phones · **Players:** P1-05, L5-04, L3-07, L4-10, P2-07, L1-06, D1-07 · **Confidence:** reproduced; the pinch's drift may be partly the rig.
- A one-finger drag orbits and tilts rather than panning; the pinch drifts toward the selected hero (P2-07) or away from the pinched spot; after the enemy turn the camera stays where the enemy turn left it, with the player's heroes off screen or behind the hero card (L1-06, D1-07); a tilt once stopped taps from working (L3-07); the view resets on every reload.
- **Suggestion:** one finger pans, two fingers rotate and zoom; return the camera to the player's side when their turn begins.

#### T-10 On phones, the HUD and the tutorial's card swallow taps meant for the board
- **Severity:** Major in landscape · **Players:** L3-03, L4-02, L1-03, L3-12, L5-10, P5-11, P5-04 · **Confidence:** reproduced.
- In landscape the hero card (bottom left) and the 隊伍 · 藥囊 · 視角 strip sit over the bottom of the board; enemies stand under them, and taps meant for an enemy opened 隊伍 or the hero's 俠客錄 (L3, L4 three times). The tutorial's first card is drawn over the leader's card (text unreadable), and at step 4 its 知道了 lies under the card, so the tap opened 張三丰's page and the tutorial stuck (L1-03, `shots/tutorial-over-leader-card-landscape.webp`). In portrait, the same spot is a row of the arts list or a board tile depending on state, which caused an accidental walk (P5-04).
- **Suggestion:** in landscape, a compact hero chip in place of the card; the tutorial card at the top centre above the HUD; let taps on empty parts of the HUD reach the board.

### B. Feedback in battle

#### T-07 The enemy's turn cannot be followed
- **Severity:** Major · **Players:** L5-01, L5-02, L5-09, L3-10, P1-04, L1-04, L5-08 · **Confidence:** reproduced on every enemy turn L5 watched; partly limited by the rig (section 2).
- The art banner (「余滄海 / 摧心掌」) says who acts; nothing says on whom. The camera swings, damage numbers are small and land on stacked figures or past the screen edge, and the hero card shows the player's idle hero, not the one being hit, so heroes lose 氣血 unseen. Defeated enemies vanish within a second with no 擊倒 mark, which hides kills by counter-attack in the enemy turn entirely; only 選單 › 紀錄 explains them, and L5 called the log "the thing that answered every mystery" (`shots/enemy-turn-who-hit-whom-landscape.webp`). A player who looks away misses all of it (L3-10). Arrivals of reinforcements spawn stacked and the notice is brief (L5-09).
- **Suggestion:** frame attacker and target; a caption per action (「鳳天南 → 黃藥師 −12」, 「五虎門棍徒 被擊倒」); the struck hero's card flashes; a short recap at the start of the player's turn.

#### T-09 A win has no moment of its own
- **Severity:** Major (feel) · **Players:** L1-04, P1-04, L5-07, L3-10 · **Confidence:** reproduced on four players' wins.
- The last blow is followed within about a second and a half by the story. On P1's board 1 and L1's board 2 the master fell to a counter-attack in the enemy's turn, so the player never saw the win (`shots/win-without-a-moment-portrait.webp`). The side bet's result and the rewards are not shown as a result (L5-07, L1-08). Unchanged since R-22.
- **Suggestion and question:** Q-N183.

#### T-24 Status marks are tiny and say nothing of strength or time
- **Severity:** Minor · **Players:** L5-05, P5-05 (colour) · **Confidence:** reproduced.
- The 毒, 絆 and 防▼ chips on the 氣血 bars are unreadable at a glance and carry no count of layers or rounds; the hero card does say it in words, which L5 liked. Ally and enemy are told apart mainly by bar colour (red against green), which a red-green colour-weak player found hard in a cluster of six figures in 70 px (P5).

### C. Between boards

#### T-01 再賭一把 takes the big button's place right after a cup is won
- **Severity:** Major · **Players:** P1-02, P3-02, L2-01, L3-01 (each lost an item), D4-05, L4-11, D3-13 (met it) · **Confidence:** seven players; read in the code.
- After the free cup is lifted, the footer of 三盅通吃 shows 返回通吃坊 as small text and 再賭一把 as a `gold-btn`, the round button that a moment before was 揭盅 and that on every other page means "go on" (`bowlsPage` in `game/src/ui/bowl-views.js`). One tap stakes the prize (「《綿掌》已押上。」) with no question and no way back; the explanation sits under the button (`shots/cups-dare-staked-landscape.webp`). Four players lost what they had won: a 雁翎刀, a 莽牯朱蛤 twice and 《綿掌》. Most of them would have taken the gamble on purpose another time: the players who chose it liked it (阿Ben, 阿翔, Iris).
- **Suggestion:** after a win the round button is 返回通吃坊 (or 收下); 再賭一把 is a secondary button that names the stake (「押上《綿掌》再賭一把」). It is a flow fix with no design question, so it is in 0.72 directly.

#### T-02 The shop's first row cannot be bought from (desktop)
- **Severity:** Major · **Players:** D1-01, D4-06 · **Confidence:** reproduced by me; cause found.
- At 1440 × 900, 1920 × 1080 and 1366 × 768 the first row of 兵器 and 護具與佩飾 and the 本局紀錄 fold do not respond to a click. The shop's header (`.mj-market .mj-fixed-head`) is positioned absolutely across the whole page, `z-index: 2`, transparent, and 310 px tall because of the vertical 通吃坊 title, so it lies over the first row (`game/styles/24-ink-pages.css:210`, `shots/shop-top-row-covered-desktop.webp`). A player sees a 購買 button that does nothing and takes the game for broken (D1).
- **Suggestion:** `pointer-events: none` on the header, with its own buttons (存檔, 全螢幕, ×) set back to `auto`; or limit the header to the left column.

#### T-11 A learned art is not put into an empty slot
- **Severity:** Major (flow) · **Players:** P1-03, D1-04, D2-06, D4-07, L1-05, L2-03, L4-06 · **Confidence:** reproduced by seven players with many heroes.
- After 修習, the art waits in 可用招式 and must be placed with 招式配置, 選第二格, 配置此格; nothing says so, and L4 fought a board without the art it had just bought. Dragging an art does not work, though dragging people and items does (D1-04). Partly fixed since R-36 (the basic attack keeps its own box).
- **Suggestion:** a learned art goes into the first empty slot, with a line saying so; 配置 offered at once where every slot is full.

#### T-12 Round buttons float over content in 整備, 抓子 and the cups; on desktop one click started a battle
- **Severity:** Major for D5-02, otherwise Minor · **Players:** D5-02, D1-05, P4-04, P5-06, D3-02, L2-07, P3-09 · **Confidence:** reproduced.
- The round 出陣 seal sits over the bottom of 整備's panels: 配置此格 (D5, `shots/seal-over-loadout-button-desktop.webp`), 修習此招 (D1), an item's 裝備 (P4). D5's click on 配置此格 hit the seal and the battle began, with the art not slotted. On 抓子's 詳情 the footer has no background, so text prints over 返回抓子 (D3-02). 裝備 looks like plain text and can silently fail (L2-07).
- **Suggestion:** a safe area at the bottom of every page that carries the seal, and a solid footer.

#### T-13 A double tap falls through to the next page's button
- **Severity:** Major · **Players:** P2-01, P2-03, P2-06 · **Confidence:** reproduced four times by P2.
- 略過 on the prologue sits within a few pixels of where the title's 返回 / 主畫面 lands next; a double tap on it put the player back on the title and replayed the film, twice. A double tap on 服用一份 used both 金創藥. After 回身 / 不走了, the battle's bottom buttons sit where the pop-up's buttons were, so a fast second tap opened the hero sheet or the end-turn box. On the other side, 確認出招 never fired twice and the shop never sold twice: some guards exist.
- **Suggestion:** ignore taps for about 300 ms after a page changes, and on one-shot buttons (服用一份).

#### T-14 The skill tree on a phone: losing your place, a stray purchase, no undo
- **Severity:** Major on phones · **Players:** P4-03, L1-05, L3-13, L4-07, P5-09, D2-13 · **Confidence:** reproduced.
- Tapping a node scrolls the page away from the tree; the learn button is below the fold at 360 to 430 px tall; two-line node labels overlap the next tier at 375 px; L1's tree stuck while scrolling and he went into board 1 with points unspent. P4 spent a point with a stray tap; there is no confirmation or refund (R-05 again).
- **Suggestion:** keep the tree in place when a node is tapped; the learn button fixed at the bottom of the detail; an undo until 整備 is left.

#### T-15 Smaller things between boards
- **Severity:** Minor · **Players:** P5-08, P5-10, D3-08, D4-09, P1-12, L2-06, L1-14, L4-12, L4-13, P4-05, D3-14, L1-16, P2-09, P2-10, P1-09, D3-07, D4-12 · **Confidence:** reproduced unless noted.
- 局規 on 抓子 lies under the 全螢幕 icon and does nothing when tapped (five players). The silver count in the shop's head lies over the same icon. Drag and drop in 整備 needs a hold that nothing hints at (P5-08). The 陣容 strip cuts off seat five and wraps its labels one character a line at 375 px. Throwing a 霹靂雷火彈 takes a detour and gives no feedback (D4-09). Purchases are one tap with the result hidden under a button (P1-12). In 三盅通吃 a stale 「免費揭一盅」 shows while a bet is pending, text is clipped at 360 px, and after a lost 再賭一把 the shop still says 「已得一物」. The draw cards crop every head at 1920 and 2560 wide (D3-07).

### D. The run and its rules

#### T-16 Side bets read as bets but stake nothing; 籌碼 has no visible use
- **Severity:** Major for D4, Minor for others · **Players:** D4-03, P4-07, P2-05, P1-10, D4-10, L2-08 · **Confidence:** as designed (S4 was left out of the first slice of `proposals/cups-and-side-bets-2026-11-28.md`).
- 「一賠一」 and 「一賠二」 promise a wager; nothing is staked, so the odds read as decoration (Marcus: "the odds mean nothing"). 籌碼 is never explained where it appears, and no player saw a use for it (the 再揭一盅 for 2 籌碼 needs more than the one or two they held). The bet is easy to forget in battle: no reminder on the board (L2-08), and its tile is named by row and column (T-18).
- **Question:** Q-N181.

#### T-17 Losing one board ends the run, and nothing says so beforehand; the run's end is not explained
- **Severity:** Major · **Players:** P2-04, L4-08, D2-10, L2-10, L2-02, L4-05, D4-14, D5-08 · **Confidence:** reproduced.
- 抓子 says 「領隊倒下，這一輪便結束」, but not that losing any board does; P2 learned it on the 眼破 page. That page does not say what went wrong (L2-10), what carries over, or what 累積的悟 is (R-43 again). A hero who falls is not told about: 小龍女 sat at 0 氣血 after board 2 with no mark of fallen or returning, and the rule that she returns lives deep in the guide (L2-02). The counter of 臺邊的五行字 reads 5／5 on a page that says the fifth line stays empty (L4-05). Save slots do not say whether a board was won or lost (D5-08).
- **Suggestion:** one line on 抓子 and on 軍情's 敗 line; the 眼破 page names the cause, what is kept (悟 and what it buys) and what is not.

#### T-18 Places named by row and column on a board that shows neither
- **Severity:** Minor · **Players:** P4-06, P1-10, L2-09, D1-11, L4-14 (a streak that reset, suspected) · **Confidence:** reproduced (R-12 again).
- 「於第 9 列、第 9 行的燈記」, 「天元（7，7）」, 「靠北、再靠西」: the board has no labels, and the bet's tile is not marked on 軍情's map.

#### T-19 The menu's 主畫面 sits where 結束回合 is (landscape); back leaves a battle at once
- **Severity:** Minor (progress is saved) · **Players:** L4-01, P5-14, L3-11, L1-12 · **Confidence:** reproduced.
- In landscape, Esc (or ☰) opens 選單 with 主畫面 exactly over 結束回合; L4's next tap left the battle with no question (`shots/menu-home-under-end-turn-landscape.webp`). The phone's back gesture leaves the game for the front page, even with a page open. Nothing is lost, since the battle is saved after every action and the title offers 繼續, but it reads as a crash.
- **Suggestion:** move 主畫面 out of the corner; Esc with nothing open does nothing on touch devices.

#### T-20 The difficulty curve: a round limit that bites the careful newcomer, a passive early AI, then a cliff
- **Severity:** Minor (Q-N84 and Q-N175 stand) · **Players:** D4-02, D5-09, L4-08, P4-13, P4-14 · **Confidence:** observed, not measured.
- Two of the thirteen players who played 青竹渡 by hand lost it on its twelve-round limit (D5, L4), both careful and new; two more won on round 10. Meanwhile D4 saw the early enemies never threaten the leader, and then lost 265 of 292 氣血 to one enemy turn on the last board (with the developer-mode team). Kenji thinks the cheap ranged arts of the second tier are dominant (P4-14) and that a counter can steal the last-hit bet (P4-13).
- **Suggestion:** look at 青竹渡's limit for first runs with `sim-battles` against a slower policy; nothing else here is new to Q-N84.

#### T-22 The numbers behind the preview are not shown
- **Severity:** Major for P4, otherwise Minor · **Players:** P4-02, D1-10, P4-12, P4-08, P4-09, P4-10, P1-11 · **Confidence:** P4-02 reproduced six times by P4; not traced in the code.
- The preview is exact and deterministic, and players trusted it. But the number on an art in the list leaves something out: 太極劍 listed at 43 previewed −38 against a defence of 8 (P4 suspects 淬鋒's +3 and a multiplier the guide names without explaining). 反擊 and 還擊 name the same thing in different places (D1-10). 張無忌's movement read 3 on one page and 1 on another (P1-11, seen once). A manual's requirement is not shown in the shop (R-41 again), and 境界 is not explained where it is named (P4-10).
- **Suggestion:** a folded 算式 line in the preview (威力 ＋ 加成 − 防禦 ＝ 傷害), and the list's number computed the same way.

### E. Saves and interruptions

#### T-21 Saves: one gap in the two-tab guard, and nothing before 落子
- **Severity:** Minor · **Players:** D5-07, L3-09, L3-08, L3-15 · **Confidence:** reproduced.
- After 在此頁接手 in one tab, the other tab keeps playing and takes the save back (two players). Before 落子 nothing is saved, so an interruption during the film, the prologue or the draw goes back to the film (R-06 again). The film may play on while the phone is locked (suspected).

### F. Layout and text across formats

#### T-25 Text too small, and no setting for size, colour or motion
- **Severity:** Major · **Players:** P3-01, P5-05, P3-06, L1-15, L5-11, D1-08 · **Confidence:** measured.
- Hero biographies at 11 px, the run's last page at 13 px, 抓子 cards, 整備 labels and the film's captions at 10 to 13 px (`shots/biography-11px-portrait.webp`). The films run about one second a panel and cannot be paused on a phone (P3-06). 設定 has 遊戲音效, 棋格邊線, 完整動作與特效 and 章回存檔, and nothing for size, colour or contrast. With the sound off the opening film tells little (L5-11).
- **Question:** Q-N130 (open), with this evidence added.

#### T-26 Targets under 44 px, and ✕-only pages
- **Severity:** Minor · **Players:** P5-07, L1-15, P5-03 · **Confidence:** measured.
- 略過 in the story is a 29 × 27 text link (L1); many secondary targets are under 44 px (P5). Tapping an enemy opens a full-screen 敵情查探 that closes only from a corner ✕ (P5-03; eight times).

#### T-27 Desktop and wide windows: a phone column stretched, and pages that break at odd sizes
- **Severity:** Minor · **Players:** D1-09, D3-10, D3-11, D3-01, D3-07 · **Confidence:** reproduced at seven sizes.
- 整備, 武學 and the guide read as a phone column on a wide screen (D1); at 2560 × 1080 軍情, the guide, the end page and the cups are stretched; at 1280 × 720 and 900 × 1000 the shop and the cups overlap (D3-11). The battle itself survives every size (D3 praised it).

### G. Story, text and the wiki

#### T-23 Story gaps a 金庸 reader notices
- **Severity:** Major for P3 · **Players:** P3-03, P3-07, P3-08, L2-12 · **Confidence:** read in one run.
- 楊過 and 小龍女 were in the same party from board 9 and never acknowledged each other; the seven later companions get no farewell. 求敗's and 韋小寶's stock lines repeat word for word across boards. Small slips are listed in P3-08 and L2-12.
- **Suggestion:** this is workstream 4 (pairs); 楊過 · 小龍女 should be in its first set.

#### T-28 The wiki's front page gives away the ending
- **Severity:** Major · **Players:** D5-01, P3-04 · **Confidence:** reproduced (`shots/wiki-home-spoiler-desktop.webp`).
- Its first paragraph still ends 「…那個少年，是年輕時的他自己」, one tap from the title's 江湖誌 ↗. 無名's entry, the masters' 終局 sections and 黑子對照 (which opens on 求敗 · 谷底棋臺) spoil the last board too. D5 will avoid the wiki until he has finished.
- **Question:** Q-N127 (open), with this evidence added.

#### T-29 The wiki shows developer internals, and uses other words than the game
- **Severity:** Minor · **Players:** D5-04, D5-05, D5-06, P3-11, D3-19, D3-20 · **Confidence:** reproduced.
- A placeholder title, source-file paths and internal ids on entries (R-54 again); different words for the same stats in the wiki and the game (D5-04); details the game's own pages do not show, such as reinforcement tiles and item effects (D5-06). Hero numbers and 青竹渡's map match the game exactly (D5).

### H. Desktop input

#### T-30 Mouse conventions half work
- **Severity:** Major for D1 · **Players:** D1-02, D1-08, D2-11 · **Confidence:** reproduced.
- Right-click cancels only sometimes and never closes a page; a double click on a target does not confirm; a click low in a story's box turns the line (0.46), but a click on the narration at the top of the page does nothing (checked on the prologue at 1440 × 900); hovering an enemy shows only the tile's name (R-20 again); the guide lists keys but not the mouse.

#### T-31 The keyboard stops at the board
- **Severity:** Major for D2 · **Players:** D2-01, D2-03, D2-07, D2-08, D2-09, D2-12, D3-15 · **Confidence:** reproduced unless noted.
- There is no keyboard cursor for tiles or targets, so every move and aim needs the mouse, though the key list promises Enter 確認. A number key then Enter opened the list with focus on another art (seen once). Focus escapes dialogs to the covered title (D2-07). The tutorial's 知道了 and the story's 略過 have no key; Space turns a line, pauses a film and confirms an attack; focus rings are inconsistent or missing (D3-15).

### I. Visual consistency

#### T-32 Three or four art styles for the same characters, five button styles
- **Severity:** Major for D3 · **Players:** D3-04, D3-05, D3-06, D3-16, D3-18 · **Confidence:** reproduced.
- Photoreal portraits beside painted enemies in one frame, woodcut panels in the films and ink figures in the draw. Five-plus button styles with no system; the red hover of the stone hides its label; 設定 looks like a web-app template; icons without labels in the HUD.
- **Question:** Q-N184.

#### T-33 The run's last page looks unfinished; the last board has a placeholder block
- **Severity:** Major for D3 · **Players:** D3-03, D3-09, L4-13 · **Confidence:** reproduced at three sizes.
- After the ending film, 放下 is 14 px text in an off-palette teal box with lines 1,270 px long, and the footer links cover the last sentence (`shots/run-end-page-desktop.webp`). On 谷底棋臺 a patchwork block and an untextured waterfall look like placeholders (D3-09, seen once). The film's last card is clipped in landscape (L4-13).

### J. Smaller things, by player

Everything not merged above is in the reports, each with steps: D2-14, D3-17 (type and copy slips), L1-09 (hits lack weight; level-ups pass unnoticed), L1-10 (no reason to pick a hero, R-13), L1-11 and L1-13, L3-05 (換招 over 視角), L3-14, L4-04 (two different round counts on a guard board), L4-09 (no collection tracking), L5-08, P1-07, P1-13, P2-11, P4-11, P4-15, P4-16, P5-12, P5-13, D4-04 (the cups are a blind lottery, by your ruling of 2026-11-27), D4-11, D4-13.

## 6. What worked

- **The attack preview** (交鋒預覽): named among the best things by most of the fifteen. Exact, deterministic, with the counter, the bodyguard and even 「此擊將使支線失敗」. "The game tells you the outcome, and the puzzle is choosing" (D4).
- **敵情查探:** stance, preferred target (「專挑領隊」), charge countdowns, where reinforcements enter. "Outstanding" (P4).
- **The saves:** autosave after every action, three slots, confirmations that name what is replaced, the two-tab guard, the title's 繼續 naming the page. Interruptions at every kind of moment came back exactly (L3, P5).
- **The writing and the art:** every hero at their moment of greatest extremity, the villains' voices, 韋小寶's patter, the ending film's vertical captions and its reveal. The board dioramas and the scroll portraits.
- **三盅通吃** with 見好就收 and 莊家運: praised by seven players, the favourite thing between boards for P2, L1 and D2, and "made for chat votes" (D2).
- **The art banners** in battle (「蕭峰 / 太祖長拳」 with a big number): the one thing that answers "what just happened?" with the sound off (L5).
- **The round button under the right thumb** for every step forward (P1, L1, P5), and the go-stone button language as a whole (D3).
- **The structure:** a known length, five 境界 that turn out to be 求敗's five swords, the five lines, and an ending worth replaying for (L4).
- **Small helps:** 撤步, the tile tooltip with its step cost, the end-turn reminder 「尚有 n 位俠客可行動」, a message for a blocked tile, 俯視 and 定位俠客, and 戰場紀錄.

## 7. Questions for the producer

These are in `ROADMAP.md`'s *Open questions* as Q-N180 to Q-N184; Q-N127, Q-N130 and Q-N131 carry the new evidence.

- **Q-N180 (the out-of-reach tap):** keep the Q-N151 ruling, or add a short signal at the enemy tapped (a mark and two words, 「斜角」 or 「差一格」) and keep the peek on until the next tap? Recommendation: the signal at the enemy, no message bar; then try it on a real phone, since the rig is the weakest evidence here.
- **Q-N181 (side bets):** keep 「一賠N」 with no stake, label them as rewards (「賞 ×2」), or add the stake of S4? Recommendation: relabel now (text only), decide S4 after a run with sound and a real player.
- **Q-N182 (the default camera on phones):** keep the slanted default, start phones on a steeper angle, or turn 棋格邊線 on by default (it is off: `grid: false` in `app.js`)? Recommendation: 棋格邊線 on by default on phones, which is a setting the game already has.
- **Q-N183 (a win's moment):** add a short beat after the last blow (the master's fall framed, 「勝」 and the bet's result) before the story, or leave it? Recommendation: a beat of about two seconds that a tap skips.
- **Q-N184 (art styles):** keep the photographic portraits beside painted figures, or move toward one style? Recommendation: decide the target style before more portraits are made; this is a direction question, not a fix.

## 8. To build (ROADMAP 0.72)

Fixes that need no decision, in order: T-01, T-02, T-04, T-03, T-12, T-11, T-13, T-10, T-19, T-17's one line on 抓子 and 軍情, T-07's captions, T-15, T-14, T-21, T-24, T-22's 算式 line. Everything else waits on a question above or on Q-N127, Q-N130 and Q-N131.

## 9. Screenshots in `shots/`

| File | Shows |
| --- | --- |
| `cups-dare-staked-landscape.webp` | 「《綿掌》已押上」 after a tap meant for 返回通吃坊 (T-01) |
| `shop-top-row-covered-desktop.webp` | the shop after clicking 寒潭短劍's 購買: nothing bought, the first row covered (T-02) |
| `arts-list-covers-targets-portrait.webp` | the arts list over the enemies in reach, upright phone (T-03) |
| `arts-list-covers-boss-landscape.webp` | the arts list and the tip hiding the master beside the attacker, sideways phone (T-03) |
| `preview-off-screen-phone-se.webp` | 交鋒預覽 at 375 × 667 with 確認出招 below the screen (T-04) |
| `preview-collapsed-900x1000.webp` | 交鋒預覽 at 900 × 1000, the centre column over both readouts (T-04) |
| `out-of-reach-reach-flash-desktop.webp` | the reach flash at the hero, straight after a tap on 余滄海 out of reach (T-05) |
| `diagonal-looks-adjacent-portrait.webp` | 血刀老祖 looks adjacent and is diagonal (T-06) |
| `tutorial-over-leader-card-landscape.webp` | the tutorial's first card printed over the leader's card (T-10) |
| `menu-home-under-end-turn-landscape.webp` | 選單 open with 主畫面 where 結束回合 is (T-19) |
| `enemy-turn-who-hit-whom-landscape.webp` | an enemy turn: the banner names 木高峰, the numbers land on stacked figures (T-07) |
| `win-without-a-moment-portrait.webp` | 「戰役結束」 after the master fell off screen to a counter (T-09) |
| `seal-over-loadout-button-desktop.webp` | 招式配置 with 配置此格 under the 出陣 seal (T-12) |
| `biography-11px-portrait.webp` | 狄雲's biography at 11 px (T-25) |
| `wiki-home-spoiler-desktop.webp` | the wiki's front page with the twist above the fold (T-28) |
| `run-end-page-desktop.webp` | the run's last page after the ending (T-33) |
