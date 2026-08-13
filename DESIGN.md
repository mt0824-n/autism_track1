# DESIGN.md ? StoryPath: Social Story Adventure

## 1. Concept

**Genre:** Narrative choice adventure / educational visual novel (browser).  
**Setting:** Everyday school situations for autistic students (classroom, cafeteria, drills).  
**Core fantasy:** The player experiences a calm Social Story one idea at a time, makes a self-coaching choice, and sees clear, non-punitive consequences ? including a repair path when an alternate plan is chosen.

**Hackathon framing:** Agent Creativity Hackathon · Autism Charity · CodeBuddy Track (Tencent). Educational prototype aligned with Carol Gray Social Stories criteria (not an official Social Story product).

## 2. Target Player

- Primary: autistic children / students (with adult support as needed)
- Secondary: teachers, parents, educators reviewing choice logs
- Fits template casual-to-midcore clarity bar: readable UI, obvious Next / choice affordances, no hidden rules

## 3. Moment-to-Moment Loop

1. Read one sentence + matching visual support  
2. Press **Next** (player-paced; never auto-rush)  
3. At a decision node, pick one of two **?I can try??** plans  
4. Read consequence sentences (descriptive + perspective + affirmative)  
5. If alternate plan: enter a **repair** path that restores safety/support  
6. Finish ? short completion summary + Social Story rating for the path  

**Win condition:** Complete a story module (reach conclusion).  
**Lose condition:** None. PEGI 7 educational tone ? no fail state, no health loss, no jump scares. Alternate choices teach via narrative repair.

## 4. Goal Hierarchy

| Scale | Goal | How shown |
|------|------|-----------|
| Short | Understand this sentence / pick a plan | One card on screen; Next or choice buttons |
| Mid | Finish the current story module | Progress pills (sentence index); completion screen |
| Long | Practice social readiness; educator reviews patterns | Educator panel with choice logs; replay other path |

## 5. Social Story Rules (Content System)

### 5.1 Sentence typology
- **Descriptive** ? objective who/what/where/when/why  
- **Perspective** ? feelings / motivations  
- **Coaching** ? gentle self-coaching (?I can try to??) ? limited  
- **Affirmative** ? shared value / reassurance  

### 5.2 Formula (Carol Gray?inspired, Social Stories 10.4 lean)
- Describe-family (descriptive + perspective + affirmative) must yield **Story Rating ? 4** vs coaching  
- **Max 1 coaching sentence** per completed path (the decision prompt)  
- Voice: first or third person only ? **no second-person ?you?**  
- Tone: patient, positive, literally accurate  
- Title counts as descriptive  

### 5.3 Structure per module
Title ? Introduction ? Body ? Decision (coaching prompt + options) ? Path A or Path B (+ repair if alternate) ? Conclusion  

### 5.4 Branching philosophy
- **Expected / helpful plan** and **alternate plan** are both valid explorations  
- Alternate paths use **repair**, not punishment (aligned with interactive Social Story research and AutiHero-style happy/repair endings)  
- Labels: ?Helpful plan? / ?Another try? (not Correct/Wrong)

## 6. Content Modules (v1)

1. **When There Is a Fire Drill at School** ? adapting to a fire drill  
2. **Eating Lunch in a Noisy Cafeteria** ? sensory noise + asking for support  

Each module stores tagged sentences, visuals IDs, and choice graph in config.

## 7. Systems & State

| Slice | Owner | Contents |
|-------|-------|----------|
| `app` | appSystem | `screen`: `menu` \| `play` \| `complete` \| `educator` \| `rules` |
| `story` | storySystem | `scenarioId`, `nodeId`, `sentenceIndex`, `choiceTrail[]`, `done`, `pathRating`, `stars`, `beatsDone`, `beatsTotal`, `revealChars`, `revealDone` |
| `session` | sessionSystem | current + saved play sessions (choices, timestamps as strings) |
| `rules` | rulesSystem | last validation report for active path |

Static scenarios, strings, visual SVG templates ? `config/`.

## 8. UI / UX (Game Presentation ? v3)

Inspired by FriendStar-style ISS games, kids? storybook apps, and browser visual novels ? presented as a **hand-drawn adventure cartridge**, not a website.

