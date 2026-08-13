# StoryPath — Art Bible (Style & Budgets)

Calm school adventure for autistic students. PEGI 7. Predictable over flashy.

Treat this file as **source code**. If an AI/Blender export fails the budget table, it does **not** enter `public/assets/glb/` (or `src/`). No exceptions.

---

## 0.1 Style Bible

### Mood
Soft morning campus. Friendly, structured, readable. No fail screens, no sudden shocks.

### Palette

| Role | Hex | Use |
|------|-----|-----|
| Ink | `#2A4A42` | outlines, text |
| Sky | `#B8DFF5` | soft blue (avoid pure white / neon) |
| Grass | `#7BC97F` / `#5FCB6A` | ground / bounce |
| Paper | `#FFF8EC` | UI only; avoid as a full building wall |
| Gold | `#FFE08A` | missions, pickups |
| Guide · Library | `#7DD3FC` | floor wayfinding |
| Guide · Cafeteria | `#FDE68A` | floor wayfinding |
| Accent teal | `#3D7C74` | hall / UI |

### Building language (campus landmarks)

| Building | Real-world material language | Wall / roof | Path color |
|----------|------------------------------|-------------|------------|
| Main Hall | Buff brick, stone civic entrance, clock tower | `#C8A978` / slate `#4B5563` | gold/tan `#E8C47A` |
| Library | Red brick, tall reading windows, broad gable | `#A85D4A` / blue-gray `#64748B` | `#7DD3FC` |
| Cafeteria | Tan brick/render, entrance canopy, patio | `#D2B48C` / terracotta `#A94F2D` | `#FDE68A` |
| Classrooms | Cream render, green trim, covered walkway | `#D8D0B8` / `#4F6B50` | `#86EFAC` |
| Gym | Terracotta court, white lines, gray steel and red-brick shed | `#B65F3A` / `#4B5563` | `#FB923C` |

### Characters & props
- Chunky, soft-edged silhouettes; big readable heads OK
- Clothing ≤ 3 colors; props toy-clear, not hyper-real
- Export **GLB**, Y-up, feet/base on origin, **1 unit = 1 m**

### 3D explore
- Soft pastel lighting; **soft / low-opacity shadows**
- **No** screen shake, camera bob, chromatic aberration, motion blur, or DOF
- Bloom later: **pickup/door glow only**, never full-frame dazzle
- Camera: rigid high-angle follow; fixed offset; no snap cuts
- Wayfinding: colored floor guides (see palette)
- Always offer **Mute** + motion / calm sensory profiles

### Forbidden
Purple neon cyberpunk, strobing, harsh pure white flood, horror, weapons, score-pressure UI in explore, photoreal clutter, floating text on meshes.

### Sensory defaults
Prefer **motion: reduced**, clear mute path for sound. Full motion is optional polish.

---

## 0.2 Budgets (hard gate)

Check on [gltf.report](https://gltf.report) before commit. Over budget = reject.

| Asset | Tris max | Materials max | Texture max | Notes |
|-------|----------|---------------|-------------|--------|
| Hero | 15–25k | ≤3 | 512–2K | height ~1.5–1.7 m; feet @ origin |
| NPC | ≤18k | ≤3 | ≤1K | |
| Prop / pickup | 1–5k | ≤2 | ≤512 | |
| Building (landmark) | 8–20k | ≤3 | ≤1K | base on ground; pivot at ground center |
| Building trim / LOD | ≤5k | ≤2 | ≤512 | |
| PostFX | — | — | — | SSAO small radius; bloom threshold ≥0.9; pickups/doors only; off when Comfort reduce/calm |

### Pipeline order (do not reverse)
1. AI blockout (Meshy / Tripo / etc.)
2. Blender: scale → Apply Scale/Rot → base on Z=0
3. **Decimate / retopo to budget BEFORE UV**
4. Smart UV + ≤3 clean materials
5. Export glTF Binary (.glb), +Y Up, Selected Objects
6. gltf.report QA → only then copy to `public/assets/glb/`

### Naming
`building_hall.glb` · `building_library.glb` · `building_cafeteria.glb` · `building_classrooms.glb` · `building_gym.glb`
