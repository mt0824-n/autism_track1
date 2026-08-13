# StoryPath

Calm school Social Story quests for autistic students. Agent Creativity Hackathon / CodeBuddy (Tencent). Browser game: walk a 3D campus, talk, study, then play short quests with repair paths — not fail screens.

## Play locally

```bash
npm install
npm run build
npm start
```

Open http://127.0.0.1:3000/  
Or after build, host the `public/` folder on any static HTTPS server (GitHub Pages, Netlify, Cloudflare Pages, a school server, etc.). Three.js campus explore needs HTTPS or localhost — not `file:///`.

```bash
npm test
```

Design: [`DESIGN.md`](DESIGN.md) · [`GDD.md`](GDD.md) · pitch: [`docs/pitch/`](docs/pitch/)

## Deploy (any static host)

The ship folder is **`public/`** after `npm run build`.

1. `npm install`
2. `npm run build`
3. Upload / publish the contents of `public/` (or set the host’s publish directory to `public`)

No Vercel project is required. Keep `index.html` at the root of whatever you publish so `/vendor/three.module.min.js` resolves.

## Architecture

```
User Input → store.dispatch(type, payload)
           → logged in store.history
           → handler mutates store.state
           → subscribers notified → UI updates
```

| Kind | How | Logged? |
|------|-----|---------|
| Discrete events | `store.dispatch()` | Yes |
| Continuous simulation | `system.update(state, dt)` | No |

Rules: [`AGENTS.md`](AGENTS.md) · [`ARCHITECTURE.md`](ARCHITECTURE.md) · [`DESIGN_RULES.md`](DESIGN_RULES.md). Do not edit `src/store/store.js`. No `Math.random()` — use `store.prng`.

## License

MIT
