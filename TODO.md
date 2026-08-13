# TODO.md — StoryPath

Ordered tasks from `DESIGN.md` + `ARCHITECTURE.md`.

## Foundations
- [x] T1 — Write `DESIGN.md`
- [x] T2 — Write `TODO.md`
- [x] T3 — Replace leftover `config/figures.js` with Social Story configs (`scenarios.js`, `strings.js`, `visuals.js`)
- [x] T4 — Add `systems/rulesLib.js` (pure validators; attach helpers on `window.rulesLib`)
- [x] T5 — Add `systems/appSystem.js` (screen navigation slice)
- [x] T6 — Add `systems/storySystem.js` (playthrough + advance/choose)
- [x] T7 — Add `systems/sessionSystem.js` (choice logging + localStorage)
- [x] T8 — Add `ui/renderApp.js` (DOM view; dispatch/subscribe only)
- [x] T9 — Rewrite `src/index.html` + `src/main.js` + styles
- [x] T10 — Persist educator sessions via dispatch + localStorage bridge in sessionSystem
- [x] T11 — Write `tests/test-story.js` (+ wire `tests/index.html`)
- [x] T12 — Run all tests until pass (**51 passed, 0 failed**)
- [x] T13 — Point `track1-codebuddy` to this project

## Notes
- Do not modify `src/store/store.js`
- No `import`/`export`; IIFE + `window` only
- Keep PEGI 7 / Social Story formula from DESIGN §5

## Iteration — Game feel UI (v2)
- [x] T14 — Update DESIGN §8–9 for visual-novel / FriendStar-inspired presentation
- [x] T15 — Add `config/balance.js` (typewriter speed, star rules)
- [x] T16 — Expand `config/visuals.js` with full scene backgrounds + hero avatar
- [x] T17 — Extend `storySystem` with stars, beat progress, text reveal
- [x] T18 — Rebuild `ui/renderApp.js` + `styles.css` as stage / dialog / HUD game UI
- [x] T19 — Update strings; keep educator/rules secondary
- [x] T20 — Extend tests for stars + reveal; re-run all tests

## Iteration — plan.txt improvements (v3)
- [x] T21 — Add living `GDD.md` from plan.txt Part 2 (StoryPath-adapted)
- [x] T22 — Pause menu overlay synced to `app.paused` (plan: HTML overlays)
- [x] T23 — Keyboard controls: Enter/Space next, Esc pause, 1/2 choices
- [x] T24 — Was: document Three.js blocked — **superseded** by Vercel path (v0.10)
- [ ] T25 — (optional later) Soft audio SFX
- [ ] T26 — (optional later) More missions / content pass
- [x] T27 — Relax hard `file:///` rule; static `public/` deploy (`npm run build`)
- [x] T27b — Three.js campus explore on HTTPS (`exploreThree.js` + vendor on build)

## Iteration — Visual redesign + game juice (v4)
- [x] T28 — Art direction pass: bezel, palette, richer SVG scenes + hero
- [x] T29 — Star toast FX + scene fade + complete star-row celebration
- [x] T30 — Mission quest cards (time/difficulty) + copy refresh
- [x] T31 — Restyle play/choice/pause/complete CSS; keep architecture
- [x] T32 — Re-run all tests

## Iteration — prompt / character pass (v5)
- [x] T33 — Add `PROMPTS.md` adapted from 25 AI prompts article
- [x] T34 — Character config + title pitch / hero card
- [x] T35 — Quest 3: When I Need Help With Classwork
- [x] T36 — Update GDD; validate paths; re-run tests

## Iteration — Interactivity + scene design (v6)
- [x] T37 — Glowing scene hotspots gate Next (explore-then-continue)
- [x] T38 — Ambient clouds/motes, parallax, sparkles, hero tap lines
- [x] T39 — Tests updated for interact gate; re-run all

## Iteration — Customize + NPCs (v7)
- [x] T40 — Player name + outfit tint (localStorage; title HTML controls)
- [x] T41 — Scene NPCs (tap lines) + stage fog
- [x] T42 — Docs (DESIGN §13, GDD) + tests; re-run all
- [ ] T43 — (optional) NPC waypoint “patrol” tween between two positions
- [ ] T44 — (optional) Swappable hero part meshes / extra outfit art

