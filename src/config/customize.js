;(function() {
    'use strict'
    window.config = window.config || {}

    var NAME_KEY = 'storypath.playerName.v1'
    var OUTFIT_KEY = 'storypath.outfitId.v1'
    var SENSORY_KEY = 'storypath.sensory.v1'
    var TUTORIAL_KEY = 'storypath.exploreTutorial.v1'

    // Cheap "material swap" equivalent: hue/sat filters on the hero SVG
    window.config.outfits = [
        { id: 'classic', label: 'Classic', hue: 0, sat: 1 },
        { id: 'sunset', label: 'Sunset', hue: 28, sat: 1.05 },
        { id: 'mint', label: 'Mint', hue: -48, sat: 1.05 },
        { id: 'berry', label: 'Berry', hue: 155, sat: 1.1 },
        { id: 'mono', label: 'Moon', hue: 0, sat: 0.15 }
    ]

    window.config.getOutfit = function(id) {
        for (var i = 0; i < window.config.outfits.length; i++) {
            if (window.config.outfits[i].id === id) return window.config.outfits[i]
        }
        return window.config.outfits[0]
    }

    window.config.outfitFilter = function(id) {
        var o = window.config.getOutfit(id)
        return 'hue-rotate(' + o.hue + 'deg) saturate(' + o.sat + ')'
    }

    window.config.sanitizePlayerName = function(raw) {
        var s = String(raw || '')
            .replace(/[^\w\s\-'.]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
        if (s.length > 16) s = s.slice(0, 16)
        return s
    }

    window.config.loadPlayerName = function() {
        try {
            return window.config.sanitizePlayerName(localStorage.getItem(NAME_KEY) || '')
        } catch (e) {
            return ''
        }
    }

    window.config.savePlayerName = function(name) {
        try {
            localStorage.setItem(NAME_KEY, name || '')
        } catch (e) {}
    }

    window.config.loadOutfitId = function() {
        try {
            var id = localStorage.getItem(OUTFIT_KEY)
            if (id && window.config.getOutfit(id)) return id
        } catch (e) {}
        return 'classic'
    }

    window.config.saveOutfitId = function(id) {
        try {
            localStorage.setItem(OUTFIT_KEY, id)
        } catch (e) {}
    }

    window.config.defaultSensory = function() {
        return {
            // Sensory refine: prefer calm motion; full is optional polish
            motion: 'reduced',
            sound: 'on',
            contrast: 'standard',
            calmVisuals: false,
            simplifyUI: false,
            realPhotos: true
        }
    }

    window.config.normalizeSensory = function(raw) {
        var d = window.config.defaultSensory()
        var s = raw || {}
        var motion = s.motion
        var sound = s.sound
        var contrast = s.contrast
        if (motion !== 'full' && motion !== 'reduced' && motion !== 'off') motion = d.motion
        if (sound !== 'on' && sound !== 'ambient-only' && sound !== 'off') sound = d.sound
        if (contrast !== 'standard' && contrast !== 'high' && contrast !== 'soft') {
            contrast = d.contrast
        }
        return {
            motion: motion,
            sound: sound,
            contrast: contrast,
            calmVisuals: !!s.calmVisuals,
            simplifyUI: !!s.simplifyUI,
            realPhotos: s.realPhotos === false ? false : true
        }
    }

    window.config.loadSensory = function() {
        try {
            var raw = localStorage.getItem(SENSORY_KEY)
            if (!raw) return window.config.defaultSensory()
            return window.config.normalizeSensory(JSON.parse(raw))
        } catch (e) {
            return window.config.defaultSensory()
        }
    }

    window.config.saveSensory = function(sensory) {
        try {
            localStorage.setItem(
                SENSORY_KEY,
                JSON.stringify(window.config.normalizeSensory(sensory))
            )
        } catch (e) {}
    }

    window.config.loadTutorialDone = function() {
        try {
            return localStorage.getItem(TUTORIAL_KEY) === '1'
        } catch (e) {
            return false
        }
    }

    window.config.saveTutorialDone = function(done) {
        try {
            if (done) localStorage.setItem(TUTORIAL_KEY, '1')
            else localStorage.removeItem(TUTORIAL_KEY)
        } catch (e) {}
    }

    /** CSS class list for root shell from sensory profile */
    window.config.sensoryClassNames = function(sensory) {
        var s = window.config.normalizeSensory(sensory)
        return (
            'sensory-motion-' +
            s.motion +
            ' sensory-sound-' +
            s.sound +
            ' sensory-contrast-' +
            s.contrast +
            (s.calmVisuals ? ' sensory-calm' : '') +
            (s.simplifyUI ? ' sensory-simplify' : '')
        )
    }
})()
