;(function() {
    'use strict'
    window.config = window.config || {}

    /*
     * Scene plates — Poki-bright browser-game look:
     * saturated skies, chunky props, deep layers, thick ink (#2A4A42),
     * same cel language as hero SVGs (not photoreal).
     */
    window.config.scenes = {
        school:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="skySchool" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#4EB7E8"/><stop offset="45%" stop-color="#9FDBF5"/>' +
            '<stop offset="100%" stop-color="#D4F0C8"/></linearGradient>' +
            '<linearGradient id="glassSchool" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#B8F0FF"/><stop offset="100%" stop-color="#5EC4E8"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#skySchool)"/>' +
            // distant hills
            '<ellipse cx="120" cy="290" rx="180" ry="50" fill="#8FD99A" opacity=".55"/>' +
            '<ellipse cx="780" cy="285" rx="200" ry="55" fill="#7CCF8A" opacity=".5"/>' +
            // sun + shine rings
            '<circle cx="780" cy="72" r="58" fill="#FFE08A" opacity=".35"/>' +
            '<circle cx="780" cy="72" r="42" fill="#FFE08A" stroke="#2A4A42" stroke-width="6"/>' +
            '<circle cx="780" cy="72" r="24" fill="#FFF6C2"/>' +
            // fluffy clouds
            '<g fill="#fff" stroke="#2A4A42" stroke-width="4">' +
            '<ellipse cx="160" cy="88" rx="54" ry="24"/><ellipse cx="200" cy="82" rx="34" ry="20"/>' +
            '<ellipse cx="520" cy="70" rx="48" ry="20"/><ellipse cx="560" cy="66" rx="30" ry="16"/>' +
            '</g>' +
            // path with colorful tiles
            '<rect y="292" width="900" height="188" fill="#E8D7A8"/>' +
            '<path d="M0 292 H900" stroke="#2A4A42" stroke-width="7"/>' +
            '<g opacity=".9">' +
            '<rect x="40" y="320" width="100" height="70" rx="8" fill="#F4E4B8" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="150" y="320" width="100" height="70" rx="8" fill="#EED9A0" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="260" y="320" width="100" height="70" rx="8" fill="#F4E4B8" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="540" y="320" width="100" height="70" rx="8" fill="#EED9A0" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="650" y="320" width="100" height="70" rx="8" fill="#F4E4B8" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="760" y="320" width="100" height="70" rx="8" fill="#EED9A0" stroke="#2A4A42" stroke-width="3"/>' +
            '</g>' +
            // building body + side wings
            '<rect x="120" y="110" width="120" height="200" rx="10" fill="#FFF4DC" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="660" y="110" width="120" height="200" rx="10" fill="#FFF4DC" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="200" y="78" width="500" height="232" rx="14" fill="#FFF8EC" stroke="#2A4A42" stroke-width="7"/>' +
            // colorful accent stripe
            '<rect x="200" y="78" width="500" height="22" rx="10" fill="#3D7C74" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="220" y="84" width="40" height="10" rx="4" fill="#FFE08A"/>' +
            '<rect x="280" y="84" width="40" height="10" rx="4" fill="#7DD3FC"/>' +
            '<rect x="340" y="84" width="40" height="10" rx="4" fill="#F8B4C4"/>' +
            // windows with shine
            '<rect x="230" y="120" width="72" height="54" rx="8" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="320" y="120" width="72" height="54" rx="8" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="508" y="120" width="72" height="54" rx="8" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="598" y="120" width="72" height="54" rx="8" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            '<path d="M238 128 l20 14 M518 128 l20 14" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>' +
            // canopy
            '<rect x="310" y="168" width="280" height="40" rx="10" fill="#24564F" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="318" y="174" width="264" height="12" rx="5" fill="#3D7C74"/>' +
            '<rect x="328" y="208" width="20" height="100" rx="6" fill="#FFF8EC" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="552" y="208" width="20" height="100" rx="6" fill="#FFF8EC" stroke="#2A4A42" stroke-width="5"/>' +
            // open doors + warm interior
            '<rect x="360" y="208" width="180" height="104" rx="8" fill="#F0C98A" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="368" y="216" width="78" height="96" rx="6" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="454" y="216" width="78" height="96" rx="6" fill="url(#glassSchool)" stroke="#2A4A42" stroke-width="5"/>' +
            // shoe lockers
            '<rect x="378" y="236" width="52" height="64" rx="5" fill="#D4A574" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="470" y="236" width="52" height="64" rx="5" fill="#D4A574" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M386 256 H422 M386 276 H422 M478 256 H514 M478 276 H514" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="438" cy="270" r="5" fill="#FFE08A" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="462" cy="270" r="5" fill="#FFE08A" stroke="#2A4A42" stroke-width="2"/>' +
            // steps
            '<rect x="340" y="312" width="220" height="18" rx="5" fill="#F7E8C0" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="328" y="328" width="244" height="16" rx="5" fill="#E8D7A8" stroke="#2A4A42" stroke-width="4"/>' +
            // bushes + blossoms
            '<ellipse cx="110" cy="300" rx="78" ry="40" fill="#4FBF6A" stroke="#2A4A42" stroke-width="5"/>' +
            '<ellipse cx="790" cy="298" rx="82" ry="42" fill="#3FA86A" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="55" y="200" width="20" height="100" rx="7" fill="#A67C52" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="65" cy="180" r="46" fill="#FF8FB8" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="38" cy="200" r="26" fill="#FFB3D1" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="95" cy="198" r="24" fill="#FFB3D1" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="825" y="210" width="20" height="90" rx="7" fill="#A67C52" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="835" cy="190" r="44" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="808" cy="208" r="24" fill="#FFF3B0" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="860" cy="206" r="22" fill="#FFF3B0" stroke="#2A4A42" stroke-width="4"/>' +
            // petals
            '<ellipse cx="220" cy="150" rx="9" ry="5" fill="#FF8FB8" stroke="#2A4A42" stroke-width="2"/>' +
            '<ellipse cx="480" cy="130" rx="8" ry="5" fill="#FFB3D1" stroke="#2A4A42" stroke-width="2"/>' +
            '<ellipse cx="640" cy="165" rx="9" ry="5" fill="#FF8FB8" stroke="#2A4A42" stroke-width="2"/>' +
            '<ellipse cx="360" cy="250" rx="7" ry="4" fill="#FFB3D1" stroke="#2A4A42" stroke-width="2"/>' +
            // chunky bikes
            '<g stroke="#2A4A42" stroke-width="5" fill="none" stroke-linecap="round">' +
            '<circle cx="245" cy="360" r="20"/><circle cx="300" cy="360" r="20"/>' +
            '<path d="M245 360 L270 318 L298 360 M270 318 L286 340"/><path d="M270 318 H244"/>' +
            '</g>' +
            '<rect x="242" y="308" width="26" height="12" rx="4" fill="#3B82F6" stroke="#2A4A42" stroke-width="3"/>' +
            '<g stroke="#2A4A42" stroke-width="5" fill="none" stroke-linecap="round">' +
            '<circle cx="640" cy="360" r="20"/><circle cx="695" cy="360" r="20"/>' +
            '<path d="M640 360 L665 318 L693 360 M665 318 L681 340"/><path d="M665 318 H639"/>' +
            '</g>' +
            '<rect x="637" y="308" width="26" height="12" rx="4" fill="#22C55E" stroke="#2A4A42" stroke-width="3"/>' +
            '</svg>',

        hallway:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="hallWall" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#E8FFF6"/><stop offset="100%" stop-color="#B7E8D4"/></linearGradient>' +
            '<linearGradient id="hallFloor" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#7EC8B5"/><stop offset="100%" stop-color="#4FA894"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#hallWall)"/>' +
            '<polygon points="0,50 450,130 900,50 900,300 0,300" fill="#D2F5E6"/>' +
            '<polygon points="0,300 450,130 900,300 900,480 0,480" fill="url(#hallFloor)"/>' +
            '<polygon points="420,300 450,150 480,300 480,480 420,480" fill="#A7F3D0" opacity=".35"/>' +
            '<rect x="390" y="70" width="120" height="28" rx="12" fill="#FFF3B0" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="90" y="160" width="130" height="180" rx="12" fill="#FFF8EC" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="108" y="178" width="94" height="70" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="90" y="160" width="130" height="20" rx="8" fill="#F59E0B" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="198" cy="260" r="7" fill="#2A4A42"/>' +
            '<rect x="680" y="160" width="130" height="180" rx="12" fill="#FFF8EC" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="698" y="178" width="94" height="70" rx="8" fill="#C4B5FD" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="680" y="160" width="130" height="20" rx="8" fill="#8B5CF6" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="788" cy="260" r="7" fill="#2A4A42"/>' +
            '<rect x="390" y="200" width="120" height="150" rx="12" fill="#E2A65A" stroke="#2A4A42" stroke-width="7"/>' +
            '<rect x="412" y="220" width="76" height="55" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="488" cy="300" r="8" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="360" y="50" width="180" height="40" rx="12" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/>' +
            '<text x="450" y="78" text-anchor="middle" fill="#2A4A42" font-size="22" font-weight="800" font-family="Georgia, serif">EXIT line</text>' +
            '</svg>',

        alarm:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="alarmBg" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#FFE8B0"/><stop offset="55%" stop-color="#FFF4D6"/>' +
            '<stop offset="100%" stop-color="#D7F0E4"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#alarmBg)"/>' +
            '<rect y="310" width="900" height="170" fill="#7EC8B5" stroke="#2A4A42" stroke-width="0"/>' +
            '<path d="M0 310 H900" stroke="#2A4A42" stroke-width="6"/>' +
            // soft sound rings (calm practice vibe, not scary)
            '<circle cx="450" cy="190" r="120" fill="none" stroke="#F59E0B" stroke-width="6" opacity=".25"/>' +
            '<circle cx="450" cy="190" r="90" fill="none" stroke="#FBBF24" stroke-width="6" opacity=".35"/>' +
            // notice board room
            '<rect x="110" y="70" width="680" height="250" rx="22" fill="#FFF8EC" stroke="#2A4A42" stroke-width="8"/>' +
            '<rect x="130" y="90" width="640" height="40" rx="10" fill="#3D7C74" stroke="#2A4A42" stroke-width="5"/>' +
            '<text x="450" y="118" text-anchor="middle" fill="#fff" font-size="22" font-weight="800" font-family="Georgia, serif">Practice drill</text>' +
            // big friendly bell
            '<circle cx="450" cy="200" r="62" fill="#FFE08A" stroke="#2A4A42" stroke-width="7"/>' +
            '<circle cx="450" cy="200" r="38" fill="#FFF3B0" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M450 145 v-28 M395 165 l-20-20 M505 165 l20-20 M385 210 h-28 M515 210 h28" stroke="#2A4A42" stroke-width="7" stroke-linecap="round"/>' +
            '<rect x="430" y="255" width="40" height="18" rx="5" fill="#2A4A42"/>' +
            // helper icons
            '<rect x="170" y="170" width="90" height="90" rx="16" fill="#A7F3D0" stroke="#2A4A42" stroke-width="5"/>' +
            '<text x="215" y="225" text-anchor="middle" fill="#2A4A42" font-size="36" font-family="Georgia, serif">1</text>' +
            '<rect x="640" y="170" width="90" height="90" rx="16" fill="#BFDBFE" stroke="#2A4A42" stroke-width="5"/>' +
            '<text x="685" y="225" text-anchor="middle" fill="#2A4A42" font-size="36" font-family="Georgia, serif">2</text>' +
            '<rect x="300" y="280" width="300" height="28" rx="10" fill="#FDE68A" stroke="#2A4A42" stroke-width="4"/>' +
            '</svg>',

        outside:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="skyOut" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#3BA7DE"/><stop offset="100%" stop-color="#B8E9FA"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="300" fill="url(#skyOut)"/>' +
            '<circle cx="120" cy="80" r="50" fill="#FFE08A" stroke="#2A4A42" stroke-width="6"/>' +
            '<circle cx="120" cy="80" r="28" fill="#FFF3B0"/>' +
            '<g fill="#fff" stroke="#2A4A42" stroke-width="4">' +
            '<ellipse cx="400" cy="70" rx="60" ry="24"/><ellipse cx="450" cy="64" rx="36" ry="18"/>' +
            '<ellipse cx="700" cy="90" rx="50" ry="20"/><ellipse cx="740" cy="86" rx="28" ry="14"/>' +
            '</g>' +
            // grass layers
            '<rect y="280" width="900" height="200" fill="#5FCB6A"/>' +
            '<path d="M0 280 C160 250 300 310 450 270 C600 235 740 300 900 260 L900 320 L0 320 Z" fill="#49B56F" stroke="#2A4A42" stroke-width="0"/>' +
            '<path d="M0 280 H900" stroke="#2A4A42" stroke-width="5"/>' +
            // meeting circle
            '<ellipse cx="300" cy="380" rx="160" ry="48" fill="#E8D7A8" stroke="#2A4A42" stroke-width="6"/>' +
            '<ellipse cx="300" cy="380" rx="110" ry="28" fill="#F4E4B8" stroke="#2A4A42" stroke-width="3" opacity=".8"/>' +
            // trees
            '<rect x="70" y="220" width="22" height="90" rx="7" fill="#A67C52" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="80" cy="200" r="48" fill="#3FA86A" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="50" cy="220" r="28" fill="#6FBF6A" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="820" y="230" width="22" height="80" rx="7" fill="#A67C52" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="830" cy="210" r="44" fill="#4FBF6A" stroke="#2A4A42" stroke-width="5"/>' +
            // school building back
            '<rect x="560" y="160" width="220" height="140" rx="10" fill="#FFF8EC" stroke="#2A4A42" stroke-width="6"/>' +
            '<polygon points="548,168 670,90 792,168" fill="#3D7C74" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="590" y="190" width="50" height="40" rx="6" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="700" y="190" width="50" height="40" rx="6" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="640" y="230" width="55" height="70" rx="6" fill="#E2A65A" stroke="#2A4A42" stroke-width="5"/>' +
            // cones / markers (friendly)
            '<polygon points="200,400 220,340 240,400" fill="#FB923C" stroke="#2A4A42" stroke-width="4"/>' +
            '<polygon points="360,405 380,345 400,405" fill="#FB923C" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="205" y="396" width="30" height="10" rx="3" fill="#fff" stroke="#2A4A42" stroke-width="2"/>' +
            '<rect x="365" y="401" width="30" height="10" rx="3" fill="#fff" stroke="#2A4A42" stroke-width="2"/>' +
            '</svg>',

        cafeteria:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="cafeWall" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#FFE8C8"/><stop offset="100%" stop-color="#F5D7A4"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#cafeWall)"/>' +
            // open wall + banner (less clutter)
            '<rect x="80" y="36" width="740" height="56" rx="14" fill="#3D7C74" stroke="#2A4A42" stroke-width="6"/>' +
            '<text x="450" y="74" text-anchor="middle" fill="#fff" font-size="30" font-weight="800" font-family="Georgia, serif">Cafeteria</text>' +
            // two big windows only
            '<rect x="120" y="120" width="160" height="100" rx="12" fill="#7DD3FC" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="620" y="120" width="160" height="100" rx="12" fill="#7DD3FC" stroke="#2A4A42" stroke-width="5"/>' +
            '<path d="M140 140 l28 20 M640 140 l28 20" stroke="#fff" stroke-width="5" opacity=".75" stroke-linecap="round"/>' +
            // floor with clear aisle down the middle
            '<rect y="250" width="900" height="230" fill="#D2A86A"/>' +
            '<path d="M0 250 H900" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="390" y="250" width="120" height="230" fill="#E8C47A" opacity=".45"/>' +
            // one left table + one right table (breathing room)
            '<rect x="80" y="300" width="260" height="36" rx="10" fill="#8B5E3C" stroke="#2A4A42" stroke-width="5"/>' +
            '<rect x="560" y="300" width="260" height="36" rx="10" fill="#8B5E3C" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="140" cy="288" r="14" fill="#F87171" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="190" y="278" width="40" height="24" rx="6" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="620" cy="288" r="14" fill="#60A5FA" stroke="#2A4A42" stroke-width="3"/>' +
            // focal tray cart in clear mid aisle (hotspot target)
            '<rect x="400" y="290" width="100" height="110" rx="14" fill="#94A3B8" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="414" y="304" width="72" height="46" rx="10" fill="#FFE08A" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="422" cy="412" r="11" fill="#2A4A42"/><circle cx="478" cy="412" r="11" fill="#2A4A42"/>' +
            // soft noise marks (far corners only)
            '<path d="M40 180 q24 -18 48 0 M812 170 q24 -18 48 0" fill="none" stroke="#2A4A42" stroke-width="4" opacity=".22" stroke-linecap="round"/>' +
            '</svg>',

        desk:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="classWall" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#E0F7FF"/><stop offset="100%" stop-color="#C7EFE0"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#classWall)"/>' +
            // chalkboard (single focal up-center)
            '<rect x="280" y="36" width="340" height="150" rx="14" fill="#3D7C74" stroke="#2A4A42" stroke-width="7"/>' +
            '<rect x="300" y="54" width="300" height="110" rx="10" fill="#24564F" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M340 100 q50 -18 100 0 q50 18 100 0" fill="none" stroke="#A7F3D0" stroke-width="5" stroke-linecap="round"/>' +
            // one side window (right) — leave left clear for hero
            '<rect x="700" y="70" width="140" height="100" rx="12" fill="#7DD3FC" stroke="#2A4A42" stroke-width="6"/>' +
            '<path d="M720 90 l28 20" stroke="#fff" stroke-width="5" opacity=".75" stroke-linecap="round"/>' +
            // floor
            '<rect y="300" width="900" height="180" fill="#8FBCB0"/>' +
            '<path d="M0 300 H900" stroke="#2A4A42" stroke-width="6"/>' +
            // one clear student desk (hotspot) — mid, not stacked
            '<rect x="320" y="260" width="300" height="44" rx="12" fill="#C4A484" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="340" y="304" width="26" height="80" rx="6" fill="#8B5E3C" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="574" y="304" width="26" height="80" rx="6" fill="#8B5E3C" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="400" y="220" width="130" height="70" rx="10" fill="#FFF8EC" stroke="#2A4A42" stroke-width="5"/>' +
            '<path d="M420 248 H500 M420 268 H470" stroke="#2A4A42" stroke-width="4" stroke-linecap="round"/>' +
            '<rect x="550" y="230" width="14" height="55" rx="4" fill="#FBBF24" stroke="#2A4A42" stroke-width="3"/>' +
            '</svg>',

        title:
            '<svg class="scene-art" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="skyTitle" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#3BA7DE"/><stop offset="50%" stop-color="#9ADFF2"/>' +
            '<stop offset="100%" stop-color="#B8E89A"/></linearGradient>' +
            '</defs>' +
            '<rect width="900" height="480" fill="url(#skyTitle)"/>' +
            '<circle cx="130" cy="78" r="56" fill="#FFE08A" stroke="#2A4A42" stroke-width="6"/>' +
            '<circle cx="130" cy="78" r="32" fill="#FFF3B0"/>' +
            '<g fill="#fff" stroke="#2A4A42" stroke-width="4">' +
            '<ellipse cx="420" cy="70" rx="70" ry="26"/><ellipse cx="470" cy="62" rx="40" ry="18"/>' +
            '<ellipse cx="720" cy="95" rx="60" ry="22"/><ellipse cx="760" cy="90" rx="34" ry="16"/>' +
            '</g>' +
            // rolling hills
            '<path d="M0 280 C140 230 280 310 420 250 C560 195 700 290 900 240 L900 480 L0 480 Z" fill="#49B56F"/>' +
            '<path d="M0 330 C180 290 320 360 480 310 C640 265 780 350 900 300 L900 480 L0 480 Z" fill="#6FBF6A"/>' +
            '<path d="M0 280 H900" stroke="#2A4A42" stroke-width="0"/>' +
            // quest castle-school hybrid (fun, readable)
            '<rect x="500" y="160" width="260" height="170" rx="12" fill="#FFF8EC" stroke="#2A4A42" stroke-width="7"/>' +
            '<polygon points="485,168 630,70 775,168" fill="#3D7C74" stroke="#2A4A42" stroke-width="7"/>' +
            '<rect x="545" y="195" width="55" height="45" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="660" y="195" width="55" height="45" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="595" y="240" width="70" height="90" rx="8" fill="#E2A65A" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="650" cy="285" r="7" fill="#FFE08A" stroke="#2A4A42" stroke-width="2"/>' +
            // path + spark dots
            '<path d="M80 420 C180 360 260 400 340 370 C420 340 480 390 560 360" fill="none" stroke="#F4E4B8" stroke-width="28" stroke-linecap="round"/>' +
            '<path d="M80 420 C180 360 260 400 340 370 C420 340 480 390 560 360" fill="none" stroke="#2A4A42" stroke-width="6" stroke-linecap="round" opacity=".35"/>' +
            '<circle cx="160" cy="390" r="10" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="280" cy="375" r="10" fill="#F8B4C4" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="400" cy="360" r="10" fill="#7DD3FC" stroke="#2A4A42" stroke-width="3"/>' +
            // blossom accents
            '<circle cx="90" cy="250" r="36" fill="#FF8FB8" stroke="#2A4A42" stroke-width="5"/>' +
            '<circle cx="70" cy="270" r="20" fill="#FFB3D1" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="82" y="270" width="14" height="60" rx="5" fill="#A67C52" stroke="#2A4A42" stroke-width="3"/>' +
            '</svg>'
    }

    window.config.visuals = {
        school: '<svg viewBox="0 0 120 120"><rect x="18" y="48" width="84" height="54" rx="6" fill="#FFF8EC" stroke="#2A4A42" stroke-width="5"/><polygon points="18,52 60,16 102,52" fill="#3D7C74" stroke="#2A4A42" stroke-width="5"/><rect x="50" y="70" width="20" height="32" fill="#E2A65A" stroke="#2A4A42" stroke-width="4"/></svg>',
        bell: '<svg viewBox="0 0 120 120"><path d="M60 20c-18 0-30 14-30 34v16l-12 16h84L90 70V54C90 34 78 20 60 20z" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/><rect x="52" y="96" width="16" height="10" rx="3" fill="#2A4A42"/></svg>',
        practice: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="40" fill="#8FD0E8" stroke="#2A4A42" stroke-width="5"/><path d="M44 62l12 12 24-28" stroke="#2A4A42" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
        teacher: '<svg viewBox="0 0 120 120"><circle cx="60" cy="40" r="18" fill="#E0A888" stroke="#2A4A42" stroke-width="4"/><path d="M28 100c8-24 22-34 32-34s24 10 32 34" fill="#3D7C74" stroke="#2A4A42" stroke-width="4"/></svg>',
        shield: '<svg viewBox="0 0 120 120"><path d="M60 14l36 14v30c0 26-16 42-36 50C40 100 24 84 24 58V28L60 14z" fill="#3D7C74" stroke="#2A4A42" stroke-width="5"/><path d="M46 60l10 10 20-22" stroke="#FFE08A" stroke-width="7" fill="none" stroke-linecap="round"/></svg>',
        sound: '<svg viewBox="0 0 120 120"><rect x="26" y="42" width="26" height="36" rx="4" fill="#3D7C74" stroke="#2A4A42" stroke-width="4"/><path d="M52 42l30-18v72L52 78z" fill="#3D7C74" stroke="#2A4A42" stroke-width="4"/><path d="M90 44c8 8 8 24 0 32" stroke="#2A4A42" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
        feelings: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="38" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/><circle cx="46" cy="52" r="5" fill="#2A4A42"/><circle cx="74" cy="52" r="5" fill="#2A4A42"/><path d="M44 74c8 10 24 10 32 0" stroke="#2A4A42" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
        choice: '<svg viewBox="0 0 120 120"><circle cx="38" cy="60" r="22" fill="#8FD0E8" stroke="#2A4A42" stroke-width="5"/><circle cx="82" cy="60" r="22" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/></svg>',
        lineup: '<svg viewBox="0 0 120 120"><circle cx="28" cy="38" r="12" fill="#E0A888" stroke="#2A4A42" stroke-width="3"/><circle cx="60" cy="38" r="12" fill="#E0A888" stroke="#2A4A42" stroke-width="3"/><circle cx="92" cy="38" r="12" fill="#E0A888" stroke="#2A4A42" stroke-width="3"/><rect x="16" y="56" width="24" height="40" rx="8" fill="#3D7C74" stroke="#2A4A42" stroke-width="3"/><rect x="48" y="56" width="24" height="40" rx="8" fill="#3D7C74" stroke="#2A4A42" stroke-width="3"/><rect x="80" y="56" width="24" height="40" rx="8" fill="#3D7C74" stroke="#2A4A42" stroke-width="3"/></svg>',
        outside: '<svg viewBox="0 0 120 120"><rect x="8" y="70" width="104" height="34" fill="#6FBF6A" stroke="#2A4A42" stroke-width="4"/><circle cx="88" cy="34" r="16" fill="#FFE08A" stroke="#2A4A42" stroke-width="4"/><ellipse cx="40" cy="70" rx="24" ry="14" fill="#3FA86A" stroke="#2A4A42" stroke-width="4"/></svg>',
        desk: '<svg viewBox="0 0 120 120"><rect x="16" y="58" width="88" height="14" rx="4" fill="#8B5E3C" stroke="#2A4A42" stroke-width="4"/><rect x="24" y="72" width="12" height="28" fill="#6B4423" stroke="#2A4A42" stroke-width="3"/><rect x="84" y="72" width="12" height="28" fill="#6B4423" stroke="#2A4A42" stroke-width="3"/><circle cx="60" cy="40" r="14" fill="#E0A888" stroke="#2A4A42" stroke-width="3"/></svg>',
        star: '<svg viewBox="0 0 120 120"><polygon points="60,12 74,48 112,48 82,72 94,108 60,86 26,108 38,72 8,48 46,48" fill="#FFE08A" stroke="#2A4A42" stroke-width="5"/></svg>',
        heart: '<svg viewBox="0 0 120 120"><path d="M60 98S20 72 20 48c0-14 11-24 24-24 10 0 14 6 16 6s6-6 16-6c13 0 24 10 24 24 0 24-40 50-40 50z" fill="#E07A7A" stroke="#2A4A42" stroke-width="5"/></svg>',
        cafeteria: '<svg viewBox="0 0 120 120"><rect x="14" y="40" width="92" height="56" rx="8" fill="#F0E2C4" stroke="#2A4A42" stroke-width="5"/><rect x="28" y="58" width="28" height="16" rx="3" fill="#fff" stroke="#2A4A42" stroke-width="3"/><rect x="64" y="58" width="28" height="16" rx="3" fill="#fff" stroke="#2A4A42" stroke-width="3"/></svg>',
        headphones: '<svg viewBox="0 0 120 120"><path d="M28 64v-8c0-18 14-32 32-32s32 14 32 32v8" stroke="#2A4A42" stroke-width="8" fill="none"/><rect x="16" y="60" width="22" height="32" rx="8" fill="#FFE08A" stroke="#2A4A42" stroke-width="4"/><rect x="82" y="60" width="22" height="32" rx="8" fill="#FFE08A" stroke="#2A4A42" stroke-width="4"/></svg>'
    }

    window.config.heroSvg =
        '<svg class="hero-art" viewBox="0 0 200 260" aria-hidden="true">' +
        '<ellipse cx="100" cy="246" rx="54" ry="12" fill="rgba(42,74,66,0.18)"/>' +
        '<rect x="58" y="120" width="84" height="95" rx="26" fill="#3D7C74" stroke="#2A4A42" stroke-width="6"/>' +
        '<rect x="70" y="145" width="60" height="28" rx="10" fill="#FFE08A" stroke="#2A4A42" stroke-width="4"/>' +
        '<circle cx="100" cy="78" r="46" fill="#E0A888" stroke="#2A4A42" stroke-width="6"/>' +
        '<path d="M54 78c6-40 86-40 92 0c-10 18-78 18-92 0z" fill="#2A4A42"/>' +
        '<circle cx="82" cy="78" r="6" fill="#2A4A42"/>' +
        '<circle cx="118" cy="78" r="6" fill="#2A4A42"/>' +
        '<path d="M82 98c10 12 26 12 36 0" stroke="#2A4A42" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<rect x="28" y="140" width="30" height="18" rx="9" fill="#E0A888" stroke="#2A4A42" stroke-width="4"/>' +
        '<rect x="142" y="140" width="30" height="18" rx="9" fill="#E0A888" stroke="#2A4A42" stroke-width="4"/>' +
        '<rect x="68" y="210" width="28" height="34" rx="10" fill="#2A4A42"/>' +
        '<rect x="104" y="210" width="28" height="34" rx="10" fill="#2A4A42"/>' +
        '</svg>'

    window.config.getVisual = function(name) {
        return window.config.visuals[name] || window.config.visuals.feelings
    }

    window.config.getScene = function(name) {
        return window.config.scenes[name] || window.config.scenes.school
    }

    window.config.sceneForVisual = function(visual) {
        var map = {
            school: 'school',
            bell: 'alarm',
            practice: 'hallway',
            teacher: 'hallway',
            shield: 'school',
            sound: 'alarm',
            feelings: 'hallway',
            choice: 'hallway',
            lineup: 'hallway',
            outside: 'outside',
            desk: 'desk',
            star: 'outside',
            heart: 'hallway',
            cafeteria: 'cafeteria',
            headphones: 'cafeteria'
        }
        return map[visual] || 'school'
    }
})()
