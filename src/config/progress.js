;(function() {
    'use strict'
    window.config = window.config || {}

    var PROGRESS_KEY = 'storypath.progress.v1'

    window.config.badges = [
        {
            id: 'first-quest',
            label: 'First Quest',
            hint: 'Finish any mission',
            need: 1
        },
        {
            id: 'helper',
            label: 'Calm Helper',
            hint: 'Finish 2 missions',
            need: 2
        },
        {
            id: 'pathfinder',
            label: 'Pathfinder',
            hint: 'Finish all 3 missions',
            need: 3
        }
    ]

    // Extra outfits unlocked by completing N unique missions
    window.config.rewardOutfits = [
        { id: 'berry', need: 1 },
        { id: 'mono', need: 2 }
    ]

    window.config.defaultProgress = function() {
        return {
            completed: {},
            badges: [],
            unlockedOutfits: ['classic', 'sunset', 'mint'],
            studied: {},
            branches: {},
            npcScriptIndex: {},
            npcFamiliarity: {}
        }
    }

    window.config.loadProgress = function() {
        try {
            var raw = localStorage.getItem(PROGRESS_KEY)
            if (!raw) return window.config.defaultProgress()
            var data = JSON.parse(raw)
            if (!data || typeof data !== 'object') return window.config.defaultProgress()
            return {
                completed: data.completed || {},
                badges: data.badges || [],
                unlockedOutfits: data.unlockedOutfits || ['classic'],
                studied: data.studied || {},
                branches: data.branches || {},
                npcScriptIndex: data.npcScriptIndex || {},
                npcFamiliarity: data.npcFamiliarity || {}
            }
        } catch (e) {
            return window.config.defaultProgress()
        }
    }

    window.config.saveProgress = function(progress) {
        try {
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
        } catch (e) {}
    }

    window.config.completedCount = function(progress) {
        var n = 0
        var c = progress && progress.completed
        if (!c) return 0
        for (var k in c) {
            if (c.hasOwnProperty(k) && c[k]) n++
        }
        return n
    }

    window.config.applyMissionComplete = function(progress, scenarioId, branchInfo) {
        var next = {
            completed: {},
            badges: (progress.badges || []).slice(),
            unlockedOutfits: (progress.unlockedOutfits || ['classic']).slice(),
            studied: {},
            branches: {},
            npcScriptIndex: progress.npcScriptIndex
                ? JSON.parse(JSON.stringify(progress.npcScriptIndex))
                : {},
            npcFamiliarity: progress.npcFamiliarity
                ? JSON.parse(JSON.stringify(progress.npcFamiliarity))
                : {}
        }
        var k
        for (k in progress.completed) {
            if (progress.completed.hasOwnProperty(k)) next.completed[k] = progress.completed[k]
        }
        for (k in progress.studied || {}) {
            if (progress.studied.hasOwnProperty(k)) next.studied[k] = progress.studied[k]
        }
        for (k in progress.branches || {}) {
            if (progress.branches.hasOwnProperty(k)) {
                next.branches[k] = {
                    expected: !!(progress.branches[k] && progress.branches[k].expected),
                    alternative: !!(progress.branches[k] && progress.branches[k].alternative)
                }
            }
        }
        next.completed[scenarioId] = true

        var prev = next.branches[scenarioId] || { expected: false, alternative: false }
        if (branchInfo && branchInfo.expected) prev.expected = true
        if (branchInfo && branchInfo.alternative) prev.alternative = true
        next.branches[scenarioId] = prev

        var count = window.config.completedCount(next)
        var bi
        for (bi = 0; bi < window.config.badges.length; bi++) {
            var b = window.config.badges[bi]
            if (count >= b.need && next.badges.indexOf(b.id) === -1) {
                next.badges.push(b.id)
            }
        }
        var oi
        for (oi = 0; oi < window.config.rewardOutfits.length; oi++) {
            var r = window.config.rewardOutfits[oi]
            if (count >= r.need && next.unlockedOutfits.indexOf(r.id) === -1) {
                next.unlockedOutfits.push(r.id)
            }
        }
        return next
    }

    window.config.markStudied = function(progress, itemId) {
        var next = {
            completed: JSON.parse(JSON.stringify(progress.completed || {})),
            badges: (progress.badges || []).slice(),
            unlockedOutfits: (progress.unlockedOutfits || ['classic']).slice(),
            studied: JSON.parse(JSON.stringify(progress.studied || {})),
            branches: JSON.parse(JSON.stringify(progress.branches || {})),
            npcScriptIndex: JSON.parse(JSON.stringify(progress.npcScriptIndex || {})),
            npcFamiliarity: JSON.parse(
                JSON.stringify(progress.npcFamiliarity || {})
            )
        }
        next.studied[itemId] = true
        return next
    }

    window.config.branchesMissingOther = function(progress, scenarioId) {
        var b = progress && progress.branches && progress.branches[scenarioId]
        if (!b) return true
        return !(b.expected && b.alternative)
    }

    window.config.isOutfitUnlocked = function(progress, outfitId) {
        if (outfitId === 'classic') return true
        var list = (progress && progress.unlockedOutfits) || ['classic']
        if (!progress || !progress.completed) return true
        return list.indexOf(outfitId) !== -1
    }
})()
