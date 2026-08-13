;(function() {
    'use strict'
    window.config = window.config || {}

    // Interactive scene spots — clear mid/right focus (hero uses left lane)
    // Positions are % of stage; avoid 0–25% X (hero) and stacked mid clutter.
    window.config.hotspots = {
        school: {
            id: 'door',
            label: 'Tap the school door',
            hint: 'Find the glowing door',
            x: 58,
            y: 58
        },
        bell: {
            id: 'bell',
            label: 'Tap the practice bell',
            hint: 'Tap the glowing bell',
            x: 62,
            y: 36
        },
        practice: {
            id: 'check',
            label: 'Tap the check mark',
            hint: 'Tap the glowing check',
            x: 64,
            y: 42
        },
        teacher: {
            id: 'teacher',
            label: 'Wave to the teacher',
            hint: 'Tap the glowing teacher',
            x: 72,
            y: 48
        },
        shield: {
            id: 'shield',
            label: 'Tap the safety shield',
            hint: 'Tap the glowing shield',
            x: 70,
            y: 40
        },
        sound: {
            id: 'sound',
            label: 'Notice the sound waves',
            hint: 'Tap the glowing sound',
            x: 68,
            y: 34
        },
        feelings: {
            id: 'heart-face',
            label: 'Check in with feelings',
            hint: 'Tap the glowing face',
            x: 60,
            y: 44
        },
        choice: {
            id: 'paths',
            label: 'Look at both paths',
            hint: 'Tap the glowing paths',
            x: 58,
            y: 52
        },
        lineup: {
            id: 'line',
            label: 'Join the class line',
            hint: 'Tap the glowing line',
            x: 55,
            y: 58
        },
        outside: {
            id: 'tree',
            label: 'Look at the safe meeting spot',
            hint: 'Tap the glowing tree',
            x: 34,
            y: 62
        },
        desk: {
            id: 'desk',
            label: 'Touch the desk gently',
            hint: 'Tap the glowing desk',
            x: 58,
            y: 56
        },
        star: {
            id: 'star',
            label: 'Collect a calm spark',
            hint: 'Tap the glowing star',
            x: 74,
            y: 28
        },
        heart: {
            id: 'heart',
            label: 'Remember kindness',
            hint: 'Tap the glowing heart',
            x: 70,
            y: 38
        },
        cafeteria: {
            id: 'tray',
            label: 'Find the lunch tray',
            hint: 'Tap the glowing tray',
            x: 48,
            y: 58
        },
        headphones: {
            id: 'headphones',
            label: 'Try the headphones',
            hint: 'Tap the glowing headphones',
            x: 76,
            y: 46
        }
    }

    window.config.heroLines = [
        'I can take this one step at a time.',
        'I am practicing a calm plan.',
        'Help is okay when I need it.',
        'My body can feel ready soon.',
        'I am learning what works for me.'
    ]

    window.config.getHotspot = function(visual) {
        return window.config.hotspots[visual] || null
    }
})()