## Iteration — Calm juice / responsiveness (v8)
- [x] T45 — Sensory settings (motion / sound / contrast) + persistence
- [x] T46 — Generated Web Audio cues + ambient bed (gated)
- [x] T47 — Scene breath layers, breathe idle, hotspot discover burst
- [x] T48 — Choice reaction moods + helpful/repair wash + feelings check
- [x] T49 — Mission map + badge/outfit unlocks; educator path timeline
- [ ] T50 — (optional later) Drag / press-and-hold hotspot variety

## Iteration — Campus explore (v9)
- [x] T51 — Walkable campus map (WASD / pad / click-to-walk)
- [x] T52 — NPC talk + curiosity pickups with educational blurbs
- [x] T53 — Mission doors hand off into Social Story quests
- [x] T54 — Tests for explore movement / collect / door

## Iteration — GameMode stability (v0.15 — Build Spec)
- [x] T55 — `app.gameMode` single source of truth + screen sync
- [x] T56 — Explore: freeze movement / disable prompts outside EXPLORE
- [x] T57 — NPC DIALOGUE confirm + 1.5s cooldown (no toast retrigger loop)
- [x] T58 — STUDY_CARD / REST_STATION / LOOK_TOAST mode contracts
- [x] T59 — QUEST fully suspends Explore; resume saved campus position
- [x] T60 — Confirm-input debounce 300ms; typewriter skip-then-advance already in storySystem
- [x] T61 — Tests + smoke: dialogue cooldown, no movement during dialogue, quest resume
- [x] T62 — In-world schedule board mesh; Educator press-and-hold gate + resume GameMode
- [x] T63 — Quest transition title card ≥0.5s; branch-seen "Try other path"; persist studied/branches
- [x] T64 — Line-of-sight prompt culling; optional quest hotspots; §10 Social Story scripts

## Iteration — Plaza campus redesign (v0.17)
- [x] T65 — Re-lay `campus.js`: plaza + spaced buildings, path colors, Quiet Garden detour
- [x] T66 — Building feature interactables + animal configs (cosmetic E toasts)
- [x] T67 — `exploreSystem`: feature/animal prompts; animal wander via `store.prng`
- [x] T68 — `exploreThree`: distinct building silhouettes, colored paths, garden, animals
- [x] T69 — Tests updated for new layout; re-run all (**154 passed**)

## Iteration — Explore UX & comfort (v0.18)
- [x] T70 — Proximity glow + E prompt/pad only when interact is true
- [x] T71 — First-time 3-step tutorial + Help panel + Repeat tutorial
- [x] T72 — Action confirmation toasts
- [x] T73 — Comfort settings: calm visuals + simplify UI (+ existing mute/motion)
- [x] T74 — Clickable Finds quest log with hints
- [x] T75 — NPC open talk choices (2 options, no fail)
- [x] T76 — Tests + re-run all

## Iteration — Director polish (v0.19 — threejs skill pack)
- [x] T77 — Calm lighting/materials/fog/ground pass in `exploreThree.js`
- [x] T78 — Interactable juice (pickup hop, clearer landmark props)
- [x] T79 — Explore HUD hierarchy polish (objective zone + feedback)
- [x] T80 — Perf: DPR/shared mats; build + tests

## Iteration — NPC dialogue trees + familiarity (v0.20)
- [x] T81 — DESIGN §20 approved (branching scripts + soft familiarity)
- [x] T82 — `progress.npcFamiliarity` load/save + `PROGRESS_NPC_SCRIPTS` payload
- [x] T83 — `exploreSystem`: filter by `minFamiliarity`; mid-script `choices`; bump on Bye
- [x] T84 — Campus content: `choices` / `minFamiliarity` on 5 plaza NPCs
- [x] T85 — Unlock toast when a new script becomes eligible
- [x] T86 — Tests for branch + familiarity unlock; re-run all (**171 passed**)

## Iteration — Clarity map + story cards (v0.21)
- [x] T87 — DESIGN §21 campus spacing + card stage composition
- [x] T88 — Expand campus layout; clear corridors; reposition doors/features/NPCs/finds
- [x] T89 — Refine 3-module scene plates + hotspot positions
- [x] T90 — Play-stage CSS: larger hotspot, prop top-right, taller stage
- [x] T91 — Tests updated for new plaza/world; re-run all (**174 passed**)

## Iteration — One-click Start (v0.21.1)
- [x] T92 — Title: large Start → ENTER_EXPLORE (hero/quests optional below)
- [x] T93 — Styles + string; quick test

