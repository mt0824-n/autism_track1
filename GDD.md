# StoryPath — Game Design Document

Living GDD adapted from `plan.txt` Part 2 for this repo. Keep in sync with `DESIGN.md`.

## 1. Overview
- **Genre:** Educational visual-novel / choose-your-own-adventure (Social Story)
- **Platform:** Web (desktop/mobile browser), static HTTPS host (`file:///` optional legacy)
- **Engine/Library:** Custom DOM + Mutable UDF store (WebGameTemplateForAgents); Three.js on HTTPS (see §8)
- **Elevator pitch:** A calm school adventure where autistic students practice social situations one beat at a time, choose a plan, and see kind consequences.
- **Core loop:** Read beat → (optional) choose plan → see consequence / repair → earn calm stars → complete mission
- **Target session length:** 3–8 minutes per mission

## 2. Core Mechanics
| Mechanic | Description | Priority | Status |
|---|---|---|---|
| Beat advance | One sentence + scene; Next / Skip typewriter | Must-have | Done |
| Branching choice | Two “I can try…” plans; repair path for alternate | Must-have | Done |
| Calm stars | +1 helpful choice; +1 any completion | Must-have | Done |
| Progress HUD | Beat bar + star count | Must-have | Done |
| Educator log | localStorage choice review | Must-have | Done |
| Pause menu | Freeze play; Resume / Missions | Must-have | Done |
| Keyboard / touch | Enter/Space advance; Esc pause; large tap targets | Must-have | Done |
| Social Story validator | Rating ≥ 4, no second-person “you” | Must-have | Done |
| Player name + outfit tint | HTML name field; hue/sat outfit chips; localStorage | Must-have | Done |
| Sensory comfort | Motion / sound / contrast profiles (player-controlled intensity) | Must-have | Done |
| Scene NPCs | Static tap-to-talk teachers/friends per scene | Should-have | Done |
| Stage depth | Fog + layered drift + breathe idle | Should-have | Done |
| Soft audio | Web Audio generated chimes + quiet ambient (gated) | Should-have | Done |
| Choice feel | Helpful vs repair wash + mood + feelings check | Should-have | Done |
| Mission map / badges | Journey nodes + unlock tints | Should-have | Done |
| Campus explore | Walkable map, NPC talk, curiosity pickups, quest doors | Must-have | Done |
| Audio SFX files | Sampled beds (optional) | Nice-to-have | Not started |
| 3D Three.js world | WebGL campus explore (SVG fallback) | Should-have | Done (HTTPS) |

## 3. Camera & Controls
- **Camera:** 2D picture-book / VN stage (full-bleed SVG scenes + avatar) — not a 3D camera
- **Input:** Mouse/touch buttons; keyboard: `Enter`/`Space` = Next/Skip, `Esc` = Pause/Resume, `1`/`2` = choice when visible
- **Mapping:**

| Action | Input |
|---|---|
| Advance / skip typewriter | Next button, Enter, Space |
| Choose plan A / B | Choice buttons, keys 1 / 2 |
| Pause | Esc |
| Resume | Esc or Resume button |
| Quit to missions | Back / Missions controls |

## 4. World & Levels
- **Structure:** Mission select → play stage → complete
- **Mission 1 — Fire drill:** practice alarm → helpful lineup vs hide → repair → return to class
- **Mission 2 — Noisy cafeteria:** sensory load → tools/ask vs leave → repair → lunch success
- **Mission 3 — Asking for help:** stuck on classwork → raise hand vs cover paper → repair → continue
- **Win:** reach conclusion (any path). **Lose:** none (PEGI 7)

## 5. Characters / Entities
- **Playable heroes (choose on title):** stored in `app.characterId` + localStorage
  1. **Kai — Fantasy Knight** — crystal blade, gold-trim armor, confident smirk  
  2. **Nyx — Cyber Rogue** — neon-green dreads, cyber arm, dark jacket  
  3. **Mochi — Chibi Merchant Cat** — straw hat, coin pouch, pastel chibi  
