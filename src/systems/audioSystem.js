;(function() {
    'use strict'

    var ctx = null
    var ambientOsc = null
    var ambientGain = null
    var unlocked = false

    function ensureCtx() {
        if (ctx) return ctx
        var AC = window.AudioContext || window.webkitAudioContext
        if (!AC) return null
        ctx = new AC()
        return ctx
    }

    function profile(state) {
        return (state && state.app && state.app.sensory) || {
            motion: 'full',
            sound: 'on',
            contrast: 'standard'
        }
    }

    function soundAllowed(state, kind) {
        var s = profile(state).sound
        if (s === 'off') return false
        if (s === 'ambient-only') return kind === 'ambient'
        return true
    }

    function playTone(cue, when) {
        var c = ensureCtx()
        if (!c || !cue) return
        if (c.state === 'suspended') {
            try {
                c.resume()
            } catch (e) {}
        }
        var t0 = (when != null ? when : c.currentTime) + 0.01
        var freqs = cue.freqs || [440]
        for (var i = 0; i < freqs.length; i++) {
            var osc = c.createOscillator()
            var g = c.createGain()
            osc.type = cue.type || 'sine'
            osc.frequency.value = freqs[i]
            var peak = (cue.gain || 0.04) * (1 - i * 0.12)
            var dur = cue.dur || 0.1
            var start = t0 + i * 0.05
            g.gain.setValueAtTime(0.0001, start)
            g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), start + 0.02)
            g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
            osc.connect(g)
            g.connect(c.destination)
            osc.start(start)
            osc.stop(start + dur + 0.02)
        }
    }

    function stopAmbient() {
        if (ambientOsc) {
            try {
                ambientOsc.stop()
            } catch (e) {}
            ambientOsc = null
        }
        if (ambientGain) {
            try {
                ambientGain.disconnect()
            } catch (e) {}
            ambientGain = null
        }
    }

    function startAmbient(state, sceneKey) {
        stopAmbient()
        if (!soundAllowed(state, 'ambient')) return
        if (profile(state).sound === 'off') return
        var c = ensureCtx()
        if (!c) return
        if (c.state === 'suspended') {
            try {
                c.resume()
            } catch (e) {}
        }
        var freq = config.ambientForScene
            ? config.ambientForScene(sceneKey)
            : 175
        ambientOsc = c.createOscillator()
        ambientGain = c.createGain()
        ambientOsc.type = 'sine'
        ambientOsc.frequency.value = freq
        ambientGain.gain.value = 0.012
        ambientOsc.connect(ambientGain)
        ambientGain.connect(c.destination)
        ambientOsc.start()
    }

    var audioSystem = {
        init: function(store) {
            store.register('AUDIO_UNLOCK', function() {
                unlocked = true
                ensureCtx()
                if (ctx && ctx.state === 'suspended') {
                    try {
                        ctx.resume()
                    } catch (e) {}
                }
            }, 'app')

            store.register('AUDIO_PLAY', function(state, payload) {
                if (!unlocked && payload && payload.force) unlocked = true
                if (!soundAllowed(state, 'cue')) return
                var id = payload && payload.cue
                var cue = config.audioCues && config.audioCues[id]
                if (!cue) return
                playTone(cue)
            }, 'app')

            store.register('AUDIO_SCENE', function(state, payload) {
                if (!unlocked) return
                var sound = profile(state).sound
                if (sound === 'off') {
                    stopAmbient()
                    return
                }
                // ambient bed only when sound is on or ambient-only
                startAmbient(state, (payload && payload.sceneKey) || 'school')
            }, 'app')
        },

        update: function() {},

        // Call from UI gestures so browsers allow audio
        unlock: function() {
            unlocked = true
            ensureCtx()
            if (ctx && ctx.state === 'suspended') {
                try {
                    ctx.resume()
                } catch (e) {}
            }
        },

        stopAmbient: stopAmbient,

        syncAmbient: function(state) {
            if (!unlocked) return
            var sound = profile(state).sound
            if (sound === 'off') {
                stopAmbient()
                return
            }
            if (!ambientOsc) {
                startAmbient(state, state.story && state.story.sceneKey)
            }
        }
    }

    window.audioSystem = audioSystem
})()
