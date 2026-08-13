;(function() {
    'use strict'
    window.config = window.config || {}

    var STORAGE_KEY = 'storypath.characterId.v1'

    /**
     * Playable avatars (PEGI 7 school-quest skins).
     * Inspired by fantasy knight / cyber rogue / chibi mascot style briefs.
     */
    window.config.characters = [
        {
            id: 'knight',
            name: 'Me',
            displayName: 'Kai',
            classLabel: 'Fantasy Knight',
            role: 'Brave crystal knight',
            blurb: 'Golden armor, calm smirk, and a glowing blue crystal blade — ready for school quests.',
            motivation: 'Face busy school moments with courage and a clear plan.',
            traits: ['brave', 'steady', 'kind'],
            accent: '#3B82F6',
            heroLines: [
                'I can face this moment with a calm plan.',
                'My crystal blade is for courage, not harm.',
                'I am brave when I ask for help.',
                'One steady step is enough.',
                'I can protect my calm.'
            ],
            svg:
                '<svg class="hero-art" viewBox="0 0 200 280" aria-hidden="true">' +
                '<ellipse cx="100" cy="268" rx="52" ry="10" fill="rgba(42,74,66,0.18)"/>' +
                // legs / boots
                '<rect x="68" y="200" width="28" height="52" rx="10" fill="#6B7280" stroke="#1F2937" stroke-width="4"/>' +
                '<rect x="104" y="200" width="28" height="52" rx="10" fill="#6B7280" stroke="#1F2937" stroke-width="4"/>' +
                '<rect x="64" y="240" width="36" height="16" rx="6" fill="#D4A017" stroke="#1F2937" stroke-width="3"/>' +
                '<rect x="100" y="240" width="36" height="16" rx="6" fill="#D4A017" stroke="#1F2937" stroke-width="3"/>' +
                // armor torso
                '<path d="M58 118 h84 l10 82 H48 Z" fill="#9CA3AF" stroke="#1F2937" stroke-width="5"/>' +
                '<path d="M70 130 h60 l6 54 H64 Z" fill="#E5E7EB" stroke="#1F2937" stroke-width="4"/>' +
                '<rect x="86" y="145" width="28" height="34" rx="6" fill="#FBBF24" stroke="#1F2937" stroke-width="3"/>' +
                // cape
                '<path d="M55 120 Q30 170 48 230 Q70 200 78 150 Z" fill="#1D4ED8" stroke="#1F2937" stroke-width="4" opacity=".9"/>' +
                // arms
                '<rect x="28" y="128" width="34" height="18" rx="9" fill="#9CA3AF" stroke="#1F2937" stroke-width="4"/>' +
                '<rect x="138" y="128" width="34" height="18" rx="9" fill="#9CA3AF" stroke="#1F2937" stroke-width="4"/>' +
                // crystal sword (raised)
                '<rect x="158" y="48" width="12" height="100" rx="4" fill="#38BDF8" stroke="#1E3A8A" stroke-width="3"/>' +
                '<polygon points="164,36 154,56 174,56" fill="#7DD3FC" stroke="#1E3A8A" stroke-width="3"/>' +
                '<rect x="154" y="140" width="20" height="14" rx="3" fill="#FBBF24" stroke="#1F2937" stroke-width="3"/>' +
                '<circle cx="164" cy="90" r="6" fill="#E0F2FE" opacity=".9"/>' +
                // head / helm
                '<circle cx="100" cy="78" r="40" fill="#F0C4A8" stroke="#1F2937" stroke-width="5"/>' +
                '<path d="M62 70 h76 v-18 Q100 28 62 52 Z" fill="#9CA3AF" stroke="#1F2937" stroke-width="4"/>' +
                '<rect x="70" y="58" width="60" height="14" rx="4" fill="#FBBF24" stroke="#1F2937" stroke-width="3"/>' +
                // confident smirk
                '<circle cx="86" cy="82" r="5" fill="#1F2937"/>' +
                '<circle cx="116" cy="82" r="5" fill="#1F2937"/>' +
                '<path d="M84 98 Q100 110 118 96" stroke="#1F2937" stroke-width="4" fill="none" stroke-linecap="round"/>' +
                '</svg>'
        },
        {
            id: 'rogue',
            name: 'Me',
            displayName: 'Nyx',
            classLabel: 'Cyber Rogue',
            role: 'Neon tech scout',
            blurb: 'Asym neon-green dreads, cyber arm, dark jacket — sharp, ready, and curious.',
            motivation: 'Scan busy places, find tools that help, and ask for support when stuck.',
            traits: ['curious', 'quick', 'resourceful'],
            accent: '#22C55E',
            heroLines: [
                'I can scan this moment and choose a tool.',
                'My cyber arm helps me try a new plan.',
                'I can ask for backup when I need it.',
                'Signals can feel loud. I can slow down.',
                'I am learning my own settings.'
            ],
            svg:
                '<svg class="hero-art" viewBox="0 0 200 280" aria-hidden="true">' +
                '<ellipse cx="100" cy="268" rx="52" ry="10" fill="rgba(42,74,66,0.18)"/>' +
                // boots / legs
                '<path d="M70 205 h26 v48 h-30 z" fill="#111827" stroke="#000" stroke-width="4"/>' +
                '<path d="M108 205 h26 v48 h-22 z" fill="#111827" stroke="#000" stroke-width="4"/>' +
                '<rect x="66" y="242" width="34" height="12" rx="4" fill="#22C55E" stroke="#000" stroke-width="3"/>' +
                '<rect x="104" y="242" width="34" height="12" rx="4" fill="#22C55E" stroke="#000" stroke-width="3"/>' +
                // jacket body
                '<path d="M56 120 h88 l8 90 H48 Z" fill="#1F2937" stroke="#000" stroke-width="5"/>' +
                '<path d="M100 120 v90" stroke="#22C55E" stroke-width="4"/>' +
                '<rect x="62" y="150" width="28" height="18" rx="4" fill="#374151" stroke="#000" stroke-width="3"/>' +
                '<rect x="112" y="150" width="28" height="18" rx="4" fill="#374151" stroke="#000" stroke-width="3"/>' +
                // cyber arm (left)
                '<rect x="22" y="125" width="40" height="16" rx="6" fill="#9CA3AF" stroke="#000" stroke-width="4"/>' +
                '<rect x="18" y="138" width="20" height="28" rx="5" fill="#6B7280" stroke="#000" stroke-width="3"/>' +
                '<circle cx="28" cy="152" r="4" fill="#22C55E"/>' +
                // flesh arm
                '<rect x="140" y="125" width="38" height="16" rx="8" fill="#C4A484" stroke="#000" stroke-width="4"/>' +
                // head
                '<circle cx="100" cy="78" r="40" fill="#C4A484" stroke="#000" stroke-width="5"/>' +
                // asymmetrical neon dreads
                '<path d="M70 55 Q55 20 48 70" stroke="#22C55E" stroke-width="8" fill="none" stroke-linecap="round"/>' +
                '<path d="M82 48 Q70 10 62 66" stroke="#4ADE80" stroke-width="7" fill="none" stroke-linecap="round"/>' +
                '<path d="M95 45 Q95 8 88 60" stroke="#22C55E" stroke-width="8" fill="none" stroke-linecap="round"/>' +
                '<path d="M118 50 Q140 25 138 75" stroke="#16A34A" stroke-width="9" fill="none" stroke-linecap="round"/>' +
                '<path d="M130 58 Q155 40 150 85" stroke="#22C55E" stroke-width="7" fill="none" stroke-linecap="round"/>' +
                // face
                '<circle cx="88" cy="80" r="5" fill="#111"/>' +
                '<circle cx="114" cy="80" r="5" fill="#111"/>' +
                '<path d="M90 98 h24" stroke="#111" stroke-width="4" stroke-linecap="round"/>' +
                '<rect x="78" y="70" width="18" height="6" rx="2" fill="#22C55E" opacity=".5"/>' +
                '</svg>'
        },
        {
            id: 'cat',
            name: 'Me',
            displayName: 'Mochi',
            classLabel: 'Chibi Merchant Cat',
            role: 'Coin-pouch mascot',
            blurb: 'Cute chibi cat in a big straw hat with a heavy coin pouch — soft pastels and thick outlines.',
            motivation: 'Trade worry for calm plans and friendly help.',
            traits: ['gentle', 'playful', 'helpful'],
            accent: '#F59E0B',
            heroLines: [
                'I can pad softly through this moment.',
                'My coin pouch holds calm ideas.',
                'I can ask a friend or teacher for help.',
                'Big feelings can shrink with a plan.',
                'I am a helpful little merchant of calm.'
            ],
            svg:
                '<svg class="hero-art" viewBox="0 0 200 280" aria-hidden="true">' +
                '<ellipse cx="100" cy="268" rx="54" ry="10" fill="rgba(42,74,66,0.16)"/>' +
                // feet
                '<ellipse cx="78" cy="248" rx="18" ry="10" fill="#F8B4C4" stroke="#4B5563" stroke-width="4"/>' +
                '<ellipse cx="122" cy="248" rx="18" ry="10" fill="#F8B4C4" stroke="#4B5563" stroke-width="4"/>' +
                // body
                '<ellipse cx="100" cy="190" rx="52" ry="58" fill="#FDE68A" stroke="#4B5563" stroke-width="5"/>' +
                // coin pouch
                '<ellipse cx="148" cy="200" rx="28" ry="24" fill="#D97706" stroke="#4B5563" stroke-width="4"/>' +
                '<circle cx="148" cy="198" r="6" fill="#FBBF24" stroke="#4B5563" stroke-width="2"/>' +
                '<circle cx="138" cy="206" r="4" fill="#FBBF24"/>' +
                '<circle cx="158" cy="208" r="4" fill="#FBBF24"/>' +
                // arms
                '<ellipse cx="52" cy="185" rx="16" ry="12" fill="#FDE68A" stroke="#4B5563" stroke-width="4"/>' +
                '<ellipse cx="130" cy="170" rx="14" ry="11" fill="#FDE68A" stroke="#4B5563" stroke-width="4"/>' +
                // head
                '<circle cx="100" cy="100" r="48" fill="#FDE68A" stroke="#4B5563" stroke-width="5"/>' +
                // ears
                '<polygon points="68,70 58,28 90,58" fill="#FDE68A" stroke="#4B5563" stroke-width="4"/>' +
                '<polygon points="132,70 142,28 110,58" fill="#FDE68A" stroke="#4B5563" stroke-width="4"/>' +
                '<polygon points="70,62 64,40 84,58" fill="#F8B4C4"/>' +
                '<polygon points="130,62 136,40 116,58" fill="#F8B4C4"/>' +
                // straw hat
                '<ellipse cx="100" cy="68" rx="62" ry="14" fill="#E8C47C" stroke="#4B5563" stroke-width="4"/>' +
                '<path d="M70 68 Q100 20 130 68" fill="#F5D291" stroke="#4B5563" stroke-width="4"/>' +
                '<rect x="70" y="60" width="60" height="8" fill="#D97706" stroke="#4B5563" stroke-width="2"/>' +
                // face
                '<circle cx="84" cy="105" r="5" fill="#4B5563"/>' +
                '<circle cx="116" cy="105" r="5" fill="#4B5563"/>' +
                '<ellipse cx="100" cy="118" rx="7" ry="5" fill="#F8B4C4"/>' +
                '<path d="M88 128 Q100 136 112 128" stroke="#4B5563" stroke-width="3" fill="none" stroke-linecap="round"/>' +
                '<path d="M60 112 Q48 108 44 100" stroke="#4B5563" stroke-width="3" fill="none"/>' +
                '<path d="M140 112 Q152 108 156 100" stroke="#4B5563" stroke-width="3" fill="none"/>' +
                '</svg>'
        }
    ]

    window.config.getCharacter = function(id) {
        for (var i = 0; i < window.config.characters.length; i++) {
            if (window.config.characters[i].id === id) return window.config.characters[i]
        }
        return window.config.characters[0]
    }

    window.config.loadSavedCharacterId = function() {
        try {
            var id = localStorage.getItem(STORAGE_KEY)
            if (id && window.config.getCharacter(id)) return id
        } catch (e) {}
        return 'knight'
    }

    window.config.saveCharacterId = function(id) {
        try {
            localStorage.setItem(STORAGE_KEY, id)
        } catch (e) {}
    }

    // Back-compat default snapshot
    window.config.character = window.config.getCharacter('knight')
    window.config.heroSvg = window.config.character.svg
})()
