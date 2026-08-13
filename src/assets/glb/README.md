# 3D building assets — attribution

## Active pack (wired in `config/assets3d.js`)

**Kenney — City Kit (Suburban) 2.0**  
- License: **CC0 1.0** (public domain; attribution optional, appreciated)  
- Source: https://kenney.nl/assets/city-kit-suburban  
- Also mirrored: https://opengameart.org/content/city-kit-suburban  
- Files in `src/assets/glb/building_*.glb` (renamed copies of `building-type-*.glb`)

## Other free options (not wired; download yourself)

| Asset | License | Notes | Link |
|-------|---------|-------|------|
| Poly Pizza Schoolhouse | CC BY 3.0 | Needs attribution | https://poly.pizza/m/5uBxCBp0os0 |
| Sketchfab Low Poly School (~4.3k tris) | CC BY | Needs attribution + account | https://sketchfab.com/3d-models/low-poly-school-building-c78ace4136f341e883ba8cdd48375068 |
| OpenGameArt Moscow school | CC0 | Realistic/Soviet look — less StoryPath calm | https://opengameart.org/content/school-from-moscow-lowpoly-building |
| Your Meshy `assets/main.glb` | your gen | Keep as optional hall override after decimate ≤20k | local |

## How to swap hall back to Meshy

In `src/config/assets3d.js` set:

```js
hall: { url: 'assets/main.glb', fitPadding: 0.92, rotY: 0, yOffset: 0 }
```
