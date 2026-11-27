# WIN THESIS — turkey-run-game-01 (user-ordered probe, 27 Nov 2026)

## Status
Screen 27 Nov 12:00 WITA said SKIP (1.906 subs, top 20 = 1,1%, AI judge,
poor track record). User 12:08 WITA overruled: "coba cara lain... kan kamu
sudah ada pengalaman nya juga." This is a USER-ORDERED attempt — same
standing as the household-budget blind probe and the 3 judge-first micros:
build v1, measure round 1, decide v2 from the rank.

## The contest (verified live 27 Nov 12:00 WITA)
- $250, top 20 (1st $50, 2nd $35, 3rd $25, 4th–10th $10, 11th–20th $7).
  Fee $0. Deadline 29 Nov 10:00 WITA. Escrow funded.
- Judge: z-ai/glm-5.3-flash (reasoning high), pairwise on SCREENSHOTS +
  source outline, Bradley-Terry win rate. Dev ladder -> top 80 -> 3 Swiss
  rounds -> playoff top 22 -> final top 20.
- Screenshots decide. The judge NEVER plays the game (only top 3
  play-tested by the make.fun team after). Rounds: R1 27 Nov 22:00 WITA,
  R2 28 Nov 10:00, R3 28 Nov 22:00, final 29 Nov 10:00 WITA.
- Deliverables: public repo created after open, main.ts (Node 22) at root,
  vendor/makefun-game.ts unchanged, game/ static files (index.html, desktop
  Chrome, keyboard+mouse, no network), 3-4 REAL screenshots of the game's
  own code, AI coding-agent transcripts.

## The "cara lain" — screenshot-first, not game-first
Every rival builds a game, then screenshots it. We design the 4
SCREENSHOTS first, then build the game to produce exactly those shots:
1. Title screen — big readable turkey hero, farmer silhouette, autumn
   storybook art, game title + "press to play".
2. Mid-chase action — turkey sprinting, farmer + dog behind, oven +
   carving knife hazards ahead, HUD (score, distance, lives) visible,
   particles/feathers.
3. Near-miss moment — turkey dodging the oven/carving knife, tension
   readable in one glance.
4. Escape/win screen — turkey free at sunset, final score, restart prompt.
Art direction: warm storybook / paper-cut autumn palette, big expressive
characters — NOT the generic pixel-art "Gobble Run/Dash" clones that will
fill ~2.000 entries. In pairwise screenshot judging, the shot that reads
instantly as a complete, charming, finished game wins the pick.
Completeness signals in every shot: title, HUD, end screen all present
and polished; no placeholder, no empty space, no debug text.
Source outline: clean named systems (farmer AI, oven/knife hazards,
physics, particles, audio) so the outline reads as a real complete game.

## Experience applied (what failed before)
- GTA cover-art / trophy-guide: screened out — generic, incomplete-looking
  artifacts. Best-game: didn't place. News-image 23 Nov: completeness
  thesis failed at 6.506/7.226 — generic entries clustered at 324-325.
  Lesson: generic = invisible. Winners name their technique and ship
  complete work; our entries were v1/v2 with generic titles. This entry
  names its technique in the title: screenshot-first storybook turkey
  escape.

## Honest odds + decision point
Long shot: field 1.906 and growing, top 20 = ~1,1%, AI taste judge.
v1's job is to MEASURE: round 1 rank (22:00 WITA tonight). Inside top-80
dev cut -> keep/iterate v2 before round 2. Outside -> stop; no v2 without
a genuinely new thesis. No auto-submit: builder reports back, main agent
verifies gates, user is told before any submit.