- **Title:** full-bleed sky/school splash, oversized brand, **hero picker** (Fantasy Knight / Cyber Rogue / Chibi Cat), mission ?quest cards? with time/difficulty chips  
- **Play bezel:** game-device frame; layered illustrated scenes; bobbing hero; prop badge; floating **+? toast** on rewards  
- **Dialog plank:** nameplate ?Me?, typewriter, big gold Next; scene key changes with a short fade class  
- **Choices:** full-width quest buttons with A/B keys hinted; soft dim on stage  
- **Complete:** star row celebration + quest clear banner  
- **Educator / Rules:** secondary only  

**Art direction:** sunny coastal-school adventure ? deep teal ink outlines, sky blue / leaf green scenes, gold UI accents, paper dialog. Chunky comic silhouettes. No purple neon, no dashboard chrome.  
PEGI 7: soft abstract alarm icon; no shame endings.

## 9. Progression & Feedback

- **Typewriter reveal** on each line (click/Next skips to full line, then advances) ? readable pacing like a VN  
- **Scene hotspot:** each sentence asks for one gentle tap on a glowing spot before Next unlocks (explore ? then continue)  
- **Hero tap:** avatar speaks a short calm first-person line  
- **Scene life:** drifting clouds, light motes, mouse parallax, star sparkles  
- **Calm Stars:** +1 for a helpful-plan choice; +1 story-complete star on any finished path (alternate never punished)  
- **Beat progress bar** shows tangible movement through the module  
- Completion shows stars + Social Story rating; replaying the other branch is encouraged

## 10. Technical Constraints (from ARCHITECTURE.md)

- **Primary deploy:** any static HTTPS host (`npm run build` → `public/`)  
- ES modules, bundlers, npm, and Three.js are allowed on the HTTPS path  
- `file:///` local open is optional legacy for the current IIFE build — Three.js needs http(s)  
- Discrete inputs via `store.dispatch`  
- `Math.random()` forbidden; any needed randomness uses `store.prng`  
- `store.state` plain serializable data only  
- Store engine (`src/store/store.js`) unmodified  

## 11. Design Rules Check

Checked against `DESIGN_RULES.md`; no design-rule violations found (v4 visual redesign).

- Affordances: quest cards, gold Next, numbered choice keys, pause bezel  
- Agency: choices change scenes + star toasts; alternate gets repair, not fail  
- Progress: beat bar + typewriter + quest-clear celebration  
- PEGI 7: soft abstract alarm; sunny adventure art, no shame ending  
- Single-player primary; educator view secondary 

## 12. Out of Scope (v1)

- Live LLM generation inside the browser game  
- Accounts / cloud sync  
- Audio TTS (optional later)  
- Clinical diagnosis claims  
- True multiplayer / websockets  
- Full Three.js campus art pass beyond current blocky campus (see GDD ?8 ? base WebGL explore shipped) ? **superseded by ?17 plaza redesign**  

## 13. Keep-playing features (v7, 2D mapping)

Keep-playing goals (2D now; Three.js allowed on HTTPS):

1. **Outfit** ? hue/sat filters on hero SVG (`config/customize.js`)  
2. **Naming** ? HTML overlay input ? `app.playerName` ? float label + dialog nameplate  
3. **Environment** ? fog overlay + existing clouds/motes/parallax  
4. **NPCs** ? static tap-to-talk per scene (`config/npcs.js`); patrol AI / multiplayer later  

## 14. GameMode contract (v0.15 ? anti-freeze)

Single source of truth on `app.gameMode` (not scattered local flags):

`MENU` ? `EXPLORE` ? `DIALOGUE` ? `STUDY_CARD` ? `REST_STATION` ? `LOOK_TOAST` ? `QUEST` ? `EDUCATOR_VIEW`

Rules that fix stuck / jumping-back bugs:
1. Exactly one mode active; movement/prompts/camera all read `app.gameMode` only  
2. Proximity prompts only when `gameMode === EXPLORE`  
3. After dialogue/study close: **1.5s cooldown** on that interactable (must leave+reenter or wait)  
4. Movement disabled in `DIALOGUE` / `STUDY_CARD` / `REST_STATION` / `QUEST` (LOOK_TOAST may still walk)  
5. Entering `QUEST` fully suspends Explore (dispose 3D, stop explore update); resume at saved campus position  
6. Confirm inputs debounced 300ms; typewriter first tap = skip-to-full, second = advance  

