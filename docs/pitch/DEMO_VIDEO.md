# StoryPath — 2-minute demo video

**Goal:** Prove it is a real, calm school game — not a slide mockup. Show campus agency, one Social Story choice, and that “wrong” does not exist.

**Length:** 1:50–2:00. Hard cut at 2:00.  
**Aspect:** 16:9, 1080p. Game window filled; no desktop clutter.  
**Audio:** Soft game SFX OK if not muted; **your voiceover** is optional. If you VO, keep it slower than usual. If silent, use **large captions** (3–6 words per card).

**Build to record:** latest `npm run build` + `npm start`, or your **production play URL**. English first; cut in 2 seconds of 繁中 at the end if you can.

---

## What this video must prove (judges)

| Beat | Proof |
|------|--------|
| It’s a game | Walking a 3D campus, not a website |
| It’s for school | Recognizable buildings + a Hong Kong landmark (van or Bauhinia) |
| It’s Social Story | One sentence at a time + Helpful / Another try |
| It’s kind | Alternate choice → repair, **or** quest clear with stars and no fail |
| Adults exist | 2–3s educator log |
| It’s shippable | Browser URL / title brand at start and end |

If a shot does not serve one of those, cut it.

---

## Recommended route (one continuous take + light cuts)

Practice the walk **twice** before recording. Click through typewriter (first click = full line, second = Next) so you do not stall.

### 0:00–0:08 · Open

- **Picture:** Title screen (`Start` in frame). Optional 4-word caption: *Calm school quests.*
- **Do:** Do **not** scroll the whole menu. Fill the name field with a short name (e.g. `Alex`) if you can do it in 2s, or skip.
- **Click:** **Start** (one-click into campus).
- **VO (optional):** “StoryPath. A Social Story you can play.”

### 0:08–0:28 · Campus is real

- **Picture:** Plaza center. Pan by walking (WASD or click-to-walk), not by spinning the camera wildly.
- **Show:** Colored paths, at least three buildings, player avatar.
- **Caption:** *Walk the school.*
- **Avoid:** Getting stuck on collision, climbing into a fence, or a blank WebGL hitch. If WebGL fails, **do not ship that take.**

### 0:28–0:48 · Talk or Study (pick one, not both)

**Pick A (recommended for HK judges): Ice-cream van**  
Walk to the red-white-blue van (east of plaza, yellow marker at the hatch).  
Press **E** → Study Card with **two photos**. Scroll once so both photos are seen. Close.

**Pick B: NPC talk**  
Walk to a teacher or vendor until `E · Talk · …` appears. Press E. Click one opener. Advance 1–2 beats. **Bye**.

**Caption:** *Look and learn — no score.*  
**Do not:** start a long familiarity grind or open Comfort in this window.

### 0:48–0:58 · Enter a quest

- Walk to the **Fire drill** glowing ★ door (Main Hall / drill-related facade).  
- Prompt should read Enter / quest. Press **E**.  
- Let the short quest title card play (≥0.5s — do not skip so hard it looks like a bug).  
- **Caption:** *When there is a fire drill.*

### 0:58–1:38 · The Social Story (the heart)

Stay on **Fire drill**. This is the only place you may feel “slow” — that is the product.

1. Let **one** full sentence type out (proof it is paced). Then click-to-complete the rest.  
2. If a **glowing hotspot** appears, tap it, then Next.  
3. **Hold on the choice screen for ~4 seconds.** Both buttons must be readable:  
   - Helpful: headphones + walk with the class  
   - Another try: cover ears, stay in seat  
4. Click **Another try** (this is the demo’s thesis).  
5. Click through the desk beat + **repair** (teacher: walk together) + conclusion.

**Caption on choice:** *Not correct or wrong.*  
**Caption on repair:** *Repair, not fail.*

**If you are over time:** skip hotspot exploration; still **must** show the two buttons and the repair.

**Do not** pick Helpful plan in the recorded take unless repair is shown in a second cutaway. Helpful-only looks like a linear book.

### 1:38–1:50 · Clear + adult view

- **Quest clear** star row — hold 2s.  
- **Back to campus** *or* jump to title.  
- Open **Educator** (hold the title button). Show “data stays in this browser” + the fire-drill session with the alternate choice. Hold 3s.

**Caption:** *Teachers see the path. It stays on this device.*

### 1:50–2:00 · End card

- Cut to title **or** a still of plaza.  
- On-screen text (big):  
  **StoryPath**  
  Calm School Quests  
  *Play in the browser*  
  `[your URL]`  
- Tiny: Agent Creativity Hackathon · CodeBuddy (Tencent) · educational demo  
- Optional last 1s: click **繁中** so the brand reads 故事旅程.

---

## Caption / VO script (if you add voice)

Keep under ~90 words. Do not narrate every click.

> School days include loud, sudden moments. StoryPath lets a student walk a calm campus, then practice one Social Story at a time.  
> Choices are plans, not tests. If another try feels safer, the story repairs — a teacher walks with you. There is no game over.  
> Teachers can review what was explored. Nothing is uploaded.  
> StoryPath: calm school quests, in English and Chinese.

---

## Edit list (if you cut, not one-take)

| Shot | Duration | B-roll |
|------|----------|--------|
| A Title + Start | 6s | — |
| B Plaza wide | 10s | Walk, no HUD speech |
| C Van or Bauhinia Study Card | 12s | Photos fully visible (letterbox OK) |
| D E-prompt close-up | 4s | `E · Talk` or `E · Enter` |
| E Choice buttons | 6s | Full-width Helpful / Another try |
| F Repair sentence | 8s | Teacher + student; no red UI |
| G Stars | 4s | Quest clear |
| H Educator log | 5s | Local-only sentence visible |
| I End card | 5s | URL |

Jump cuts between B→C→E are fine. **Do not** add whoosh SFX, health bars, or meme music. Soft piano / no music is better than a TikTok bed.

---

## What **not** to include

- Test runner, VS Code, or agent chat (save that for Q&A if judges ask how it was built)  
- A fail to load WebGL / purple missing meshes  
- Combat, jump scares, looping ice-cream jingle (the van is silent on purpose)  
- Faces of real students you do not have permission to film  
- A fourth “quest” at the van — it is a landmark, not a mission  
- More than one full quest (cafeteria + classwork will blow the limit)

---

## Recording checklist

- [ ] 1920×1080 game window, browser UI hidden (F11)  
- [ ] Comfort: **Reduce motion off** for a lively campus; **Mute off** only if SFX stay quiet  
- [ ] Fresh session so educator log shows the take you just played  
- [ ] Practice the fire-drill **Another try** path once (you must know when Next unlocks)  
- [ ] If hotspot blocks Next, tap the glow first  
- [ ] Export H.264 mp4, ≤ 50 MB if the hackathon portal is picky  
- [ ] Watch once **without sound** — captions must still make the thesis obvious  

---

## If you only have 60 seconds (backup cut)

0:00 Title + Start  
0:08 Plaza walk  
0:20 Choice screen (4s hold) + click Another try  
0:40 Repair + stars  
0:52 Educator one-liner + URL  

Ship the 2-minute version if you can; this is the emergency edit.
