;(function() {
    'use strict'
    window.config = window.config || {}

    // Soft, autism-friendly tone recipes (Hz + duration). No audio files.
    window.config.audioCues = {
        next: { freqs: [392, 494], dur: 0.08, gain: 0.04, type: 'sine' },
        helpful: { freqs: [523, 659, 784], dur: 0.12, gain: 0.05, type: 'sine' },
        repair: { freqs: [349, 440], dur: 0.16, gain: 0.035, type: 'triangle' },
        explore: { freqs: [440, 554], dur: 0.1, gain: 0.035, type: 'sine' },
        tap: { freqs: [330], dur: 0.06, gain: 0.03, type: 'sine' },
        complete: { freqs: [523, 659, 784, 988], dur: 0.14, gain: 0.045, type: 'sine' },
        ui: { freqs: [294], dur: 0.05, gain: 0.025, type: 'sine' }
    }

    window.config.ambientForScene = function(sceneKey) {
        var map = {
            school: 196,
            hallway: 175,
            alarm: 220,
            cafeteria: 165,
            outside: 147,
            desk: 185,
            title: 156
        }
        return map[sceneKey] || 175
    }
})()
