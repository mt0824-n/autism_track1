;(function() {
    'use strict'

    var bound = false

    function setExploreKey(key, pressed) {
        var inp = window.exploreInput
        if (!inp) return
        // Movement only while GameMode allows it
        if (
            pressed &&
            window.appSystem &&
            !appSystem.canMoveExplore(store.state)
        ) {
            return
        }
        if (key === 'ArrowUp' || key === 'w' || key === 'W') inp.up = pressed
        if (key === 'ArrowDown' || key === 's' || key === 'S') inp.down = pressed
        if (key === 'ArrowLeft' || key === 'a' || key === 'A') inp.left = pressed
        if (key === 'ArrowRight' || key === 'd' || key === 'D') inp.right = pressed
        if (pressed) inp.target = null
    }

    function onKeyDown(ev) {
        var key = ev.key
        var mode = store.state.app.gameMode
        var M = appSystem.MODES
        var paused = store.state.app.paused

        if (key === 'Escape') {
            if (mode === M.QUEST || store.state.app.screen === 'play') {
                ev.preventDefault()
                store.dispatch('TOGGLE_PAUSE', {})
                return
            }
            if (mode === M.STUDY_CARD) {
                ev.preventDefault()
                store.dispatch('EXPLORE_CLOSE_INSPECT', {})
                return
            }
            if (
                mode === M.DIALOGUE ||
                mode === M.REST_STATION ||
                mode === M.LOOK_TOAST
            ) {
                ev.preventDefault()
                store.dispatch('EXPLORE_INTERACT', {})
                return
            }
            if (mode === M.EXPLORE || store.state.app.screen === 'explore') {
                ev.preventDefault()
                store.dispatch('SET_GAME_MODE', { mode: 'MENU' })
                if (window.exploreThree) window.exploreThree.dispose()
                return
            }
            return
        }

        // Campus modes (including dialogue / rest / look)
        if (
            mode === M.EXPLORE ||
            mode === M.DIALOGUE ||
            mode === M.REST_STATION ||
            mode === M.LOOK_TOAST ||
            mode === M.STUDY_CARD
        ) {
            if (
                mode !== M.STUDY_CARD &&
                (key === 'ArrowUp' ||
                    key === 'ArrowDown' ||
                    key === 'ArrowLeft' ||
                    key === 'ArrowRight' ||
                    key === 'w' ||
                    key === 'a' ||
                    key === 's' ||
                    key === 'd' ||
                    key === 'W' ||
                    key === 'A' ||
                    key === 'S' ||
                    key === 'D')
            ) {
                if (appSystem.canMoveExplore(store.state)) {
                    ev.preventDefault()
                    setExploreKey(key, true)
                }
                return
            }
            if (key === 'e' || key === 'E' || key === 'Enter' || key === ' ') {
                if (mode === M.STUDY_CARD) return
                ev.preventDefault()
                if (window.audioSystem) {
                    audioSystem.unlock()
                    store.dispatch('AUDIO_PLAY', { cue: 'tap', force: true })
                }
                store.dispatch('EXPLORE_INTERACT', {})
            }
            return
        }

        if (paused || mode !== M.QUEST) return

        if (key === 'Enter' || key === ' ') {
            ev.preventDefault()
            if (store.state.story.stepKind === 'sentence') {
                if (window.appSystem && !appSystem.tryConfirm(store.state, performance.now())) {
                    return
                }
                if (window.audioSystem) {
                    audioSystem.unlock()
                    store.dispatch('AUDIO_PLAY', { cue: 'next', force: true })
                }
                store.dispatch('STORY_ADVANCE', {})
            }
            return
        }

        if (key === '1' || key === '2') {
            var step = storySystem.getVisibleStep(store.state)
            if (step.kind !== 'choice') return
            if (window.appSystem && !appSystem.tryConfirm(store.state, performance.now())) {
                return
            }
            var idx = key === '1' ? 0 : 1
            var opt = step.choice.options[idx]
            if (!opt) return
            ev.preventDefault()
            if (window.audioSystem) {
                audioSystem.unlock()
                store.dispatch('AUDIO_PLAY', {
                    cue: opt.kind === 'expected' ? 'helpful' : 'repair',
                    force: true
                })
            }
            store.dispatch('SESSION_RECORD_CHOICE', {
                nodeId: step.nodeId,
                optionId: opt.id,
                label: opt.label,
                kind: opt.kind
            })
            store.dispatch('STORY_CHOOSE', { optionId: opt.id })
        }
    }

    function onKeyUp(ev) {
        var mode = store.state.app.gameMode
        var M = appSystem.MODES
        if (
            mode !== M.EXPLORE &&
            mode !== M.LOOK_TOAST &&
            store.state.app.screen !== 'explore'
        ) {
            return
        }
        setExploreKey(ev.key, false)
    }

    var inputHandler = {
        mount: function() {
            if (bound) return
            window.addEventListener('keydown', onKeyDown)
            window.addEventListener('keyup', onKeyUp)
            bound = true
        },
        unmount: function() {
            if (!bound) return
            window.removeEventListener('keydown', onKeyDown)
            window.removeEventListener('keyup', onKeyUp)
            bound = false
        }
    }

    window.inputHandler = inputHandler
})()
