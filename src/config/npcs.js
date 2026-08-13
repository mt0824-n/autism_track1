;(function() {
    'use strict'
    window.config = window.config || {}

    var teacherSvg =
        '<svg class="npc-art" viewBox="0 0 120 180" aria-hidden="true">' +
        '<ellipse cx="60" cy="172" rx="28" ry="6" fill="rgba(0,0,0,0.12)"/>' +
        '<rect x="38" y="88" width="44" height="70" rx="14" fill="#3D7C74" stroke="#2A4A42" stroke-width="4"/>' +
        '<circle cx="60" cy="52" r="28" fill="#E0A888" stroke="#2A4A42" stroke-width="4"/>' +
        '<path d="M36 48c4-20 44-20 48 0" fill="#4B5563"/>' +
        '<circle cx="50" cy="52" r="3" fill="#2A4A42"/><circle cx="72" cy="52" r="3" fill="#2A4A42"/>' +
        '<path d="M50 66c6 7 16 7 22 0" stroke="#2A4A42" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<rect x="18" y="100" width="22" height="12" rx="6" fill="#E0A888" stroke="#2A4A42" stroke-width="3"/>' +
        '</svg>'

    var classmateSvg =
        '<svg class="npc-art" viewBox="0 0 120 180" aria-hidden="true">' +
        '<ellipse cx="60" cy="172" rx="26" ry="6" fill="rgba(0,0,0,0.12)"/>' +
        '<rect x="40" y="95" width="40" height="62" rx="14" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
        '<circle cx="60" cy="58" r="26" fill="#F0C4A8" stroke="#2A4A42" stroke-width="4"/>' +
        '<path d="M38 55c6-22 40-22 46 0" fill="#F59E0B"/>' +
        '<circle cx="50" cy="58" r="3" fill="#2A4A42"/><circle cx="72" cy="58" r="3" fill="#2A4A42"/>' +
        '<path d="M50 72c6 6 14 6 20 0" stroke="#2A4A42" stroke-width="3" fill="none"/>' +
        '</svg>'

    var helperSvg =
        '<svg class="npc-art" viewBox="0 0 120 180" aria-hidden="true">' +
        '<ellipse cx="60" cy="172" rx="26" ry="6" fill="rgba(0,0,0,0.12)"/>' +
        '<rect x="40" y="95" width="40" height="62" rx="14" fill="#FCA5A5" stroke="#2A4A42" stroke-width="4"/>' +
        '<circle cx="60" cy="58" r="26" fill="#E8B89D" stroke="#2A4A42" stroke-width="4"/>' +
        '<path d="M38 52c8-24 44-20 48 6" fill="#7C3AED"/>' +
        '<circle cx="50" cy="58" r="3" fill="#2A4A42"/><circle cx="72" cy="58" r="3" fill="#2A4A42"/>' +
        '<path d="M52 74h18" stroke="#2A4A42" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>'

    // Scene → patrolling/static NPCs (reuse one art pipeline)
    window.config.sceneNpcs = {
        school: [
            {
                id: 'teacher-yard',
                name: 'Ms. Rivera',
                role: 'teacher',
                x: 82,
                y: 48,
                svg: teacherSvg,
                lines: [
                    'The school day has a plan we can follow.',
                    'I am here if a student needs help.',
                    'Practice makes busy moments clearer.'
                ]
            },
            {
                id: 'pal-yard',
                name: 'Sam',
                role: 'classmate',
                x: 78,
                y: 68,
                svg: classmateSvg,
                lines: [
                    'I like walking to class with friends.',
                    'We can line up together.',
                    'Asking for help is okay.'
                ]
            }
        ],
        hallway: [
            {
                id: 'teacher-hall',
                name: 'Mr. Chen',
                role: 'teacher',
                x: 80,
                y: 46,
                svg: teacherSvg,
                lines: [
                    'Hallways work best when we walk calmly.',
                    'I can help if something feels confusing.',
                    'Our class stays together.'
                ]
            }
        ],
        alarm: [
            {
                id: 'teacher-drill',
                name: 'Ms. Rivera',
                role: 'teacher',
                x: 82,
                y: 50,
                svg: teacherSvg,
                lines: [
                    'A drill is practice for safety.',
                    'We line up and walk outside together.',
                    'It is okay if the sound feels strong.'
                ]
            }
        ],
        cafeteria: [
            {
                id: 'helper-cafe',
                name: 'Jordan',
                role: 'helper',
                x: 84,
                y: 42,
                svg: helperSvg,
                lines: [
                    'Lunch can be noisy. Tools can help.',
                    'An adult can find a quieter seat.',
                    'I pack headphones on loud days.'
                ]
            },
            {
                id: 'pal-cafe',
                name: 'Sam',
                role: 'classmate',
                x: 78,
                y: 68,
                svg: classmateSvg,
                lines: [
                    'I chew slowly when it is busy.',
                    'We can sit near a friend.',
                    'Asking for a quieter spot is smart.'
                ]
            }
        ],
        outside: [
            {
                id: 'teacher-out',
                name: 'Ms. Rivera',
                role: 'teacher',
                x: 78,
                y: 52,
                svg: teacherSvg,
                lines: [
                    'This is our safe meeting spot.',
                    'When the drill ends, we return to class.',
                    'Everyone matters in the line.'
                ]
            }
        ],
        desk: [
            {
                id: 'teacher-class',
                name: 'Mr. Chen',
                role: 'teacher',
                x: 74,
                y: 48,
                svg: teacherSvg,
                lines: [
                    'I like clear questions about the work.',
                    'Raising a hand is a good signal.',
                    'Stuck moments can have a next step.'
                ]
            }
        ],
        title: []
    }

    window.config.npcsForScene = function(sceneKey) {
        return window.config.sceneNpcs[sceneKey] || []
    }
})()
