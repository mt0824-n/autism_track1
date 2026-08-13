;(function() {
    'use strict'

    var MODES = {
        MENU: 'MENU',
        EXPLORE: 'EXPLORE',
        DIALOGUE: 'DIALOGUE',
        STUDY_CARD: 'STUDY_CARD',
        REST_STATION: 'REST_STATION',
        LOOK_TOAST: 'LOOK_TOAST',
        QUEST: 'QUEST',
        EDUCATOR_VIEW: 'EDUCATOR_VIEW'
    }

    function syncCharacterConfig(id) {
        if (!config.getCharacter) return
        config.character = config.getCharacter(id)
        config.heroSvg = config.character.svg
        config.heroLines = config.character.heroLines
    }

    /** Keep legacy app.screen in sync with GameMode (single authority = gameMode). */
    function applyGameMode(state, mode) {
        if (!state.app) return
        state.app.gameMode = mode
        if (mode === MODES.MENU) state.app.screen = 'menu'
        else if (mode === MODES.QUEST) state.app.screen = 'play'
        else if (mode === MODES.EDUCATOR_VIEW) state.app.screen = 'educator'
        else if (
            mode === MODES.EXPLORE ||
            mode === MODES.DIALOGUE ||
            mode === MODES.STUDY_CARD ||
            mode === MODES.REST_STATION ||
            mode === MODES.LOOK_TOAST
        ) {
            state.app.screen = 'explore'
        }
        if (mode !== MODES.QUEST) state.app.paused = false
    }

    function modeFromScreen(screen) {
        if (screen === 'menu') return MODES.MENU
        if (screen === 'play' || screen === 'complete') return MODES.QUEST
        if (screen === 'educator') return MODES.EDUCATOR_VIEW
        if (screen === 'explore') return MODES.EXPLORE
        if (screen === 'rules') return MODES.MENU
        return MODES.MENU
    }

    var appSystem = {
        MODES: MODES,
        applyGameMode: applyGameMode,

        /** True when campus WASD / click-to-walk may move the avatar. */
        canMoveExplore: function(state) {
            var m = state.app && state.app.gameMode
            return m === MODES.EXPLORE || m === MODES.LOOK_TOAST
        },

        /** True when proximity prompts may appear / fire. */
        canPromptExplore: function(state) {
            return state.app && state.app.gameMode === MODES.EXPLORE
        },

        /** Debounce confirm/cancel (300ms). Returns true if allowed. */
        tryConfirm: function(state, nowMs) {
            var t = typeof nowMs === 'number' ? nowMs : 0
            var last = (state.app && state.app.lastConfirmAt) || 0
            if (t && last && t - last < 300) return false
            if (state.app) state.app.lastConfirmAt = t || last + 300
            return true
        },

        init: function(store) {
            var savedId = config.loadSavedCharacterId
                ? config.loadSavedCharacterId()
                : 'knight'
            var savedName = config.loadPlayerName ? config.loadPlayerName() : ''
            var savedOutfit = config.loadOutfitId ? config.loadOutfitId() : 'classic'
            var sensory = config.loadSensory
                ? config.loadSensory()
                : config.defaultSensory()
            var progress = config.loadProgress
                ? config.loadProgress()
                : config.defaultProgress()

            // If saved outfit locked, fall back to classic
            if (
                config.isOutfitUnlocked &&
                !config.isOutfitUnlocked(progress, savedOutfit)
            ) {
                savedOutfit = 'classic'
            }

            store.state.app = {
                screen: 'menu',
                gameMode: MODES.MENU,
                anim: 0,
                paused: false,
                characterId: savedId,
                playerName: savedName,
                outfitId: savedOutfit,
                sensory: sensory,
                progress: progress,
                lastUnlockToast: '',
                lastConfirmAt: 0,
                educatorResumeMode: null,
                exploreHelpOpen: false,
                exploreComfortOpen: false,
                exploreFindsOpen: false
            }

            syncCharacterConfig(savedId)

            store.register('SET_GAME_MODE', function(state, payload) {
                var mode = payload && payload.mode
                if (!mode || !MODES[mode]) return
                applyGameMode(state, mode)
                state.app.anim = 0
            }, 'app')

            store.register('SET_SCREEN', function(state, payload) {
                var screen = payload.screen
                state.app.anim = 0
                if (screen !== 'play') state.app.paused = false
                // Educator: pause underneath mode; do not clobber resume
                if (screen === 'educator') {
                    if (state.app.gameMode !== MODES.EDUCATOR_VIEW) {
                        state.app.educatorResumeMode = state.app.gameMode || 'MENU'
                    }
                    applyGameMode(state, MODES.EDUCATOR_VIEW)
                    return
                }
                // Leaving educator via legacy screen nav
                if (
                    state.app.gameMode === MODES.EDUCATOR_VIEW &&
                    screen !== 'educator'
                ) {
                    state.app.educatorResumeMode = null
                }
                state.app.screen = screen
                // Compatibility: map screen → gameMode unless already a campus sub-mode
                var cur = state.app.gameMode
                var campusSub =
                    cur === MODES.DIALOGUE ||
                    cur === MODES.STUDY_CARD ||
                    cur === MODES.REST_STATION ||
                    cur === MODES.LOOK_TOAST
                if (screen === 'explore' && campusSub) {
                    // keep sub-mode
                } else {
                    applyGameMode(state, modeFromScreen(screen))
                }
            }, 'app')

            store.register('UI_PULSE', function(state) {
                state.app.anim = 1
            }, 'app')

            store.register('TOGGLE_PAUSE', function(state) {
                if (state.app.screen !== 'play') return
                state.app.paused = !state.app.paused
            }, 'app')

            store.register('SET_PAUSE', function(state, payload) {
                if (state.app.screen !== 'play') {
                    state.app.paused = false
                    return
                }
                state.app.paused = !!payload.paused
            }, 'app')

            store.register('SELECT_CHARACTER', function(state, payload) {
                var id = payload && payload.characterId
                var ch = config.getCharacter(id)
                if (!ch) return
                state.app.characterId = ch.id
                syncCharacterConfig(ch.id)
                if (config.saveCharacterId) config.saveCharacterId(ch.id)
            }, 'app')

            store.register('SET_PLAYER_NAME', function(state, payload) {
                var name = config.sanitizePlayerName
                    ? config.sanitizePlayerName(payload && payload.name)
                    : String((payload && payload.name) || '').trim()
                state.app.playerName = name
                if (config.savePlayerName) config.savePlayerName(name)
            }, 'app')

            store.register('SELECT_OUTFIT', function(state, payload) {
                var id = payload && payload.outfitId
                var outfit = config.getOutfit ? config.getOutfit(id) : null
                if (!outfit) return
                if (
                    config.isOutfitUnlocked &&
                    !config.isOutfitUnlocked(state.app.progress, outfit.id)
                ) {
                    return
                }
                state.app.outfitId = outfit.id
                if (config.saveOutfitId) config.saveOutfitId(outfit.id)
            }, 'app')

            store.register('SET_SENSORY', function(state, payload) {
                var cur = state.app.sensory || config.defaultSensory()
                var next = config.normalizeSensory({
                    motion:
                        payload && payload.motion != null
                            ? payload.motion
                            : cur.motion,
                    sound:
                        payload && payload.sound != null
                            ? payload.sound
                            : cur.sound,
                    contrast:
                        payload && payload.contrast != null
                            ? payload.contrast
                            : cur.contrast,
                    calmVisuals:
                        payload && payload.calmVisuals != null
                            ? payload.calmVisuals
                            : cur.calmVisuals,
                    simplifyUI:
                        payload && payload.simplifyUI != null
                            ? payload.simplifyUI
                            : cur.simplifyUI,
                    realPhotos:
                        payload && payload.realPhotos != null
                            ? payload.realPhotos
                            : cur.realPhotos
                })
                state.app.sensory = next
                if (config.saveSensory) config.saveSensory(next)
            }, 'app')

            store.register('EXPLORE_UI_TOGGLE', function(state, payload) {
                if (!state.app) return
                var key = payload && payload.panel
                if (key === 'help') {
                    state.app.exploreHelpOpen = !state.app.exploreHelpOpen
                    state.app.exploreComfortOpen = false
                    state.app.exploreFindsOpen = false
                } else if (key === 'comfort') {
                    state.app.exploreComfortOpen = !state.app.exploreComfortOpen
                    state.app.exploreHelpOpen = false
                    state.app.exploreFindsOpen = false
                } else if (key === 'finds') {
                    state.app.exploreFindsOpen = !state.app.exploreFindsOpen
                    state.app.exploreHelpOpen = false
                    state.app.exploreComfortOpen = false
                } else if (key === 'close') {
                    state.app.exploreHelpOpen = false
                    state.app.exploreComfortOpen = false
                    state.app.exploreFindsOpen = false
                }
            }, 'app')

            store.register('PROGRESS_COMPLETE_MISSION', function(state, payload) {
                var id = payload && payload.scenarioId
                if (!id) return
                var before = state.app.progress
                var after = config.applyMissionComplete(before, id, {
                    expected: !!(payload && payload.expected),
                    alternative: !!(payload && payload.alternative)
                })
                state.app.progress = after
                if (config.saveProgress) config.saveProgress(after)
                var newBadges = []
                for (var i = 0; i < after.badges.length; i++) {
                    if (before.badges.indexOf(after.badges[i]) === -1) {
                        newBadges.push(after.badges[i])
                    }
                }
                if (newBadges.length) {
                    state.app.lastUnlockToast = 'Badge unlocked!'
                } else if (
                    after.unlockedOutfits.length > before.unlockedOutfits.length
                ) {
                    state.app.lastUnlockToast = 'New outfit tint unlocked!'
                } else {
                    state.app.lastUnlockToast = ''
                }
            }, 'app')

            store.register('PROGRESS_MARK_STUDIED', function(state, payload) {
                var id = payload && payload.itemId
                if (!id || !config.markStudied) return
                var after = config.markStudied(state.app.progress, id)
                state.app.progress = after
                if (config.saveProgress) config.saveProgress(after)
            }, 'app')

            store.register('PROGRESS_NPC_SCRIPTS', function(state, payload) {
                var index = (payload && payload.index) || {}
                var fam =
                    payload && payload.familiarity
                        ? payload.familiarity
                        : null
                var p = state.app.progress || config.defaultProgress()
                var next = {
                    completed: p.completed || {},
                    badges: (p.badges || []).slice(),
                    unlockedOutfits: (p.unlockedOutfits || []).slice(),
                    studied: p.studied || {},
                    branches: p.branches || {},
                    npcScriptIndex: JSON.parse(JSON.stringify(index)),
                    npcFamiliarity: fam
                        ? JSON.parse(JSON.stringify(fam))
                        : JSON.parse(
                              JSON.stringify(p.npcFamiliarity || {})
                          )
                }
                state.app.progress = next
                if (config.saveProgress) config.saveProgress(next)
            }, 'app')

            store.register('OPEN_EDUCATOR', function(state) {
                if (state.app.gameMode === MODES.EDUCATOR_VIEW) return
                state.app.educatorResumeMode = state.app.gameMode || 'MENU'
                applyGameMode(state, MODES.EDUCATOR_VIEW)
            }, 'app')

            store.register('CLOSE_EDUCATOR', function(state) {
                var resume = state.app.educatorResumeMode || 'MENU'
                state.app.educatorResumeMode = null
                if (resume === 'QUEST') applyGameMode(state, MODES.QUEST)
                else if (resume === 'EXPLORE') applyGameMode(state, MODES.EXPLORE)
                else if (
                    resume === 'DIALOGUE' ||
                    resume === 'STUDY_CARD' ||
                    resume === 'REST_STATION' ||
                    resume === 'LOOK_TOAST'
                ) {
                    applyGameMode(state, resume)
                } else applyGameMode(state, MODES.MENU)
            }, 'app')
        },

        update: function(state, dt) {
            if (state.app && state.app.anim > 0) {
                state.app.anim = Math.max(0, state.app.anim - dt * 2.5)
            }
        },

        displayName: function(state) {
            var custom = state.app && state.app.playerName
            if (custom) return custom
            var ch =
                config.getCharacter && state.app
                    ? config.getCharacter(state.app.characterId)
                    : config.character
            return (ch && ch.displayName) || 'Me'
        },

        motionEnabled: function(state) {
            var m = state.app && state.app.sensory && state.app.sensory.motion
            return m !== 'off'
        }
    }

    window.appSystem = appSystem
})()
