;(function() {
    'use strict'
    window.config = window.config || {}

    // —— Campus NPCs: chunky cel + soft 3D shading (Jade-inspired depth, no WebGL) ——
    function npcShell(id, body) {
        return (
            '<svg class="explore-npc-art" viewBox="0 0 120 180" aria-hidden="true">' +
            '<defs>' +
            '<linearGradient id="' +
            id +
            'Skin" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#F3D2B8"/><stop offset="100%" stop-color="#D9A888"/>' +
            '</linearGradient>' +
            '<linearGradient id="' +
            id +
            'Shade" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity=".35"/>' +
            '<stop offset="100%" stop-color="#000000" stop-opacity=".12"/>' +
            '</linearGradient>' +
            '<filter id="' +
            id +
            'Soft"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".2"/></filter>' +
            '</defs>' +
            '<ellipse cx="60" cy="174" rx="34" ry="8" fill="rgba(42,74,66,0.2)"/>' +
            '<g filter="url(#' +
            id +
            'Soft)">' +
            body +
            '</g></svg>'
        )
    }

    var svgRivera = npcShell(
        'rv',
        '<rect x="34" y="88" width="52" height="76" rx="18" fill="#3D7C74" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="34" y="88" width="52" height="76" rx="18" fill="url(#rvShade)"/>' +
            '<rect x="46" y="108" width="28" height="18" rx="6" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="60" cy="50" r="32" fill="url(#rvSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c8-24 48-24 56 0" fill="#374151"/>' +
            '<rect x="40" y="34" width="40" height="12" rx="4" fill="#F59E0B" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="49" cy="50" r="4" fill="#2A4A42"/><circle cx="73" cy="50" r="4" fill="#2A4A42"/>' +
            '<circle cx="52" cy="48" r="1.2" fill="#fff"/><circle cx="76" cy="48" r="1.2" fill="#fff"/>' +
            '<path d="M48 66c8 10 18 10 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
            '<rect x="12" y="100" width="26" height="13" rx="7" fill="url(#rvSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="82" y="96" width="28" height="16" rx="6" fill="#FFF8EC" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M88 101 h16 M88 108 h12" stroke="#2A4A42" stroke-width="2"/>'
    )

    var svgSam = npcShell(
        'sm',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#38BDF8" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#smShade)"/>' +
            '<circle cx="60" cy="74" r="9" fill="#FDE68A" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#smSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 50c10-26 44-26 54 2" fill="#F59E0B"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<circle cx="52" cy="52" r="1.2" fill="#fff"/><circle cx="76" cy="52" r="1.2" fill="#fff"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#smSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="104" width="24" height="32" rx="7" fill="#FFF8EC" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="96" cy="116" r="6" fill="#F87171"/><circle cx="96" cy="128" r="5" fill="#4ADE80"/>'
    )

    var svgJordan = npcShell(
        'jd',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#FB7185" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#jdShade)"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#jdSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c12-28 50-24 56 10" fill="#7C3AED"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M50 74h20" stroke="#2A4A42" stroke-width="3.5" stroke-linecap="round"/>' +
            '<path d="M18 68 q-10 22 8 40" stroke="#2A4A42" stroke-width="6" fill="none"/>' +
            '<rect x="6" y="96" width="24" height="30" rx="9" fill="#111827" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="106" width="24" height="13" rx="7" fill="url(#jdSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgChen = npcShell(
        'ch',
        '<rect x="34" y="88" width="52" height="76" rx="18" fill="#2563EB" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="34" y="88" width="52" height="76" rx="18" fill="url(#chShade)"/>' +
            '<rect x="44" y="112" width="32" height="16" rx="5" fill="#FFF8EC" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="60" cy="50" r="32" fill="url(#chSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 46c10-22 46-22 56 0" fill="#111827"/>' +
            '<circle cx="49" cy="50" r="4" fill="#2A4A42"/><circle cx="73" cy="50" r="4" fill="#2A4A42"/>' +
            '<path d="M48 66c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="84" y="68" width="24" height="38" rx="5" fill="#F4E4B8" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M88 80 h16 M88 92 h16 M88 104 h12" stroke="#2A4A42" stroke-width="2"/>' +
            '<rect x="12" y="102" width="24" height="13" rx="7" fill="url(#chSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgCoach = npcShell(
        'pc',
        '<rect x="32" y="90" width="56" height="74" rx="18" fill="#16A34A" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="32" y="90" width="56" height="74" rx="18" fill="url(#pcShade)"/>' +
            '<rect x="42" y="108" width="36" height="14" rx="5" fill="#fff" stroke="#2A4A42" stroke-width="2"/>' +
            '<text x="60" y="119" text-anchor="middle" fill="#16A34A" font-size="11" font-weight="800">PE</text>' +
            '<circle cx="60" cy="50" r="32" fill="url(#pcSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c8-20 48-20 56 0" fill="#92400E"/>' +
            '<rect x="36" y="32" width="48" height="16" rx="5" fill="#F59E0B" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="49" cy="52" r="4" fill="#2A4A42"/><circle cx="73" cy="52" r="4" fill="#2A4A42"/>' +
            '<path d="M48 68c8 10 18 10 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<circle cx="98" cy="122" r="15" fill="#FB923C" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M98 108 v-18" stroke="#2A4A42" stroke-width="4" stroke-linecap="round"/>'
    )

    var svgLee = npcShell(
        'le',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#EA580C" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#leShade)"/>' +
            '<circle cx="60" cy="74" r="8" fill="#FDE68A" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#leSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 50c10-26 44-26 54 2" fill="#78350F"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#leSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#leSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgRio = npcShell(
        'ri',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#0F766E" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#riShade)"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#riSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c12-28 50-24 56 10" fill="#1F2937"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M50 74h20" stroke="#2A4A42" stroke-width="3.5" stroke-linecap="round"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#riSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#riSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgNori = npcShell(
        'no',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#2563EB" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#noShade)"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#noSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 48c10-24 44-24 54 2" fill="#92400E"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#noSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#noSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgKai = npcShell(
        'ka',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#15803D" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#kaShade)"/>' +
            '<circle cx="60" cy="74" r="8" fill="#fff" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#kaSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 50c10-26 44-26 54 2" fill="#1F2937"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#kaSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#kaSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgBo = npcShell(
        'bo',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#F8FAFC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#boShade)"/>' +
            '<rect x="44" y="108" width="32" height="10" rx="3" fill="#15803D" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#boSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c12-28 50-24 56 10" fill="#78350F"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M50 74h20" stroke="#2A4A42" stroke-width="3.5" stroke-linecap="round"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#boSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#boSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgMei = npcShell(
        'me',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#CA8A04" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#meShade)"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#meSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 48c10-24 44-24 54 2" fill="#92400E"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#meSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#meSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgJun = npcShell(
        'ju',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#0284C7" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#juShade)"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#juSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M32 48c12-28 50-24 56 10" fill="#1F2937"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M50 74h20" stroke="#2A4A42" stroke-width="3.5" stroke-linecap="round"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#juSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="108" width="24" height="13" rx="7" fill="url(#juSkin)" stroke="#2A4A42" stroke-width="3"/>'
    )

    var svgSoftee = npcShell(
        'sf',
        '<rect x="36" y="94" width="48" height="70" rx="16" fill="#F8FAFC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="94" width="48" height="70" rx="16" fill="url(#sfShade)"/>' +
            '<rect x="40" y="108" width="40" height="14" rx="4" fill="#DC2626" stroke="#2A4A42" stroke-width="2"/>' +
            '<rect x="40" y="122" width="40" height="8" rx="2" fill="#1D4ED8"/>' +
            '<circle cx="60" cy="54" r="30" fill="url(#sfSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 48c10-24 44-24 54 2" fill="#1F2937"/>' +
            '<rect x="38" y="32" width="44" height="12" rx="4" fill="#F8FAFC" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="49" cy="54" r="4" fill="#2A4A42"/><circle cx="73" cy="54" r="4" fill="#2A4A42"/>' +
            '<path d="M48 70c8 8 18 8 26 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="14" y="108" width="24" height="13" rx="7" fill="url(#sfSkin)" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="84" y="100" width="24" height="28" rx="7" fill="#FDE68A" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="96" cy="112" r="6" fill="#FFF7ED"/><circle cx="96" cy="108" r="3" fill="#7C4A1A"/>'
    )

    var svgLibrarian = npcShell(
        'lb',
        '<rect x="36" y="92" width="48" height="72" rx="16" fill="#A78BFA" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="36" y="92" width="48" height="72" rx="16" fill="url(#lbShade)"/>' +
            '<circle cx="60" cy="52" r="30" fill="url(#lbSkin)" stroke="#2A4A42" stroke-width="4"/>' +
            '<path d="M34 48c10-24 44-24 54 2" fill="#78350F"/>' +
            '<circle cx="47" cy="52" r="9" fill="none" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="73" cy="52" r="9" fill="none" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M56 52 h8" stroke="#2A4A42" stroke-width="3"/>' +
            '<path d="M50 70c6 7 14 7 22 0" stroke="#2A4A42" stroke-width="3.5" fill="none"/>' +
            '<rect x="80" y="98" width="30" height="24" rx="5" fill="#F59E0B" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="82" y="102" width="26" height="5" fill="#FFF8EC"/>'
    )

    window.config.campus = {
        // v0.21 clarity: larger world, open plaza ring, clear corridors
        width: 2000,
        height: 1300,
        spawn: { x: 1000, y: 680 },
        plaza: { x: 1000, y: 640 },
        // DESIGN §30 — testable without WebGL
        footballGoals: { westFaceSign: 1, eastFaceSign: -1 },
        fence: { inset: 16, postH: 32 },
        softeeVan: { x: 1380, y: 520, w: 158, d: 65, scale: 1.8 },
        speed: 150,
        accel: 4.2,
        interactRadius: 72,
        indicatorRadius: 280,
        // Quiet Garden — west detour (stations spaced, not stacked)
        sensoryStations: [
            {
                id: 'station-breathe',
                x: 110,
                y: 560,
                label: 'Breathe circles',
                kind: 'wheel',
                restMessage:
                    'Standing still is okay. Slow breathe circles can help a busy body settle.'
            },
            {
                id: 'station-waves',
                x: 200,
                y: 640,
                label: 'Wave lights',
                kind: 'waves',
                restMessage:
                    'Standing still is okay. Soft wave lights can feel gentle and steady.'
            },
            {
                id: 'station-glow',
                x: 120,
                y: 740,
                label: 'Glow pebbles',
                kind: 'glow',
                restMessage:
                    'Standing still is okay. Warm glow pebbles are a calm place to rest.'
            }
        ],
        // Corner/edge pads — open plaza + ≥140px walk corridors
        buildings: [
            {
                id: 'hall',
                label: 'Main Hall',
                style: 'hall',
                x: 780,
                y: 40,
                w: 440,
                h: 240,
                roof: '#4B5563',
                accent: '#6B4F3A',
                fill: '#C8A978',
                pathColor: '#E8C47A',
                doorX: 1000,
                doorY: 280
            },
            {
                id: 'library',
                label: 'Library',
                style: 'library',
                x: 60,
                y: 100,
                w: 300,
                h: 220,
                roof: '#64748B',
                accent: '#334155',
                fill: '#A85D4A',
                pathColor: '#7DD3FC',
                doorX: 210,
                doorY: 320
            },
            {
                id: 'cafeteria',
                label: 'Cafeteria',
                style: 'cafe',
                x: 1640,
                y: 100,
                w: 300,
                h: 220,
                roof: '#A94F2D',
                accent: '#7C3F25',
                fill: '#D2B48C',
                pathColor: '#FDE68A',
                doorX: 1790,
                doorY: 320
            },
            {
                id: 'classrooms',
                label: 'Classrooms',
                style: 'class',
                x: 60,
                y: 980,
                w: 340,
                h: 220,
                roof: '#4F6B50',
                accent: '#35523A',
                fill: '#D8D0B8',
                pathColor: '#86EFAC',
                doorX: 230,
                doorY: 980
            },
            {
                id: 'football',
                label: 'Football',
                style: 'football',
                x: 430,
                y: 990,
                w: 500,
                h: 230,
                roof: '#166534',
                accent: '#15803D',
                fill: '#4F9A5A',
                pathColor: '#4ADE80',
                doorX: 680,
                doorY: 990,
                walkable: true
            },
            {
                id: 'volleyball',
                label: 'Volleyball',
                style: 'volleyball',
                x: 1000,
                y: 1000,
                w: 280,
                h: 210,
                roof: '#A16207',
                accent: '#CA8A04',
                fill: '#E8D5A3',
                pathColor: '#C4B5FD',
                doorX: 1140,
                doorY: 1000,
                walkable: true
            },
            {
                id: 'gym',
                label: 'Gym',
                style: 'gym',
                x: 1600,
                y: 960,
                w: 340,
                h: 240,
                roof: '#4B5563',
                accent: '#365B45',
                fill: '#A85D4A',
                pathColor: '#FB923C',
                doorX: 1770,
                doorY: 960,
                // Court is walkable; only the equipment shed blocks
                walkable: true
            }
        ],
        paths: [
            { buildingId: 'hall', color: '#E8C47A' },
            { buildingId: 'library', color: '#7DD3FC' },
            { buildingId: 'cafeteria', color: '#FDE68A' },
            { buildingId: 'classrooms', color: '#86EFAC' },
            { buildingId: 'football', color: '#4ADE80' },
            { buildingId: 'volleyball', color: '#C4B5FD' },
            { buildingId: 'gym', color: '#FB923C' }
        ],
        obstacles: [
            { x: 780, y: 40, w: 440, h: 240 },
            { x: 60, y: 100, w: 300, h: 220 },
            { x: 1640, y: 100, w: 300, h: 220 },
            { x: 60, y: 980, w: 340, h: 220 },
            // Gym court is open; small shed only (NW corner of gym pad)
            { x: 1608, y: 968, w: 56, h: 48 },
            // School ice cream van 1.8× (west hatch stays walkable)
            { x: 1315, y: 488, w: 144, h: 65 },
            { x: 0, y: 0, w: 2000, h: 28 },
            { x: 0, y: 1272, w: 2000, h: 28 },
            { x: 0, y: 0, w: 28, h: 1300 },
            { x: 1972, y: 0, w: 28, h: 1300 }
        ],
        doors: [
            {
                id: 'door-fire',
                x: 964,
                y: 286,
                w: 72,
                h: 44,
                label: 'Fire drill quest',
                scenarioId: 'fire-drill',
                kind: 'mission'
            },
            {
                id: 'door-cafe',
                x: 1754,
                y: 326,
                w: 72,
                h: 44,
                label: 'Cafeteria quest',
                scenarioId: 'noisy-cafeteria',
                kind: 'mission'
            },
            {
                id: 'door-help',
                x: 194,
                y: 936,
                w: 72,
                h: 44,
                label: 'Classroom help quest',
                scenarioId: 'ask-for-help',
                kind: 'mission'
            },
            {
                id: 'door-garden',
                x: 250,
                y: 600,
                w: 68,
                h: 40,
                label: 'Quiet garden',
                kind: 'place',
                fact:
                    'Some students rest in a quiet garden when the school feels busy. That is a helpful plan.'
            }
        ],
        features: [
            {
                id: 'feat-notice',
                building: 'hall',
                x: 900,
                y: 300,
                verb: 'Look',
                label: 'Notice board',
                lines: [
                    'Announcement: Fire-drill practice is calm walking with the class.',
                    'Announcement: Quiet garden is open for soft breaks.',
                    'Announcement: Library sparkles hide helpful school facts.'
                ]
            },
            {
                id: 'feat-trophy',
                building: 'hall',
                x: 1100,
                y: 300,
                verb: 'Look',
                label: 'Trophy case',
                glyph: 'T',
                place: 'Main Hall',
                quote: 'Trophies here mark kindness and small steps, not pressure scores.',
                photo: 'assets/photos/trophy.jpg',
                photoCaption: 'This is a picture of a real trophy cup. On this campus, cups celebrate kindness and trying.',
                study: {
                    meaning:
                        'A trophy case holds cups and ribbons. They remember kind helpers and patient practice.',
                    why:
                        'Seeing kind awards can remind a student that small steps count.',
                    try:
                        'I can look at one cup, read its name, then keep walking.',
                    feeling:
                        'Awards can feel big. Looking is enough. There is no test here.'
                },
                lines: [
                    'A shiny cup says: Kindness Cup — for calm helpers.',
                    'A ribbon says: Patience Award — small steps count.'
                ]
            },
            {
                id: 'feat-shelf',
                building: 'library',
                x: 150,
                y: 350,
                verb: 'Read',
                label: 'Bookshelf',
                glyph: 'B',
                place: 'Library',
                quote: 'Library shelves hold stories in a calm row.',
                photo: 'assets/photos/bookshelf.jpg',
                photoCaption: 'This is a picture of a real library bookshelf. Books sit in quiet rows.',
                study: {
                    meaning:
                        'A bookshelf holds books by topic letters so a person can find one story.',
                    why:
                        'A quiet shelf makes choosing a book feel more predictable.',
                    try:
                        'I can look at the spines, pick one book, and sit in the reading nook.',
                    feeling:
                        'A full shelf can feel busy. Choosing one book is enough.'
                },
                lines: [
                    'Fun fact: Many libraries sort books by topic letters.',
                    'Fun fact: Soft voices help everyone enjoy the pages.',
                    'Fun fact: One short page can be a full visit.'
                ]
            },
            {
                id: 'feat-nook',
                building: 'library',
                x: 280,
                y: 360,
                verb: 'Sit',
                label: 'Reading nook',
                lines: [
                    'The beanbag is soft. Sitting quietly is okay.',
                    'A cushion corner can hold a busy feeling for a minute.'
                ]
            },
            {
                id: 'feat-vending',
                building: 'cafeteria',
                x: 1720,
                y: 350,
                verb: 'Look',
                label: 'Vending machine',
                glyph: 'V',
                place: 'Cafeteria',
                quote: 'A vending machine holds snacks and drinks behind a glass door.',
                photo: 'assets/photos/vending.jpg',
                photoCaption: 'This is a picture of a real vending machine.',
                study: {
                    meaning:
                        'A vending machine is a cabinet that holds snacks or drinks. A person chooses one item and pays, then the item comes out.',
                    why:
                        'Knowing the steps makes choosing a snack feel more predictable.',
                    try:
                        'I can look at the pictures, pick one snack, and wait. There is no rush.',
                    feeling:
                        'If choosing feels hard, I can ask an adult to help me pick.'
                },
                lines: [
                    'The machine shows juice and crackers. Choosing one snack is fine.',
                    'Buttons light up softly. No rush to pick.'
                ]
            },
            {
                id: 'feat-cart',
                building: 'cafeteria',
                x: 1580,
                y: 400,
                verb: 'Look',
                label: 'Snack cart',
                lines: [
                    'The snack cart smells like warm pretzels.',
                    'A fruit cup sits on top. Sharing is optional.'
                ]
            },
            {
                id: 'feat-board',
                building: 'classrooms',
                x: 160,
                y: 960,
                verb: 'Doodle',
                label: 'Whiteboard',
                lines: [
                    'The board wipes clean. A star doodle appears, then fades.',
                    'A calm sun doodle appears, then resets. Fun is enough.'
                ]
            },
            {
                id: 'feat-lockers',
                building: 'classrooms',
                x: 340,
                y: 960,
                verb: 'Look',
                label: 'Lockers',
                lines: [
                    'Locker 101 has a sticker of a cat.',
                    'Locker 102 holds a spare pencil and a calm note.'
                ]
            },
            {
                id: 'feat-hoop',
                building: 'gym',
                x: 1700,
                y: 940,
                verb: 'Play',
                label: 'Basketball hoop',
                glyph: 'O',
                place: 'Gym',
                quote: 'A hoop is for practice shots and taking turns.',
                photo: 'assets/photos/basketball-hk.jpg',
                photoCaption: 'This is a picture of a real basketball game in Hong Kong. Players take turns with one ball.',
                study: {
                    meaning:
                        'A basketball hoop is a high ring. Players take turns throwing a ball toward it.',
                    why:
                        'Group play has turns. Waiting and watching are part of the game.',
                    try:
                        'I can watch first, then take one turn, or stand at the edge if the group feels busy.',
                    feeling:
                        'Joining a group can feel big. Starting with one turn is enough.'
                },
                lines: [
                    'Soft swish! The ball drops through. Nice try either way.',
                    'The ball bounces once and rests. Play can be gentle.'
                ]
            },
            {
                id: 'feat-score',
                building: 'gym',
                x: 1860,
                y: 950,
                verb: 'Look',
                label: 'Scoreboard',
                lines: [
                    'Home 2 · Away 2 — a friendly practice score.',
                    'The board shows smiles, not pressure.'
                ]
            },
            {
                id: 'feat-football',
                building: 'football',
                x: 680,
                y: 1100,
                verb: 'Play',
                label: 'Football pitch',
                glyph: 'F',
                place: 'Football yard',
                quote: 'Football is a kicking game. Taking turns with the ball is the plan.',
                photo: 'assets/photos/football-match.jpg',
                photoCaption: 'This is a picture of a real football match at a Hong Kong school. Players kick and wait for a turn.',
                study: {
                    meaning:
                        'Football is a game where players kick a round ball on a grass pitch. Goals sit at each end.',
                    why:
                        'Group play has turns. Watching first and waiting for a pass are part of the game.',
                    try:
                        'I can watch from the side, then take one gentle kick, or stay at the edge if the group feels busy.',
                    feeling:
                        'Joining a pitch can feel big. Starting with watching is enough.'
                },
                lines: [
                    'The grass pitch is for gentle kicks and passes.',
                    'Goals are for practice, not a contest.'
                ]
            },
            {
                id: 'feat-volleyball',
                building: 'volleyball',
                x: 1140,
                y: 1105,
                verb: 'Play',
                label: 'Volleyball court',
                glyph: 'V',
                place: 'Volleyball yard',
                quote: 'Volleyball is a catching-and-sending game over a net.',
                photo: 'assets/photos/volleyball-match.jpg',
                photoCaption: 'This is a picture of a real volleyball match. Players send the ball over the net and wait for a turn.',
                study: {
                    meaning:
                        'Volleyball is a game with a soft ball and a net. Players send the ball over the net and wait for a turn.',
                    why:
                        'A net makes two sides. Waiting for the ball to come over is part of playing together.',
                    try:
                        'I can stand on one side, watch one rally, then try one gentle send if I want.',
                    feeling:
                        'A flying ball can feel sudden. Watching first is a helpful plan.'
                },
                lines: [
                    'The sand court is for gentle sends over the net.',
                    'Waiting for a turn is part of volleyball.'
                ]
            },
            {
                id: 'feat-bauhinia',
                building: 'plaza',
                x: 430,
                y: 540,
                verb: 'Look',
                label: 'Bauhinia tree',
                glyph: 'Y',
                place: 'Plaza garden',
                quote: 'Bauhinia × blakeana is Hong Kong’s floral emblem.',
                photos: [
                    {
                        src: 'assets/photos/bauhinia-flower.jpg',
                        caption: 'This is a picture of a Bauhinia flower. The petals are orchid-pink.'
                    },
                    {
                        src: 'assets/photos/bauhinia-tree.jpg',
                        caption: 'This is a picture of a Bauhinia × blakeana tree in bloom.'
                    }
                ],
                study: {
                    meaning:
                        'Bauhinia × blakeana is the Hong Kong orchid tree. Its flower is a symbol of Hong Kong, like a school emblem for a city.',
                    why:
                        'Recognizing a special tree can make a campus feel like home. Landmarks help with finding the way.',
                    try:
                        'I can look at the pink flowers, then keep walking when I am ready.',
                    feeling:
                        'A quiet look at a tree can be a small rest.'
                },
                lines: [
                    'The orchid-pink flowers belong to Hong Kong’s Bauhinia tree.',
                    'Leaves look a little like a butterfly or a heart.'
                ]
            },
            {
                id: 'feat-softee',
                building: 'plaza',
                x: 1294,
                y: 520,
                verb: 'Look',
                label: 'School ice cream van',
                glyph: 'C',
                place: 'Plaza drive',
                quote: 'A red-white-blue van visits some Hong Kong schools on a special day.',
                exploreMarker: true,
                photos: [
                    {
                        src: 'assets/photos/ice-cream.jpg',
                        caption:
                            'This is a picture of an ice cream cone. On a treat day, staff may serve one free ice cream.'
                    }
                ],
                study: {
                    meaning:
                        'A red-white-blue van visits some Hong Kong schools. Staff serve a free ice cream on a special day. Hong Kong students often call this kind of van 富豪雪糕.',
                    why:
                        'Schools sometimes rent a van to cheer students before public exams, celebrate term-end, reward punctuality or progress, or as a PTA treat.',
                    try:
                        'I can wait in line, choose one flavour, say thank you, or stand aside if the queue feels busy.',
                    feeling:
                        'A treat day can feel exciting and loud. Waiting is okay. There is no test here.'
                },
                lines: [
                    'The van is parked for a school treat day, not a shop.',
                    'Waiting in line is a calm plan.'
                ]
            },
            {
                id: 'feat-fountain',
                building: 'plaza',
                x: 1400,
                y: 780,
                verb: 'Look',
                label: 'Plaza fountain',
                lines: [
                    'Water makes a soft circle sound. Watching ripples is okay.',
                    'The fountain is a landmark on the east side of the plaza.'
                ]
            }
        ],
        animals: [
            {
                id: 'dog-1',
                kind: 'dog',
                x: 880,
                y: 620,
                roam: 90,
                label: 'Campus dog',
                glyph: 'D',
                place: 'Plaza',
                quote: 'A friendly dog can be a calm companion on campus.',
                photo: 'assets/photos/dog.jpg',
                photoCaption: 'This is a picture of a real dog. Some dogs like gentle hellos.',
                study: {
                    meaning:
                        'A campus dog is a friendly animal friend. Slow steps and a soft voice help a hello feel safe.',
                    why:
                        'Dogs can be good companions. Learning how to greet them makes campus feel kinder.',
                    try:
                        'I can stand still, let the dog sniff, and wait. Petting is optional.',
                    feeling:
                        'A wagging tail can feel exciting. Standing still is a helpful plan.'
                }
            },
            {
                id: 'dog-2',
                kind: 'dog',
                variant: 'helper',
                x: 1080,
                y: 500,
                roam: 36,
                label: 'Helper dog',
                glyph: 'H',
                place: 'Plaza',
                quote: 'A helper dog is trained to support a person.',
                photo: 'assets/photos/helper-dog.jpg',
                photoCaption: 'This is a picture of a helper dog in a working harness. The harness means the dog is working.',
                study: {
                    meaning:
                        'A helper dog, sometimes called a service dog, is trained to support a person. The harness shows the dog is working.',
                    why:
                        'Working dogs help people move, feel steady, or notice important signals. They are teammates, not toys.',
                    try:
                        'I can look, smile, and ask an adult before touching. If the dog is working, watching is enough.',
                    feeling:
                        'It is kind to give a working dog space. Kindness can be quiet.'
                }
            },
            {
                id: 'dog-3',
                kind: 'dog',
                variant: 'search',
                x: 1480,
                y: 900,
                roam: 48,
                label: 'Search dog',
                glyph: 'S',
                place: 'Sports yards',
                quote: 'A search dog is trained to find people who need help.',
                photo: 'assets/photos/search-dog.jpg',
                photoCaption: 'This is a picture of a dog in a bright vest. Some dogs are trained as search helpers.',
                study: {
                    meaning:
                        'A search dog is a trained helper. The bright vest helps people see the dog. This dog looks for people who need support.',
                    why:
                        'Dogs have a strong sense of smell. People and dogs can be a team. This is a helper story, not a scary story.',
                    try:
                        'I can notice the vest and give the dog room to work.',
                    feeling:
                        'Helper dogs can feel brave and calm at the same time. Watching from a short distance is okay.'
                }
            },
            {
                id: 'cat-1',
                kind: 'cat',
                coat: 'orange',
                dart: false,
                x: 360,
                y: 860,
                roam: 28,
                label: 'Home cat',
                glyph: 'C',
                place: 'Classrooms',
                quote: 'A home cat can be a quiet friend.',
                photo: 'assets/photos/cat.jpg',
                photoCaption: 'This is a picture of a real cat. Many families share a home with a cat.',
                study: {
                    meaning:
                        'A home cat is a companion animal. Cats often like slow blinks and a quiet sit nearby.',
                    why:
                        'Cats can help a house feel calm. Learning cat body language makes friendship easier.',
                    try:
                        'I can sit still and let the cat come closer. Reaching over a cat’s head can feel sudden.',
                    feeling:
                        'A cat walking away is not a fail. Cats choose when they want company.'
                }
            },
            {
                id: 'cat-2',
                kind: 'cat',
                dart: false,
                x: 180,
                y: 700,
                roam: 40,
                label: 'Garden cat',
                glyph: 'C',
                place: 'Quiet garden',
                quote: 'Some cats like a sunny garden sit.',
                photo: 'assets/photos/garden-cat.jpg',
                photoCaption: 'This is a picture of a real cat sitting in a garden. Garden cats often rest in sunny grass.',
                study: {
                    meaning:
                        'A garden cat may live nearby and visit sunny spots. Slow movement helps the cat feel safe.',
                    why:
                        'Animals share outdoor spaces with students. Gentle looking is a kind hello.',
                    try:
                        'I can watch from a short distance. If the cat blinks slowly, that can be a soft hello.',
                    feeling:
                        'Wanting to pet and choosing to wait can both be kind.'
                }
            },
            { id: 'bird-1', kind: 'bird', x: 1000, y: 160, roam: 220 },
            { id: 'bird-2', kind: 'bird', x: 500, y: 240, roam: 180 },
            { id: 'bird-3', kind: 'bird', x: 1500, y: 220, roam: 180 },
            {
                id: 'duck-1',
                kind: 'duck',
                x: 140,
                y: 800,
                roam: 40,
                label: 'Garden duck',
                glyph: 'Q',
                place: 'Quiet garden',
                quote: 'Ducks can be calm neighbours near water and grass.',
                photo: 'assets/photos/duck.jpg',
                photoCaption: 'This is a picture of real ducks. A slow walk nearby is a kind hello.',
                study: {
                    meaning:
                        'A duck is a water bird that may visit a garden. Slow steps help the duck feel safe.',
                    why:
                        'Animals share outdoor spaces with students. Watching can be a full visit.',
                    try:
                        'I can stand still and look. Chasing a duck can feel scary for the bird.',
                    feeling:
                        'A quack can feel surprising. Standing still is a helpful plan.'
                }
            }
        ],
        npcs: [
            {
                id: 'npc-rivera',
                name: 'Ms. Rivera',
                role: 'teacher',
                place: 'hall',
                x: 1000,
                y: 320,
                svg: svgRivera,
                talkChoices: [
                    { id: 'ask', label: 'Ask about campus', scriptId: 'welcome' },
                    { id: 'hi', label: 'Say hi', scriptId: 'encouragement' },
                    {
                        id: 'deep',
                        label: 'Ask about the schedule',
                        scriptId: 'schedule',
                        minFamiliarity: 1
                    }
                ],
                lines: [
                    'Welcome to Main Hall.',
                    '★ doors start calm practice quests.',
                    'See you around campus.'
                ],
                scripts: [
                    {
                        id: 'welcome',
                        beats: [
                            'Hi. I am Ms. Rivera at the front desk.',
                            'This plaza connects school buildings and sports yards.',
                            'Gold ★ frames start calm practice quests.',
                            'I will be here if you want a campus tip.'
                        ],
                        choices: [
                            {
                                id: 'more-sched',
                                label: 'Ask about the schedule',
                                scriptId: 'schedule'
                            },
                            { id: 'bye', label: 'Thanks — bye', next: 'end' }
                        ]
                    },
                    {
                        id: 'schedule',
                        minFamiliarity: 1,
                        beats: [
                            'Our schedule has three practice quests: Drill, Lunch, and Help.',
                            'You can try them in any order. There is no timer.',
                            'Colored paths lead to each building from the plaza.',
                            'Take your time. Walking and looking is part of learning.'
                        ],
                        choices: [
                            {
                                id: 'encourage',
                                label: 'Ask for encouragement',
                                scriptId: 'encouragement'
                            },
                            { id: 'bye', label: 'Thanks — bye', next: 'end' }
                        ]
                    },
                    {
                        id: 'encouragement',
                        beats: [
                            'Some days school feels busy. That is okay.',
                            'A helpful plan can be small — one step at a time.',
                            'If a quest feels hard, you can pause and come back to campus.',
                            'I am proud of students who practice kindly.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-mina',
                name: 'Mina',
                role: 'librarian',
                place: 'library',
                x: 220,
                y: 360,
                svg: svgLibrarian,
                talkChoices: [
                    { id: 'ask', label: 'Ask about the Library', scriptId: 'quiet' },
                    { id: 'hi', label: 'Say hi', scriptId: 'invite' }
                ],
                lines: [
                    'The library is for quiet pages.',
                    'Soft voices help everyone read.',
                    'Come visit again soon.'
                ],
                scripts: [
                    {
                        id: 'quiet',
                        beats: [
                            'Hi. I am Mina. I help in the library.',
                            'This is a quiet place for soft voices and calm pages.',
                            'Try the bookshelf for a fun fact, or the blue reading nook.',
                            'If the hall feels busy, the Quiet garden is a short walk west.'
                        ],
                        choices: [
                            {
                                id: 'tools',
                                label: 'Ask about calm tools',
                                scriptId: 'tools'
                            },
                            { id: 'bye', label: 'Thanks — bye', next: 'end' }
                        ]
                    },
                    {
                        id: 'tools',
                        minFamiliarity: 1,
                        beats: [
                            'A calm cushion can help busy feelings settle.',
                            'A picture book can be a short break tool.',
                            'You do not have to finish a whole book. One page is enough.',
                            'When you feel ready, you can walk back to the plaza.'
                        ]
                    },
                    {
                        id: 'invite',
                        beats: [
                            'Follow the blue path if you want to find the library again.',
                            'Librarians like questions. Asking is brave.',
                            'See you among the shelves.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-sam',
                name: 'Sam',
                role: 'classmate',
                place: 'cafeteria',
                x: 1780,
                y: 360,
                svg: svgSam,
                talkChoices: [
                    { id: 'ask', label: 'Ask about lunch', scriptId: 'lunch' },
                    { id: 'hi', label: 'Say hi', scriptId: 'shy' }
                ],
                lines: [
                    'Lunch can be loud sometimes.',
                    'Tools can help.',
                    'Want to practice with me later?'
                ],
                scripts: [
                    {
                        id: 'lunch',
                        beats: [
                            'Hey. I am Sam. I sit near the cafeteria a lot.',
                            'Lunch can feel loud. My shoulders get tight sometimes.',
                            'A helpful plan can be headphones, a quieter table, or asking an adult.',
                            'If you want practice, try the yellow cafeteria ★ door.'
                        ],
                        choices: [
                            {
                                id: 'friend',
                                label: 'Ask about friends',
                                scriptId: 'friend',
                                minFamiliarity: 1
                            },
                            { id: 'bye', label: 'See you later', next: 'end' }
                        ]
                    },
                    {
                        id: 'friend',
                        minFamiliarity: 1,
                        beats: [
                            'I like when a friend sits with me at lunch.',
                            'We do not have to talk the whole time. Eating is okay too.',
                            'Jordan packs headphones on busy days. That is smart.',
                            'Catch you later.'
                        ]
                    },
                    {
                        id: 'shy',
                        beats: [
                            'Some days I feel shy in the lunch line.',
                            'I can still choose a seat and start with one bite.',
                            'Small steps count. See you around.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-jordan',
                name: 'Jordan',
                role: 'classmate',
                place: 'plaza',
                x: 1000,
                y: 760,
                svg: svgJordan,
                lines: [
                    'I like walking the plaza.',
                    'Dogs are friendly here.',
                    'Quests are optional practice.'
                ],
                scripts: [
                    {
                        id: 'plaza',
                        beats: [
                            'Hi! I am Jordan. I hang out in the plaza.',
                            'From here you can see every roof color — that helps find buildings.',
                            'Dogs wander around. You can say hi if you want.',
                            'A pink Bauhinia tree near the plaza is Hong Kong’s floral emblem.',
                            'When you feel ready, pick a colored path.'
                        ],
                        choices: [
                            {
                                id: 'tools',
                                label: 'Ask about tools',
                                scriptId: 'tools'
                            },
                            { id: 'bye', label: 'Bye for now', next: 'end' }
                        ]
                    },
                    {
                        id: 'tools',
                        minFamiliarity: 1,
                        beats: [
                            'I pack soft headphones on busy days.',
                            'A quiet garden sit is also a strong choice.',
                            'See you on the paths.'
                        ]
                    },
                    {
                        id: 'cheer',
                        minFamiliarity: 2,
                        beats: [
                            'There is no rush timer on campus.',
                            'Exploring counts as practice too.',
                            'Catch you later!'
                        ]
                    }
                ]
            },
            {
                id: 'npc-chen',
                name: 'Mr. Chen',
                role: 'teacher',
                place: 'classrooms',
                x: 280,
                y: 940,
                svg: svgChen,
                lines: [
                    'Classrooms 101 and 102 are this way.',
                    'Raising a hand is a clear signal.',
                    'Trivia can be playful practice.'
                ],
                scripts: [
                    {
                        id: 'class',
                        beats: [
                            'Hello. I am Mr. Chen by the classrooms.',
                            'The green path leads here from the plaza.',
                            'Try the whiteboard doodle or the soft practice bell — just for fun.',
                            'The help ★ door nearby practices asking for support.'
                        ],
                        choices: [
                            {
                                id: 'trivia',
                                label: 'Try calm trivia',
                                scriptId: 'trivia'
                            },
                            { id: 'bye', label: 'Thanks — bye', next: 'end' }
                        ]
                    },
                    {
                        id: 'trivia',
                        beats: [
                            'Quick calm trivia: What color path leads to the gym?',
                            'If you guessed orange-red, nice remembering!',
                            'Wrong guesses are still learning. No score pressure here.'
                        ]
                    },
                    {
                        id: 'desk',
                        minFamiliarity: 1,
                        beats: [
                            'Stuck feelings happen. Help cards can signal without shouting.',
                            'I will be around if you want another tip.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-pat',
                name: 'Coach Pat',
                role: 'coach',
                place: 'gym',
                x: 1760,
                y: 940,
                svg: svgCoach,
                lines: [
                    'Welcome to the gym yard.',
                    'The hoop is for gentle play.',
                    'No fail scores here.'
                ],
                scripts: [
                    {
                        id: 'gym',
                        beats: [
                            'Hey there! Coach Pat here by the gym.',
                            'Balls and the hoop are for practice — not a contest.',
                            'Try a soft shot or a silly flex. Bodies like friendly movement.',
                            'Water-bottle sparkles nearby have calm tips.'
                        ],
                        choices: [
                            {
                                id: 'drill',
                                label: 'Ask about drills',
                                scriptId: 'drill'
                            },
                            { id: 'bye', label: 'See you later', next: 'end' }
                        ]
                    },
                    {
                        id: 'drill',
                        minFamiliarity: 1,
                        beats: [
                            'Fire drill practice uses calm feet and clear lines.',
                            'If the sound feels strong, headphones can help some students.',
                            'The fire-drill ★ door is near Main Hall.',
                            'See you on the court — or at a quest frame.'
                        ]
                    },
                    {
                        id: 'pace',
                        minFamiliarity: 2,
                        beats: [
                            'You can walk the campus at your own pace.',
                            'Resting in the Quiet garden is a strong choice too.',
                            'Ready when you are. No rush from me.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-lee',
                name: 'Lee',
                role: 'player',
                shirt: '#EA580C',
                place: 'gym',
                x: 1690,
                y: 1060,
                svg: svgLee,
                talkChoices: [
                    { id: 'ask', label: 'Ask about turns', scriptId: 'turns' },
                    { id: 'hi', label: 'Say hi', scriptId: 'watch' }
                ],
                lines: [
                    'We pass the ball in a small group.',
                    'Taking turns is the plan.',
                    'Watching first is okay.'
                ],
                scripts: [
                    {
                        id: 'turns',
                        beats: [
                            'Hi. I am Lee. We pass the ball in a small group.',
                            'Taking turns means one person throws, then another person tries.',
                            'Watching first is a helpful plan. Joining later is okay too.'
                        ]
                    },
                    {
                        id: 'watch',
                        beats: [
                            'The court is for practice, not a contest.',
                            'If the group feels busy, standing at the edge is fine.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-rio',
                name: 'Rio',
                role: 'player',
                shirt: '#0F766E',
                place: 'gym',
                x: 1770,
                y: 1160,
                svg: svgRio,
                talkChoices: [
                    { id: 'ask', label: 'Ask how to join', scriptId: 'join' },
                    { id: 'hi', label: 'Say hi', scriptId: 'pace' }
                ],
                lines: [
                    'You can join when ready.',
                    'One turn is enough.',
                    'No rush on this court.'
                ],
                scripts: [
                    {
                        id: 'join',
                        beats: [
                            'Hi. I am Rio. I wait for my turn, then I throw.',
                            'A person can say, I would like a turn, please.',
                            'If I miss, the ball comes back. Missing is still practice.'
                        ]
                    },
                    {
                        id: 'pace',
                        beats: [
                            'Group play can feel busy. A short turn is still joining.',
                            'Coach Pat is nearby if a student wants an adult nearby.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-nori',
                name: 'Nori',
                role: 'player',
                shirt: '#2563EB',
                place: 'gym',
                x: 1850,
                y: 1060,
                svg: svgNori,
                talkChoices: [
                    { id: 'ask', label: 'Ask about the group', scriptId: 'group' },
                    { id: 'hi', label: 'Say hi', scriptId: 'kind' }
                ],
                lines: [
                    'This is a small practice group.',
                    'Kind waiting helps everyone.',
                    'Come stand with us if you want.'
                ],
                scripts: [
                    {
                        id: 'group',
                        beats: [
                            'Hi. I am Nori. A group activity means a few people share one game.',
                            'We stay in a small space and take turns with one ball.',
                            'A student can watch, pass, or shoot. All three are part of the group.'
                        ]
                    },
                    {
                        id: 'kind',
                        beats: [
                            'Kind words on the court can be: your turn, nice try, and thanks.',
                            'The scoreboard is just for fun. Nobody loses here.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-kai',
                name: 'Kai',
                role: 'player',
                shirt: '#15803D',
                place: 'football',
                x: 560,
                y: 1080,
                svg: svgKai,
                talkChoices: [
                    { id: 'ask', label: 'Ask about football', scriptId: 'kick' },
                    { id: 'hi', label: 'Say hi', scriptId: 'watch' }
                ],
                lines: [
                    'We pass with our feet.',
                    'Watching first is okay.',
                    'One gentle kick is enough.'
                ],
                scripts: [
                    {
                        id: 'kick',
                        beats: [
                            'Hi. I am Kai. This is the football pitch.',
                            'Football here is soccer — a round ball and gentle kicks.',
                            'Taking turns means one person kicks, then another person tries.'
                        ]
                    },
                    {
                        id: 'watch',
                        beats: [
                            'Watching from the sideline is part of the game.',
                            'If the group feels busy, standing at the edge is fine.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-bo',
                name: 'Bo',
                role: 'player',
                shirt: '#F8FAFC',
                place: 'football',
                x: 800,
                y: 1140,
                svg: svgBo,
                talkChoices: [
                    { id: 'ask', label: 'Ask how to join', scriptId: 'join' },
                    { id: 'hi', label: 'Say hi', scriptId: 'pace' }
                ],
                lines: [
                    'You can join when ready.',
                    'Missing a kick is still practice.',
                    'No rush on this pitch.'
                ],
                scripts: [
                    {
                        id: 'join',
                        beats: [
                            'Hi. I am Bo. I wait, then I kick toward a friend.',
                            'A person can say, I would like a turn, please.',
                            'If I miss, the ball comes back. Missing is still practice.'
                        ]
                    },
                    {
                        id: 'pace',
                        beats: [
                            'Group play can feel busy. A short turn is still joining.',
                            'The basketball court is next door if a hoop feels better today.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-mei',
                name: 'Mei',
                role: 'player',
                shirt: '#CA8A04',
                place: 'volleyball',
                x: 1080,
                y: 1080,
                svg: svgMei,
                talkChoices: [
                    { id: 'ask', label: 'Ask about volleyball', scriptId: 'net' },
                    { id: 'hi', label: 'Say hi', scriptId: 'wait' }
                ],
                lines: [
                    'The net makes two sides.',
                    'Waiting for the ball is the plan.',
                    'Soft sends are okay.'
                ],
                scripts: [
                    {
                        id: 'net',
                        beats: [
                            'Hi. I am Mei. This is the volleyball court.',
                            'Players send a light ball over the net and wait for it to come back.',
                            'Watching one rally first is a helpful plan.'
                        ]
                    },
                    {
                        id: 'wait',
                        beats: [
                            'The ball can move fast. Standing ready with hands soft is enough.',
                            'Nobody loses here. Practice is the only score.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-jun',
                name: 'Jun',
                role: 'player',
                shirt: '#0284C7',
                place: 'volleyball',
                x: 1180,
                y: 1140,
                svg: svgJun,
                talkChoices: [
                    { id: 'ask', label: 'Ask how to join', scriptId: 'join' },
                    { id: 'hi', label: 'Say hi', scriptId: 'kind' }
                ],
                lines: [
                    'Come stand on this side if you want.',
                    'One send is enough.',
                    'Kind waiting helps everyone.'
                ],
                scripts: [
                    {
                        id: 'join',
                        beats: [
                            'Hi. I am Jun. A person can join by standing on one side of the net.',
                            'When the ball comes, a gentle tap or catch-and-send is okay.',
                            'If I miss, we pick the ball up and try again.'
                        ]
                    },
                    {
                        id: 'kind',
                        beats: [
                            'Kind words can be: your turn, nice try, and thanks.',
                            'The football pitch is next door if kicking feels better today.'
                        ]
                    }
                ]
            },
            {
                id: 'npc-softee',
                name: 'Jo',
                role: 'vendor',
                shirt: '#DC2626',
                place: 'plaza',
                x: 1298,
                y: 546,
                svg: svgSoftee,
                talkChoices: [
                    { id: 'ask', label: 'Ask about the van', scriptId: 'queue' },
                    { id: 'hi', label: 'Say hi', scriptId: 'treat' }
                ],
                lines: [
                    'This van visits on a special school day.',
                    'Waiting in line is the plan.',
                    'Saying thank you is enough.'
                ],
                scripts: [
                    {
                        id: 'queue',
                        beats: [
                            'Hi. I am Jo at the school ice cream van.',
                            'Staff serve one free ice cream on a special day. Waiting in line is the plan.',
                            'A person can say thank you, or stand aside if the queue feels busy.'
                        ]
                    },
                    {
                        id: 'treat',
                        beats: [
                            'Schools sometimes rent a van before exams, at term-end, for punctuality or progress, or as a PTA treat.',
                            'Hong Kong students often call this kind of van 富豪雪糕. There is no test here.'
                        ]
                    }
                ]
            }
        ],
        pickups: [
            {
                id: 'item-headphones',
                x: 1860,
                y: 400,
                label: 'Soft headphones',
                glyph: 'H',
                place: 'Cafeteria',
                quote: 'Tools can make a loud lunch feel softer.',
                photo: 'assets/photos/headphones.jpg',
                photoCaption: 'This is a picture of real over-ear headphones.',
                blurb:
                    'Headphones can make a noisy cafeteria feel softer. Some students use them as a helpful tool.',
                study: {
                    meaning:
                        'Headphones are a tool that lowers sound. They do not mean a student is in trouble.',
                    why:
                        'Busy cafeterias can feel strong. Soft tools help a body stay steady and keep eating with friends.',
                    try:
                        'I can ask an adult for headphones, or sit at a quieter table.',
                    feeling:
                        'Loud feelings are okay. A tool can help without skipping lunch.'
                }
            },
            {
                id: 'item-exit',
                x: 940,
                y: 300,
                label: 'Exit sign',
                glyph: 'E',
                place: 'Main Hall',
                quote: 'Green EXIT marks the calm way outside.',
                photo: 'assets/photos/exit.jpg',
                photoCaption: 'This is a picture of a real EXIT sign.',
                blurb:
                    'Exit signs show the way outside during a practice drill. The class walks calmly together.',
                study: {
                    meaning:
                        'An EXIT sign shows the path out of the building for practice drills and safety.',
                    why:
                        'Knowing the path early makes a drill feel more predictable.',
                    try:
                        'I can look for the green sign and walk with my class line.',
                    feeling:
                        'A strong sound can feel big. The exit path is still clear.'
                }
            },
            {
                id: 'item-cushion',
                x: 160,
                y: 680,
                label: 'Calm cushion',
                glyph: 'C',
                place: 'Quiet garden',
                quote: 'A soft seat can hold a busy feeling.',
                photo: 'assets/photos/cushion.jpg',
                photoCaption: 'This is a picture of a real cushion.',
                blurb:
                    'A quiet seat or cushion can help a body feel steady when a room feels full.',
                study: {
                    meaning:
                        'A calm cushion is a quiet place to sit when spaces feel full.',
                    why:
                        'Bodies sometimes need a softer spot before going back to the busy room.',
                    try:
                        'I can ask to sit in the quiet garden for a short break.',
                    feeling:
                        'Needing quiet is not failing. It is a helpful plan.'
                }
            },
            {
                id: 'item-bottle',
                x: 1880,
                y: 1020,
                label: 'Water bottle',
                glyph: 'W',
                place: 'Gym',
                quote: 'A sip can reset a busy body.',
                photo: 'assets/photos/bottle.png',
                photoCaption: 'This is a picture of real water bottles.',
                blurb:
                    'A sip of water is a small reset. Bodies and brains both like steady care.',
                study: {
                    meaning:
                        'A water bottle helps a student drink during play or after movement.',
                    why:
                        'Thirst and heat can make feelings stronger. Water is a simple support.',
                    try:
                        'I can take one calm sip, then rejoin the activity.',
                    feeling:
                        'Caring for my body is part of the plan.'
                }
            },
            {
                id: 'item-card',
                x: 420,
                y: 1000,
                label: 'Help card',
                glyph: '?',
                place: 'Classrooms',
                quote: 'A clear signal can ask for help.',
                photo: 'assets/photos/help-card.svg',
                photoCaption: 'This is a picture of a help card. It is a quiet way to ask for support.',
                blurb:
                    'A help card is a quiet way to ask a teacher for support without talking out loud.',
                study: {
                    meaning:
                        'A help card is a visual signal that says a student wants support.',
                    why:
                        'Clear signals reduce guessing for both students and teachers.',
                    try:
                        'I can raise my hand or hold up my help card.',
                    feeling:
                        'Asking for help is a brave learning skill.'
                }
            },
            {
                id: 'item-bell',
                x: 780,
                y: 320,
                label: 'Practice bell',
                glyph: 'B',
                place: 'Main Hall',
                quote: 'Practice bells are for learning, not danger.',
                photo: 'assets/photos/bell.jpg',
                photoCaption: 'This is a picture of a real school bell. A practice bell is a learning signal, not a real emergency.',
                blurb:
                    'A practice bell sound can feel strong. Soft headphones and a calm line are helpful tools.',
                study: {
                    meaning:
                        'A practice bell is a drill signal. It is not a real emergency.',
                    why:
                        'Knowing it is practice helps a body feel safer.',
                    try:
                        'I can put on headphones and walk with my class.',
                    feeling:
                        'Surprise feelings are okay. The plan can still be calm.'
                }
            },
            {
                id: 'item-map',
                x: 1000,
                y: 560,
                label: 'Campus map pin',
                glyph: 'M',
                place: 'Plaza',
                quote: 'Roof colors help find each building.',
                blurb:
                    'From the plaza, each building has its own roof color and path color. That helps with finding the way.',
                study: {
                    meaning:
                        'A map pin marks where you are and where places sit relative to you.',
                    why:
                        'Predictable landmarks make a campus feel easier to explore.',
                    try:
                        'I can follow a colored path from the plaza to a door.',
                    feeling:
                        'Getting oriented slowly is still exploring well.'
                }
            },
            {
                id: 'item-book',
                x: 320,
                y: 340,
                label: 'Picture book',
                glyph: 'P',
                place: 'Library',
                quote: 'One page at a time is enough.',
                photo: 'assets/photos/picture-book.jpg',
                photoCaption: 'This is a picture of a real picture book. Drawings can tell a quiet story.',
                blurb:
                    'A picture book in the library can slow a busy moment. Looking at one page at a time is okay.',
                study: {
                    meaning:
                        'A picture book is a quiet tool for looking, reading, or resting eyes.',
                    why:
                        'Soft pages and pictures can slow a busy mind after a loud hallway.',
                    try:
                        'I can choose one book and look at three pages, then put it back.',
                    feeling:
                        'Quiet interest is a kind of courage too.'
                }
            },
            {
                id: 'item-ball',
                x: 1680,
                y: 1020,
                label: 'Play ball',
                glyph: 'O',
                place: 'Gym',
                quote: 'Sports gear is for practice and turns.',
                photo: 'assets/photos/ball.png',
                photoCaption: 'This is a picture of a real basketball.',
                blurb:
                    'Gym equipment is for practice and play. Taking turns with a ball can be part of the plan.',
                study: {
                    meaning:
                        'A play ball is gym equipment used for games, practice, and shared turns.',
                    why:
                        'Clear turns help play feel fair and less confusing.',
                    try:
                        'I can wait for my turn, or ask Coach Pat how the game works.',
                    feeling:
                        'I can join play at my pace. Watching first is also okay.'
                }
            }
        ]
    }

    function sportsYardDecor(b, fill, line, title) {
        var x = b.x
        var y = b.y
        var w = b.w
        var h = b.h
        var html =
            '<g class="iso-building iso-' +
            b.id +
            '">' +
            '<rect x="' +
            x +
            '" y="' +
            y +
            '" width="' +
            w +
            '" height="' +
            h +
            '" rx="16" fill="' +
            fill +
            '" stroke="#2A4A42" stroke-width="6"/>' +
            '<rect x="' +
            (x + 18) +
            '" y="' +
            (y + 28) +
            '" width="' +
            (w - 36) +
            '" height="' +
            (h - 48) +
            '" rx="10" fill="none" stroke="' +
            line +
            '" stroke-width="4"/>' +
            '<line x1="' +
            (x + w / 2) +
            '" y1="' +
            (y + 28) +
            '" x2="' +
            (x + w / 2) +
            '" y2="' +
            (y + h - 20) +
            '" stroke="' +
            line +
            '" stroke-width="3"/>' +
            '<text x="' +
            (x + w / 2) +
            '" y="' +
            (y + 20) +
            '" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" font-family="Georgia, serif">' +
            title +
            '</text>'
        if (b.id === 'football') {
            html +=
                '<rect x="' +
                (x + 10) +
                '" y="' +
                (y + h / 2 - 28) +
                '" width="16" height="56" rx="4" fill="#F8FAFC" stroke="#2A4A42" stroke-width="3"/>' +
                '<rect x="' +
                (x + w - 26) +
                '" y="' +
                (y + h / 2 - 28) +
                '" width="16" height="56" rx="4" fill="#F8FAFC" stroke="#2A4A42" stroke-width="3"/>' +
                '<circle cx="' +
                (x + w / 2) +
                '" cy="' +
                (y + h / 2 + 8) +
                '" r="22" fill="none" stroke="' +
                line +
                '" stroke-width="3"/>' +
                '<circle cx="' +
                (x + w / 2 + 40) +
                '" cy="' +
                (y + h / 2 + 24) +
                '" r="10" fill="#F8FAFC" stroke="#2A4A42" stroke-width="3"/>'
        } else {
            html +=
                '<line x1="' +
                (x + 24) +
                '" y1="' +
                (y + h / 2 + 8) +
                '" x2="' +
                (x + w - 24) +
                '" y2="' +
                (y + h / 2 + 8) +
                '" stroke="#2A4A42" stroke-width="5"/>' +
                '<circle cx="' +
                (x + w / 2 + 36) +
                '" cy="' +
                (y + 70) +
                '" r="11" fill="#F8FAFC" stroke="#2A4A42" stroke-width="3"/>'
        }
        html += '</g>'
        return html
    }

    function buildingDecor(b) {
        if (b.id === 'football' || b.style === 'football') {
            return sportsYardDecor(b, '#3F8F4A', '#F4F1E8', 'FOOTBALL')
        }
        if (b.id === 'volleyball' || b.style === 'volleyball') {
            return sportsYardDecor(b, '#E4C98A', '#FFF8EC', 'VOLLEYBALL')
        }
        var x = b.x
        var y = b.y
        var w = b.w
        var h = b.h
        var dx = 34
        var dy = 26
        // Faux-3D block: roof + side + front (Jade-like depth without WebGL)
        var html =
            '<g class="iso-building iso-' +
            b.id +
            '">' +
            '<polygon points="' +
            (x + dx) +
            ',' +
            (y - dy) +
            ' ' +
            (x + w + dx) +
            ',' +
            (y - dy) +
            ' ' +
            (x + w) +
            ',' +
            y +
            ' ' +
            x +
            ',' +
            y +
            '" fill="' +
            b.accent +
            '" stroke="#2A4A42" stroke-width="5" opacity=".92"/>' +
            '<polygon points="' +
            (x + w) +
            ',' +
            y +
            ' ' +
            (x + w + dx) +
            ',' +
            (y - dy) +
            ' ' +
            (x + w + dx) +
            ',' +
            (y + h - dy) +
            ' ' +
            (x + w) +
            ',' +
            (y + h) +
            '" fill="#2A4A42" opacity=".22" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="' +
            x +
            '" y="' +
            y +
            '" width="' +
            w +
            '" height="' +
            h +
            '" rx="14" fill="' +
            b.fill +
            '" stroke="#2A4A42" stroke-width="7"/>' +
            '<rect x="' +
            (x + 10) +
            '" y="' +
            y +
            '" width="' +
            (w - 20) +
            '" height="30" rx="12" fill="' +
            b.accent +
            '" stroke="#2A4A42" stroke-width="4"/>' +
            '<text x="' +
            (x + w / 2) +
            '" y="' +
            (y + 22) +
            '" text-anchor="middle" fill="#fff" font-size="18" font-weight="800" font-family="Georgia, serif">' +
            b.label +
            '</text>'

        // Shared windows
        html +=
            '<rect x="' +
            (x + 28) +
            '" y="' +
            (y + 50) +
            '" width="48" height="40" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<rect x="' +
            (x + 90) +
            '" y="' +
            (y + 50) +
            '" width="48" height="40" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>'

        if (b.id === 'hall') {
            html +=
                '<rect x="' +
                (x + 170) +
                '" y="' +
                (y + 50) +
                '" width="48" height="40" rx="8" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
                '<rect x="' +
                (x + 250) +
                '" y="' +
                (y + 140) +
                '" width="70" height="90" rx="10" fill="#E2A65A" stroke="#2A4A42" stroke-width="5"/>' +
                // exit signs
                '<rect x="' +
                (x + 40) +
                '" y="' +
                (y + 160) +
                '" width="70" height="28" rx="6" fill="#22C55E" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 75) +
                '" y="' +
                (y + 180) +
                '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">EXIT</text>' +
                '<rect x="' +
                (x + 320) +
                '" y="' +
                (y + 160) +
                '" width="70" height="28" rx="6" fill="#22C55E" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 355) +
                '" y="' +
                (y + 180) +
                '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">EXIT</text>' +
                // flag
                '<rect x="' +
                (x + 390) +
                '" y="' +
                (y - 36) +
                '" width="8" height="50" fill="#A67C52" stroke="#2A4A42" stroke-width="2"/>' +
                '<polygon points="' +
                (x + 398) +
                ',' +
                (y - 36) +
                ' ' +
                (x + 440) +
                ',' +
                (y - 24) +
                ' ' +
                (x + 398) +
                ',' +
                (y - 12) +
                '" fill="#F87171" stroke="#2A4A42" stroke-width="3"/>'
        }

        if (b.id === 'library') {
            // bookshelf strips
            html +=
                '<rect x="' +
                (x + 30) +
                '" y="' +
                (y + 110) +
                '" width="240" height="80" rx="8" fill="#A67C52" stroke="#2A4A42" stroke-width="4"/>'
            var colors = ['#F87171', '#60A5FA', '#FBBF24', '#34D399', '#F472B6', '#A78BFA']
            for (var bi = 0; bi < 6; bi++) {
                html +=
                    '<rect x="' +
                    (x + 42 + bi * 36) +
                    '" y="' +
                    (y + 122) +
                    '" width="24" height="56" rx="3" fill="' +
                    colors[bi] +
                    '" stroke="#2A4A42" stroke-width="2"/>'
            }
            html +=
                '<rect x="' +
                (x + 100) +
                '" y="' +
                (y + 50) +
                '" width="100" height="36" rx="8" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 150) +
                '" y="' +
                (y + 74) +
                '" text-anchor="middle" fill="#2A4A42" font-size="14" font-weight="800">Quiet zone</text>'
        }

        if (b.id === 'cafeteria') {
            // food signs / trays
            html +=
                '<rect x="' +
                (x + 40) +
                '" y="' +
                (y + 110) +
                '" width="110" height="70" rx="10" fill="#FFF8EC" stroke="#2A4A42" stroke-width="4"/>' +
                '<text x="' +
                (x + 95) +
                '" y="' +
                (y + 132) +
                '" text-anchor="middle" fill="#2A4A42" font-size="13" font-weight="800">MENU</text>' +
                '<circle cx="' +
                (x + 70) +
                '" cy="' +
                (y + 155) +
                '" r="10" fill="#F87171" stroke="#2A4A42" stroke-width="2"/>' +
                '<circle cx="' +
                (x + 95) +
                '" cy="' +
                (y + 155) +
                '" r="10" fill="#FBBF24" stroke="#2A4A42" stroke-width="2"/>' +
                '<circle cx="' +
                (x + 120) +
                '" cy="' +
                (y + 155) +
                '" r="10" fill="#4ADE80" stroke="#2A4A42" stroke-width="2"/>' +
                '<rect x="' +
                (x + 170) +
                '" y="' +
                (y + 120) +
                '" width="160" height="28" rx="8" fill="#FDBA74" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 250) +
                '" y="' +
                (y + 140) +
                '" text-anchor="middle" fill="#2A4A42" font-size="14" font-weight="800">Pizza day</text>' +
                '<rect x="' +
                (x + 170) +
                '" y="' +
                (y + 160) +
                '" width="160" height="28" rx="8" fill="#A7F3D0" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 250) +
                '" y="' +
                (y + 180) +
                '" text-anchor="middle" fill="#2A4A42" font-size="14" font-weight="800">Juice bar</text>' +
                // tables
                '<rect x="' +
                (x + 40) +
                '" y="' +
                (y + 195) +
                '" width="90" height="18" rx="5" fill="#8B5E3C" stroke="#2A4A42" stroke-width="3"/>' +
                '<rect x="' +
                (x + 160) +
                '" y="' +
                (y + 195) +
                '" width="90" height="18" rx="5" fill="#8B5E3C" stroke="#2A4A42" stroke-width="3"/>' +
                '<rect x="' +
                (x + 280) +
                '" y="' +
                (y + 195) +
                '" width="70" height="18" rx="5" fill="#8B5E3C" stroke="#2A4A42" stroke-width="3"/>'
        }

        if (b.id === 'classrooms') {
            html +=
                '<rect x="' +
                (x + 40) +
                '" y="' +
                (y + 110) +
                '" width="200" height="60" rx="8" fill="#24564F" stroke="#2A4A42" stroke-width="4"/>' +
                '<path d="M' +
                (x + 60) +
                ' ' +
                (y + 140) +
                ' q30 -12 60 0 q30 12 60 0" fill="none" stroke="#A7F3D0" stroke-width="4"/>' +
                '<rect x="' +
                (x + 40) +
                '" y="' +
                (y + 185) +
                '" width="50" height="22" rx="5" fill="#FFE08A" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 65) +
                '" y="' +
                (y + 201) +
                '" text-anchor="middle" fill="#2A4A42" font-size="12" font-weight="800">A</text>' +
                '<rect x="' +
                (x + 100) +
                '" y="' +
                (y + 185) +
                '" width="50" height="22" rx="5" fill="#FBCFE8" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 125) +
                '" y="' +
                (y + 201) +
                '" text-anchor="middle" fill="#2A4A42" font-size="12" font-weight="800">B</text>' +
                '<rect x="' +
                (x + 180) +
                '" y="' +
                (y + 150) +
                '" width="70" height="40" rx="6" fill="#C4A484" stroke="#2A4A42" stroke-width="3"/>'
        }

        if (b.id === 'gym') {
            // court lines
            html +=
                '<rect x="' +
                (x + 30) +
                '" y="' +
                (y + 100) +
                '" width="' +
                (w - 60) +
                '" height="90" rx="10" fill="#FDE68A" stroke="#2A4A42" stroke-width="4"/>' +
                '<line x1="' +
                (x + w / 2) +
                '" y1="' +
                (y + 100) +
                '" x2="' +
                (x + w / 2) +
                '" y2="' +
                (y + 190) +
                '" stroke="#2A4A42" stroke-width="3"/>' +
                '<circle cx="' +
                (x + w / 2) +
                '" cy="' +
                (y + 145) +
                '" r="18" fill="none" stroke="#2A4A42" stroke-width="3"/>' +
                // hoop
                '<rect x="' +
                (x + w - 70) +
                '" y="' +
                (y + 55) +
                '" width="8" height="50" fill="#A67C52" stroke="#2A4A42" stroke-width="2"/>' +
                '<rect x="' +
                (x + w - 95) +
                '" y="' +
                (y + 50) +
                '" width="40" height="28" rx="4" fill="#FFF8EC" stroke="#2A4A42" stroke-width="3"/>' +
                '<ellipse cx="' +
                (x + w - 75) +
                '" cy="' +
                (y + 78) +
                '" rx="12" ry="5" fill="none" stroke="#F97316" stroke-width="3"/>' +
                // balls + cones
                '<circle cx="' +
                (x + 55) +
                '" cy="' +
                (y + 175) +
                '" r="14" fill="#FB923C" stroke="#2A4A42" stroke-width="3"/>' +
                '<circle cx="' +
                (x + 95) +
                '" cy="' +
                (y + 180) +
                '" r="12" fill="#38BDF8" stroke="#2A4A42" stroke-width="3"/>' +
                '<polygon points="' +
                (x + 140) +
                ',' +
                (y + 190) +
                ' ' +
                (x + 152) +
                ',' +
                (y + 155) +
                ' ' +
                (x + 164) +
                ',' +
                (y + 190) +
                '" fill="#F97316" stroke="#2A4A42" stroke-width="3"/>' +
                '<polygon points="' +
                (x + 175) +
                ',' +
                (y + 190) +
                ' ' +
                (x + 187) +
                ',' +
                (y + 155) +
                ' ' +
                (x + 199) +
                ',' +
                (y + 190) +
                '" fill="#F97316" stroke="#2A4A42" stroke-width="3"/>' +
                '<rect x="' +
                (x + 220) +
                '" y="' +
                (y + 55) +
                '" width="70" height="26" rx="8" fill="#86EFAC" stroke="#2A4A42" stroke-width="3"/>' +
                '<text x="' +
                (x + 255) +
                '" y="' +
                (y + 73) +
                '" text-anchor="middle" fill="#2A4A42" font-size="12" font-weight="800">PE</text>'
        }

        html += '</g>'
        return html
    }

    window.config.campusMapSvg = function() {
        var c = window.config.campus
        var html =
            '<svg class="campus-art" viewBox="0 0 ' +
            c.width +
            ' ' +
            c.height +
            '" width="' +
            c.width +
            '" height="' +
            c.height +
            '" aria-hidden="true">' +
            '<defs><linearGradient id="campusGrass" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#8FD99A"/><stop offset="55%" stop-color="#5FCB6A"/>' +
            '<stop offset="100%" stop-color="#49B85A"/>' +
            '</linearGradient>' +
            '<radialGradient id="campusLight" cx="48%" cy="38%" r="70%">' +
            '<stop offset="0%" stop-color="#ffffff" stop-opacity=".22"/>' +
            '<stop offset="100%" stop-color="#2A4A42" stop-opacity=".12"/>' +
            '</radialGradient></defs>' +
            '<rect width="' +
            c.width +
            '" height="' +
            c.height +
            '" fill="url(#campusGrass)"/>' +
            '<rect width="' +
            c.width +
            '" height="' +
            c.height +
            '" fill="url(#campusLight)"/>' +
            // path + plaza (soft ground shadow for depth)
            '<ellipse cx="800" cy="560" rx="260" ry="120" fill="#2A4A42" opacity=".08"/>' +
            '<path d="M200 700 C500 620 900 760 1400 680" stroke="#E8D7A8" stroke-width="78" fill="none" stroke-linecap="round"/>' +
            '<path d="M200 700 C500 620 900 760 1400 680" stroke="#2A4A42" stroke-width="6" fill="none" opacity=".22" stroke-linecap="round"/>' +
            '<circle cx="800" cy="540" r="110" fill="#F4E4B8" stroke="#2A4A42" stroke-width="6"/>' +
            '<circle cx="800" cy="540" r="60" fill="#FFF3B0" stroke="#2A4A42" stroke-width="4" opacity=".9"/>' +
            // garden patch near library
            '<ellipse cx="110" cy="460" rx="70" ry="40" fill="#4FBF6A" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="90" cy="450" r="10" fill="#F8B4C4" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="120" cy="465" r="9" fill="#FDE68A" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="140" cy="445" r="8" fill="#F8B4C4" stroke="#2A4A42" stroke-width="2"/>' +
            // Bauhinia landmark (Hong Kong orchid tree)
            '<circle cx="430" cy="528" r="26" fill="#C71585" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="418" cy="518" r="14" fill="#DA70D6" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="444" cy="516" r="12" fill="#E879F9" stroke="#2A4A42" stroke-width="2"/>' +
            '<rect x="424" y="548" width="12" height="22" rx="3" fill="#8B5E3C" stroke="#2A4A42" stroke-width="2"/>' +
            // Perimeter fence (inset ~16, aligned with walk clamp)
            '<rect x="16" y="16" width="' +
            (c.width - 32) +
            '" height="' +
            (c.height - 32) +
            '" fill="none" stroke="#365B45" stroke-width="6"/>' +
            // School ice cream van + pad (east of plaza)
            '<rect x="1280" y="472" width="220" height="96" rx="4" fill="#3F3F46" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="1301" y="488" width="158" height="65" rx="8" fill="#F8FAFC" stroke="#1D4ED8" stroke-width="3"/>' +
            '<rect x="1301" y="488" width="158" height="12" fill="#DC2626"/>' +
            '<rect x="1428" y="500" width="22" height="36" rx="3" fill="#E2E8F0" stroke="#2A4A42" stroke-width="2"/>' +
            '<circle cx="1294" cy="520" r="8" fill="#FFE08A" stroke="#2A4A42" stroke-width="2"/>'

        for (var i = 0; i < c.buildings.length; i++) {
            html += buildingDecor(c.buildings[i])
        }

        // outdoor benches / fountain hint on plaza
        html +=
            '<rect x="720" y="780" width="50" height="16" rx="5" fill="#A67C52" stroke="#2A4A42" stroke-width="3"/>' +
            '<rect x="790" y="780" width="50" height="16" rx="5" fill="#A67C52" stroke="#2A4A42" stroke-width="3"/>' +
            '<circle cx="1400" cy="780" r="28" fill="#7DD3FC" stroke="#2A4A42" stroke-width="4"/>' +
            '<circle cx="1400" cy="780" r="10" fill="#FFF8EC" stroke="#2A4A42" stroke-width="3"/>' +
            '</svg>'
        return html
    }

    window.config.campusSolidAt = function(x, y, radius) {
        var r = radius || 18
        var obs = window.config.campus.obstacles
        for (var i = 0; i < obs.length; i++) {
            var o = obs[i]
            if (
                x + r > o.x &&
                x - r < o.x + o.w &&
                y + r > o.y &&
                y - r < o.y + o.h
            ) {
                return true
            }
        }
        return false
    }
})()
