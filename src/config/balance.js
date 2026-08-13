;(function() {
    'use strict'
    window.config = window.config || {}

    window.config.balance = {
        // characters revealed per second during dialog typewriter
        typewriterCps: 38,
        // stars
        starOnHelpfulChoice: 1,
        starOnComplete: 1,
        // soft pulse when a star is earned (seconds of HUD highlight via anim)
        starFlashSeconds: 0.8
    }
})()