Legacy `app.screen` stays in sync for older UI (`menu`/`explore`/`play`/`educator`) but is not the interaction authority.

## 15. NPC conversation scripts (v0.16)

Each campus NPC has ordered `scripts[]` with `beats[]` (plain, warm, short lines).

Visit flow:
1. Talk ? start next script (round-robin per NPC) at beat 0  
2. **Next** advances one beat (movement stays frozen)  
3. **Bye** on the last beat closes + 1.5s cooldown  
4. Revisit plays a different script, then cycles  

This keeps dialogue stable (no random single-line refresh) and role-logical (teacher / peer / librarian / coach).

## 16. Campus navigate & interact (v0.14 ? Roblox-inspired)

Inspired by Roblox **ProximityPrompt** UX (not a Roblox clone; calm school tone kept):

| Roblox idea | StoryPath campus |
|-------------|------------------|
| MaxActivationDistance | `campus.interactRadius` ? prompt appears when close enough to act |
| MaxIndicatorDistance | `campus.indicatorRadius` ? distant dots show what can be interacted with |
| ObjectText + ActionText + key | Prompt shows **object name**, **action** (Talk / Study / Enter / Rest), and **E** |
| ClickablePrompt | Prompt itself is clickable; touch pad **E** still works |
| Indicators | Soft world dots / sprites for nearby interactables outside activation range |
| Click-to-move | Ground click sets walk target + calm destination ping; WASD cancels target |

Rules:
- No hold-to-interact (HoldDuration = 0) ? autistic-friendly, instant trigger  
- One exclusive prompt at a time (nearest interactable wins)  
- No fail / combat / rush timers around prompts  
- Reduced-motion: quieter indicator pulse, no aggressive bounce  

## 17. Campus plaza redesign (v0.17 ? Roblox-style town)

**Layout:** 5 buildings around a **central plaza** (horseshoe / pentagon), not a packed row. Min gap ? tree line + path. From plaza center, all 5 roof silhouettes stay visible.

**Path colors (plaza ? door):** Main Hall gold/tan ? Library blue ? Cafeteria yellow ? Classrooms green ? Gym red/orange.

**Building identity:** Distinct roof silhouette + wall color; 2?4 **Look/Play/Talk** features each (E = LOOK_TOAST or short dialogue). Cosmetic only ? no stats, no fail.

| Building | Roof vibe | Sample features |
|----------|-----------|-----------------|
| Main Hall | Tall + clock tower, columns | Notice board, trophy case, front-desk NPC |
| Library | Blue roof, owl statue | Bookshelf facts, reading nook, librarian |
| Cafeteria | Orange roof, patio | Vending, snack cart, counter NPC |
| Classrooms | Green cluster 101/102 | Whiteboard doodle, lockers, practice bell |
| Gym | Red barn arch + hoop | Hoop ?play?, flex prop, scoreboard flavor |

**Separate:** Quest doors = glowing frames near relevant buildings (not building entrances). Quiet Garden = side detour (pond, hedges, rest stations).

**Animals:** Dogs / cats / birds / optional ducks ? wander or idle via `store.prng`, E for cute toast only.

**Art:** Chunky low-poly, flat saturated colors, soft toon light ? matches existing calm explore tone.

Checked against `DESIGN_RULES.md`; no violations (no fail screens, no timers, optional charm only).

## 18. Explore UX & comfort (v0.18)

Clarity + predictability for a wide range of players (including autistic players) without ?special needs? framing ? standard good UX.

**Interact language:** one exclusive bottom prompt only when in range: `E ? Verb ? Name` (Talk / Study / Enter / Rest / Look / Play / Pet?). Pad **E** dims when nothing is in range.

**Visual language:** yellow star = find ? blue glow = quest door ? green ground ring = talk NPC ? soft pulse outline only on the nearest in-range target. Scenery stays quieter (no glow).