- Optional **player name** overrides nameplate / float label (`app.playerName`); story voice stays Social Story first/third person  
- **Outfit tint:** CSS hue/sat filter on hero SVG (`app.outfitId`) — cheap material-swap equivalent  
- **Scene NPCs:** Ms. Rivera, Mr. Chen, Sam, Jordan — tap for calm lines; reuse SVG character pipeline  
- **No combat / no gore** (crystal blade is a calm courage prop, PEGI 7)  
- **Multiplayer:** out of scope (needs server/websocket); keep single-player store model

## 6. UI / HUD
- **HUD:** calm stars ★, beat progress bar
- **Menus:** title/mission select, pause overlay, complete/results, educator, rules
- **Dialog:** nameplate + typewriter + Next

## 7. Art & Audio
- **Art style guide (prompt #10):** sunny coastal-school adventure; deep teal ink outlines; sky blue / leaf green / gold accents; paper dialog; chunky comic UI; PEGI 7; no purple neon / dashboard chrome
- **Scenes:** SVG locations (school, hall, drill, cafeteria, outdoors, desk)
- **Audio needed (later):** soft “next” tick, star chime, optional ambient bed (never sudden loud alarm SFX)

## 7.1 Pitch (prompt #16)
> StoryPath turns Social Stories into short playable quests for autistic students: one calm beat at a time, kind choices, repair paths—not fail screens—and an educator log for caregivers and teachers.

## 8. Technical Notes
- **File structure:** `src/store`, `src/config`, `src/systems`, `src/ui`, `tests/`
- **Deploy:** `npm run build` copies `src/` → `public/`; host `public/` anywhere static
- **Constraints from ARCHITECTURE.md:** UDF store + no `Math.random()` + no edits to `store.js`; modules/bundler/npm/Three.js **allowed** on HTTPS
- **Three.js stack:** WebGL explore on HTTPS without dropping store determinism
- **Performance:** DOM VN today; Three.js explore when added; target smooth 60Hz fixed timestep

## 9. Milestones
- [x] Prototype: store + Social Story playthrough
- [x] Core loop playable end-to-end (2 missions)
- [x] Game presentation pass (VN stage, HUD, stars)
- [x] Pause + keyboard controls (from plan.txt “pause menu / overlays”)
- [x] Content pass (3 missions; ask-for-help quest)
- [x] Content / character / Quest 3 pass
- [ ] Polish (audio, richer art)
- [x] Three.js 3D campus explore on HTTPS (SVG fallback if WebGL/module missing)

## 10. Changelog
- v0.1 — initial StoryPath DESIGN
- v0.2 — VN game presentation (FriendStar / storybook inspired)
- v0.3 — GDD from `plan.txt`; pause + keyboard controls
- v0.4 — Visual redesign: adventure cartridge UI, richer scenes, star toasts, quest cards
- v0.5 — character, pitch, Quest 3
- v0.6 — interact hotspots + ambient stage juice
- v0.7 — player name/outfit customize + scene NPCs + fog (2D equivalent of Three.js keep-playing features)
- v0.8 — calm juice: sensory settings, generated audio, choice wash/feelings, mission map unlocks
- v0.9 — campus explore mode (walk, talk, pickups, mission doors)
- v0.10 — relax hard `file:///` rule; static HTTPS deploy; Three.js unblocked for cloud
- v0.11 — Three.js campus explore (npm three + import map; SVG fallback)
- v0.12 — Sensory refine from desktop prompt: wayfinding lines, rigid camera, visual schedule, mute, ART_BIBLE
- v0.13 — Modern 3D pass: ACES tone mapping, gradient sky, clouds, grass texture, trees/benches/lamps, jointed characters with faces + walk cycle, glowing quest portals, label distance fade; fixed full-repaint tearing down WebGL canvas on interact; headless test + smoke scripts
- v0.14 — Roblox-inspired navigate/interact: proximity prompt (E + action + object), distant indicators, focus ring, click-to-walk ping, face-toward target when idle near prompt
- v0.15 — GameMode single source of truth; dialogue/study/rest freeze + 1.5s cooldown; quest suspends explore with resume position; confirm debounce
- v0.16 — Per-NPC multi-beat conversation scripts (Next/Bye); round-robin visits; stable talk flow
