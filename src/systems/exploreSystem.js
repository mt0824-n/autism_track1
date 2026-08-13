;(function() {
    'use strict'

    // Continuous input (not store history) — read each tick
    window.exploreInput = {
        up: false,
        down: false,
        left: false,
        right: false,
        target: null
    }

    var COOLDOWN_SEC = 1.5
    var LOOK_TOAST_SEC = 4

    function t(key, fallback) {
        if (window.i18n && window.i18n.t) return window.i18n.t(key)
        return fallback || key
    }

    function locEntity(entity) {
        return window.i18n && window.i18n.localizeEntity
            ? window.i18n.localizeEntity(entity)
            : entity
    }

    function locNpcName(npc) {
        if (!npc) return t('friendWord', 'friend')
        if (window.i18n && window.i18n.localizeNpcName) {
            return window.i18n.localizeNpcName(npc) || t('friendWord', 'friend')
        }
        return npc.name || t('friendWord', 'friend')
    }

    function modes() {
        return (window.appSystem && appSystem.MODES) || {
            EXPLORE: 'EXPLORE',
            DIALOGUE: 'DIALOGUE',
            STUDY_CARD: 'STUDY_CARD',
            REST_STATION: 'REST_STATION',
            LOOK_TOAST: 'LOOK_TOAST',
            QUEST: 'QUEST',
            MENU: 'MENU'
        }
    }

    function setMode(state, mode) {
        if (window.appSystem && appSystem.applyGameMode) {
            appSystem.applyGameMode(state, mode)
        } else if (state.app) {
            state.app.gameMode = mode
            state.app.screen = mode === 'QUEST' ? 'play' : 'explore'
        }
    }

    function emptyExplore() {
        var spawn = (config.campus && config.campus.spawn) || { x: 400, y: 400 }
        return {
            x: spawn.x,
            y: spawn.y,
            facing: 'down',
            vx: 0,
            vy: 0,
            nearId: null,
            nearKind: null,
            nearLabel: '',
            nearAction: '',
            nearObject: '',
            nearX: 0,
            nearY: 0,
            nearStationId: null,
            hints: [],
            walkTarget: null,
            toast: '',
            toastT: 0,
            // Per-interactable cooldown timers (seconds remaining)
            coolDowns: {},
            // Round-robin which script each NPC uses next visit
            npcScriptIndex: {},
            // Soft familiarity 0..5 per NPC (DESIGN §20)
            npcFamiliarity: {},
            // Dialogue payload while GameMode=DIALOGUE (scripted conversation)
            dialogueNpcId: null,
            dialogueName: '',
            dialogueLine: '',
            dialogueBeats: [],
            dialogueBeatIndex: 0,
            dialogueIsLast: false,
            dialogueIdleT: 0,
            dialogueScriptId: '',
            found: {},
            foundCount: 0,
            inspectId: null,
            studyTab: 'meaning',
            surpriseT: 0,
            // Ambient animals (runtime positions; seeded from config)
            animals: {},
            // Saved when entering QUEST so campus resumes in place
            resume: null,
            pendingMission: null,
            // UX: confirm flash + tutorial
            confirmMsg: '',
            confirmT: 0,
            tutorialStep: 0,
            tutorialDone: true,
            tutorialHighlight: '',
            // Dialogue opener / mid-tree choices
            dialoguePhase: '',
            dialogueChoices: []
        }
    }

    var FAM_CAP = 5

    function famOf(ex, npcId) {
        if (!ex.npcFamiliarity) ex.npcFamiliarity = {}
        var n = ex.npcFamiliarity[npcId]
        return typeof n === 'number' ? n : 0
    }

    function scriptMinFam(script) {
        return script && typeof script.minFamiliarity === 'number'
            ? script.minFamiliarity
            : 0
    }

    function choiceMinFam(choice) {
        return choice && typeof choice.minFamiliarity === 'number'
            ? choice.minFamiliarity
            : 0
    }

    function filterChoices(choices, fam, npc) {
        var out = []
        if (!choices) return out
        for (var i = 0; i < choices.length; i++) {
            var c = choices[i]
            if (!c) continue
            if (choiceMinFam(c) > fam) continue
            if (c.scriptId && npc) {
                var target = findScriptById(npc, c.scriptId)
                if (target && scriptMinFam(target) > fam) continue
            }
            out.push(c)
        }
        return out
    }

    function countEligibleScripts(npc, fam) {
        var scripts = npc && npc.scripts
        if (!scripts || !scripts.length) return 0
        var n = 0
        for (var i = 0; i < scripts.length; i++) {
            if (scriptMinFam(scripts[i]) <= fam) n++
        }
        return n
    }

    function findScriptById(npc, scriptId) {
        if (!npc || !npc.scripts || !scriptId) return null
        for (var i = 0; i < npc.scripts.length; i++) {
            if (npc.scripts[i].id === scriptId) return npc.scripts[i]
        }
        return null
    }

    function setConfirm(ex, msg) {
        ex.confirmMsg = msg || ''
        ex.confirmT = msg ? 1.6 : 0
    }

    function advanceTutorial(ex, stepDone) {
        if (ex.tutorialDone || !ex.tutorialStep) return
        if (ex.tutorialStep === stepDone) {
            ex.tutorialStep += 1
            if (ex.tutorialStep === 2) ex.tutorialHighlight = 'interact'
            else if (ex.tutorialStep === 3) ex.tutorialHighlight = 'path'
            else if (ex.tutorialStep > 3) {
                ex.tutorialStep = 0
                ex.tutorialDone = true
                ex.tutorialHighlight = ''
                if (config.saveTutorialDone) config.saveTutorialDone(true)
            }
        }
    }

    function dist(ax, ay, bx, by) {
        var dx = ax - bx
        var dy = ay - by
        return Math.sqrt(dx * dx + dy * dy)
    }

    /** Segment vs axis-aligned rect (campus buildings) for prompt LOS. */
    function segHitsRect(ax, ay, bx, by, rx, ry, rw, rh) {
        // Liang-Barsky style quick reject via slab
        var dx = bx - ax
        var dy = by - ay
        var t0 = 0
        var t1 = 1
        function clip(p, q) {
            if (p === 0) return q >= 0
            var r = q / p
            if (p < 0) {
                if (r > t1) return false
                if (r > t0) t0 = r
            } else {
                if (r < t0) return false
                if (r < t1) t1 = r
            }
            return true
        }
        return (
            clip(-dx, ax - rx) &&
            clip(dx, rx + rw - ax) &&
            clip(-dy, ay - ry) &&
            clip(dy, ry + rh - ay) &&
            t0 <= t1
        )
    }

    function hasLineOfSight(ax, ay, bx, by) {
        var dx0 = bx - ax
        var dy0 = by - ay
        // Standing on / inside the interactable — never cull (avoids false blocks
        // when a station sits near a building footprint).
        if (dx0 * dx0 + dy0 * dy0 < 64) return true
        var buildings = config.campus.buildings || []
        for (var i = 0; i < buildings.length; i++) {
            var b = buildings[i]
            // Open pads (e.g. basketball court) must not block interact LOS
            if (b.walkable) continue
            // Shrink building slightly so standing at a door still sees it
            var pad = 12
            if (
                segHitsRect(
                    ax,
                    ay,
                    bx,
                    by,
                    b.x + pad,
                    b.y + pad,
                    Math.max(8, b.w - pad * 2),
                    Math.max(8, b.h - pad * 2)
                )
            ) {
                return false
            }
        }
        return true
    }

    function tryMove(state, nx, ny) {
        var r = 20
        if (nx < 30) nx = 30
        if (ny < 30) ny = 30
        if (nx > config.campus.width - 30) nx = config.campus.width - 30
        if (ny > config.campus.height - 30) ny = config.campus.height - 30
        if (!config.campusSolidAt(nx, state.explore.y, r)) state.explore.x = nx
        if (!config.campusSolidAt(state.explore.x, ny, r)) state.explore.y = ny
    }

    function promptFor(kind, entity) {
        var locEnt =
            window.i18n && window.i18n.localizeEntity
                ? window.i18n.localizeEntity(entity)
                : entity
        var verb = function(en) {
            return window.i18n && window.i18n.verb ? window.i18n.verb(en) : en
        }
        if (kind === 'npc') {
            var npcName =
                window.i18n && window.i18n.localizeNpcName
                    ? window.i18n.localizeNpcName(entity)
                    : entity.name
            var talkLabel =
                window.i18n && window.i18n.isZh && window.i18n.isZh()
                    ? verb('Talk') + ' · ' + npcName
                    : 'Talk to ' + npcName
            return {
                action: verb('Talk'),
                object: npcName,
                label: talkLabel
            }
        }
        if (kind === 'pickup') {
            return {
                action: verb('Study'),
                object: locEnt.label,
                label: verb('Study') + ' · ' + locEnt.label
            }
        }
        if (kind === 'station') {
            return {
                action: verb('Rest'),
                object: locEnt.label || entity.label,
                label: verb('Rest') + ' · ' + (locEnt.label || entity.label)
            }
        }
        if (kind === 'door') {
            if (entity.kind === 'mission') {
                return {
                    action: verb('Enter'),
                    object: locEnt.label,
                    label: verb('Enter') + ' · ' + locEnt.label
                }
            }
            return {
                action: verb('Look'),
                object: locEnt.label,
                label: verb('Look') + ' · ' + locEnt.label
            }
        }
        if (kind === 'feature') {
            var featActEn = entity.study ? 'Study' : entity.verb || 'Look'
            var featAct = entity.study
                ? verb('Study')
                : locEnt.verb || verb(featActEn)
            return {
                action: featAct,
                object: locEnt.label,
                label: featAct + ' · ' + locEnt.label
            }
        }
        if (kind === 'animal') {
            if (entity.study) {
                var studyName =
                    locEnt.label ||
                    entity.label ||
                    t('animalFriend', 'Animal friend')
                return {
                    action: verb('Study'),
                    object: studyName,
                    label: verb('Study') + ' · ' + studyName
                }
            }
            var petEn =
                entity.kind === 'dog' || entity.kind === 'cat' ? 'Pet' : 'Look'
            var nameKey =
                entity.kind === 'dog'
                    ? 'animalDog'
                    : entity.kind === 'cat'
                      ? 'animalCat'
                      : entity.kind === 'duck'
                        ? 'animalDuck'
                        : 'animalBird'
            var name =
                window.i18n && window.i18n.t
                    ? window.i18n.t(nameKey)
                    : entity.kind
            return {
                action: verb(petEn),
                object: name,
                label: verb(petEn) + ' · ' + name
            }
        }
        return { action: verb('Interact'), object: '', label: verb('Interact') }
    }

    function isCooling(ex, id) {
        return !!(ex.coolDowns && ex.coolDowns[id] && ex.coolDowns[id] > 0)
    }

    function startCooldown(ex, id) {
        if (!ex.coolDowns) ex.coolDowns = {}
        ex.coolDowns[id] = COOLDOWN_SEC
    }

    function tickCooldowns(ex, dt) {
        if (!ex.coolDowns) return
        for (var k in ex.coolDowns) {
            if (!ex.coolDowns.hasOwnProperty(k)) continue
            if (ex.coolDowns[k] > 0) {
                ex.coolDowns[k] = Math.max(0, ex.coolDowns[k] - dt)
            }
        }
    }

    function clearPrompt(ex) {
        ex.nearId = null
        ex.nearKind = null
        ex.nearLabel = ''
        ex.nearAction = ''
        ex.nearObject = ''
        ex.nearX = 0
        ex.nearY = 0
        ex.hints = []
    }

    function refreshNear(state) {
        var ex = state.explore
        // Spec: prompts only while EXPLORE (second safeguard beyond movement freeze)
        if (!window.appSystem || !appSystem.canPromptExplore(state)) {
            clearPrompt(ex)
            return
        }

        var activateR = config.campus.interactRadius || 78
        var hintR = config.campus.indicatorRadius || 240
        var candidates = []
        var i

        var doors = config.campus.doors
        for (i = 0; i < doors.length; i++) {
            var d = doors[i]
            var dx = d.x + d.w / 2
            var dy = d.y + d.h / 2
            candidates.push({
                id: d.id,
                kind: 'door',
                x: dx,
                y: dy,
                entity: d,
                d: dist(ex.x, ex.y, dx, dy)
            })
        }
        var npcs = config.campus.npcs
        for (i = 0; i < npcs.length; i++) {
            var n = npcs[i]
            candidates.push({
                id: n.id,
                kind: 'npc',
                x: n.x,
                y: n.y,
                entity: n,
                d: dist(ex.x, ex.y, n.x, n.y)
            })
        }
        var picks = config.campus.pickups
        for (i = 0; i < picks.length; i++) {
            var p = picks[i]
            // Studied finds stay in world (dimmed) and remain re-openable
            candidates.push({
                id: p.id,
                kind: 'pickup',
                x: p.x,
                y: p.y,
                entity: p,
                d: dist(ex.x, ex.y, p.x, p.y),
                studied: !!ex.found[p.id]
            })
        }
        var stations = config.campus.sensoryStations || []
        ex.nearStationId = null
        for (i = 0; i < stations.length; i++) {
            var st = stations[i]
            var sd = dist(ex.x, ex.y, st.x, st.y)
            if (sd < 55) ex.nearStationId = st.id
            candidates.push({
                id: st.id,
                kind: 'station',
                x: st.x,
                y: st.y,
                entity: st,
                d: sd
            })
        }
        var features = config.campus.features || []
        for (i = 0; i < features.length; i++) {
            var ft = features[i]
            candidates.push({
                id: ft.id,
                kind: 'feature',
                x: ft.x,
                y: ft.y,
                entity: ft,
                d: dist(ex.x, ex.y, ft.x, ft.y)
            })
        }
        var animalCfg = config.campus.animals || []
        for (i = 0; i < animalCfg.length; i++) {
            var ac = animalCfg[i]
            var live = ex.animals && ex.animals[ac.id]
            var ax = live ? live.x : ac.x
            var ay = live ? live.y : ac.y
            candidates.push({
                id: ac.id,
                kind: 'animal',
                x: ax,
                y: ay,
                entity: ac,
                d: dist(ex.x, ex.y, ax, ay)
            })
        }

        var best = null
        var bestD = activateR
        var hints = []
        for (i = 0; i < candidates.length; i++) {
            var c = candidates[i]
            if (isCooling(ex, c.id)) continue
            if (!hasLineOfSight(ex.x, ex.y, c.x, c.y)) continue
            if (c.d < bestD) {
                bestD = c.d
                best = c
            }
            if (c.d >= activateR && c.d < hintR) {
                hints.push({
                    id: c.id,
                    kind: c.kind,
                    x: c.x,
                    y: c.y,
                    d: Math.round(c.d)
                })
            }
        }
        hints.sort(function(a, b) {
            return a.d - b.d
        })
        if (hints.length > 8) hints = hints.slice(0, 8)
        ex.hints = hints

        if (best) {
            var pr = promptFor(best.kind, best.entity)
            ex.nearId = best.id
            ex.nearKind = best.kind
            ex.nearLabel = pr.label
            ex.nearAction = pr.action
            ex.nearObject = pr.object
            ex.nearX = best.x
            ex.nearY = best.y
        } else {
            clearPrompt(ex)
        }
    }

    function findStation(id) {
        var stations = config.campus.sensoryStations || []
        for (var i = 0; i < stations.length; i++) {
            if (stations[i].id === id) return stations[i]
        }
        return null
    }

    function findDoor(id) {
        var doors = config.campus.doors
        for (var i = 0; i < doors.length; i++) {
            if (doors[i].id === id) return doors[i]
        }
        return null
    }

    function findNpc(id) {
        var npcs = config.campus.npcs
        for (var i = 0; i < npcs.length; i++) {
            if (npcs[i].id === id) return npcs[i]
        }
        return null
    }

    function findPickup(id) {
        var picks = config.campus.pickups
        for (var i = 0; i < picks.length; i++) {
            if (picks[i].id === id) return picks[i]
        }
        return null
    }

    function findFeature(id) {
        var list = config.campus.features || []
        for (var i = 0; i < list.length; i++) {
            if (list[i].id === id) return list[i]
        }
        return null
    }

    function findAnimalCfg(id) {
        var list = config.campus.animals || []
        for (var i = 0; i < list.length; i++) {
            if (list[i].id === id) return list[i]
        }
        return null
    }

    function ensureAnimals(ex) {
        if (!ex.animals) ex.animals = {}
        var list = config.campus.animals || []
        for (var i = 0; i < list.length; i++) {
            var a = list[i]
            if (!ex.animals[a.id]) {
                ex.animals[a.id] = {
                    x: a.x,
                    y: a.y,
                    tx: a.x,
                    ty: a.y,
                    pauseT: 0.5 + i * 0.2,
                    kind: a.kind,
                    homeX: a.x,
                    homeY: a.y,
                    roam: a.roam || 80,
                    dart: a.kind === 'cat' && a.dart !== false
                }
            }
        }
    }

    function pickFeatureLine(state, feature) {
        var locFeat =
            window.i18n && window.i18n.localizeEntity
                ? window.i18n.localizeEntity(feature)
                : feature
        var lines = locFeat.lines || feature.lines || [t('niceDetail', 'Nice detail.')]
        if (!lines.length) return t('niceDetail', 'Nice detail.')
        var r =
            state.prng && state.prng.next
                ? state.prng.next()
                : 0.3
        var idx = Math.floor(r * lines.length) % lines.length
        return lines[idx]
    }

    function animalToast(kind) {
        if (window.i18n && window.i18n.t) {
            if (kind === 'dog') return window.i18n.t('toastDog')
            if (kind === 'cat') return window.i18n.t('toastCat')
            if (kind === 'duck') return window.i18n.t('toastDuck')
            return window.i18n.t('toastBird')
        }
        if (kind === 'dog') return 'The dog wags its tail!'
        if (kind === 'cat') return 'The cat blinks slowly. Soft hello.'
        if (kind === 'duck') return 'The duck paddles once. Quack!'
        return 'The bird flutters, then settles.'
    }

    function updateAnimals(state, dt) {
        var ex = state.explore
        if (!ex || !ex.animals) return
        var prng = state.prng
        for (var id in ex.animals) {
            if (!ex.animals.hasOwnProperty(id)) continue
            var a = ex.animals[id]
            if (a.pauseT > 0) {
                a.pauseT -= dt
                continue
            }
            var dx = a.tx - a.x
            var dy = a.ty - a.y
            var d = Math.sqrt(dx * dx + dy * dy)
            var speed = a.kind === 'bird' ? 55 : a.kind === 'cat' ? 28 : 38
            if (a.kind === 'duck') speed = 22
            if (d < 6) {
                // New wander target via prng (deterministic)
                var ang = (prng && prng.next ? prng.next() : 0.4) * Math.PI * 2
                var rad =
                    (prng && prng.next ? prng.next() : 0.5) * (a.roam || 80)
                a.tx = a.homeX + Math.cos(ang) * rad
                a.ty = a.homeY + Math.sin(ang) * rad
                if (a.tx < 40) a.tx = 40
                if (a.ty < 40) a.ty = 40
                if (a.tx > config.campus.width - 40) a.tx = config.campus.width - 40
                if (a.ty > config.campus.height - 40) a.ty = config.campus.height - 40
                a.pauseT = a.kind === 'cat' ? 2.2 : a.kind === 'bird' ? 0.4 : 1.1
                continue
            }
            a.x += (dx / d) * speed * dt
            a.y += (dy / d) * speed * dt
            // Cats dart away if player gets close, unless they are calm study friends
            if (a.kind === 'cat' && a.dart !== false) {
                var pd = dist(ex.x, ex.y, a.x, a.y)
                if (pd < 70) {
                    var away = Math.atan2(a.y - ex.y, a.x - ex.x)
                    a.tx = a.x + Math.cos(away) * 90
                    a.ty = a.y + Math.sin(away) * 90
                    a.pauseT = 0
                }
            }
        }
    }

    /** Eligible scripts only; round-robin among unlocked (DESIGN §20). */
    function pickNpcScript(ex, npc) {
        if (!ex.npcScriptIndex) ex.npcScriptIndex = {}
        var scripts = npc.scripts
        var fam = famOf(ex, npc.id)
        if (scripts && scripts.length) {
            var eligible = []
            for (var e = 0; e < scripts.length; e++) {
                if (scriptMinFam(scripts[e]) <= fam) {
                    eligible.push({ i: e, script: scripts[e] })
                }
            }
            if (eligible.length) {
                var prev =
                    typeof ex.npcScriptIndex[npc.id] === 'number'
                        ? ex.npcScriptIndex[npc.id]
                        : -1
                var start = 0
                for (var s = 0; s < eligible.length; s++) {
                    if (eligible[s].i > prev) {
                        start = s
                        break
                    }
                    if (s === eligible.length - 1) start = 0
                }
                // Prefer next index after prev among eligible
                var pick = null
                for (var k = 0; k < eligible.length; k++) {
                    var idx = (start + k) % eligible.length
                    // First pass: first eligible with i > prev
                    if (eligible[idx].i > prev) {
                        pick = eligible[idx]
                        break
                    }
                }
                if (!pick) pick = eligible[0]
                ex.npcScriptIndex[npc.id] = pick.i
                ex.dialogueScriptId = pick.script.id || ''
                var beats = []
                if (pick.script.beats && pick.script.beats.length) {
                    for (var i = 0; i < pick.script.beats.length; i++) {
                        beats.push(String(pick.script.beats[i]))
                    }
                }
                if (beats.length) return beats
            }
        }
        if (npc.lines && npc.lines.length) {
            var legacy = []
            for (var j = 0; j < npc.lines.length; j++) {
                legacy.push(String(npc.lines[j]))
            }
            ex.dialogueScriptId = ''
            return legacy
        }
        ex.dialogueScriptId = ''
        return [t('helloFallback', 'Hello.')]
    }

    function applyDialogueBeat(ex) {
        var beats = ex.dialogueBeats || []
        var idx = ex.dialogueBeatIndex || 0
        if (idx < 0) idx = 0
        if (idx >= beats.length) idx = Math.max(0, beats.length - 1)
        ex.dialogueBeatIndex = idx
        ex.dialogueLine = beats[idx] || ''
        ex.dialogueIsLast = idx >= beats.length - 1
        ex.toast = ex.dialogueName
            ? ex.dialogueName + ': ' + ex.dialogueLine
            : ex.dialogueLine
        ex.toastT = 0
        ex.dialogueIdleT = 0
    }

    function startNpcDialogue(ex, npc) {
        var fam = famOf(ex, npc.id)
        var openers = filterChoices(npc.talkChoices, fam, npc)
        if (openers.length > 2) {
            openers = openers.slice().sort(function(a, b) {
                return choiceMinFam(b) - choiceMinFam(a)
            }).slice(0, 2)
        }
        // Optional 2-choice opener — only if ≥2 eligible (DESIGN §20)
        if (openers.length >= 2) {
            ex.dialogueNpcId = npc.id
            ex.dialogueName = npc.name
            ex.dialoguePhase = 'choose'
            ex.dialogueChoices = openers.slice(0, 2)
            ex.dialogueBeats = []
            ex.dialogueBeatIndex = 0
            ex.dialogueIsLast = false
            ex.dialogueScriptId = ''
            ex.dialogueLine = 'What would you like to do?'
            ex.toast = npc.name + ': What would you like to do?'
            ex.toastT = 0
            ex.dialogueIdleT = 0
            ex.surpriseT = 0
            return
        }
        if (openers.length === 1 && openers[0].scriptId) {
            beginNpcScript(ex, npc, openers[0].scriptId)
            return
        }
        beginNpcScript(ex, npc, null)
    }

    function beginNpcScript(ex, npc, scriptId) {
        var fam = famOf(ex, npc.id)
        var beats
        var sc = null
        if (scriptId) {
            sc = findScriptById(npc, scriptId)
            if (sc && scriptMinFam(sc) > fam) sc = null
        }
        if (sc) {
            beats = []
            for (var b = 0; b < (sc.beats || []).length; b++) {
                beats.push(String(sc.beats[b]))
            }
            if (!ex.npcScriptIndex) ex.npcScriptIndex = {}
            for (var i = 0; i < npc.scripts.length; i++) {
                if (npc.scripts[i].id === sc.id) {
                    ex.npcScriptIndex[npc.id] = i
                    break
                }
            }
            ex.dialogueScriptId = sc.id || ''
        }
        if (!beats || !beats.length) beats = pickNpcScript(ex, npc)
        ex.dialoguePhase = 'talk'
        ex.dialogueChoices = []
        ex.dialogueNpcId = npc.id
        ex.dialogueName = npc.name
        ex.dialogueBeats = beats
        ex.dialogueBeatIndex = 0
        ex.dialogueIsLast = beats.length <= 1
        applyDialogueBeat(ex)
        ex.surpriseT = 0
    }

    function offerScriptChoicesOrClose(state, npc) {
        var ex = state.explore
        var fam = famOf(ex, npc.id)
        var sc = findScriptById(npc, ex.dialogueScriptId)
        var mid = sc ? filterChoices(sc.choices, fam, npc) : []
        if (mid.length >= 1) {
            ex.dialoguePhase = 'choose'
            ex.dialogueChoices = mid.slice(0, 2)
            ex.dialogueIsLast = false
            ex.dialogueLine = 'What next?'
            ex.toast = (ex.dialogueName || npc.name) + ': What next?'
            ex.toastT = 0
            ex.dialogueIdleT = 0
            return
        }
        closeDialogue(state)
    }

    function advanceOrCloseDialogue(state) {
        var ex = state.explore
        if (ex.dialoguePhase === 'choose') return
        var beats = ex.dialogueBeats || []
        if (!ex.dialogueIsLast && ex.dialogueBeatIndex < beats.length - 1) {
            ex.dialogueBeatIndex += 1
            applyDialogueBeat(ex)
            return
        }
        var npc = findNpc(ex.dialogueNpcId)
        if (npc) offerScriptChoicesOrClose(state, npc)
        else closeDialogue(state)
    }

    function stopMovement(ex) {
        ex.vx = 0
        ex.vy = 0
        window.exploreInput.target = null
        ex.walkTarget = null
        window.exploreInput.up = false
        window.exploreInput.down = false
        window.exploreInput.left = false
        window.exploreInput.right = false
    }

    function saveResume(ex) {
        ex.resume = {
            x: ex.x,
            y: ex.y,
            facing: ex.facing,
            found: JSON.parse(JSON.stringify(ex.found || {})),
            foundCount: ex.foundCount,
            npcScriptIndex: JSON.parse(JSON.stringify(ex.npcScriptIndex || {})),
            npcFamiliarity: JSON.parse(JSON.stringify(ex.npcFamiliarity || {})),
            animals: JSON.parse(JSON.stringify(ex.animals || {}))
        }
    }

    function bumpFamiliarity(ex, npc) {
        if (!npc || !npc.id) return
        if (!ex.npcFamiliarity) ex.npcFamiliarity = {}
        var before = famOf(ex, npc.id)
        var eligibleBefore = countEligibleScripts(npc, before)
        var after = before + 1
        if (after > FAM_CAP) after = FAM_CAP
        ex.npcFamiliarity[npc.id] = after
        var eligibleAfter = countEligibleScripts(npc, after)
        if (eligibleAfter > eligibleBefore) {
            setConfirm(
                ex,
                t('confirmNewChatPrefix', 'New chat unlocked with ') +
                    locNpcName(npc) +
                    t('confirmNewChatSuffix', '')
            )
        } else {
            setConfirm(
                ex,
                t('confirmTalkedPrefix', '✓ Talked with ') +
                    locNpcName(npc) +
                    t('confirmTalkedSuffix', '')
            )
        }
    }

    function closeDialogue(state) {
        var M = modes()
        var ex = state.explore
        var id = ex.dialogueNpcId
        var npc = id ? findNpc(id) : null
        var who = locNpcName(npc) || ex.dialogueName || t('friendWord', 'friend')
        if (npc) bumpFamiliarity(ex, npc)
        else
            setConfirm(
                ex,
                t('confirmTalkedPrefix', '✓ Talked with ') +
                    who +
                    t('confirmTalkedSuffix', '')
            )
        ex.dialogueNpcId = null
        ex.dialogueName = ''
        ex.dialogueLine = ''
        ex.dialogueBeats = []
        ex.dialogueBeatIndex = 0
        ex.dialogueIsLast = false
        ex.dialogueIdleT = 0
        ex.dialoguePhase = ''
        ex.dialogueChoices = []
        ex.dialogueScriptId = ''
        ex._pendingNpcScriptSave = true
        ex.toast = ''
        ex.toastT = 0
        advanceTutorial(ex, 2)
        window.exploreInput._autoInteract = false
        window.exploreInput.target = null
        ex.walkTarget = null
        if (id) startCooldown(ex, id)
        setMode(state, M.EXPLORE)
    }

    var exploreSystem = {
        init: function(store) {
            store.state.explore = emptyExplore()

            store.register('ENTER_EXPLORE', function(state) {
                var keepFound = state.explore && state.explore.found
                    ? state.explore.found
                    : {}
                // Merge persisted studied finds (Build Spec §5.3)
                var studied =
                    state.app &&
                    state.app.progress &&
                    state.app.progress.studied
                        ? state.app.progress.studied
                        : {}
                for (var sk in studied) {
                    if (studied.hasOwnProperty(sk) && studied[sk]) keepFound[sk] = true
                }
                var keepScripts = state.explore && state.explore.npcScriptIndex
                    ? state.explore.npcScriptIndex
                    : {}
                if (
                    state.app &&
                    state.app.progress &&
                    state.app.progress.npcScriptIndex
                ) {
                    keepScripts = state.app.progress.npcScriptIndex
                }
                var keepFam = state.explore && state.explore.npcFamiliarity
                    ? state.explore.npcFamiliarity
                    : {}
                if (
                    state.app &&
                    state.app.progress &&
                    state.app.progress.npcFamiliarity
                ) {
                    keepFam = state.app.progress.npcFamiliarity
                }
                var resume = state.explore && state.explore.resume
                var count = 0
                for (var k in keepFound) {
                    if (keepFound.hasOwnProperty(k) && keepFound[k]) count++
                }
                state.explore = emptyExplore()
                state.explore.found = keepFound
                state.explore.foundCount = count
                state.explore.npcScriptIndex = keepScripts
                state.explore.npcFamiliarity = JSON.parse(
                    JSON.stringify(keepFam || {})
                )
                ensureAnimals(state.explore)
                // First-visit tutorial (or resumed unfinished)
                var tutDone = config.loadTutorialDone && config.loadTutorialDone()
                if (!tutDone) {
                    state.explore.tutorialDone = false
                    state.explore.tutorialStep = 1
                    state.explore.tutorialHighlight = 'move'
                } else {
                    state.explore.tutorialDone = true
                    state.explore.tutorialStep = 0
                    state.explore.tutorialHighlight = ''
                }
                // Resume campus position after QUEST if we have a snapshot
                if (resume) {
                    state.explore.x = resume.x
                    state.explore.y = resume.y
                    state.explore.facing = resume.facing || 'down'
                    if (resume.found) {
                        state.explore.found = resume.found
                        state.explore.foundCount = resume.foundCount || 0
                    }
                    if (resume.npcScriptIndex) {
                        state.explore.npcScriptIndex = resume.npcScriptIndex
                    }
                    if (resume.npcFamiliarity) {
                        state.explore.npcFamiliarity = resume.npcFamiliarity
                    }
                    if (resume.animals) state.explore.animals = resume.animals
                    state.explore.resume = null
                }
                setMode(state, modes().EXPLORE)
                state.app.paused = false
            }, 'explore')

            store.register('EXPLORE_INTERACT', function(state) {
                if (!state.explore) return
                var M = modes()
                var mode = state.app && state.app.gameMode
                var ex = state.explore

                // Debounce confirm (300ms) — uses performance clock when available
                var now =
                    typeof performance !== 'undefined' && performance.now
                        ? performance.now()
                        : 0
                if (window.appSystem && !appSystem.tryConfirm(state, now)) {
                    return
                }

                // Dialogue: Next beat, or Bye on last line
                if (mode === M.DIALOGUE) {
                    advanceOrCloseDialogue(state)
                    return
                }
                if (mode === M.REST_STATION) {
                    ex.toast = ''
                    ex.toastT = 0
                    if (ex.nearStationId) startCooldown(ex, ex.nearStationId)
                    else if (ex.nearId) startCooldown(ex, ex.nearId)
                    setConfirm(ex, '✓ Left calm spot')
                    setMode(state, M.EXPLORE)
                    return
                }
                if (mode === M.LOOK_TOAST) {
                    ex.toast = ''
                    ex.toastT = 0
                    setMode(state, M.EXPLORE)
                    return
                }
                if (mode === M.STUDY_CARD) {
                    // Closing study card is EXPLORE_CLOSE_INSPECT
                    return
                }

                // Only start new interactions from EXPLORE
                if (mode !== M.EXPLORE) return

                refreshNear(state)
                if (!ex.nearId) {
                    ex.toast = t(
                        'toastWalkCloser',
                        'Walk closer to a sparkle, friend, or door.'
                    )
                    ex.toastT = 1.2
                    return
                }
                if (isCooling(ex, ex.nearId)) return

                if (ex.nearKind === 'station') {
                    var station = findStation(ex.nearId)
                    var locSt = locEntity(station)
                    stopMovement(ex)
                    setMode(state, M.REST_STATION)
                    ex.toast = locSt
                        ? locSt.restMessage ||
                          locSt.label ||
                          t('toastCalmSpot', 'This is a calm spot.')
                        : t('toastCalmSpot', 'This is a calm spot.')
                    ex.toastT = 0
                    ex.surpriseT = 0
                    setConfirm(ex, t('confirmRest', '✓ Rest'))
                    advanceTutorial(ex, 2)
                    return
                }

                if (ex.nearKind === 'npc') {
                    var npc = findNpc(ex.nearId)
                    if (!npc) return
                    stopMovement(ex)
                    window.exploreInput._autoInteract = false
                    window.exploreInput.target = null
                    ex.walkTarget = null
                    startNpcDialogue(ex, npc)
                    ex.surpriseT = 0
                    setMode(state, M.DIALOGUE)
                    setConfirm(ex, t('confirmTalkE', '✓ Press E · Talk'))
                    advanceTutorial(ex, 2)
                    return
                }

                if (ex.nearKind === 'pickup') {
                    var item = findPickup(ex.nearId)
                    if (!item) return
                    var locItem = locEntity(item)
                    stopMovement(ex)
                    var firstFind = !ex.found[item.id]
                    if (firstFind) {
                        ex.found[item.id] = true
                        ex.foundCount += 1
                    }
                    ex.inspectId = item.id
                    ex.studyTab = 'meaning'
                    ex.toast = ''
                    ex.toastT = 0
                    ex.surpriseT = 1
                    setMode(state, M.STUDY_CARD)
                    setConfirm(
                        ex,
                        firstFind
                            ? t('confirmFindPrefix', '✓ +1 Find · ') +
                                  locItem.label
                            : t('confirmStudyPrefix', '✓ Study · ') +
                                  locItem.label
                    )
                    advanceTutorial(ex, 2)
                    return
                }

                if (ex.nearKind === 'door') {
                    var door = findDoor(ex.nearId)
                    if (!door) return
                    if (door.kind === 'place') {
                        var locDoor = locEntity(door)
                        ex.inspectId = null
                        ex.toast = locDoor.fact || door.fact
                        ex.toastT = LOOK_TOAST_SEC
                        ex.surpriseT = 0.7
                        setMode(state, M.LOOK_TOAST)
                        startCooldown(ex, door.id)
                        return
                    }
                    // mission door
                    saveResume(ex)
                    ex.pendingMission = {
                        scenarioId: door.scenarioId,
                        scenarioTitle: (config.getScenario(door.scenarioId) || {})
                            .title,
                        goal: (config.getScenario(door.scenarioId) || {}).goal
                    }
                    return
                }

                if (ex.nearKind === 'feature') {
                    var feat = findFeature(ex.nearId)
                    if (!feat) return
                    if (feat.study) {
                        stopMovement(ex)
                        ex.inspectId = feat.id
                        ex.studyTab = 'meaning'
                        ex.toast = ''
                        ex.toastT = 0
                        ex.surpriseT = 0.7
                        setMode(state, M.STUDY_CARD)
                        setConfirm(
                            ex,
                            t('confirmStudyPrefix', '✓ Study · ') +
                                locEntity(feat).label
                        )
                        advanceTutorial(ex, 2)
                        return
                    }
                    ex.toast = pickFeatureLine(state, feat)
                    ex.toastT = LOOK_TOAST_SEC
                    ex.surpriseT = 0.5
                    setMode(state, M.LOOK_TOAST)
                    startCooldown(ex, feat.id)
                    var locFeat = locEntity(feat)
                    setConfirm(
                        ex,
                        '✓ ' +
                            (locFeat.verb ||
                                t('verbLook', 'Look') ||
                                feat.verb ||
                                'Look') +
                            ' · ' +
                            locFeat.label
                    )
                    advanceTutorial(ex, 2)
                    return
                }

                if (ex.nearKind === 'animal') {
                    var an = findAnimalCfg(ex.nearId)
                    if (!an) return
                    if (an.study) {
                        stopMovement(ex)
                        ex.inspectId = an.id
                        ex.studyTab = 'meaning'
                        ex.toast = ''
                        ex.toastT = 0
                        ex.surpriseT = 0.7
                        setMode(state, M.STUDY_CARD)
                        setConfirm(
                            ex,
                            t('confirmStudyPrefix', '✓ Study · ') +
                                (locEntity(an).label ||
                                    t('animalFriend', 'Animal friend'))
                        )
                        advanceTutorial(ex, 2)
                        return
                    }
                    ex.toast = animalToast(an.kind)
                    ex.toastT = LOOK_TOAST_SEC
                    ex.surpriseT = 0.6
                    setMode(state, M.LOOK_TOAST)
                    startCooldown(ex, an.id)
                    setConfirm(ex, '✓ ' + animalToast(an.kind))
                    advanceTutorial(ex, 2)
                    return
                }
            }, 'explore')

            store.register('EXPLORE_DIALOGUE_PICK', function(state, payload) {
                if (!state.explore) return
                var M = modes()
                if (state.app.gameMode !== M.DIALOGUE) return
                var ex = state.explore
                if (ex.dialoguePhase !== 'choose') return
                var choiceId = payload && payload.choiceId
                var npc = findNpc(ex.dialogueNpcId)
                if (!npc) return
                var scriptId = null
                var endTalk = false
                var choices = ex.dialogueChoices || []
                for (var i = 0; i < choices.length; i++) {
                    if (choices[i].id === choiceId) {
                        if (choices[i].next === 'end') endTalk = true
                        scriptId = choices[i].scriptId || null
                        break
                    }
                }
                if (endTalk || !scriptId) {
                    closeDialogue(state)
                    return
                }
                beginNpcScript(ex, npc, scriptId)
                setConfirm(
                    ex,
                    '✓ ' + (payload && payload.label ? payload.label : 'Talk')
                )
            }, 'explore')

            store.register('EXPLORE_TUTORIAL_SKIP', function(state) {
                if (!state.explore) return
                state.explore.tutorialStep = 0
                state.explore.tutorialDone = true
                state.explore.tutorialHighlight = ''
                if (config.saveTutorialDone) config.saveTutorialDone(true)
            }, 'explore')

            store.register('EXPLORE_TUTORIAL_RESET', function(state) {
                if (!state.explore) return
                if (config.saveTutorialDone) config.saveTutorialDone(false)
                state.explore.tutorialDone = false
                state.explore.tutorialStep = 1
                state.explore.tutorialHighlight = 'move'
            }, 'explore')

            store.register('EXPLORE_CLEAR_MISSION', function(state) {
                if (state.explore) state.explore.pendingMission = null
            }, 'explore')

            store.register('EXPLORE_CLOSE_INSPECT', function(state) {
                if (!state.explore) return
                var id = state.explore.inspectId
                state.explore.inspectId = null
                state.explore.studyTab = 'meaning'
                if (id) startCooldown(state.explore, id)
                setMode(state, modes().EXPLORE)
            }, 'explore')

            // Persist studied find without mutating app slice inside this handler —
            // UI dispatches PROGRESS_MARK_STUDIED after close.

            store.register('EXPLORE_SET_STUDY_TAB', function(state, payload) {
                if (!state.explore || !state.explore.inspectId) return
                if (state.app && state.app.gameMode !== modes().STUDY_CARD) return
                var tab = payload && payload.tab
                if (
                    tab !== 'meaning' &&
                    tab !== 'why' &&
                    tab !== 'try' &&
                    tab !== 'feeling'
                ) {
                    return
                }
                state.explore.studyTab = tab
            }, 'explore')

            store.register('EXPLORE_SET_TARGET', function(state, payload) {
                if (!state.explore) return
                if (!window.appSystem || !appSystem.canMoveExplore(state)) return
                window.exploreInput.target = {
                    x: payload.x,
                    y: payload.y
                }
                state.explore.walkTarget = {
                    x: payload.x,
                    y: payload.y,
                    t: 1
                }
            }, 'explore')
        },

        update: function(state, dt) {
            if (!state.explore) return
            var M = modes()
            var mode = state.app && state.app.gameMode

            // Fully suspend explore sim during QUEST / MENU / EDUCATOR
            if (
                mode === M.QUEST ||
                mode === M.MENU ||
                mode === M.EDUCATOR_VIEW ||
                (state.app && state.app.screen === 'play')
            ) {
                return
            }
            if (state.app.screen !== 'explore') return
            if (state.app.paused) return

            var ex = state.explore
            tickCooldowns(ex, dt)
            ensureAnimals(ex)
            updateAnimals(state, dt)
            if (ex.confirmT > 0) {
                ex.confirmT = Math.max(0, ex.confirmT - dt)
                if (ex.confirmT === 0) ex.confirmMsg = ''
            }

            // DIALOGUE: frozen; idle hint after ~6s
            if (mode === M.DIALOGUE) {
                stopMovement(ex)
                ex.dialogueIdleT = (ex.dialogueIdleT || 0) + dt
                // Do not refreshNear — keeps dialogue target stable, no prompt thrash
                return
            }

            // STUDY_CARD / REST_STATION: frozen (keep nearObject for Leave prompt)
            if (mode === M.STUDY_CARD || mode === M.REST_STATION) {
                stopMovement(ex)
                return
            }

            // LOOK_TOAST: may walk; auto-dismiss
            if (mode === M.LOOK_TOAST) {
                if (ex.toastT > 0) {
                    ex.toastT = Math.max(0, ex.toastT - dt)
                    if (ex.toastT === 0) {
                        ex.toast = ''
                        setMode(state, M.EXPLORE)
                    }
                }
            }

            var canMove = window.appSystem
                ? appSystem.canMoveExplore(state)
                : mode === M.EXPLORE || mode === M.LOOK_TOAST

            var inp = window.exploreInput
            var speed = config.campus.speed
            var accel = config.campus.accel || 4
            var wishX = 0
            var wishY = 0
            var usingKeys = false

            if (canMove) {
                if (inp.left) {
                    wishX -= 1
                    usingKeys = true
                }
                if (inp.right) {
                    wishX += 1
                    usingKeys = true
                }
                if (inp.up) {
                    wishY -= 1
                    usingKeys = true
                }
                if (inp.down) {
                    wishY += 1
                    usingKeys = true
                }

                if (usingKeys && inp.target) {
                    inp.target = null
                    ex.walkTarget = null
                }

                if (inp.target) {
                    var tdx = inp.target.x - ex.x
                    var tdy = inp.target.y - ex.y
                    var td = Math.sqrt(tdx * tdx + tdy * tdy)
                    if (td < 10) {
                        inp.target = null
                        ex.walkTarget = null
                    } else {
                        wishX = tdx / td
                        wishY = tdy / td
                    }
                }
            } else {
                stopMovement(ex)
            }

            if (wishX !== 0 || wishY !== 0) {
                var wlen = Math.sqrt(wishX * wishX + wishY * wishY) || 1
                wishX /= wlen
                wishY /= wlen
            }

            var blend = Math.min(1, accel * dt)
            ex.vx += (wishX - ex.vx) * blend
            ex.vy += (wishY - ex.vy) * blend
            if (Math.abs(ex.vx) < 0.02) ex.vx = 0
            if (Math.abs(ex.vy) < 0.02) ex.vy = 0

            if (ex.vx !== 0 || ex.vy !== 0) {
                if (Math.abs(ex.vx) > Math.abs(ex.vy)) {
                    ex.facing = ex.vx > 0 ? 'right' : 'left'
                } else {
                    ex.facing = ex.vy > 0 ? 'down' : 'up'
                }
                tryMove(
                    state,
                    ex.x + ex.vx * speed * dt,
                    ex.y + ex.vy * speed * dt
                )
            }
            // Do NOT auto-face NPCs when idle — that spun the avatar/camera
            // feel on every E talk and felt uncomfortable.

            refreshNear(state)

            if (ex.walkTarget && ex.walkTarget.t > 0) {
                ex.walkTarget.t = Math.max(0, ex.walkTarget.t - dt * 0.35)
            }

            // Generic toast decay only when not holding a modal toast
            if (
                mode !== M.DIALOGUE &&
                mode !== M.REST_STATION &&
                mode !== M.LOOK_TOAST &&
                ex.toastT > 0
            ) {
                ex.toastT = Math.max(0, ex.toastT - dt * 0.7)
                if (ex.toastT === 0) ex.toast = ''
            }
            if (ex.surpriseT > 0) {
                ex.surpriseT = Math.max(0, ex.surpriseT - dt)
            }

            // Tutorial progress after movement applied
            if (
                !ex.tutorialDone &&
                ex.tutorialStep === 1 &&
                (Math.abs(ex.vx) > 0.15 || Math.abs(ex.vy) > 0.15 || usingKeys || inp.target)
            ) {
                advanceTutorial(ex, 1)
            }
            if (!ex.tutorialDone && ex.tutorialStep === 3 && ex.y < 420) {
                advanceTutorial(ex, 3)
            }
        },

        getInspect: function(state) {
            if (!state.explore || !state.explore.inspectId) return null
            return (
                findPickup(state.explore.inspectId) ||
                findFeature(state.explore.inspectId) ||
                findAnimalCfg(state.explore.inspectId)
            )
        },

        foundList: function(state) {
            var out = []
            if (!state.explore) return out
            var picks = config.campus.pickups
            for (var i = 0; i < picks.length; i++) {
                if (state.explore.found[picks[i].id]) out.push(picks[i])
            }
            return out
        }
    }

    window.exploreSystem = exploreSystem
})()