**First visit:** optional 3-step guided walkthrough (move ? interact ? follow a path). Repeatable from Comfort settings. Collapsible Help panel anytime.

**Feedback:** short confirm toast on successful actions (e.g. ?? Studied Soft headphones?).

**Comfort settings** (gear next to Help): Mute ? Reduce motion ? Calm visuals ? Simplify UI ? Repeat tutorial. Persisted in sensory profile.

**Finds log:** clickable Finds counter ? checklist with one-line location hints.

**NPC talk:** optional 2-choice openers (?Ask about?? / ?Say hi?) then existing beat scripts ? no fail state.

**Campus dialogue HUD (v0.28):** the spoken line is a **large centered speech card** in the middle of the explore stage (bigger type, wider plank) so the sentence is easy to read. Gold choice buttons exist **only** while `dialoguePhase === 'choose'`. After a pick they hide immediately so they never cover Next / Bye **E** or the pad.

Checked against `DESIGN_RULES.md`; no violations.

## 19. Director polish pass (v0.19)

Calm campus polish for StoryPath (soft lighting, readable landmarks, PEGI 7 / sensory comfort):

- **Calm premium, not neon AAA** ? soft lighting, richer materials, clearer landmarks; no combat juice, no fail screens, no harsh glow spam (PEGI 7 / sensory comfort).
- **Gameplay feel** ? stronger interactable read + light pickup hop; keep GameMode contracts.
- **UI** ? hierarchy: objective / comfort / feedback; icon+label; safe touch pad.
- **Perf** ? DPR cap, shared materials where safe, dispose discipline.
- **External 3D assets** — Kenney CC0 / procedural kit only in this ship. Do not commit API keys or generated-asset credentials.

Checked against `DESIGN_RULES.md`; no violations (calm polish only).

## 20. Campus NPC dialogue trees + familiarity (v0.20)

Extends ?15 / ?18 ? does **not** replace linear beat scripts. Adds optional mid-conversation branches and soft familiarity so revisits feel warmer without grind or fail states.

### 20.1 Goals
- Branching ?I can try?? style openers **and** optional choices after a script?s last beat  
- Soft **familiarity** per NPC (not competitive reputation) unlocks extra scripts over time  
- Same GameMode contract: `DIALOGUE`, freeze movement, 1.5s cooldown on Bye  
- PEGI 7: no wrong answers, no timers, no locked-out NPCs  

### 20.2 Data (config ? campus NPC entries)

Keep `scripts[]` + optional `talkChoices[]`. Extend a script:

```
{
  id: 'welcome',
  minFamiliarity: 0,          // default 0; soft gate only
  beats: ['?', '?'],
  choices: [                  // optional; after last beat ? choose phase again
    { id: 'paths', label: 'Ask about paths', scriptId: 'schedule' },
    { id: 'bye',   label: 'Thanks ? bye',    next: 'end' }
  ]
}
```

`talkChoices` may also set `minFamiliarity`. Choices filtered to those the player meets; if fewer than 2 opener choices remain, skip opener and start the best eligible script. If a mid-tree choice has `next: 'end'` (or no `scriptId`), conversation closes kindly.

Deeper scripts use `minFamiliarity: 1` or `2` so first visits stay short; later visits unlock more.

### 20.3 State

| Field | Where | Meaning |
|-------|--------|---------|
| `explore.npcFamiliarity` | explore slice | `{ [npcId]: 0..5 }` live session map |
| `progress.npcFamiliarity` | app.progress | persisted copy |
| `explore.dialogueScriptId` | explore | current script id (for mid-tree choices) |
| `explore.dialoguePhase` | explore | `'choose'` \| `'talk'` (unchanged) |

### 20.4 Actions

| Action | Effect |
|--------|--------|
| `EXPLORE_INTERACT` (near NPC) | Start talk; filter openers by familiarity |
| `EXPLORE_DIALOGUE_PICK` | Resolve choice ? `scriptId` or `next:'end'` |
| `PROGRESS_NPC_SCRIPTS` | Persist script index **and** familiarity map |

On Bye / end-choice: familiarity for that NPC += 1 (cap 5). If a new script just became eligible, confirm toast: `New chat unlocked with {name}`.

