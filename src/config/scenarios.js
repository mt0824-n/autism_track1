;(function() {
    'use strict'
    window.config = window.config || {}

    /**
     * Resolve {hero} per Build Spec §10.
     * Named hero → third person with that name.
     * No custom name → first-person rewrites (never second-person "you").
     */
    window.config.formatStoryText = function(text, heroName) {
        var raw = String(text || '')
        var hero = heroName && String(heroName).trim()
        var zh = window.i18n && window.i18n.isZh && window.i18n.isZh()
        if (zh) {
            if (hero) return raw.replace(/\{hero\}/g, hero)
            return raw.replace(/\{hero\}的/g, '我的').replace(/\{hero\}/g, '我')
        }
        if (hero) return raw.replace(/\{hero\}/g, hero)
        return raw
            .replace(/\{hero\}'s/g, 'my')
            .replace(/\{hero\} puts/g, 'I put')
            .replace(/\{hero\} walks/g, 'I walk')
            .replace(/\{hero\} sits/g, 'I sit')
            .replace(/\{hero\} stays/g, 'I stay')
            .replace(/\{hero\} heads/g, 'I head')
            .replace(/\{hero\} holds/g, 'I hold')
            .replace(/\{hero\} keeps/g, 'I keep')
            .replace(/\{hero\} nods/g, 'I nod')
            .replace(/\{hero\} takes/g, 'I take')
            .replace(/\{hero\} has /g, 'I have ')
            .replace(/\{hero\} knows/g, 'I know')
            .replace(/\{hero\}/g, 'I')
    }

    window.config.scenarios = [
        {
            id: 'fire-drill',
            title: 'When There Is a Fire Drill at School',
            goal: 'Adapting to a fire drill',
            audience: 'student',
            summary:
                'A calm Social Story about fire-drill practice, soft tools, and walking with the class.',
            visual: 'bell',
            minutes: '4 min',
            difficulty: 'Easy',
            start: 'intro',
            nodes: {
                intro: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'Sometimes at school, a loud bell rings. This is called a fire drill.',
                            visual: 'bell'
                        },
                        {
                            type: 'descriptive',
                            text: 'A fire drill is a practice. It helps everyone learn what to do, even though there is no real fire.',
                            visual: 'practice'
                        }
                    ],
                    next: 'body1'
                },
                body1: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'There is a green exit sign near the door. It shows the way outside.',
                            visual: 'school'
                        },
                        {
                            type: 'perspective',
                            text: 'The bell can feel loud and sudden. Many students feel a little surprised when it starts.',
                            visual: 'feelings'
                        },
                        {
                            type: 'descriptive',
                            text: '{hero} has a few ways to feel more comfortable during the drill.',
                            visual: 'choice'
                        }
                    ],
                    next: 'decision1'
                },
                decision1: {
                    choice: {
                        prompt: 'I can try a calm plan during the fire drill.',
                        visual: 'choice',
                        question: 'The alarm is loud. What can I try to do?',
                        options: [
                            {
                                id: 'headphones-lineup',
                                label: 'I can try: put on my soft headphones, and walk with my class to the line-up spot.',
                                kind: 'expected',
                                next: 'pathExpected'
                            },
                            {
                                id: 'hide-desk',
                                label: 'Another try: cover my ears and stay in my seat.',
                                kind: 'alternative',
                                next: 'pathAlt'
                            }
                        ]
                    }
                },
                pathExpected: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} puts on soft headphones and walks calmly with the class outside. The teacher says, "Great walking, everyone."',
                            visual: 'lineup'
                        },
                        {
                            type: 'affirmative',
                            text: 'Outside, it is quieter, and the class waits together until the drill is over.',
                            visual: 'outside'
                        }
                    ],
                    next: 'conclusion'
                },
                pathAlt: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} stays in the seat with hands over ears. That is okay — some students need a moment before they are ready to move.',
                            visual: 'desk'
                        }
                    ],
                    next: 'repair'
                },
                repair: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'The teacher walks over and says, "Whenever it feels ready, we can walk together."',
                            visual: 'teacher'
                        },
                        {
                            type: 'affirmative',
                            text: '{hero} puts on soft headphones, takes the teacher\'s hand, and walks outside. The class is still there, waiting calmly.',
                            visual: 'outside'
                        }
                    ],
                    next: 'conclusion'
                },
                conclusion: {
                    sentences: [
                        {
                            type: 'affirmative',
                            text: 'Fire drills are practice for staying safe. {hero} knows the bell means it is time to walk to the exit, calmly, with the class.',
                            visual: 'shield'
                        }
                    ]
                }
            }
        },
        {
            id: 'noisy-cafeteria',
            title: 'Eating Lunch in a Noisy Cafeteria',
            goal: 'A noisy cafeteria',
            audience: 'student',
            summary:
                'A Social Story about cafeteria noise, quiet tables, and soft headphones.',
            visual: 'cafeteria',
            minutes: '4 min',
            difficulty: 'Easy',
            start: 'intro',
            nodes: {
                intro: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'At lunchtime, many students eat together in the cafeteria.',
                            visual: 'cafeteria'
                        },
                        {
                            type: 'descriptive',
                            text: 'The cafeteria can be a noisy place. Trays clatter, chairs scrape, and many voices talk at once.',
                            visual: 'sound'
                        }
                    ],
                    next: 'body1'
                },
                body1: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'There is often a quieter table near the window, away from the busiest area.',
                            visual: 'cafeteria'
                        },
                        {
                            type: 'perspective',
                            text: 'It is normal to feel like the noise is a lot sometimes. Lots of students feel that way.',
                            visual: 'feelings'
                        },
                        {
                            type: 'descriptive',
                            text: '{hero} has a few ways to make lunchtime feel calmer.',
                            visual: 'choice'
                        }
                    ],
                    next: 'decision1'
                },
                decision1: {
                    choice: {
                        prompt: 'I can try a calm plan for a noisy lunch.',
                        visual: 'choice',
                        question: 'Lunch feels very loud. What can I try to do?',
                        options: [
                            {
                                id: 'tools-ask',
                                label: 'I can try: sit at the quieter table, and wear my soft headphones while I eat.',
                                kind: 'expected',
                                next: 'pathExpected'
                            },
                            {
                                id: 'cover-leave',
                                label: 'Another try: try to leave the cafeteria without telling anyone.',
                                kind: 'alternative',
                                next: 'pathAlt'
                            }
                        ]
                    }
                },
                pathExpected: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} sits at the quiet table with headphones on. Lunch feels calmer, and there is still time to talk with a friend nearby.',
                            visual: 'headphones'
                        },
                        {
                            type: 'affirmative',
                            text: 'A calm plan can make a busy room feel easier.',
                            visual: 'star'
                        }
                    ],
                    next: 'conclusion'
                },
                pathAlt: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} heads for the door. A staff member notices and gently asks if everything is okay.',
                            visual: 'teacher'
                        }
                    ],
                    next: 'repair'
                },
                repair: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'The staff member says, "There is a quieter table over there, if that sounds good."',
                            visual: 'teacher'
                        },
                        {
                            type: 'affirmative',
                            text: '{hero} walks over, sits down, and lunch feels easier from there.',
                            visual: 'cafeteria'
                        }
                    ],
                    next: 'conclusion'
                },
                conclusion: {
                    sentences: [
                        {
                            type: 'affirmative',
                            text: 'The cafeteria can be loud, and that is okay. {hero} knows a quiet table and soft headphones can help lunchtime feel calmer.',
                            visual: 'shield'
                        }
                    ]
                }
            }
        },
        {
            id: 'ask-for-help',
            title: 'When I Need Help With Classwork',
            goal: 'Asking for help in class',
            audience: 'student',
            summary:
                'A Social Story about stuck feelings and clear ways to ask for help.',
            visual: 'practice',
            minutes: '4 min',
            difficulty: 'Easy',
            start: 'intro',
            nodes: {
                intro: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'Sometimes during class, a worksheet or question feels tricky.',
                            visual: 'school'
                        },
                        {
                            type: 'affirmative',
                            text: 'Feeling stuck happens to everyone sometimes — it does not mean anything went wrong.',
                            visual: 'feelings'
                        }
                    ],
                    next: 'body1'
                },
                body1: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'There is a small help card on {hero}\'s desk. Holding it up is one way to ask for help without talking out loud.',
                            visual: 'practice'
                        },
                        {
                            type: 'descriptive',
                            text: 'The teacher checks the room often and looks for students who might need help.',
                            visual: 'teacher'
                        },
                        {
                            type: 'descriptive',
                            text: '{hero} has a few ways to get help with the tricky question.',
                            visual: 'choice'
                        }
                    ],
                    next: 'decision1'
                },
                decision1: {
                    choice: {
                        prompt: 'I can try a clear way to get help.',
                        visual: 'choice',
                        question: 'The work feels stuck. What can I try to do?',
                        options: [
                            {
                                id: 'raise-ask',
                                label: 'I can try: raise my hand, or hold up my help card.',
                                kind: 'expected',
                                next: 'pathExpected'
                            },
                            {
                                id: 'hide-work',
                                label: 'Another try: stay quiet and keep looking at the page.',
                                kind: 'alternative',
                                next: 'pathAlt'
                            }
                        ]
                    }
                },
                pathExpected: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} holds up the help card. The teacher comes over quickly and explains the question in a new way. It makes sense now.',
                            visual: 'practice'
                        },
                        {
                            type: 'affirmative',
                            text: 'Asking for help is a brave learning skill.',
                            visual: 'star'
                        }
                    ],
                    next: 'conclusion'
                },
                pathAlt: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: '{hero} keeps looking at the page. The question still feels tricky, and that is a hard feeling to sit with.',
                            visual: 'desk'
                        }
                    ],
                    next: 'repair'
                },
                repair: {
                    sentences: [
                        {
                            type: 'descriptive',
                            text: 'The teacher walks by, notices, and says, "Would the help card be useful right now?"',
                            visual: 'teacher'
                        },
                        {
                            type: 'affirmative',
                            text: '{hero} nods and holds it up. The teacher explains, and the question makes more sense.',
                            visual: 'practice'
                        }
                    ],
                    next: 'conclusion'
                },
                conclusion: {
                    sentences: [
                        {
                            type: 'affirmative',
                            text: 'Everyone needs help sometimes. {hero} knows raising a hand or using the help card is a good way to ask.',
                            visual: 'shield'
                        }
                    ]
                }
            }
        }
    ]

    window.config.getScenario = function(id) {
        for (var i = 0; i < window.config.scenarios.length; i++) {
            if (window.config.scenarios[i].id === id) return window.config.scenarios[i]
        }
        return null
    }
})()
