;(function() {
    'use strict'

    function boot() {
        store.clearAll()
        store.resetState(42)
        appSystem.init(store)
        storySystem.init(store)
        sessionSystem.init(store)
        if (window.audioSystem) audioSystem.init(store)
        if (window.exploreSystem) exploreSystem.init(store)
    }

    /** Reveal → interact hotspot if needed → advance beat */
    function beatAdvance(actions) {
        store.dispatch('STORY_ADVANCE', {})
        if (actions) actions.push({ type: 'STORY_ADVANCE', payload: {} })

        if (store.state.story.interactRequired && !store.state.story.interactDone) {
            store.dispatch('INTERACT_HOTSPOT', {})
            if (actions) actions.push({ type: 'INTERACT_HOTSPOT', payload: {} })
        }

        if (store.state.story.stepKind === 'sentence' && store.state.story.revealDone) {
            // May still be blocked if interact incomplete — only advance when ready
            if (!store.state.story.interactRequired || store.state.story.interactDone) {
                store.dispatch('STORY_ADVANCE', {})
                if (actions) actions.push({ type: 'STORY_ADVANCE', payload: {} })
            }
        }
    }

    // --- Rule validation ---
    ;(function() {
        var reports = rulesLib.validateScenarioPaths(config.scenarios[0])
        TestRunner.assert(reports.length >= 2, 'Fire drill has at least 2 complete paths')
        for (var i = 0; i < reports.length; i++) {
            TestRunner.assert(reports[i].ok, 'Fire drill path passes Social Story rating: ' + reports[i].trail.join('|'))
            TestRunner.assert(reports[i].rating >= 4, 'Fire drill path rating >= 4')
            TestRunner.assertEqual(reports[i].coachCount, 1, 'Fire drill path has exactly 1 coaching sentence')
        }
    })()

    ;(function() {
        var reports = rulesLib.validateScenarioPaths(config.scenarios[1])
        for (var i = 0; i < reports.length; i++) {
            TestRunner.assert(reports[i].ok, 'Cafeteria path passes Social Story rating: ' + reports[i].trail.join('|'))
        }
    })()

    ;(function() {
        TestRunner.assertEqual(config.scenarios.length, 3, 'Three quests available')
        var reports = rulesLib.validateScenarioPaths(config.getScenario('ask-for-help'))
        TestRunner.assert(reports.length >= 2, 'Ask-for-help has at least 2 paths')
        for (var i = 0; i < reports.length; i++) {
            TestRunner.assert(reports[i].ok, 'Ask-for-help path PASS: ' + reports[i].trail.join('|'))
            TestRunner.assertEqual(reports[i].coachCount, 1, 'Ask-for-help path has 1 coaching line')
        }
    })()

    ;(function() {
        var bad = rulesLib.validateStorySentences([
            { type: 'coaching', text: 'You should line up now.' },
            { type: 'descriptive', text: 'The alarm rings.' }
        ])
        TestRunner.assert(!bad.ok, 'Second-person coaching fails validation')
    })()

    // --- Playthrough: expected path ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SESSION_START', {
            scenarioId: 'fire-drill',
            scenarioTitle: 'When There Is a Fire Drill at School',
            goal: 'Adapting to a fire drill'
        })
        store.dispatch('SET_SCREEN', { screen: 'play' })

        TestRunner.assertEqual(store.state.story.scenarioId, 'fire-drill', 'Starts fire-drill scenario')
        TestRunner.assertEqual(store.state.story.stepKind, 'sentence', 'Begins on a sentence step')
        TestRunner.assertEqual(
            store.state.story.interactOptional,
            true,
            'First beat offers optional scene tap (never blocks Next)'
        )

        var guard = 0
        while (store.state.story.stepKind !== 'choice' && guard < 80) {
            beatAdvance()
            guard++
        }
        TestRunner.assertEqual(store.state.story.stepKind, 'choice', 'Reaches decision after advances')

        store.dispatch('SESSION_RECORD_CHOICE', {
            nodeId: store.state.story.nodeId,
            optionId: 'headphones-lineup',
            label: 'I can try to put on headphones if I have them, then line up with my class.',
            kind: 'expected'
        })
        store.dispatch('STORY_CHOOSE', { optionId: 'headphones-lineup' })
        TestRunner.assertEqual(store.state.story.choiceTrail[0], 'headphones-lineup', 'Records expected choice')

        guard = 0
        while (!store.state.story.done && guard < 80) {
            beatAdvance()
            guard++
        }
        TestRunner.assert(store.state.story.done, 'Expected path completes')
        TestRunner.assert(store.state.story.pathRating >= 4, 'Completed path rating >= 4')
        TestRunner.assertEqual(store.state.story.requestScreen, 'complete', 'Requests complete screen')
        TestRunner.assertEqual(
            store.state.story.stars,
            config.balance.starOnHelpfulChoice + config.balance.starOnComplete,
            'Earns helpful + completion stars on expected path'
        )
    })()

    // --- Playthrough: alternate + repair ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        var guard = 0
        while (store.state.story.stepKind !== 'choice' && guard < 80) {
            beatAdvance()
            guard++
        }
        store.dispatch('STORY_CHOOSE', { optionId: 'hide-desk' })
        guard = 0
        while (!store.state.story.done && guard < 80) {
            beatAdvance()
            guard++
        }
        TestRunner.assert(store.state.story.done, 'Alternate path completes via repair')
        TestRunner.assertEqual(store.state.story.choiceTrail[0], 'hide-desk', 'Alternate choice retained')
        TestRunner.assertEqual(
            store.state.story.stars,
            config.balance.starOnComplete,
            'Alternate path still earns completion star (no punishment)'
        )
    })()

    // --- Typewriter + optional hotspot (Build Spec §4.2 / §5.2) ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        TestRunner.assertEqual(store.state.story.revealDone, false, 'Typewriter starts incomplete')
        store.dispatch('STORY_ADVANCE', {})
        TestRunner.assertEqual(store.state.story.revealDone, true, 'First Next completes reveal')
        TestRunner.assertEqual(store.state.story.sentenceIndex, 0, 'Still on same sentence after reveal skip')
        TestRunner.assertEqual(
            store.state.story.interactOptional,
            true,
            'Hotspot is optional juice'
        )
        store.dispatch('STORY_ADVANCE', {})
        TestRunner.assertEqual(
            store.state.story.sentenceIndex,
            1,
            'Next advances without requiring hotspot tap'
        )
        // Optional tap still works for micro-reaction on a later beat
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('STORY_REVEAL_ALL', {})
        store.dispatch('INTERACT_HOTSPOT', {})
        TestRunner.assertEqual(store.state.story.interactDone, true, 'Optional hotspot tap still works')
    })()

    // --- Pause freezes advance ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SET_SCREEN', { screen: 'play' })
        store.dispatch('TOGGLE_PAUSE', {})
        TestRunner.assertEqual(store.state.app.paused, true, 'Esc/toggle pauses play')
        var idx = store.state.story.sentenceIndex
        var reveal = store.state.story.revealDone
        store.dispatch('STORY_ADVANCE', {})
        TestRunner.assertEqual(store.state.story.sentenceIndex, idx, 'Advance ignored while paused')
        TestRunner.assertEqual(store.state.story.revealDone, reveal, 'Reveal unchanged while paused')
        store.dispatch('SET_PAUSE', { paused: false })
        TestRunner.assertEqual(store.state.app.paused, false, 'Resume clears pause')
        store.dispatch('STORY_ADVANCE', {})
        TestRunner.assert(store.state.story.revealDone === true || store.state.story.sentenceIndex !== idx, 'Advance works after resume')
    })()

    // --- Deterministic replay ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'noisy-cafeteria' })
        var actions = []
        var guard = 0
        while (store.state.story.stepKind !== 'choice' && guard < 80) {
            beatAdvance(actions)
            guard++
        }
        store.dispatch('STORY_CHOOSE', { optionId: 'tools-ask' })
        actions.push({ type: 'STORY_CHOOSE', payload: { optionId: 'tools-ask' } })
        guard = 0
        while (!store.state.story.done && guard < 80) {
            beatAdvance(actions)
            guard++
        }
        var snapshot = JSON.parse(JSON.stringify(store.state.story))

        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'noisy-cafeteria' })
        for (var i = 0; i < actions.length; i++) {
            store.dispatch(actions[i].type, actions[i].payload)
        }
        TestRunner.assertDeepEqual(store.state.story, snapshot, 'Story replay produces identical story state')
    })()

    // --- Session logging ---
    ;(function() {
        boot()
        store.dispatch('SESSION_CLEAR', {})
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SESSION_START', {
            scenarioId: 'fire-drill',
            scenarioTitle: 'When There Is a Fire Drill at School',
            goal: 'Adapting to a fire drill'
        })
        var guard = 0
        while (store.state.story.stepKind !== 'choice' && guard < 80) {
            beatAdvance()
            guard++
        }
        store.dispatch('SESSION_RECORD_CHOICE', {
            nodeId: 'decision1',
            optionId: 'headphones-lineup',
            label: 'plan',
            kind: 'expected'
        })
        store.dispatch('STORY_CHOOSE', { optionId: 'headphones-lineup' })
        guard = 0
        while (!store.state.story.done && guard < 80) {
            beatAdvance()
            guard++
        }
        store.dispatch('SESSION_COMPLETE', {})
        TestRunner.assertEqual(store.state.session.saved.length, 1, 'Session saved on complete')
        TestRunner.assertEqual(store.state.session.saved[0].pathKinds[0], 'expected', 'Saved expected kind')
        var summary = sessionSystem.summarize(store.state.session.saved)
        TestRunner.assertEqual(summary['fire-drill'].expected, 1, 'Summary counts expected choices')
        store.dispatch('SESSION_CLEAR', {})
    })()

    // --- Hero tap ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SET_SCREEN', { screen: 'play' })
        store.dispatch('TAP_HERO', {})
        TestRunner.assert(store.state.story.toast.length > 0, 'Hero tap shows a calm line')
        TestRunner.assert(store.state.story.heroPulse > 0, 'Hero tap pulses avatar')
    })()

    // --- Character select ---
    ;(function() {
        boot()
        TestRunner.assertEqual(config.characters.length, 3, 'Three hero styles available')
        store.dispatch('SELECT_CHARACTER', { characterId: 'rogue' })
        TestRunner.assertEqual(store.state.app.characterId, 'rogue', 'Selects cyber rogue')
        TestRunner.assertEqual(config.character.displayName, 'Nyx', 'Active character is Nyx')
        store.dispatch('SELECT_CHARACTER', { characterId: 'cat' })
        TestRunner.assertEqual(store.state.app.characterId, 'cat', 'Selects chibi cat')
        TestRunner.assert(config.character.svg.indexOf('hero-art') !== -1, 'Cat has SVG art')
        store.dispatch('SELECT_CHARACTER', { characterId: 'knight' })
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SET_SCREEN', { screen: 'play' })
        store.dispatch('TAP_HERO', {})
        TestRunner.assert(
            store.state.story.toast.indexOf('calm') !== -1 || store.state.story.toast.indexOf('brave') !== -1 || store.state.story.toast.length > 0,
            'Knight hero line plays'
        )
    })()

    // --- Player name + outfit ---
    ;(function() {
        boot()
        store.dispatch('SET_PLAYER_NAME', { name: '  Alex!!  ' })
        TestRunner.assertEqual(store.state.app.playerName, 'Alex', 'Sanitizes player name')
        TestRunner.assertEqual(appSystem.displayName(store.state), 'Alex', 'displayName uses custom name')
        store.dispatch('SET_PLAYER_NAME', { name: '' })
        store.dispatch('SELECT_CHARACTER', { characterId: 'knight' })
        TestRunner.assertEqual(appSystem.displayName(store.state), 'Kai', 'Falls back to hero name')
        store.dispatch('SELECT_OUTFIT', { outfitId: 'mint' })
        TestRunner.assertEqual(store.state.app.outfitId, 'mint', 'Selects mint outfit')
        TestRunner.assert(
            config.outfitFilter('mint').indexOf('hue-rotate') !== -1,
            'Outfit filter is a CSS hue rotate'
        )
        store.dispatch('SELECT_OUTFIT', { outfitId: 'classic' })
    })()

    // --- Scene NPCs ---
    ;(function() {
        boot()
        var yard = config.npcsForScene('school')
        TestRunner.assert(yard.length >= 2, 'School scene has NPCs')
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('SET_SCREEN', { screen: 'play' })
        store.dispatch('TAP_NPC', { npcId: yard[0].id })
        TestRunner.assert(
            store.state.story.toast.indexOf(yard[0].name) !== -1,
            'NPC tap shows named line'
        )
        store.dispatch('TAP_NPC', { npcId: 'missing-npc' })
        TestRunner.assert(
            store.state.story.toast.indexOf(yard[0].name) !== -1,
            'Unknown NPC id is a no-op'
        )
    })()

    // --- Sensory settings ---
    ;(function() {
        boot()
        store.dispatch('SET_SENSORY', { motion: 'reduced', sound: 'off' })
        TestRunner.assertEqual(store.state.app.sensory.motion, 'reduced', 'Motion profile saved')
        TestRunner.assertEqual(store.state.app.sensory.sound, 'off', 'Sound profile saved')
        store.dispatch('SET_SENSORY', { motion: 'nope' })
        TestRunner.assertEqual(
            store.state.app.sensory.motion,
            'reduced',
            'Invalid motion falls back to calm default'
        )
        TestRunner.assertEqual(
            config.defaultSensory().motion,
            'reduced',
            'Default motion profile is reduced (sensory-friendly)'
        )
    })()

    // --- Choice wash + feelings ---
    ;(function() {
        boot()
        store.dispatch('START_SCENARIO', { scenarioId: 'fire-drill' })
        store.dispatch('PICK_FEELING', { feeling: 'worried' })
        TestRunner.assertEqual(store.state.story.heroMood, 'think', 'Worried maps to think mood')
        var guard = 0
        while (store.state.story.stepKind !== 'choice' && guard < 80) {
            if (!store.state.story.revealDone) store.dispatch('STORY_REVEAL_ALL', {})
            if (store.state.story.interactRequired && !store.state.story.interactDone) {
                store.dispatch('INTERACT_HOTSPOT', {})
            }
            store.dispatch('STORY_ADVANCE', {})
            guard++
        }
        store.dispatch('STORY_CHOOSE', { optionId: 'hide-desk' })
        TestRunner.assertEqual(store.state.story.pathWash, 'repair', 'Alternate path gets repair wash')
        TestRunner.assertEqual(store.state.story.heroMood, 'think', 'Repair sets think mood')
    })()

    // --- Progress unlocks ---
    ;(function() {
        boot()
        store.dispatch('PROGRESS_COMPLETE_MISSION', { scenarioId: 'fire-drill' })
        TestRunner.assert(
            store.state.app.progress.completed['fire-drill'],
            'Mission marked complete on map'
        )
        TestRunner.assert(
            store.state.app.progress.badges.indexOf('first-quest') !== -1,
            'First-quest badge unlocks'
        )
        TestRunner.assert(
            store.state.app.progress.unlockedOutfits.indexOf('berry') !== -1,
            'Berry outfit unlocks after one mission'
        )
        store.dispatch('SELECT_OUTFIT', { outfitId: 'berry' })
        TestRunner.assertEqual(store.state.app.outfitId, 'berry', 'Unlocked outfit selectable')
    })()

    // --- Audio cue table present ---
    ;(function() {
        TestRunner.assert(config.audioCues && config.audioCues.helpful, 'Helpful audio cue exists')
        TestRunner.assert(config.audioCues.repair, 'Repair audio cue exists')
        TestRunner.assert(typeof audioSystem.unlock === 'function', 'Audio system unlocks on gesture')
    })()

    // --- Campus explore ---
    ;(function() {
        boot()
        TestRunner.assert(config.campus && config.campus.width >= 1200, 'Campus map is large enough to walk')
        TestRunner.assert(config.campus.pickups.length >= 5, 'Curiosity pickups exist')
        TestRunner.assert(config.campus.npcs.length >= 5, 'Campus has several NPCs')
        TestRunner.assert(
            config.campus.npcs[0].svg && config.campus.npcs[0].svg.indexOf('svg') !== -1,
            'Campus NPCs use full SVG art'
        )
        TestRunner.assert(
            config.campus.npcs[0].svg.indexOf('linearGradient') !== -1,
            'Campus NPCs use shaded 3D-style gradients'
        )
        TestRunner.assert(
            config.campusMapSvg().indexOf('Pizza day') !== -1,
            'Cafeteria has food-sign decoration'
        )
        TestRunner.assert(
            config.campusMapSvg().indexOf('Gym') !== -1 &&
                config.campusMapSvg().indexOf('PE') !== -1,
            'Gym has sports decoration'
        )
        TestRunner.assert(
            config.campusMapSvg().indexOf('FOOTBALL') !== -1 &&
                config.campusMapSvg().indexOf('VOLLEYBALL') !== -1,
            'Campus map shows football and volleyball yards'
        )
        TestRunner.assert(
            config.campusMapSvg().indexOf('iso-building') !== -1,
            'Campus buildings use faux-3D isometric blocks'
        )
        TestRunner.assert(
            typeof window.exploreThree === 'undefined' ||
                typeof window.exploreThree.mount === 'function',
            'Three.js explore module is optional (mount API when loaded)'
        )
        var studyItem = config.campus.pickups[0]
        TestRunner.assert(
            studyItem.study &&
                studyItem.study.meaning &&
                studyItem.study.why &&
                studyItem.study.try &&
                studyItem.study.feeling,
            'Pickups carry Jade-style Meaning/Why/Try/Feeling study fields'
        )
        TestRunner.assert(
            studyItem.photo && studyItem.photoCaption,
            'Pickups include a real-object photo and caption'
        )
        TestRunner.assert(
            config.campus.sensoryStations &&
                config.campus.sensoryStations.length >= 3,
            'Quiet garden has calming sensory stations'
        )
        TestRunner.assert(
            config.campus.indicatorRadius > config.campus.interactRadius,
            'Indicator range is farther than activate range (Roblox-style)'
        )
        TestRunner.assertEqual(
            config.strings.start,
            'Start',
            'Title uses one-click Start label'
        )
        TestRunner.assert(
            !!config.strings.startHint,
            'Start hint copy exists'
        )
        store.dispatch('ENTER_EXPLORE', {})
        TestRunner.assertEqual(store.state.app.screen, 'explore', 'Explore screen opens')
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'EXPLORE',
            'GameMode is EXPLORE on campus enter'
        )
        var startX = store.state.explore.x
        window.exploreInput.right = true
        // Accel needs a few ticks to reach move speed
        for (var step = 0; step < 12; step++) exploreSystem.update(store.state, 0.05)
        window.exploreInput.right = false
        TestRunner.assert(store.state.explore.x > startX, 'Player can walk on campus')
        var station = config.campus.sensoryStations[0]
        store.state.explore.x = station.x
        store.state.explore.y = station.y
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearKind, 'station', 'Near station sets nearKind')
        TestRunner.assertEqual(store.state.explore.nearAction, 'Rest', 'Proximity ActionText is Rest at station')
        TestRunner.assert(
            !!store.state.explore.nearObject,
            'Proximity ObjectText is set at station'
        )
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'REST_STATION',
            'Calm station enters REST_STATION mode'
        )
        TestRunner.assert(
            store.state.explore.toast.indexOf('okay') !== -1 ||
                store.state.explore.toast.indexOf('Standing still') !== -1,
            'Sensory station interact is pressure-free calm feedback'
        )
        TestRunner.assert(
            !!config.campus.sensoryStations[0].restMessage,
            'Rest stations carry a full restMessage (no Soft/Slow/Warm chips)'
        )
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'EXPLORE',
            'Leave rest station returns to EXPLORE'
        )
        // Distant hints: stand far from plaza interactables
        store.state.explore.x = 200
        store.state.explore.y = 200
        exploreSystem.update(store.state, 0.016)
        TestRunner.assert(
            Array.isArray(store.state.explore.hints),
            'Explore state exposes distant hint list'
        )
        // Move near first pickup and collect
        var item = config.campus.pickups[0]
        store.state.explore.x = item.x
        store.state.explore.y = item.y
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearAction, 'Study', 'Pickup prompt action is Study')
        TestRunner.assertEqual(store.state.explore.nearObject, item.label, 'Pickup prompt object matches label')
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assert(store.state.explore.found[item.id], 'Pickup collected into curiosity finds')
        TestRunner.assertEqual(store.state.explore.inspectId, item.id, 'Inspect card opens for educational blurb')
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'STUDY_CARD',
            'Study card sets GameMode STUDY_CARD'
        )
        TestRunner.assertEqual(store.state.explore.studyTab, 'meaning', 'Study card opens on Meaning tab')
        store.dispatch('EXPLORE_SET_STUDY_TAB', { tab: 'why' })
        TestRunner.assertEqual(store.state.explore.studyTab, 'why', 'Study tab switches to Why')
        store.dispatch('EXPLORE_SET_STUDY_TAB', { tab: 'try' })
        TestRunner.assertEqual(store.state.explore.studyTab, 'try', 'Study tab switches to Try')
        store.dispatch('EXPLORE_SET_STUDY_TAB', { tab: 'feeling' })
        TestRunner.assertEqual(store.state.explore.studyTab, 'feeling', 'Study tab switches to Feeling')
        store.dispatch('EXPLORE_SET_STUDY_TAB', { tab: 'nope' })
        TestRunner.assertEqual(store.state.explore.studyTab, 'feeling', 'Invalid study tab is ignored')
        store.dispatch('EXPLORE_CLOSE_INSPECT', {})
        TestRunner.assertEqual(store.state.explore.inspectId, null, 'Inspect card closes')
        TestRunner.assertEqual(store.state.explore.studyTab, 'meaning', 'Study tab resets when card closes')
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'EXPLORE',
            'Closing study card returns GameMode EXPLORE'
        )

        var vending = null
        var feats = config.campus.features || []
        for (var fi = 0; fi < feats.length; fi++) {
            if (feats[fi].id === 'feat-vending') vending = feats[fi]
        }
        TestRunner.assert(
            vending && vending.study && vending.photo,
            'Vending machine has a photo study card'
        )
        store.state.explore.x = vending.x
        store.state.explore.y = vending.y
        exploreSystem.update(store.state, 1.6)
        store.state.app.lastConfirmAt = 0
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearKind, 'feature', 'Near vending feature')
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.explore.inspectId,
            'feat-vending',
            'Vending opens a study card'
        )
        TestRunner.assertEqual(
            exploreSystem.getInspect(store.state).label,
            'Vending machine',
            'Inspect lookup includes teaching features'
        )
        store.dispatch('EXPLORE_CLOSE_INSPECT', {})

        var courtIds = {
            'npc-lee': 0,
            'npc-rio': 0,
            'npc-nori': 0,
            'npc-kai': 0,
            'npc-bo': 0,
            'npc-mei': 0,
            'npc-jun': 0
        }
        var npcs = config.campus.npcs
        for (var ni = 0; ni < npcs.length; ni++) {
            if (courtIds.hasOwnProperty(npcs[ni].id)) courtIds[npcs[ni].id] = 1
        }
        TestRunner.assert(
            courtIds['npc-lee'] && courtIds['npc-rio'] && courtIds['npc-nori'],
            'Basketball court has a calm classmate group'
        )
        TestRunner.assert(
            courtIds['npc-kai'] && courtIds['npc-bo'],
            'Football pitch has a calm classmate pair'
        )
        TestRunner.assert(
            courtIds['npc-mei'] && courtIds['npc-jun'],
            'Volleyball court has a calm classmate pair'
        )
        TestRunner.assertEqual(
            config.normalizeSensory({}).realPhotos,
            true,
            'Real photos default on'
        )

        // NPC dialogue: freeze + confirm + cooldown (anti stuck-loop)
        var npc = config.campus.npcs[0]
        store.state.explore.x = npc.x
        store.state.explore.y = npc.y
        // Wait out pickup cooldown
        exploreSystem.update(store.state, 1.6)
        store.state.app.lastConfirmAt = 0
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearKind, 'npc', 'Near NPC before talk')
        var walkX = store.state.explore.x
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'DIALOGUE',
            'Talking to NPC enters DIALOGUE mode'
        )
        TestRunner.assert(
            !!store.state.explore.dialogueLine,
            'Dialogue stores a line'
        )
        // Optional opener choices (v0.18) — pick before beats
        if (store.state.explore.dialoguePhase === 'choose') {
            TestRunner.assert(
                store.state.explore.dialogueChoices &&
                    store.state.explore.dialogueChoices.length >= 2,
                'NPC offers two talk choices'
            )
            store.state.app.lastConfirmAt = 0
            store.dispatch('EXPLORE_DIALOGUE_PICK', {
                choiceId: store.state.explore.dialogueChoices[0].id,
                label: store.state.explore.dialogueChoices[0].label
            })
            TestRunner.assertEqual(
                store.state.explore.dialoguePhase,
                'talk',
                'Talk choice starts a script'
            )
            TestRunner.assertEqual(
                (store.state.explore.dialogueChoices || []).length,
                0,
                'Opener choice buttons clear after pick'
            )
        }
        TestRunner.assert(
            store.state.explore.dialogueBeats &&
                store.state.explore.dialogueBeats.length >= 2,
            'NPC conversation has a multi-beat script'
        )
        TestRunner.assertEqual(
            store.state.explore.dialogueBeatIndex,
            0,
            'Conversation starts on first beat'
        )
        window.exploreInput.right = true
        exploreSystem.update(store.state, 0.1)
        window.exploreInput.right = false
        TestRunner.assertEqual(
            store.state.explore.x,
            walkX,
            'Movement frozen during DIALOGUE'
        )
        // Advance through script with Next (not close until last)
        var totalBeats = store.state.explore.dialogueBeats.length
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'DIALOGUE',
            'Next keeps conversation open mid-script'
        )
        TestRunner.assertEqual(
            store.state.explore.dialogueBeatIndex,
            1,
            'Next advances to beat 2'
        )
        // Finish remaining beats
        for (var bi = 1; bi < totalBeats; bi++) {
            store.state.app.lastConfirmAt = 0
            if (bi === totalBeats - 1) {
                window.exploreInput._autoInteract = true
            }
            store.dispatch('EXPLORE_INTERACT', {})
        }
        // Mid-tree branch (DESIGN §20) — last beat may offer choices
        if (store.state.explore.dialoguePhase === 'choose') {
            TestRunner.assert(
                store.state.explore.dialogueChoices &&
                    store.state.explore.dialogueChoices.length >= 1,
                'Script offers mid-tree choices after last beat'
            )
            var byeChoice = null
            var midChoices = store.state.explore.dialogueChoices
            for (var ci = 0; ci < midChoices.length; ci++) {
                if (midChoices[ci].next === 'end') {
                    byeChoice = midChoices[ci]
                    break
                }
            }
            store.state.app.lastConfirmAt = 0
            if (byeChoice) {
                store.dispatch('EXPLORE_DIALOGUE_PICK', {
                    choiceId: byeChoice.id,
                    label: byeChoice.label
                })
            } else {
                store.dispatch('EXPLORE_DIALOGUE_PICK', {
                    choiceId: midChoices[0].id,
                    label: midChoices[0].label
                })
                // If continued into another script, finish it
                while (store.state.app.gameMode === 'DIALOGUE') {
                    if (store.state.explore.dialoguePhase === 'choose') {
                        var chs = store.state.explore.dialogueChoices || []
                        var endC = null
                        for (var ei = 0; ei < chs.length; ei++) {
                            if (chs[ei].next === 'end') endC = chs[ei]
                        }
                        store.state.app.lastConfirmAt = 0
                        store.dispatch('EXPLORE_DIALOGUE_PICK', {
                            choiceId: (endC || chs[0]).id,
                            label: (endC || chs[0]).label
                        })
                        if (!endC) break
                    } else {
                        store.state.app.lastConfirmAt = 0
                        store.dispatch('EXPLORE_INTERACT', {})
                    }
                    if (
                        store.state.explore.dialogueBeatIndex > 20
                    ) {
                        break
                    }
                }
            }
        }
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'EXPLORE',
            'Bye on last beat closes dialogue to EXPLORE'
        )
        TestRunner.assert(
            store.state.explore.npcFamiliarity &&
                store.state.explore.npcFamiliarity[npc.id] >= 1,
            'Talking bumps NPC familiarity'
        )
        TestRunner.assert(
            store.state.explore.coolDowns[npc.id] > 0,
            'NPC enters cooldown after dialogue'
        )
        TestRunner.assert(
            !window.exploreInput._autoInteract,
            'Closing dialogue clears click-to-talk autoInteract (no refresh loop)'
        )
        // All campus NPCs ship with logical multi-beat scripts
        var allScripted = true
        for (var ni = 0; ni < config.campus.npcs.length; ni++) {
            var n = config.campus.npcs[ni]
            if (!n.scripts || !n.scripts.length || !n.scripts[0].beats) {
                allScripted = false
            }
        }
        TestRunner.assert(allScripted, 'Every campus NPC has conversation scripts')
        exploreSystem.update(store.state, 0.016)
        TestRunner.assert(
            store.state.explore.nearId !== npc.id,
            'Cooldown hides NPC prompt while still in range'
        )
        exploreSystem.update(store.state, 1.6)
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(
            store.state.explore.nearId,
            npc.id,
            'NPC prompt returns after cooldown'
        )

        // Familiarity unlocks gated scripts (DESIGN §20)
        store.state.explore.npcFamiliarity[npc.id] = 1
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        if (store.state.explore.dialoguePhase === 'choose') {
            var unlocked = false
            var oc = store.state.explore.dialogueChoices || []
            for (var oi = 0; oi < oc.length; oi++) {
                if (oc[oi].scriptId === 'schedule') unlocked = true
            }
            TestRunner.assert(
                unlocked,
                'Familiarity unlocks schedule talk choice for Rivera'
            )
            store.state.app.lastConfirmAt = 0
            store.dispatch('EXPLORE_DIALOGUE_PICK', {
                choiceId: oc[0].next === 'end' ? oc[1] && oc[1].id : oc[0].id,
                label: 'continue'
            })
        }
        // Close whatever talk started
        var guard = 0
        while (store.state.app.gameMode === 'DIALOGUE' && guard < 30) {
            guard++
            store.state.app.lastConfirmAt = 0
            if (store.state.explore.dialoguePhase === 'choose') {
                var xc = store.state.explore.dialogueChoices || []
                var endX = null
                for (var xi = 0; xi < xc.length; xi++) {
                    if (xc[xi].next === 'end') endX = xc[xi]
                }
                store.dispatch('EXPLORE_DIALOGUE_PICK', {
                    choiceId: (endX || xc[0]).id,
                    label: (endX || xc[0]).label
                })
            } else {
                store.dispatch('EXPLORE_INTERACT', {})
            }
        }
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'EXPLORE',
            'Familiarity talk closes cleanly'
        )

        // Mission door queues a quest and saves resume position
        var door = null
        for (var i = 0; i < config.campus.doors.length; i++) {
            if (config.campus.doors[i].kind === 'mission') {
                door = config.campus.doors[i]
                break
            }
        }
        store.state.explore.x = door.x + door.w / 2
        store.state.explore.y = door.y + door.h / 2
        var preQuestX = store.state.explore.x
        store.state.app.lastConfirmAt = 0
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assert(
            store.state.explore.pendingMission &&
                store.state.explore.pendingMission.scenarioId === door.scenarioId,
            'Mission door prepares a quest handoff'
        )
        TestRunner.assert(
            store.state.explore.resume &&
                store.state.explore.resume.x === preQuestX,
            'Quest door saves campus resume position'
        )

        // Plaza redesign (v0.17)
        TestRunner.assertEqual(config.campus.buildings.length, 7, 'Campus has 5 buildings plus football and volleyball yards')
        var football = null
        var volleyball = null
        var bauhinia = null
        for (var bi = 0; bi < config.campus.buildings.length; bi++) {
            if (config.campus.buildings[bi].id === 'football') football = config.campus.buildings[bi]
            if (config.campus.buildings[bi].id === 'volleyball') volleyball = config.campus.buildings[bi]
        }
        TestRunner.assert(football && football.walkable, 'Football pitch is walkable')
        TestRunner.assert(volleyball && volleyball.walkable, 'Volleyball court is walkable')
        var feats = config.campus.features || []
        for (var fi = 0; fi < feats.length; fi++) {
            if (feats[fi].id === 'feat-bauhinia') bauhinia = feats[fi]
        }
        TestRunner.assert(
            bauhinia &&
                bauhinia.study &&
                bauhinia.photos &&
                bauhinia.photos.length === 2,
            'Bauhinia tree has a two-photo study card'
        )
        var shelf = null
        var trophy = null
        var hoop = null
        var footballFeat = null
        var volleyballFeat = null
        for (var fj = 0; fj < feats.length; fj++) {
            if (feats[fj].id === 'feat-shelf') shelf = feats[fj]
            if (feats[fj].id === 'feat-trophy') trophy = feats[fj]
            if (feats[fj].id === 'feat-hoop') hoop = feats[fj]
            if (feats[fj].id === 'feat-football') footballFeat = feats[fj]
            if (feats[fj].id === 'feat-volleyball') volleyballFeat = feats[fj]
        }
        TestRunner.assert(shelf && shelf.study && shelf.photo, 'Bookshelf has a photo study card')
        TestRunner.assert(trophy && trophy.study && trophy.photo, 'Trophy case has a photo study card')
        TestRunner.assert(
            hoop && hoop.photo && hoop.photo.indexOf('basketball-hk') !== -1,
            'Basketball study uses a Hong Kong match photo'
        )
        TestRunner.assert(
            footballFeat && footballFeat.photo && footballFeat.photo.indexOf('football-match') !== -1,
            'Football study uses a real match photo'
        )
        TestRunner.assert(
            volleyballFeat &&
                volleyballFeat.photo &&
                volleyballFeat.photo.indexOf('volleyball-match') !== -1,
            'Volleyball study uses a real match photo'
        )
        var pictureBook = null
        var picks = config.campus.pickups
        for (var pk = 0; pk < picks.length; pk++) {
            if (picks[pk].id === 'item-book') pictureBook = picks[pk]
        }
        TestRunner.assert(
            pictureBook && pictureBook.photo && pictureBook.photo.indexOf('picture-book') !== -1,
            'Picture book pickup has a study photo'
        )
        var gardenCat = null
        var duck = null
        var helperDog = null
        var animals = config.campus.animals
        for (var aj = 0; aj < animals.length; aj++) {
            if (animals[aj].id === 'cat-2') gardenCat = animals[aj]
            if (animals[aj].id === 'duck-1') duck = animals[aj]
            if (animals[aj].id === 'dog-2') helperDog = animals[aj]
        }
        TestRunner.assert(
            gardenCat && gardenCat.photo && gardenCat.photo.indexOf('garden-cat') !== -1,
            'Garden cat has its own photo'
        )
        TestRunner.assert(duck && duck.study && duck.photo, 'Duck has a photo study card')
        TestRunner.assert(
            helperDog && helperDog.photo && helperDog.photo.indexOf('helper-dog') !== -1,
            'Helper dog study photo is wired'
        )
        TestRunner.assert(
            config.campus.plaza && config.campus.plaza.x === 1000,
            'Central plaza defined'
        )
        TestRunner.assertEqual(
            config.campus.width,
            2000,
            'Campus world width expanded for clarity'
        )
        TestRunner.assertEqual(
            config.campus.height,
            1300,
            'Campus world height expanded for clarity'
        )
        TestRunner.assert(
            config.campus.features.length >= 13,
            'Porch and yard features include sports and Bauhinia study spots'
        )
        TestRunner.assert(
            config.campus.paths && config.campus.paths.length === 7,
            'Seven colored building paths including sports yards'
        )
        TestRunner.assert(
            config.campus.features && config.campus.features.length >= 10,
            'Building features are interactable'
        )
        TestRunner.assert(
            config.campus.animals && config.campus.animals.length >= 8,
            'Ambient animals configured'
        )
        var feat = config.campus.features[0]
        store.state.app.gameMode = 'EXPLORE'
        store.state.explore.x = feat.x
        store.state.explore.y = feat.y
        exploreSystem.update(store.state, 1.6)
        store.state.app.lastConfirmAt = 0
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearKind, 'feature', 'Near building feature')
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'LOOK_TOAST',
            'Feature interact is LOOK_TOAST (cosmetic)'
        )
        store.state.app.gameMode = 'EXPLORE'
        store.state.explore.toast = ''
        var dog = null
        for (var ai = 0; ai < config.campus.animals.length; ai++) {
            if (config.campus.animals[ai].kind === 'dog') {
                dog = config.campus.animals[ai]
                break
            }
        }
        exploreSystem.update(store.state, 0.016)
        store.state.explore.x = store.state.explore.animals[dog.id].x
        store.state.explore.y = store.state.explore.animals[dog.id].y
        store.state.app.lastConfirmAt = 0
        exploreSystem.update(store.state, 0.016)
        TestRunner.assertEqual(store.state.explore.nearKind, 'animal', 'Near wandering animal')
        TestRunner.assertEqual(store.state.explore.nearAction, 'Study', 'Study dog prompt is Study')
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assertEqual(
            store.state.app.gameMode,
            'STUDY_CARD',
            'Friendly dog opens a study card'
        )
        TestRunner.assertEqual(
            exploreSystem.getInspect(store.state).id,
            dog.id,
            'Inspect lookup includes animals with study data'
        )
        store.dispatch('EXPLORE_CLOSE_INSPECT', {})
        var bird = null
        for (var bi2 = 0; bi2 < config.campus.animals.length; bi2++) {
            if (config.campus.animals[bi2].kind === 'bird') {
                bird = config.campus.animals[bi2]
                break
            }
        }
        store.state.app.gameMode = 'EXPLORE'
        store.state.explore.x = store.state.explore.animals[bird.id].x
        store.state.explore.y = store.state.explore.animals[bird.id].y
        store.state.app.lastConfirmAt = 0
        exploreSystem.update(store.state, 0.016)
        store.dispatch('EXPLORE_INTERACT', {})
        TestRunner.assert(
            store.state.explore.toast.indexOf('bird') !== -1 ||
                store.state.explore.toast.indexOf('flutter') !== -1,
            'Birds still show a short toast'
        )

        // Comfort / tutorial helpers exist
        TestRunner.assert(
            typeof config.loadTutorialDone === 'function',
            'Tutorial persistence helper exists'
        )
        store.dispatch('SET_SENSORY', { calmVisuals: true, simplifyUI: true })
        TestRunner.assert(
            store.state.app.sensory.calmVisuals && store.state.app.sensory.simplifyUI,
            'Calm visuals + simplify UI persist on sensory'
        )
        store.dispatch('SET_SENSORY', { realPhotos: false })
        TestRunner.assertEqual(
            store.state.app.sensory.realPhotos,
            false,
            'Real photos can be turned off'
        )
        store.dispatch('SET_SENSORY', { calmVisuals: false, simplifyUI: false, realPhotos: true })
    })()

    // --- Traditional Chinese game content (v0.27) ---
    ;(function() {
        var prev =
            (window.i18n && window.i18n.currentLocale) || 'en'
        try {
            window.i18n.setLocale('zh-TW')
            TestRunner.assertEqual(
                localStorage.getItem('storypath-locale'),
                'zh-TW',
                'setLocale persists zh-TW in localStorage'
            )
            TestRunner.assertEqual(
                document.documentElement.lang,
                'zh-TW',
                'document lang updates to zh-TW'
            )

            var vol = null
            var feats = (config.campus && config.campus.features) || []
            for (var i = 0; i < feats.length; i++) {
                if (feats[i].id === 'feat-volleyball') vol = feats[i]
            }
            TestRunner.assert(!!vol, 'Volleyball study entity exists in campus.js')
            TestRunner.assertEqual(
                vol.label,
                'Volleyball court',
                'campus.js volleyball label stays English'
            )
            var locVol = window.i18n.localizeEntity(vol)
            TestRunner.assert(
                locVol.label.indexOf('排球') !== -1,
                'localizeEntity volleyball is Chinese when locale is zh-TW'
            )
            TestRunner.assert(
                locVol.study && locVol.study.meaning.indexOf('排球') !== -1,
                'volleyball study meaning is Chinese'
            )

            TestRunner.assertEqual(
                window.i18n.localizeChoiceLabel(
                    'npc-chen',
                    'trivia',
                    'Try calm trivia'
                ),
                '試試冷靜問答',
                'Chen trivia choice is 試試冷靜問答'
            )
            TestRunner.assertEqual(
                window.i18n.localizeChoiceLabel(
                    'npc-chen',
                    'bye',
                    'Thanks — bye'
                ),
                '謝謝，再見',
                'Chen bye choice is 謝謝，再見'
            )

            TestRunner.assert(
                config.scenarios[0].title.indexOf('Fire') !== -1,
                'config.scenarios array stays English for validators'
            )
            var zhFire = config.getScenario('fire-drill')
            TestRunner.assert(
                zhFire.title.indexOf('火警') !== -1,
                'getScenario overlays fire-drill title in zh-TW'
            )
            TestRunner.assertEqual(
                window.i18n.t('schedDrill'),
                '演習',
                'schedule Drill chip is 演習'
            )
            TestRunner.assertEqual(
                window.i18n.t('signSoftee'),
                '雪糕',
                'softee sign chrome is 雪糕'
            )
            var locVan = window.i18n.localizeEntity(
                (function() {
                    var list = config.campus.features
                    for (var vi = 0; vi < list.length; vi++) {
                        if (list[vi].id === 'feat-softee') return list[vi]
                    }
                    return null
                })()
            )
            TestRunner.assert(
                locVan && locVan.label.indexOf('雪糕') !== -1,
                'feat-softee label overlays to 校園雪糕車'
            )
            TestRunner.assert(
                locVan.study && locVan.study.meaning.indexOf('富豪雪糕') !== -1,
                'feat-softee study mentions 富豪雪糕 in zh-TW'
            )
            TestRunner.assertEqual(
                window.i18n.localizeChoiceLabel(
                    'npc-softee',
                    'ask',
                    'Ask about the van'
                ),
                '問問這輛車',
                'softee vendor ask choice is Chinese'
            )
        } finally {
            window.i18n.setLocale('en')
            TestRunner.assertEqual(
                localStorage.getItem('storypath-locale'),
                'en',
                'locale restored to en after zh-TW tests'
            )
            TestRunner.assertEqual(
                window.i18n.localizeChoiceLabel(
                    'npc-chen',
                    'trivia',
                    'Try calm trivia'
                ),
                'Try calm trivia',
                'English choice labels return after restore'
            )
        }
        TestRunner.assertEqual(prev === 'en' || prev === 'zh-TW', true, 'locale tests ran')
    })()

    // --- Campus refine: ice cream van, goals, fence (v0.29) ---
    ;(function() {
        TestRunner.assertEqual(
            config.campus.buildings.length,
            7,
            'Campus still has 7 buildings (van is not a 4th quest building)'
        )
        TestRunner.assertEqual(
            config.campus.footballGoals.westFaceSign,
            1,
            'West football goal faceSign is +1 (net toward pitch)'
        )
        TestRunner.assertEqual(
            config.campus.footballGoals.eastFaceSign,
            -1,
            'East football goal faceSign is -1 (net toward pitch)'
        )
        TestRunner.assert(
            config.campus.footballGoals.westFaceSign ===
                -config.campus.footballGoals.eastFaceSign,
            'Football goals face inward (opposite faceSigns)'
        )
        TestRunner.assert(
            config.campus.fence &&
                config.campus.fence.inset >= 12 &&
                config.campus.fence.inset <= 20,
            'Perimeter fence inset aligns with the 30px walk clamp'
        )
        TestRunner.assertEqual(config.campus.softeeVan.x, 1380, 'Softee van parks at x 1380')
        TestRunner.assertEqual(config.campus.softeeVan.y, 520, 'Softee van parks at y 520')
        TestRunner.assert(
            config.campusSolidAt(1380, 520, 8),
            'Van footprint is a walk obstacle'
        )
        TestRunner.assert(
            !config.campusSolidAt(config.campus.spawn.x, config.campus.spawn.y, 8),
            'Spawn stays walkable inside the fence'
        )

        var softee = null
        var feats = config.campus.features || []
        for (var si = 0; si < feats.length; si++) {
            if (feats[si].id === 'feat-softee') softee = feats[si]
        }
        TestRunner.assert(
            softee && softee.study && softee.photos && softee.photos.length >= 1,
            'feat-softee is a study landmark with a photo'
        )
        TestRunner.assert(
            softee.study.why.indexOf('exam') !== -1 ||
                softee.study.why.indexOf('PTA') !== -1,
            'Van study lists school-event reasons'
        )
        var pickupIds = {}
        var picks = config.campus.pickups || []
        for (var pi = 0; pi < picks.length; pi++) pickupIds[picks[pi].id] = true
        TestRunner.assert(
            !pickupIds['feat-softee'],
            'Ice cream van is study-only, not a sparkle pickup'
        )

        var vendor = null
        var npcs = config.campus.npcs || []
        for (var ni = 0; ni < npcs.length; ni++) {
            if (npcs[ni].id === 'npc-softee') vendor = npcs[ni]
        }
        TestRunner.assert(
            vendor && vendor.scripts && vendor.scripts.length >= 2,
            'Vendor NPC stands at the hatch with talk scripts'
        )
        TestRunner.assert(
            vendor.scripts[0].beats.length >= 2 && vendor.scripts[0].beats.length <= 4,
            'Vendor scripts stay 2–4 beats'
        )

        var zhFeat = window.i18n.game.entities['feat-softee']
        var zhNpc = window.i18n.game.npcs['npc-softee']
        TestRunner.assert(
            zhFeat && zhFeat.study && zhFeat.label.indexOf('雪糕') !== -1,
            'zh-TW overlay keys exist for feat-softee'
        )
        TestRunner.assert(
            zhNpc && zhNpc.scripts && zhNpc.scripts.queue && zhNpc.choices.ask,
            'zh-TW overlay keys exist for npc-softee'
        )
        TestRunner.assert(
            zhNpc.scripts.queue.join(' ').indexOf('你可以') === -1 &&
                zhFeat.study.try.indexOf('你可以') === -1,
            'Chinese van copy avoids commanding 你可以'
        )

        if (window.exploreThree) {
            TestRunner.assert(
                typeof window.exploreThree.makeCampusFence === 'function',
                'exploreThree exports makeCampusFence'
            )
            TestRunner.assert(
                typeof window.exploreThree.makeSofteeVan === 'function',
                'exploreThree exports makeSofteeVan'
            )
            var faces = window.exploreThree.footballGoalFaceSigns()
            TestRunner.assertEqual(faces.west, 1, 'Exported west goal faceSign is 1')
            TestRunner.assertEqual(faces.east, -1, 'Exported east goal faceSign is -1')
        }
    })()

    // --- Softee two photos, larger van, yellow marker (v0.29.1) ---
    ;(function() {
        TestRunner.assertEqual(config.campus.softeeVan.scale, 1.8, 'Softee van scale is 1.8×')
        TestRunner.assertEqual(config.campus.softeeVan.w, 158, 'Softee van world length is 158')
        TestRunner.assertEqual(config.campus.softeeVan.d, 65, 'Softee van world depth is 65')
        TestRunner.assert(
            config.campus.softeeVan.scale >= 1.6 && config.campus.softeeVan.scale <= 2,
            'Van scale stays in the 1.6–2× range'
        )
        TestRunner.assert(
            config.campusSolidAt(1380, 520, 8),
            'Larger van footprint is still a walk obstacle'
        )
        TestRunner.assert(
            !config.campusSolidAt(1294, 520, 8),
            'West hatch stay-clear so the player can Look'
        )

        var softee = null
        var feats = config.campus.features || []
        for (var si = 0; si < feats.length; si++) {
            if (feats[si].id === 'feat-softee') softee = feats[si]
        }
        TestRunner.assert(
            softee && softee.photos && softee.photos.length >= 1,
            'feat-softee Study Card has a photo'
        )
        TestRunner.assert(
            softee.photos[0].src.indexOf('ice-cream.jpg') !== -1,
            'Photo is ice-cream.jpg'
        )
        TestRunner.assert(
            String(softee.photos.map(function (p) { return p.src }).join(' ')).indexOf('ICEcar') === -1,
            'No branded ICEcar still in the Study Card'
        )
        TestRunner.assert(
            softee.photos[0].caption.indexOf('cone') !== -1,
            'Cone caption uses Social Story voice'
        )
        TestRunner.assertEqual(
            softee.exploreMarker,
            true,
            'feat-softee keeps a yellow explore marker flag'
        )

        var vanObs = null
        var obs = config.campus.obstacles || []
        for (var oi = 0; oi < obs.length; oi++) {
            if (obs[oi].w === 144 && obs[oi].h === 65) vanObs = obs[oi]
        }
        TestRunner.assert(
            vanObs && vanObs.x === 1315 && vanObs.y === 488,
            'Van obstacle AABB matches the 1.8× footprint'
        )

        var zhFeat = window.i18n.game.entities['feat-softee']
        TestRunner.assert(
            zhFeat && zhFeat.photos && zhFeat.photos.length >= 1,
            'zh-TW overlay has softee photo caption'
        )
        TestRunner.assert(
            zhFeat.photos.join(' ').indexOf('你可以') === -1 &&
                zhFeat.study.try.indexOf('你可以') === -1,
            'zh softee captions avoid commanding 你可以'
        )

        if (window.exploreThree) {
            TestRunner.assert(
                typeof window.exploreThree.makeExploreMarker === 'function',
                'exploreThree exports makeExploreMarker'
            )
        }
    })()
})()