### 20.5 UI
Reuse the campus speech card + choice buttons (v0.28 layout: large centered card). Mid-tree choices use the same `dialoguePhase === 'choose'` UI. After a pick, buttons unmount/hide in the same HUD update as the new line. No new screens.

### 20.6 Non-goals (this iteration)
- LLM / free-text chat  
- Lore objects / day-count arcs (later)  
- Minimap / time-of-day / particles (other threads)  

### 20.7 Design rules check
- No fail / shame endings; every choice is valid exploration  
- Familiarity is optional depth, not a required grind (campus + quests work at 0)  
- Comfort / reduce-motion unchanged  
Checked against `DESIGN_RULES.md`; no violations.

## 21. Clarity redesign ? campus map + story cards (v0.21)

Player complaint: campus and Social Story stages feel **clamped together** (props/doors/NPCs overlapping; card scenes hard to read/tap).

### 21.1 Campus map (explore)
- Expand world to **2000?1300** with a larger empty **plaza ring** (spawn ~center).
- Keep 5 buildings; push them to clear corner/edge pads so walk corridors stay ? ~140px.
- Quest ? doors sit on **dedicated pads** beside paths ? not stacked on building doors, NPCs, or finds.
- Cap porch features at **2 readable props** per building (remove stacked gym/class clutter).
- Quiet Garden stays a west detour with rest stations spaced apart.
- Color paths + landmark roofs unchanged for orientation.

### 21.2 Story modules (3 quest cards)
Fire drill ? Cafeteria ? Classroom help ? same scripts; clearer **stage composition**:
- Hero stays **left safe lane**; interactive hotspot sits in a **clear mid/right focus pocket** (not over hero/NPC).
- Prop badge moves to **top-right** (not competing with hotspot bottom).
- Scene plates: fewer overlapping mid-ground props; one obvious focal object per visual.
- Larger hotspot hit target for touch playability.

### 21.3 Non-goals
No new quests, no fail states, no timers, no combat juice.

Checked against `DESIGN_RULES.md`; no violations (readability only).

## 22. One-click Start (v0.21.1)

Title screen shows a single large **Start** button under the brand that immediately `ENTER_EXPLORE` (saves name if filled). Hero pick / quest cards remain optional below ? not required to begin.

Checked against `DESIGN_RULES.md`; no violations.

## 23. External GLB buildings (v0.22)

Campus landmarks can swap from procedural meshes to GLB files via `config/assets3d.js`.

- **Main Hall** loads `assets/main.glb` asynchronously after procedural placeholder mounts
- On load failure, keep procedural (silent fallback)
- Fit/scale into campus footprint; `rotY` / `yOffset` tunable in config
- Hard budget in `ART_BIBLE.md` still applies ? decimate high-poly Meshy files before shipping

Checked against `DESIGN_RULES.md`; no violations.

## 24. Campus polish ? doors, court walk, paint (v0.22.1)

- Mission ? portals sit on each building facade (not mid-path)
- Gym is `walkable: true`; collision only on the small equipment shed so the basketball court is open
- Building fills use saturated pastels; GLB paint strips baked maps and adds a colored roof cap

Checked against `DESIGN_RULES.md`; no violations.

## 25. Recognizable school buildings (v0.23)

Replace suburban-house silhouettes with purpose-built, low-poly school landmarks.

- **Main Hall:** two-storey warm buff brick, dark slate roof, stone entrance surround, centered double doors and a small clock/sign.
- **Library:** one-storey red brick with broad blue-gray roof, tall reading windows and a visible `LIBRARY` sign.
- **Cafeteria:** tan brick/render with a muted terracotta roof, wide entrance canopy and dining-room windows.
- **Classrooms:** light cream render with muted green trim, repeated classroom windows and a covered walkway.
- **Gym:** realistic outdoor court in terracotta/orange surfacing with white lines, dark green fencing, gray poles and orange rims; it remains fully walkable.

Materials use grounded real-world hues rather than white or saturated fantasy paint. Mission-gold and colored paths remain the stronger wayfinding layer, so every building is recognizable without sacrificing calm readability.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

## 26. Real-object study photos + calm court group (v0.24)

