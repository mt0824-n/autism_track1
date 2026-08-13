;(function() {
    'use strict'

    function emptyStory() {
        return {
            scenarioId: null,
            nodeId: null,
            sentenceIndex: 0,
            choiceTrail: [],
            stepKind: 'idle',
            done: false,
            pathRating: null,
            describeCount: 0,
            coachCount: 0,
            requestScreen: null,
            stars: 0,
            starFlash: 0,
            toast: '',
            toastT: 0,
            sceneFade: 0,
            beatsDone: 0,
            beatsTotal: 1,
            revealChars: 0,
            revealDone: true,
            lineText: '',
            sceneKey: 'school',
            visualKey: null,
            interactRequired: false,
            interactOptional: false,
            interactDone: true,
            interactHint: '',
            interactId: null,
            interactX: 50,
            interactY: 50,
            heroPulse: 0,
            sparkle: 0,
            heroMood: 'calm',
            pathWash: '',
            pathWashT: 0,
            discoverBurst: 0,
            feelingsPick: '',
            lastChoiceKind: '',
            choiceLocked: false,
            branchExpected: false,
            branchAlternative: false
        }
    }

    function heroToken(state) {
        var custom = state.app && state.app.playerName
        if (custom && String(custom).trim()) return String(custom).trim()
        return ''
    }

    function setupInteract(state, visual) {
        state.story.visualKey = visual || null
        var spot = visual && config.getHotspot ? config.getHotspot(visual) : null
        // Build Spec §4.2: hotspot is optional juice — never blocks Next
        if (spot && state.story.stepKind === 'sentence') {
            state.story.interactRequired = false
            state.story.interactOptional = true
            state.story.interactDone = false
            state.story.interactHint = spot.hint || spot.label
            state.story.interactId = spot.id
            state.story.interactX = spot.x
            state.story.interactY = spot.y
        } else {
            state.story.interactRequired = false
            state.story.interactOptional = false
            state.story.interactDone = true
            state.story.interactHint = ''
            state.story.interactId = null
        }
    }

    function currentNode(state) {
        var scenario = config.getScenario(state.story.scenarioId)
        if (!scenario) return null
        return scenario.nodes[state.story.nodeId] || null
    }

    function estimateBeats(scenario) {
        // Max beats across branches (sentences + 1 per choice node)
        var max = 0
        function dfs(nodeId, count) {
            var node = scenario.nodes[nodeId]
            if (!node) {
                if (count > max) max = count
                return
            }
            var add = node.sentences ? node.sentences.length : 0
            if (node.choice) {
                add += 1
                for (var i = 0; i < node.choice.options.length; i++) {
                    dfs(node.choice.options[i].next, count + add)
                }
                return
            }
            if (node.next) dfs(node.next, count + add)
            else if (count + add > max) max = count + add
        }
        dfs(scenario.start, 0)
        return Math.max(1, max)
    }

    function beginLine(state, text, visual) {
        var raw = text || ''
        state.story.lineText = config.formatStoryText
            ? config.formatStoryText(raw, heroToken(state))
            : raw
        state.story.revealChars = 0
        state.story.revealDone = state.story.lineText ? false : true
        // Reduced motion: show full line immediately (Build Spec §6)
        var motion = state.app && state.app.sensory && state.app.sensory.motion
        if (motion === 'off' && state.story.lineText) {
            state.story.revealChars = state.story.lineText.length
            state.story.revealDone = true
        }
        if (visual) {
            var nextScene = config.sceneForVisual(visual)
            if (nextScene !== state.story.sceneKey) {
                state.story.sceneKey = nextScene
                state.story.sceneFade = 1
            }
        }
        setupInteract(state, visual)
    }

    function syncVisibleLine(state) {
        var node = currentNode(state)
        if (!node) return
        if (state.story.stepKind === 'sentence' && node.sentences) {
            var s = node.sentences[state.story.sentenceIndex]
            beginLine(state, s.text, s.visual)
            return
        }
        if (state.story.stepKind === 'choice' && node.choice) {
            beginLine(state, node.choice.question, node.choice.visual || 'choice')
            state.story.revealDone = true
            state.story.revealChars = state.story.lineText.length
            // Choices are the interaction — no extra hotspot gate
            state.story.interactRequired = false
            state.story.interactDone = true
            state.story.interactHint = 'Choose a plan'
            // Unlock only when a fresh decision board is shown
            state.story.choiceLocked = false
        }
    }

    function refreshStepKind(state) {
        var node = currentNode(state)
        if (!node || state.story.done) {
            state.story.stepKind = 'done'
            return
        }
        if (node.sentences && state.story.sentenceIndex < node.sentences.length) {
            state.story.stepKind = 'sentence'
            return
        }
        if (node.choice) {
            state.story.stepKind = 'choice'
            return
        }
        state.story.stepKind = 'done'
    }

    function addStars(state, amount) {
        state.story.stars += amount
        state.story.starFlash = 1
        state.story.toast = '+' + amount + ' ★'
        state.story.toastT = 1
        state.story.sparkle = 1
    }

    function finalizePath(state) {
        var scenario = config.getScenario(state.story.scenarioId)
        if (!scenario) return
        var sentences = rulesLib.collectPathSentences(scenario, state.story.choiceTrail)
        var report = rulesLib.validateStorySentences(sentences)
        state.story.pathRating = report.rating
        state.story.describeCount = report.describeCount
        state.story.coachCount = report.coachCount
        state.story.done = true
        state.story.stepKind = 'done'
        state.story.requestScreen = 'complete'
        addStars(state, config.balance.starOnComplete)
        // Repair path always ends with ≥1 star (Build Spec §4.4) — never punish
        if (
            state.story.branchAlternative &&
            !state.story.branchExpected &&
            state.story.stars < 1
        ) {
            addStars(state, 1)
        }
        state.story.sceneKey = 'outside'
        beginLine(state, 'Story complete!', 'star')
        state.story.revealDone = true
        state.story.revealChars = state.story.lineText.length
    }

    var storySystem = {
        init: function(store) {
            store.state.story = emptyStory()

            store.register('START_SCENARIO', function(state, payload) {
                var scenario = config.getScenario(payload.scenarioId)
                if (!scenario) return
                state.story = {
                    scenarioId: scenario.id,
                    nodeId: scenario.start,
                    sentenceIndex: 0,
                    choiceTrail: [],
                    stepKind: 'sentence',
                    done: false,
                    pathRating: null,
                    describeCount: 0,
                    coachCount: 0,
                    requestScreen: 'play',
                    stars: 0,
                    starFlash: 0,
                    toast: '',
                    toastT: 0,
                    sceneFade: 0,
                    beatsDone: 0,
                    beatsTotal: estimateBeats(scenario),
                    revealChars: 0,
                    revealDone: false,
                    lineText: '',
                    sceneKey: 'school',
                    visualKey: null,
                    interactRequired: false,
                    interactOptional: false,
                    interactDone: true,
                    interactHint: '',
                    choiceLocked: false,
                    branchExpected: false,
                    branchAlternative: false,
                    interactId: null,
                    interactX: 50,
                    interactY: 50,
                    heroPulse: 0,
                    sparkle: 0,
                    heroMood: 'calm',
                    pathWash: '',
                    pathWashT: 0,
                    discoverBurst: 0,
                    feelingsPick: '',
                    lastChoiceKind: ''
                }
                refreshStepKind(state)
                syncVisibleLine(state)
            }, 'story')

            store.register('STORY_REVEAL_ALL', function(state) {
                if (state.app && state.app.paused) return
                if (state.story.revealDone) return
                state.story.revealChars = state.story.lineText.length
                state.story.revealDone = true
            }, 'story')

            store.register('INTERACT_HOTSPOT', function(state) {
                if (state.app && state.app.paused) return
                var need =
                    state.story.interactRequired || state.story.interactOptional
                if (!need || state.story.interactDone) return
                state.story.interactDone = true
                state.story.toast = 'Nice exploring!'
                state.story.toastT = 0.85
                state.story.heroPulse = 1
                state.story.discoverBurst = 1
                state.story.sparkle = 1
            }, 'story')

            store.register('TAP_HERO', function(state) {
                if (state.app && state.app.paused) return
                if (state.story.done || state.app.screen === 'menu') return
                var ch =
                    config.getCharacter && state.app
                        ? config.getCharacter(state.app.characterId)
                        : null
                var lines =
                    (ch && ch.heroLines) ||
                    config.heroLines || ['I can take this one step at a time.']
                var idx = state.story.beatsDone % lines.length
                var line = lines[idx]
                if (window.i18n && window.i18n.localizeHeroLine) {
                    line = window.i18n.localizeHeroLine(
                        ch && ch.id,
                        idx,
                        line
                    )
                }
                state.story.toast = line
                state.story.toastT = 1.1
                state.story.heroPulse = 1
            }, 'story')

            store.register('TAP_NPC', function(state, payload) {
                if (state.app && state.app.paused) return
                if (state.app.screen !== 'play' && state.app.gameMode !== 'QUEST') return
                var list = config.npcsForScene
                    ? config.npcsForScene(state.story.sceneKey)
                    : []
                var npc = null
                var i
                for (i = 0; i < list.length; i++) {
                    if (list[i].id === payload.npcId) {
                        npc = list[i]
                        break
                    }
                }
                // Fallback: any scene (sceneKey may change with visuals)
                if (!npc && config.sceneNpcs) {
                    for (var key in config.sceneNpcs) {
                        if (!config.sceneNpcs.hasOwnProperty(key)) continue
                        var arr = config.sceneNpcs[key] || []
                        for (i = 0; i < arr.length; i++) {
                            if (arr[i].id === payload.npcId) {
                                npc = arr[i]
                                break
                            }
                        }
                        if (npc) break
                    }
                }
                if (!npc || !npc.lines || !npc.lines.length) return
                var li = state.story.beatsDone % npc.lines.length
                var npcName =
                    window.i18n && window.i18n.localizeNpcName
                        ? window.i18n.localizeNpcName(npc)
                        : npc.name
                var npcLine =
                    window.i18n && window.i18n.localizeNpcBeat
                        ? window.i18n.localizeNpcBeat(
                              npc.id,
                              '',
                              li,
                              npc.lines[li]
                          )
                        : npc.lines[li]
                var sep =
                    window.i18n && window.i18n.isZh && window.i18n.isZh()
                        ? '：'
                        : ': '
                state.story.toast = npcName + sep + npcLine
                state.story.toastT = 1.25
            }, 'story')

            store.register('STORY_ADVANCE', function(state) {
                if (state.app && state.app.paused) return
                if (state.story.done) return

                if (!state.story.revealDone && state.story.stepKind === 'sentence') {
                    state.story.revealChars = state.story.lineText.length
                    state.story.revealDone = true
                    return
                }

                // Hotspots are optional — never block advance (Build Spec §4.2)

                var node = currentNode(state)
                if (!node) {
                    finalizePath(state)
                    return
                }

                if (node.sentences && state.story.sentenceIndex < node.sentences.length - 1) {
                    state.story.sentenceIndex += 1
                    state.story.beatsDone += 1
                    refreshStepKind(state)
                    syncVisibleLine(state)
                    return
                }

                if (node.choice) {
                    state.story.sentenceIndex = node.sentences ? node.sentences.length : 0
                    state.story.beatsDone += 1
                    refreshStepKind(state)
                    syncVisibleLine(state)
                    return
                }

                // leave current node
                state.story.beatsDone += 1
                if (node.next) {
                    state.story.nodeId = node.next
                    state.story.sentenceIndex = 0
                    refreshStepKind(state)
                    if (state.story.stepKind === 'done') finalizePath(state)
                    else syncVisibleLine(state)
                    return
                }

                finalizePath(state)
            }, 'story')

            store.register('PICK_FEELING', function(state, payload) {
                if (state.app && state.app.paused) return
                if (!state.story || state.story.done) return
                var feeling = payload && payload.feeling
                if (feeling !== 'calm' && feeling !== 'worried' && feeling !== 'brave') {
                    return
                }
                state.story.feelingsPick = feeling
                state.story.heroMood =
                    feeling === 'worried'
                        ? 'think'
                        : feeling === 'brave'
                          ? 'happy'
                          : 'calm'
                state.story.toast =
                    feeling === 'worried'
                        ? 'Worried feelings are okay.'
                        : feeling === 'brave'
                          ? 'Brave and careful can go together.'
                          : 'Calm is a good place to start.'
                state.story.toastT = 1.1
            }, 'story')

            store.register('STORY_CHOOSE', function(state, payload) {
                if (state.app && state.app.paused) return
                var node = currentNode(state)
                if (!node || !node.choice) return
                // Lock immediately — prevents double-tap racing two outcomes
                if (state.story.choiceLocked) return
                var option = null
                for (var i = 0; i < node.choice.options.length; i++) {
                    if (node.choice.options[i].id === payload.optionId) {
                        option = node.choice.options[i]
                        break
                    }
                }
                if (!option) return
                state.story.choiceLocked = true

                state.story.choiceTrail.push(option.id)
                state.story.beatsDone += 1
                state.story.lastChoiceKind = option.kind
                if (option.kind === 'expected') {
                    state.story.branchExpected = true
                    addStars(state, config.balance.starOnHelpfulChoice)
                    state.story.heroMood = 'happy'
                    state.story.pathWash = 'helpful'
                    state.story.pathWashT = 1.4
                } else {
                    state.story.branchAlternative = true
                    state.story.heroMood = 'think'
                    state.story.pathWash = 'repair'
                    state.story.pathWashT = 1.6
                    state.story.toast = 'A repair path — still safe.'
                    state.story.toastT = 1.2
                }
                state.story.nodeId = option.next
                state.story.sentenceIndex = 0
                refreshStepKind(state)
                syncVisibleLine(state)
                // If we left the decision, stay locked so a second tap cannot re-fire.
                // syncVisibleLine clears the lock only when a new choice board opens.
                if (state.story.stepKind !== 'choice') {
                    state.story.choiceLocked = true
                }
            }, 'story')

            store.register('STORY_RESET_PLAY', function(state) {
                var id = state.story.scenarioId
                if (!id) {
                    state.story = emptyStory()
                    state.story.requestScreen = 'menu'
                    return
                }
                var scenario = config.getScenario(id)
                state.story = {
                    scenarioId: scenario.id,
                    nodeId: scenario.start,
                    sentenceIndex: 0,
                    choiceTrail: [],
                    stepKind: 'sentence',
                    done: false,
                    pathRating: null,
                    describeCount: 0,
                    coachCount: 0,
                    requestScreen: 'play',
                    stars: 0,
                    starFlash: 0,
                    toast: '',
                    toastT: 0,
                    sceneFade: 0,
                    beatsDone: 0,
                    beatsTotal: estimateBeats(scenario),
                    revealChars: 0,
                    revealDone: false,
                    lineText: '',
                    sceneKey: 'school',
                    visualKey: null,
                    interactRequired: false,
                    interactOptional: false,
                    interactDone: true,
                    interactHint: '',
                    choiceLocked: false,
                    branchExpected: false,
                    branchAlternative: false,
                    interactId: null,
                    interactX: 50,
                    interactY: 50,
                    heroPulse: 0,
                    sparkle: 0,
                    heroMood: 'calm',
                    pathWash: '',
                    pathWashT: 0,
                    discoverBurst: 0,
                    feelingsPick: '',
                    lastChoiceKind: ''
                }
                refreshStepKind(state)
                syncVisibleLine(state)
            }, 'story')

            store.register('STORY_CLEAR_SCREEN_REQUEST', function(state) {
                state.story.requestScreen = null
            }, 'story')
        },

        update: function(state, dt) {
            if (!state.story) return
            if (state.app && state.app.paused) return
            if (state.story.starFlash > 0) {
                state.story.starFlash = Math.max(0, state.story.starFlash - dt / config.balance.starFlashSeconds)
            }
            if (state.story.toastT > 0) {
                state.story.toastT = Math.max(0, state.story.toastT - dt * 0.9)
                if (state.story.toastT === 0) state.story.toast = ''
            }
            if (state.story.sceneFade > 0) {
                state.story.sceneFade = Math.max(0, state.story.sceneFade - dt * 2.2)
            }
            if (state.story.heroPulse > 0) {
                state.story.heroPulse = Math.max(0, state.story.heroPulse - dt * 2)
            }
            if (state.story.sparkle > 0) {
                state.story.sparkle = Math.max(0, state.story.sparkle - dt * 1.2)
            }
            if (state.story.discoverBurst > 0) {
                state.story.discoverBurst = Math.max(0, state.story.discoverBurst - dt * 1.4)
            }
            if (state.story.pathWashT > 0) {
                state.story.pathWashT = Math.max(0, state.story.pathWashT - dt * 0.7)
                if (state.story.pathWashT === 0) state.story.pathWash = ''
            }
            if (state.story.stepKind !== 'sentence' || state.story.revealDone) return
            var cps = config.balance.typewriterCps
            state.story.revealChars += cps * dt
            if (state.story.revealChars >= state.story.lineText.length) {
                state.story.revealChars = state.story.lineText.length
                state.story.revealDone = true
            }
        },

        getVisibleStep: function(state) {
            var story = state.story
            if (!story || story.done || story.stepKind === 'done') {
                return { kind: 'done' }
            }
            var scenario = config.getScenario(story.scenarioId)
            if (!scenario) return { kind: 'done' }
            var node = scenario.nodes[story.nodeId]
            if (!node) return { kind: 'done' }

            var shown = story.lineText.slice(0, Math.floor(story.revealChars))

            if (story.stepKind === 'sentence' && node.sentences) {
                return {
                    kind: 'sentence',
                    sentence: node.sentences[story.sentenceIndex],
                    index: story.sentenceIndex,
                    total: node.sentences.length,
                    scenario: scenario,
                    shownText: shown,
                    revealDone: story.revealDone,
                    interactRequired: story.interactRequired,
                    interactOptional: story.interactOptional,
                    interactDone: story.interactDone,
                    interactHint: story.interactHint
                }
            }
            if (story.stepKind === 'choice' && node.choice) {
                return {
                    kind: 'choice',
                    choice: node.choice,
                    nodeId: story.nodeId,
                    scenario: scenario,
                    shownText: story.lineText
                }
            }
            return { kind: 'done' }
        }
    }

    window.storySystem = storySystem
})()