## Iteration — Art bible + Meshy building prompts (Phase 0)
- [x] T94 — Expand `ART_BIBLE.md` §0.1 Style Bible + §0.2 Budgets
- [x] T95 — Add `docs/MESHY_BUILDINGS.md` (5 paste-ready Meshy prompts)
- [x] T96 — Link from `PROMPTS.md`; commit art bible + docs

## Iteration — Main Hall GLB integrate (v0.22)
- [x] T97 — `config/assets3d.js` + vendor GLTFLoader in build
- [x] T98 — `exploreThree`: load `assets/main.glb` onto hall with procedural fallback
- [x] T99 — Wire Kenney CC0 City Kit GLBs for all 5 campus buildings

## Iteration — Campus polish (v0.22.1)
- [x] T100 — Move mission ★ doors onto building facades
- [x] T101 — Open basketball court collision (shed-only obstacle + walkable gym)
- [x] T102 — Stronger building paint + roof caps on GLBs

## Iteration — Recognizable school buildings (v0.23)
- [x] T103 — Replace suburban GLB swaps with purpose-built school landmark models
- [x] T104 — Apply grounded brick, render, slate, glass and court material colors
- [x] T105 — Add readable building signs, entrance canopies and architectural trim
- [x] T106 — Build, test and visually verify desktop campus exploration

## Iteration — Real-object study photos + court group (v0.24)
- [x] T107 — Add CC0/PD object photos + credits; wire Study Card image + caption
- [x] T108 — Comfort: realPhotos toggle; Calm visuals hides photos
- [x] T109 — Vending (and hoop) open Study Cards with photos
- [x] T110 — Add three calm basketball classmates with turn-taking talk
- [x] T111 — Tests + build

## Iteration — Sports yards, Bauhinia, animal study (v0.25)
- [x] T112 — Football + volleyball walkable courts, study features, NPCs
- [x] T113 — Bauhinia × blakeana landmark with two study photos
- [x] T114 — Dog/cat Study Cards (companion, helper dog, home cat)
- [x] T115 — Tests + build

## Iteration — Match photos, more study spots, classroom camera (v0.26)
- [x] T116 — Sport Study Cards: real match photos (prefer Asian play)
- [x] T117 — Helper-dog photo: HK service dog or simple red-cross vest
- [x] T118 — Study photos: bookshelf, trophy, picture book, duck, garden cat
- [x] T119 — Classroom approach: overhead follow + fade occluding buildings
- [x] T120 — Tests + build

## Iteration — Restore 3/4 follow camera (v0.26.1)
- [x] T121 — Remove south-yard vertical camera; keep building fade for door readability

## Iteration — Traditional Chinese game content (v0.27)
- [x] T122 — Persist locale; localize Study Cards, prompts, quests, NPC talk
- [x] T123 — Dialogue choice buttons + 3D schedule board locale redraw; leftover explore/quest copy

## Iteration — Campus dialogue HUD (v0.28)
- [x] T124 — Larger centered NPC speech card + hide choice buttons after pick (do not cover E)

## Iteration — Full-subject study photos (v0.28.1)
- [x] T125 — Study Card / inspect photos: `object-fit: contain`, cream letterbox, card may grow or scroll (DESIGN §26.4)

## Iteration — Campus refine: ice cream van, goals, fence (v0.29)
- [x] T126 — DESIGN.md §30 (van landmark, inward football nets, perimeter fence)
- [x] T127 — Swap football goal `faceSign` so nets sit on the pitch (`exploreThree.js`)
- [x] T128 — Perimeter campus fence aligned with 30px walk clamp (`makeCampusFence`)
- [x] T129 — Procedural 3D softee van + parking pad + obstacle AABB (no GLB)
- [x] T130 — `feat-softee` + `npc-softee` + zh-TW overlays + Study photo
- [x] T131 — Tests, `npm test`, `npm run build`, version **0.29.0**

## Iteration — Softee Study Card photos, larger van, yellow marker (v0.29.1)
- [x] T132 — DESIGN.md §30.5–30.6 (two photos + scroll, 1.8× van, yellow explore marker)
- [x] T133 — `feat-softee` Study Card (`ice-cream.jpg` CC0; branded van still removed for public release) + zh-TW captions
- [x] T134 — Scale 3D van 1.8×; grow parking pad + obstacle AABB; keep west hatch walkable
- [x] T135 — Persistent yellow explore marker at `feat-softee` (`exploreMarker`, skip purple cube)
- [x] T136 — Tests for photos, van size, yellow marker, zh overlay
- [x] T137 — `npm test` + `npm run build`, version **0.29.1**