Campus 3D props stay toy-clear. When a student **Studies** a find (or Looks at a teaching feature such as the vending machine), the Study Card can show a **real photograph of the object** next to Meaning / Why / Try / Feeling.

### 26.1 Photo supports
- Photo lives on the Study Card, never as a 3D billboard in the world.
- Caption uses Social Story voice: *This is a picture of a real school vending machine.* Then the existing study text explains function.
- Prefer object photos with **no faces**, no crowds, no emergency gore, no red fire-alarm close-ups. Practice bell uses a calm school bell, not a screaming siren.
- Sources: CC0 / public-domain Wikimedia stills in `src/assets/photos/` with credits in `src/assets/photos/README.md`. Schools may later swap in their own photos.
- **Comfort:** `realPhotos` defaults **on**. **Calm visuals** hides photos and keeps the yellow glyph. Unchecking Real photos does the same.

### 26.2 Features that teach
If a Look feature includes `study` + `photo` (vending machine, hoop), E opens the same Study Card pattern instead of only a toast. Finds counter still applies only to sparkle pickups.

### 26.3 Basketball group activity
Three calm classmate NPCs stand on the walkable court (small roam, no collision). Talk scripts teach **taking turns, watching first, and joining a group at the student's pace**. No scores, timers, or competitive fail. Coach Pat remains the adult nearby.

### 26.4 Full-subject photos (v0.28.1)
Study Card photographs — and any similar in-game photo wells (inspect, finds, two-photo cards) — must show the **entire picture**. No crop of heads, paws, or edges.

- Fit: `object-fit: contain` (letterbox / pillarbox OK). `cover` and `fill` are forbidden on photo wells.
- Letterbox color matches the card (cream / dark green already used). No white flash unless the card itself is white.
- The card may grow taller or scroll on small screens. Never shrink a photo into a short overflow-hidden box.
- Two-photo cards (Bauhinia × blakeana): both photos fully visible.
- Comfort: Calm visuals / Real photos off still hide photos and keep the yellow glyph.

3D court lines, grass, and other environment textures are not photo wells — do not change those UVs.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

## 27. Sports yards, Bauhinia tree, and animal study (v0.25)

Hong Kong-facing campus enrichment. Same Study Card + calm NPC pattern as §26. No new minigames, scores, or fail states.

### 27.1 Football and volleyball yards
Walkable outdoor pitches south of the plaza (classrooms → football → volleyball → basketball), each with:
- Distinct court materials (green football grass + goals; sand volleyball court + net)
- A Study feature that introduces the sport (turns, watching first, joining at the student's pace)
- Two classmate NPCs with short talk scripts
- A real ball photo on the Study Card

Football means **association football (soccer)**, the usual school game in Hong Kong — not American football.

### 27.2 Bauhinia × blakeana
A special Hong Kong orchid tree near the plaza. E opens a Study Card with **two photos** (whole tree + flower) and a calm fact: it is Hong Kong's floral emblem. Not a quest gate. Both photos follow §26.4 (full subject, no crop).

### 27.3 Animal friends
Dogs and cats keep wandering. E now opens a Study Card with a real photo when the animal has `study` data:
- Campus dog — a friendly companion
- Helper dog — a trained dog that supports a person (calm vest; no disaster imagery)
- Search dog — a trained helper that finds people who need support (calm vest; no wreckage or gore)
- Home cat — a quiet indoor/outdoor friend

Birds and ducks stay as short toasts. Photos hide under Calm visuals / Real photos off.

### 27.4 Extra campus details
A plaza fountain and a few extra lamps/benches keep the south yards readable. Scattered trees skip walkable pitches and the Bauhinia so landmarks stay clear.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

## 28. Match photos, more study spots, classroom camera (v0.26)

### 28.1 Sport Study Cards show a real match
Football, volleyball, and basketball Study Cards use a **real match photograph** (players in a game), preferring Asian / Hong Kong school or amateur play over a ball-only still. This is an intentional exception to the face-free object-photo preference in §26.1: the teaching point is *people taking turns in a group game*. Captions stay Social Story voice. No stadium crush, no gore, no fail-score juice.

### 28.2 Helper dog photo
The helper-dog card prefers a calm working dog: Hong Kong guide/service dog if a suitable Wikimedia still exists, otherwise a simple red-cross / red-vest helper (not tactical camo, not disaster wreckage, no children’s faces).

### 28.3 More campus Study Cards
Bookshelf, trophy case, picture book, duck, and garden cat each have their own photo + study text (same E → Study Card pattern). Birds stay toast-only.

### 28.4 Classroom approach camera
When walking toward the south classrooms, the follow camera sits south of the player and the tall classroom block can sit between the lens and the front doors.

**Player-friendly follow stays a 3/4 high-angle** (same offset campus-wide: slightly behind and above). Walking south (S) must **not** tilt into a vertical top-down view — that hides facing, paths, and hoop/door silhouettes.

Doors stay readable by **fading non-walkable building meshes** that sit between camera and player (or that contain the camera). Walkable sports yards stay solid and open.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

## 29. Traditional Chinese game content (v0.27)

Chrome UI already toggles `en` / `zh-TW`. Game copy (Study Cards, prompts, NPC talk, quest sentences) must use the **same locale**.

- Locale is stored in `localStorage` (`storypath-locale`) so a switch **stays** after refresh.
- English remains the source strings in `campus.js` / `scenarios.js`. Traditional Chinese lives in `translations-game.js` overlays.
- Social Story voice in Chinese: first/third person (我 / {hero}), no commanding 你.
- HUD, Study Cards, quests, and schedule chips follow the toggle.
- Dialogue choice buttons use the same overlays (`localizeChoiceLabel`) as NPC talk; the live HUD must redraw labels on locale change, not keep English campus.js strings.
- 3D schedule board signature includes locale so switching language repaints the board.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

## 30. Campus refine: ice cream van, football goals, perimeter fence (v0.29)

Always-parked landmark plus two layout fixes. Same Study Card + vendor NPC pattern as volleyball / Bauhinia. **Not a 4th quest.** No scores, timers, or fail states.

### 30.1 School ice cream van / 校園雪糕車

A red-white-blue boxy vintage van is **always parked** on a small asphalt pad east of the plaza, toward the cafeteria, around `(1380, 520)`. Long axis along X (east–west). Serving hatch faces **west** toward the plaza.

This is a teaching landmark, not a mission door and not a sparkle Find. E on the van feature (`feat-softee`) opens a Study Card. A vendor NPC (`npc-softee`) stands at the hatch with short talk (queue, wait, thank you, free treat day). Choices use existing `localizeChoiceLabel`.

**Study Card (school-event reasons, not a shop loop):**
- **Meaning:** A red-white-blue van visits some Hong Kong schools. Staff serve a free ice cream on a special day. Study text may note that Hong Kong students often call this kind of van **富豪雪糕**.
- **Why:** Schools sometimes rent a van to cheer students before public exams, celebrate term-end, reward punctuality or progress, or as a PTA treat.
- **Try:** I can wait in line, choose one flavour, say thank you, or stand aside if the queue feels busy.
- **Feeling:** A treat day can feel exciting and loud. Waiting is okay. There is no test here.

**Brand (visual homage only):**
- Boxy vintage van, red / white / blue.
- No Mister Softee or Mobile Softee logos.
- No trademark crown (a small toy roof swirl cone is an icon, not a crown).
- No slogan 每日新鮮為你製造.

**3D:** procedural primitives only (no downloaded GLB). Chassis, four dark wheels, white cabin + serving body, red front bumper / lower nose, blue roof stripe, small cream-and-brown swirl cone on the roof. CanvasTexture sides: **雪糕** / `ICE CREAM` in calm navy with red-white-blue stripes. Serving window + small shelf on the west (plaza) face. Parking pad: asphalt + white stop line. Player walks around the van (obstacle AABB matches the footprint). `feat-softee` does not spawn a generic purple cube.

**Sensory:** no looping Blue Danube or jingle. Prefer **silent**. Optional one-shot chime only if comfort sound is on — this ship stays silent.

**Photo:** CC0 / public-domain cone or generic van still on the Study Card (never a 3D billboard). Do not scrape Mobile Softee brand photos.

### 30.2 Football goals

On each football pitch, nets must sit **on the pitch** (face inward). West goal `faceSign` is `1`; east goal `faceSign` is `-1` (swapped from the earlier outward setup). If a net still hangs outside, rotate that goal group `Math.PI` on Y. Both goals face inward.

### 30.3 Perimeter fence

A dark-green school fence (`#365B45` / `#2F4F3E` posts, lighter mesh, height about 28–36) runs around the **2000×1300 campus perimeter only** — not around individual pitches. Inset about 12–20 so it lines up with the 30px walk clamp: the player cannot walk through the fence visually. Spawn stays inside; no required gate. Optional simple gate posts near the van parking pad (NE drive-in) so the van looks arrived.

### 30.4 Design-rules check

- **Affordances:** A parked van with a hatch reads as “look / talk,” matching E → Study Card + NPC (same as volleyball / Bauhinia). Not a shop, not a fourth ★ quest.
- **Combinatorial:** Reuses Study Card, NPC talk, locale overlays, and walk obstacles. No new minigame.
- **Goal hierarchy:** Short = look at the van or talk; mid = finish existing quests; long unchanged. Landmark does not compete with mission doors.
- **Anti-degenerate / agency:** No score, no limited stock, no fail. Waiting, choosing a flavour in talk, thanking, or standing aside are equal valid plans.
- **Slogan-only:** Concrete actions (wait, thank you, stand aside) and visible van / fence / inward nets — not a jingle or brand slogan.
- **PEGI 7:** Food treat, calm queue language, no mascot scare, no trademark parody that could confuse.
- **Sensory:** Silent by default; no looping tune.

Checked against `DESIGN_RULES.md`; no design-rule violations found.

### 30.5 Two photos, larger van, yellow explore marker (v0.29.1)

Same landmark as §30.1. Not a 4th quest. Not a collectible Find.

**Study Card — one CC0 cone photo (public release):**
- Photo: `assets/photos/ice-cream.jpg` — cone still. Caption stays first-person / descriptive (I / the van / staff).
- A second user van still was withdrawn: it showed Mobile Softee / Ford branding and is not safe to post publicly. The 3D van stays a generic procedural homage (no brand logos).
- zh-TW captions live in `translations-game.js` `entities['feat-softee']`. Voice: 我 / {hero}, no commanding 你.

**Larger 3D van:**
- Uniform scale **1.8×** the v0.29 mesh (`softeeVan.scale`). World footprint about **158 × 65** (`w` / `d`) so it reads as a real vehicle from the 3/4 camera.
- Parking pad and obstacle AABB grow with the footprint. West hatch stays walkable (obstacle inset from the west face). Interact point `feat-softee` sits just west of the hatch. `feat-softee` still skips the generic purple cube.
- Vendor NPC stays at the hatch.

**Yellow explore marker:**
- Campus Finds use a yellow sparkle orb (`#FFE08A`). Distant hint dots are also yellow. The dedicated van used to skip the cube, so the hatch was easy to miss.
- `feat-softee.exploreMarker: true` spawns a **persistent** small yellow sphere + ground disc at the Look / Study interact point (same colour as pickup sparkles). It is **not** a collectible: Study stays re-openable; the marker does not despawn.
- Feature glow pad under the hatch uses the same yellow so the van matches other explore spots. Mid-range yellow hint dots still apply through the shared feature hint path.

### 30.6 Design-rules check (v0.29.1)

- **Affordances:** A bigger parked van plus a yellow hatch dot reads as “walk here and Look,” matching volleyball / Bauhinia / Finds colour language without turning the van into a Find grind.
- **Combinatorial:** Reuses Study Card, locale overlays, obstacle AABB, and pickup-yellow materials. No new minigame.
- **Goal hierarchy:** Short = notice the yellow dot, Look, or talk; mid/long unchanged.
- **Anti-degenerate / agency:** Marker does not score or consume. Waiting, thanking, or standing aside stay equal plans.
- **Slogan-only:** Concrete: a CC0 cone photo, a larger walk-around mesh, a visible yellow interact point.
- **PEGI 7 / sensory:** Same silent treat-day landmark. No branded van photograph.

Checked against `DESIGN_RULES.md`; no design-rule violations found.
