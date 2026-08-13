;(function() {
    'use strict'

    var rootEl = null
    var unsubStory = null
    var unsubApp = null
    var unsubSession = null
    var unsubExplore = null
    var lastSignature = ''
    var explorePaintSig = ''
    var exploreHudSig = ''

    function esc(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
    }

    function progressPct(story) {
        return Math.min(100, Math.round((story.beatsDone / Math.max(1, story.beatsTotal)) * 100))
    }

    function t(key) {
        return (window.i18n && window.i18n.t) ? window.i18n.t(key) : (config.strings[key] || key)
    }

    function localizedChoiceLabel(ex, choice) {
        var fallback = (choice && (choice.label || choice.id)) || ''
        if (!choice) return fallback
        if (window.i18n && window.i18n.localizeChoiceLabel) {
            return window.i18n.localizeChoiceLabel(
                ex && ex.dialogueNpcId,
                choice.id,
                fallback
            )
        }
        return fallback
    }

    function hud(story) {
        var flash = story.starFlash > 0 ? ' flash' : ''
        return (
            '<div class="hud">' +
            '<div class="hud-stars' + flash + '"><span class="star-icon">★</span> <span id="star-count">' +
            story.stars +
            '</span></div>' +
            '<div class="hud-progress"><div class="hud-progress-track"><div id="progress-fill" class="hud-progress-fill" style="width:' +
            progressPct(story) +
            '%"></div></div>' +
            '<span class="hud-beat">' +
            t('beatLabel') +
            Math.min(story.beatsDone + 1, story.beatsTotal) +
            ' / ' +
            story.beatsTotal +
            '</span></div>' +
            '<button type="button" class="btn-lang" id="lang-toggle-btn" title="' + t('langToggleTitle') + '">' + t('langToggle') + '</button>' +
            '<button type="button" class="btn-pause" id="pause-btn" title="Pause (Esc)">❚❚</button>' +
            '</div>'
        )
    }

    function pauseOverlayHtml() {
        return (
            '<div class="pause-overlay" id="pause-overlay">' +
            '<div class="pause-card">' +
            '<h2>' + t('pausedTitle') + '</h2>' +
            '<p>' + t('pausedBlurb') + '</p>' +
            sensoryHtml() +
            '<div class="actions">' +
            '<button type="button" class="btn primary" id="resume-btn">' + t('resume') + '</button>' +
            '<button type="button" class="btn" id="pause-missions-btn">' + t('missions') + '</button>' +
            '</div>' +
            '<p class="hint-keys">Esc resume · Enter/Space next · 1/2 choose</p>' +
            '</div></div>'
        )
    }

    function bindPauseControls(el) {
        var pauseBtn = el.querySelector('#pause-btn')
        if (pauseBtn) {
            pauseBtn.addEventListener('click', function() {
                store.dispatch('TOGGLE_PAUSE', {})
            })
        }
        var resume = el.querySelector('#resume-btn')
        if (resume) {
            resume.addEventListener('click', function() {
                store.dispatch('SET_PAUSE', { paused: false })
            })
        }
        var missions = el.querySelector('#pause-missions-btn')
        if (missions) {
            missions.addEventListener('click', function() {
                store.dispatch('SET_PAUSE', { paused: false })
                store.dispatch('SET_SCREEN', { screen: 'menu' })
            })
        }
        bindSensory(el)
        bindLangToggle(el)
    }

    function bindLangToggle(el) {
        var btn = el && el.querySelector('#lang-toggle-btn')
        if (!btn) return
        btn.addEventListener('click', function() {
            var next = (window.i18n && window.i18n.currentLocale === 'en') ? 'zh-TW' : 'en'
            if (window.i18n) window.i18n.setLocale(next)
        })
    }

    function secondaryNav() {
        return (
            '<div class="subnav educator-hold-wrap">' +
            '<button type="button" id="educator-hold" class="linkish educator-hold" ' +
            'title="Press and hold for Educator view">' + t('educatorHold') + '</button>' +
            '<button type="button" data-nav="rules" class="linkish">' + t('navRules') + '</button>' +
            '</div>'
        )
    }

    function bindEducatorHold(el) {
        var btn = el.querySelector('#educator-hold')
        if (!btn) return
        var timer = null
        var open = function() {
            timer = null
            store.dispatch('OPEN_EDUCATOR', {})
        }
        var clear = function() {
            if (timer) {
                clearTimeout(timer)
                timer = null
            }
            btn.classList.remove('holding')
        }
        btn.addEventListener('pointerdown', function(ev) {
            ev.preventDefault()
            clear()
            btn.classList.add('holding')
            timer = setTimeout(open, 1000)
        })
        btn.addEventListener('pointerup', clear)
        btn.addEventListener('pointerleave', clear)
        btn.addEventListener('pointercancel', clear)
    }

    function showQuestTransition(title) {
        var existing = document.getElementById('quest-transition')
        if (existing) {
            var titleEl = existing.querySelector('.quest-transition-title')
            if (titleEl) titleEl.textContent = title || t('questNumber')
            return
        }
        var el = document.createElement('div')
        el.id = 'quest-transition'
        el.className = 'quest-transition'
        el.innerHTML =
            '<div class="quest-transition-card">' +
            '<p class="eyebrow">' + t('startingQuest') + '</p>' +
            '<h2 class="quest-transition-title"></h2>' +
            '<p>' + t('takeBreath') + '</p>' +
            '</div>'
        el.querySelector('.quest-transition-title').textContent = title || t('questNumber')
        document.body.appendChild(el)
    }

    function hideQuestTransition() {
        var el = document.getElementById('quest-transition')
        if (el && el.parentNode) el.parentNode.removeChild(el)
    }

    function bindNav(el) {
        var buttons = el.querySelectorAll('[data-nav]')
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function(ev) {
                var screen = ev.currentTarget.getAttribute('data-nav')
                if (screen === 'educator') {
                    store.dispatch('OPEN_EDUCATOR', {})
                    return
                }
                store.dispatch('SET_SCREEN', { screen: screen })
            })
        }
        bindEducatorHold(el)
    }

    function activeCharacter() {
        var id = store.state.app && store.state.app.characterId
        return config.getCharacter ? config.getCharacter(id) : config.character
    }

    function playerLabel() {
        return appSystem.displayName
            ? appSystem.displayName(store.state)
            : activeCharacter().displayName
    }

    function heroStyleAttr(shadow) {
        var outfitId = store.state.app && store.state.app.outfitId
        var filter = config.outfitFilter ? config.outfitFilter(outfitId) : 'none'
        var drop =
            shadow || 'drop-shadow(0 8px 0 rgba(42, 74, 66, 0.22))'
        return ' style="filter:' + filter + ' ' + drop + '"'
    }

    function floatNameHtml() {
        return (
            '<span class="hero-float-name">' + esc(playerLabel()) + '</span>'
        )
    }

    function fogHtml() {
        return '<div class="stage-fog" aria-hidden="true"></div>'
    }

    function unlockAudio() {
        if (window.audioSystem) audioSystem.unlock()
    }

    function playCue(cue) {
        unlockAudio()
        store.dispatch('AUDIO_PLAY', { cue: cue, force: true })
    }

    function sensoryClasses() {
        var s = store.state.app && store.state.app.sensory
        return config.sensoryClassNames ? config.sensoryClassNames(s) : ''
    }

    function sceneStackHtml(sceneHtml) {
        return (
            '<div class="scene-stack">' +
            '<div class="layer layer-sky" aria-hidden="true"></div>' +
            '<div class="layer layer-mid">' +
            sceneHtml +
            '</div>' +
            '<div class="layer layer-drift" aria-hidden="true"></div>' +
            '</div>'
        )
    }

    function pathWashHtml(story) {
        if (!story.pathWash || story.pathWashT <= 0) return ''
        return (
            '<div class="path-wash wash-' +
            esc(story.pathWash) +
            '" aria-hidden="true"></div>'
        )
    }

    function heroMoodClass(story) {
        var mood = (story && story.heroMood) || 'calm'
        return ' mood-' + mood
    }

    function feelingsHtml(story) {
        var pick = story.feelingsPick || ''
        function face(id, labelKey, glyph) {
            var label = t(labelKey)
            var sel = pick === id ? ' selected' : ''
            return (
                '<button type="button" class="feel-btn' +
                sel +
                '" data-feeling="' +
                id +
                '" aria-label="' +
                label +
                '"><span aria-hidden="true">' +
                glyph +
                '</span><small>' +
                label +
                '</small></button>'
            )
        }
        return (
            '<div class="feelings-row" role="group" aria-label="' + t('feelingsGroup') + '">' +
            '<span class="feelings-label">' + t('feelingsCheck') + '</span>' +
            face('calm', 'feelingCalm', '◡') +
            face('worried', 'feelingWorried', '◠') +
            face('brave', 'feelingBrave', '◇') +
            '</div>'
        )
    }

    function sensoryHtml() {
        var s = (store.state.app && store.state.app.sensory) || config.defaultSensory()
        function seg(group, value, label) {
            var on = s[group] === value ? ' selected' : ''
            return (
                '<button type="button" class="sensory-chip' +
                on +
                '" data-sensory-group="' +
                group +
                '" data-sensory-value="' +
                value +
                '">' +
                esc(label) +
                '</button>'
            )
        }
        return (
            '<div class="sensory-block">' +
            '<p class="customize-label">' + t('sensoryComfort') + '</p>' +
            '<div class="sensory-row"><span>' + t('motionLabel') + '</span>' +
            seg('motion', 'full', t('motionFull')) +
            seg('motion', 'reduced', t('motionGentle')) +
            seg('motion', 'off', t('motionStill')) +
            '</div>' +
            '<div class="sensory-row"><span>' + t('soundLabel') + '</span>' +
            seg('sound', 'on', t('soundOn')) +
            seg('sound', 'ambient-only', t('soundAmbience')) +
            seg('sound', 'off', t('soundOff')) +
            '</div>' +
            '<div class="sensory-row"><span>' + t('contrastLabel') + '</span>' +
            seg('contrast', 'standard', t('contrastStandard')) +
            seg('contrast', 'high', t('contrastHigh')) +
            seg('contrast', 'soft', t('contrastSoft')) +
            '</div></div>'
        )
    }

    function bindSensory(el) {
        var chips = el.querySelectorAll('[data-sensory-group]')
        for (var i = 0; i < chips.length; i++) {
            chips[i].addEventListener('click', function(ev) {
                unlockAudio()
                playCue('ui')
                var g = ev.currentTarget.getAttribute('data-sensory-group')
                var v = ev.currentTarget.getAttribute('data-sensory-value')
                var payload = {}
                payload[g] = v
                store.dispatch('SET_SENSORY', payload)
                if (g === 'sound') {
                    store.dispatch('AUDIO_SCENE', {
                        sceneKey: store.state.story.sceneKey || 'title'
                    })
                }
            })
        }
    }

    function missionMapHtml() {
        var progress =
            (store.state.app && store.state.app.progress) || config.defaultProgress()
        var html =
            '<div class="mission-map">' +
            '<p class="customize-label">' + t('questJourney') + '</p>' +
            '<div class="map-track">'
        for (var i = 0; i < config.scenarios.length; i++) {
            var s = config.scenarios[i]
            var sl =
                window.i18n && window.i18n.localizeScenario
                    ? window.i18n.localizeScenario(s)
                    : s
            var done = !!(progress.completed && progress.completed[s.id])
            if (i > 0) html += '<span class="map-link' + (done ? ' lit' : '') + '"></span>'
            html +=
                '<div class="map-node' +
                (done ? ' done' : '') +
                '" title="' +
                esc(sl.title) +
                '"><span class="map-dot"></span><span class="map-name">' +
                t('questNumber') +
                (i + 1) +
                '</span></div>'
        }
        html += '</div>'
        if (progress.badges && progress.badges.length) {
            html += '<div class="badge-row">'
            for (var b = 0; b < config.badges.length; b++) {
                var badge = config.badges[b]
                if (progress.badges.indexOf(badge.id) === -1) continue
                html +=
                    '<span class="badge-chip" title="' +
                    esc(badge.hint) +
                    '">' +
                    esc(badge.label) +
                    '</span>'
            }
            html += '</div>'
        }
        html += '</div>'
        return html
    }

    function customizeHtml() {
        var name = (store.state.app && store.state.app.playerName) || ''
        var outfitId = (store.state.app && store.state.app.outfitId) || 'classic'
        var html =
            '<div class="customize-block">' +
            '<label class="customize-label" for="player-name">' + t('yourName') + '</label>' +
            '<input id="player-name" class="name-input" type="text" maxlength="16" ' +
            'placeholder="' + t('heroNamePlaceholder') + '" value="' +
            esc(name) +
            '" autocomplete="nickname" />' +
            '<p class="customize-label">' + t('outfitTint') + '</p>' +
            '<div class="outfit-row" id="outfit-row">'

        var progress =
            (store.state.app && store.state.app.progress) || config.defaultProgress()
        var outfits = config.outfits || []
        for (var i = 0; i < outfits.length; i++) {
            var o = outfits[i]
            var unlocked = config.isOutfitUnlocked
                ? config.isOutfitUnlocked(progress, o.id)
                : true
            var sel = o.id === outfitId ? ' selected' : ''
            var locked = unlocked ? '' : ' locked'
            html +=
                '<button type="button" class="outfit-chip' +
                sel +
                locked +
                '" data-outfit="' +
                esc(o.id) +
                '" title="' +
                esc(unlocked ? o.label : o.label + ' (finish a quest)') +
                '"' +
                (unlocked ? '' : ' disabled') +
                '><span class="outfit-swatch" style="filter:' +
                config.outfitFilter(o.id) +
                '"></span><span>' +
                esc(unlocked ? o.label : o.label + ' · locked') +
                '</span></button>'
        }
        html += '</div>' + sensoryHtml() + '</div>'
        return html
    }

    function bindCustomize(el) {
        var input = el.querySelector('#player-name')
        if (input) {
            input.addEventListener('change', function() {
                store.dispatch('SET_PLAYER_NAME', { name: input.value })
            })
            input.addEventListener('keydown', function(ev) {
                if (ev.key === 'Enter') {
                    ev.preventDefault()
                    store.dispatch('SET_PLAYER_NAME', { name: input.value })
                    input.blur()
                }
            })
        }
        var chips = el.querySelectorAll('[data-outfit]')
        for (var i = 0; i < chips.length; i++) {
            chips[i].addEventListener('click', function(ev) {
                playCue('ui')
                store.dispatch('SELECT_OUTFIT', {
                    outfitId: ev.currentTarget.getAttribute('data-outfit')
                })
            })
        }
        bindSensory(el)
    }

    function npcHtml(sceneKey) {
        var list = config.npcsForScene ? config.npcsForScene(sceneKey) : []
        if (!list.length) return ''
        var html = ''
        for (var i = 0; i < list.length; i++) {
            var n = list[i]
            html +=
                '<button type="button" class="npc npc-' +
                esc(n.role) +
                '" data-npc="' +
                esc(n.id) +
                '" style="left:' +
                n.x +
                '%;top:' +
                n.y +
                '%" aria-label="' +
                esc(n.name) +
                '">' +
                '<span class="npc-label">' +
                esc(n.name) +
                '</span>' +
                n.svg +
                '</button>'
        }
        return html
    }

    function toastHtml(story) {
        if (!story.toast || story.toastT <= 0) return ''
        return '<div class="star-toast" id="star-toast">' + esc(story.toast) + '</div>'
    }

    function ambientHtml() {
        return (
            '<div class="ambient" aria-hidden="true">' +
            '<span class="cloud c1"></span><span class="cloud c2"></span><span class="cloud c3"></span>' +
            '<span class="mote m1"></span><span class="mote m2"></span><span class="mote m3"></span>' +
            '<span class="mote m4"></span>' +
            '</div>'
        )
    }

    function sparkleHtml(story) {
        if (!story.sparkle || story.sparkle <= 0) return ''
        return (
            '<div class="sparkles" aria-hidden="true">' +
            '<i></i><i></i><i></i><i></i><i></i><i></i>' +
            '</div>'
        )
    }

    function hotspotHtml(story) {
        var show =
            story.stepKind === 'sentence' &&
            (story.interactRequired || story.interactOptional)
        if (!show) return ''
        var done = story.interactDone ? ' done' : ' pulse'
        var burst = story.discoverBurst > 0 ? ' burst' : ''
        return (
            '<button type="button" class="hotspot' +
            done +
            burst +
            '" id="hotspot-btn" style="left:' +
            story.interactX +
            '%;top:' +
            story.interactY +
            '%" aria-label="' +
            esc(story.interactHint || t('verbInteract')) +
            '"><span class="hotspot-ring"></span><span class="hotspot-core"></span>' +
            (burst ? '<span class="hotspot-burst" aria-hidden="true"></span>' : '') +
            '</button>'
        )
    }

    function bindStageExtras(el) {
        var hot = el.querySelector('#hotspot-btn')
        if (hot) {
            hot.addEventListener('click', function(ev) {
                ev.stopPropagation()
                if (store.state.app.paused) return
                playCue('explore')
                store.dispatch('INTERACT_HOTSPOT', {})
            })
        }
        var hero = el.querySelector('#hero-btn')
        if (hero) {
            hero.addEventListener('click', function(ev) {
                ev.stopPropagation()
                if (store.state.app.paused) return
                playCue('tap')
                store.dispatch('TAP_HERO', {})
            })
        }
        var npcs = el.querySelectorAll('[data-npc]')
        for (var ni = 0; ni < npcs.length; ni++) {
            npcs[ni].addEventListener('click', function(ev) {
                ev.stopPropagation()
                if (store.state.app.paused) return
                playCue('tap')
                store.dispatch('TAP_NPC', {
                    npcId: ev.currentTarget.getAttribute('data-npc')
                })
            })
        }
        var stage = el.querySelector('#stage')
        if (stage) {
            stage.addEventListener('mousemove', function(ev) {
                var rect = stage.getBoundingClientRect()
                var x = (ev.clientX - rect.left) / rect.width - 0.5
                var y = (ev.clientY - rect.top) / rect.height - 0.5
                stage.style.setProperty('--px', (x * 14).toFixed(2) + 'px')
                stage.style.setProperty('--py', (y * 10).toFixed(2) + 'px')
            })
        }
    }

    function exploreWorldHtml() {
        var c = config.campus
        var ex = store.state.explore
        var html = config.campusMapSvg
            ? config.campusMapSvg()
            : '<div class="campus-art"></div>'
        var i
        for (i = 0; i < c.doors.length; i++) {
            var d = c.doors[i]
            html +=
                '<button type="button" class="explore-door' +
                (d.kind === 'mission' ? ' mission' : ' place') +
                '" data-world="' +
                esc(d.id) +
                '" style="left:' +
                d.x +
                'px;top:' +
                d.y +
                'px;width:' +
                d.w +
                'px;height:' +
                d.h +
                'px" aria-label="' +
                esc(d.label) +
                '"><span>' +
                (d.kind === 'mission' ? '★' : '○') +
                '</span></button>'
        }
        for (i = 0; i < c.npcs.length; i++) {
            var n = c.npcs[i]
            html +=
                '<button type="button" class="explore-npc npc-' +
                esc(n.role) +
                '" data-world="' +
                esc(n.id) +
                '" style="left:' +
                n.x +
                'px;top:' +
                n.y +
                'px" aria-label="' +
                esc(n.name) +
                '">' +
                (n.svg || '<span class="explore-npc-body"></span>') +
                '</button>'
        }
        for (i = 0; i < c.pickups.length; i++) {
            var p = c.pickups[i]
            if (ex.found[p.id]) continue
            html +=
                '<button type="button" class="explore-pickup sparkle" data-world="' +
                esc(p.id) +
                '" style="left:' +
                p.x +
                'px;top:' +
                p.y +
                'px" aria-label="' +
                esc(p.label) +
                '"><span>' +
                esc(p.glyph) +
                '</span></button>'
        }
        html +=
            '<div class="explore-player facing-' +
            esc(ex.facing) +
            '" id="explore-player" style="left:' +
            ex.x +
            'px;top:' +
            ex.y +
            'px">' +
            '<div class="explore-player-art"' +
            heroStyleAttr('drop-shadow(0 6px 0 rgba(42,74,66,0.2))') +
            '>' +
            activeCharacter().svg +
            '</div></div>'
        return html
    }

    function studyBodyText(inspect, tab) {
        var study = (inspect && inspect.study) || {}
        if (tab === 'why') return study.why || inspect.blurb || ''
        if (tab === 'try') return study.try || inspect.blurb || ''
        if (tab === 'feeling') return study.feeling || inspect.blurb || ''
        return study.meaning || inspect.blurb || ''
    }

    function shouldShowRealPhotos() {
        var s = (store.state.app && store.state.app.sensory) || {}
        if (s.calmVisuals) return false
        if (s.realPhotos === false) return false
        return true
    }

    function inspectPhotoList(inspect) {
        var list = []
        if (inspect.photos && inspect.photos.length) {
            for (var i = 0; i < inspect.photos.length; i++) {
                var p = inspect.photos[i]
                if (typeof p === 'string') list.push({ src: p, caption: '' })
                else if (p && p.src) list.push({ src: p.src, caption: p.caption || '' })
            }
        } else if (inspect.photo) {
            list.push({ src: inspect.photo, caption: inspect.photoCaption || '' })
        }
        return list
    }

    function inspectCardHtml(inspect, studyTab) {
        var tab = studyTab || 'meaning'
        inspect = window.i18n && window.i18n.localizeEntity
            ? window.i18n.localizeEntity(inspect)
            : inspect
        var tabs = [
            { id: 'meaning', label: t('studyMeaning') },
            { id: 'why', label: t('studyWhy') },
            { id: 'try', label: t('studyTry') },
            { id: 'feeling', label: t('studyFeeling') }
        ]
        var photos = inspectPhotoList(inspect)
        var showPhoto = photos.length > 0 && shouldShowRealPhotos()
        var html =
            '<div class="inspect-overlay" id="inspect-overlay">' +
            '<div class="inspect-card study-card" role="dialog" aria-labelledby="inspect-title">' +
            '<p class="eyebrow">' +
            t('studyCard') +
            (inspect.place ? ' · ' + esc(inspect.place) : '') +
            '</p>' +
            '<h2 id="inspect-title">' +
            esc(inspect.label) +
            '</h2>'
        if (showPhoto) {
            html += '<div class="inspect-photos inspect-photos-' + photos.length + '">'
            for (var pi = 0; pi < photos.length; pi++) {
                html +=
                    '<figure class="inspect-photo-wrap">' +
                    '<img class="inspect-photo" src="' +
                    esc(photos[pi].src) +
                    '" alt="' +
                    esc(inspect.label) +
                    (photos.length > 1 ? ' ' + (pi + 1) : '') +
                    '">'
                if (photos[pi].caption) {
                    html +=
                        '<figcaption class="inspect-photo-caption">' +
                        esc(photos[pi].caption) +
                        '</figcaption>'
                }
                html += '</figure>'
            }
            html += '</div>'
            if (photos.length === 1 && inspect.photoCaption && !photos[0].caption) {
                html +=
                    '<p class="inspect-photo-caption">' +
                    esc(inspect.photoCaption) +
                    '</p>'
            }
        } else {
            html +=
                '<div class="inspect-glyph">' +
                esc(inspect.glyph || '?') +
                '</div>'
        }
        if (inspect.quote) {
            html +=
                '<p class="inspect-quote">“' + esc(inspect.quote) + '”</p>'
        }
        html += '<div class="study-tabs" role="tablist" aria-label="Study angles">'
        for (var ti = 0; ti < tabs.length; ti++) {
            html +=
                '<button type="button" class="study-tab' +
                (tabs[ti].id === tab ? ' active' : '') +
                '" role="tab" aria-selected="' +
                (tabs[ti].id === tab ? 'true' : 'false') +
                '" data-study-tab="' +
                tabs[ti].id +
                '">' +
                tabs[ti].label +
                '</button>'
        }
        html +=
            '</div>' +
            '<p class="study-body" id="study-body">' +
            esc(studyBodyText(inspect, tab)) +
            '</p>' +
            '<button type="button" class="btn primary" id="inspect-close">' +
            t('studyGotIt') +
            '</button>' +
            '</div></div>'
        return html
    }

    function bindInspectCard() {
        var close = rootEl.querySelector('#inspect-close')
        if (close) {
            close.onclick = function() {
                playCue('ui')
                var inspectId =
                    store.state.explore && store.state.explore.inspectId
                store.dispatch('EXPLORE_CLOSE_INSPECT', {})
                if (inspectId) {
                    store.dispatch('PROGRESS_MARK_STUDIED', { itemId: inspectId })
                }
            }
        }
        var tabs = rootEl.querySelectorAll('[data-study-tab]')
        for (var i = 0; i < tabs.length; i++) {
            ;(function(btn) {
                btn.onclick = function() {
                    playCue('tap')
                    store.dispatch('EXPLORE_SET_STUDY_TAB', {
                        tab: btn.getAttribute('data-study-tab')
                    })
                }
            })(tabs[i])
        }
    }

    function markThreeUi(on) {
        var sub = rootEl.querySelector('.explore-sub')
        if (on && sub) {
            sub.innerHTML =
                '3D campus · walk, talk, follow paths · <strong>E</strong> near a glow.'
        }
        var stats = rootEl.querySelector('.explore-stats')
        if (on && stats && !stats.querySelector('.badge-3d')) {
            var chip = document.createElement('span')
            chip.className = 'badge-chip badge-3d'
            chip.textContent = t('threeJsChip')
            stats.insertBefore(chip, stats.firstChild)
        }
    }

    function mountExploreThree(stageEl) {
        if (!stageEl) return false
        function tryMount() {
            if (!window.exploreThree || typeof window.exploreThree.mount !== 'function') {
                return false
            }
            if (window.exploreThree.isActive && window.exploreThree.isActive()) {
                // Canvas may belong to a stale DOM after a full repaint
                if (stageEl.querySelector('.explore-three-canvas')) {
                    markThreeUi(true)
                    return true
                }
                window.exploreThree.dispose()
            }
            try {
                var ok = !!window.exploreThree.mount(stageEl, store.state)
                if (ok) markThreeUi(true)
                return ok
            } catch (err) {
                return false
            }
        }
        if (tryMount()) return true
        var tries = 0
        var timer = setInterval(function() {
            tries += 1
            if (tryMount() || tries > 40) clearInterval(timer)
        }, 50)
        return false
    }

    function patchExploreInspect() {
        var ex = store.state.explore
        var inspect = exploreSystem.getInspect
            ? exploreSystem.getInspect(store.state)
            : null
        var existing = rootEl.querySelector('#inspect-overlay')
        if (!inspect) {
            if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
            return
        }
        var html = inspectCardHtml(inspect, ex.studyTab || 'meaning')
        if (existing) {
            existing.outerHTML = html
        } else {
            rootEl.querySelector('.explore-shell').insertAdjacentHTML('beforeend', html)
        }
        bindInspectCard()
    }

    function visualScheduleHtml() {
        var progress = (store.state.app && store.state.app.progress) || {}
        var done = progress.completed || {}
        var slots = [
            { id: 'fire-drill', label: t('schedDrill'), icon: '★' },
            { id: 'noisy-cafeteria', label: t('schedLunch'), icon: '★' },
            { id: 'ask-for-help', label: t('schedHelp'), icon: '★' }
        ]
        var html =
            '<div class="visual-schedule" aria-label="Visual schedule">' +
            '<span class="vs-title">' + t('scheduleLabel') + '</span>'
        for (var i = 0; i < slots.length; i++) {
            var s = slots[i]
            var ok = !!done[s.id]
            html +=
                '<div class="vs-slot' +
                (ok ? ' done' : '') +
                '" title="' +
                esc(s.label) +
                '">' +
                '<span class="vs-icon">' +
                (ok ? '✓' : s.icon) +
                '</span>' +
                '<span class="vs-label">' +
                esc(s.label) +
                '</span></div>'
        }
        html += '</div>'
        return html
    }

    function tutorialStepText(step) {
        if (step === 1) return t('tutWalk')
        if (step === 2) return t('tutGlow')
        if (step === 3) return t('tutPath')
        return ''
    }

    function exploreHelpPanelHtml(open) {
        return (
            '<div class="explore-side-panel' +
            (open ? ' open' : '') +
            '" id="explore-help-panel" role="dialog" aria-labelledby="explore-help-title">' +
            '<div class="explore-side-card">' +
            '<h2 id="explore-help-title">' + t('howToExplore') + '</h2>' +
            '<p class="explore-side-body">' + t('howToExploreBody') + '</p>' +
            '<button type="button" class="btn primary" data-explore-panel-close>' + t('closeBtn') + '</button>' +
            '</div></div>'
        )
    }

    function exploreComfortPanelHtml(app) {
        var s = (app && app.sensory) || config.defaultSensory()
        var soundOff = s.sound === 'off'
        var motionReduced = s.motion === 'off' || s.motion === 'reduced'
        return (
            '<div class="explore-side-panel' +
            (app.exploreComfortOpen ? ' open' : '') +
            '" id="explore-comfort-panel" role="dialog" aria-labelledby="explore-comfort-title">' +
            '<div class="explore-side-card">' +
            '<h2 id="explore-comfort-title">' + t('comfortTitle') + '</h2>' +
            '<div class="comfort-toggles">' +
            '<label class="comfort-toggle"><input type="checkbox" id="comfort-mute"' +
            (soundOff ? ' checked' : '') +
            ' /> ' + t('muteSound') + '</label>' +
            '<label class="comfort-toggle"><input type="checkbox" id="comfort-motion"' +
            (motionReduced ? ' checked' : '') +
            ' /> ' + t('reduceMotion') + '</label>' +
            '<label class="comfort-toggle"><input type="checkbox" id="comfort-calm"' +
            (s.calmVisuals ? ' checked' : '') +
            ' /> ' + t('calmVisuals') + '</label>' +
            '<label class="comfort-toggle"><input type="checkbox" id="comfort-simplify"' +
            (s.simplifyUI ? ' checked' : '') +
            ' /> ' + t('simplifyUI') + '</label>' +
            '<label class="comfort-toggle"><input type="checkbox" id="comfort-photos"' +
            (s.realPhotos !== false && !s.calmVisuals ? ' checked' : '') +
            ' /> ' + t('realPhotos') + '</label>' +
            '</div>' +
            '<button type="button" class="btn" id="comfort-tutorial-reset">' + t('repeatTutorial') + '</button>' +
            '<button type="button" class="btn primary" data-explore-panel-close>' + t('closeBtn') + '</button>' +
            '</div></div>'
        )
    }

    function exploreFindsPanelHtml(ex, open) {
        var picks = config.campus.pickups || []
        var html =
            '<div class="explore-side-panel' +
            (open ? ' open' : '') +
            '" id="explore-finds-panel" role="dialog" aria-labelledby="explore-finds-title">' +
            '<div class="explore-side-card">' +
            '<h2 id="explore-finds-title">' + t('findsList') + '</h2>' +
            '<ul class="finds-list">'
        for (var i = 0; i < picks.length; i++) {
            var p = picks[i]
            var locP =
                window.i18n && window.i18n.localizeEntity
                    ? window.i18n.localizeEntity(p)
                    : p
            var done = !!(ex.found && ex.found[p.id])
            var hint = locP.place || ''
            html +=
                '<li class="finds-item' +
                (done ? ' done' : '') +
                '">' +
                '<span class="finds-check">' +
                (done ? '✓' : '○') +
                '</span>' +
                '<span class="finds-label">' +
                esc(locP.label || p.id) +
                '</span>' +
                '<span class="finds-hint">' +
                esc(hint) +
                '</span></li>'
        }
        html +=
            '</ul>' +
            '<button type="button" class="btn primary" data-explore-panel-close>' + t('closeBtn') + '</button>' +
            '</div></div>'
        return html
    }

    function exploreTutorialHtml(ex) {
        if (ex.tutorialDone || !ex.tutorialStep) return ''
        return (
            '<div class="explore-tutorial open" id="explore-tutorial" role="status">' +
            '<div class="explore-tutorial-card">' +
            '<p class="explore-tutorial-text" id="explore-tutorial-text">' +
            esc(tutorialStepText(ex.tutorialStep)) +
            '</p>' +
            '<button type="button" class="btn" id="explore-tutorial-skip">' + t('tutSkip') + '</button>' +
            '</div></div>'
        )
    }

    function dialogueChoicesHtml(ex, show) {
        var choices = ex.dialogueChoices || []
        if (!show || !choices.length) {
            return (
                '<div class="dialogue-choice-row" id="dialogue-choices" hidden aria-hidden="true"></div>'
            )
        }
        var html =
            '<div class="dialogue-choice-row is-open" id="dialogue-choices">'
        for (var i = 0; i < choices.length; i++) {
            var c = choices[i]
            html +=
                '<button type="button" class="btn dialogue-choice-btn" data-choice-id="' +
                esc(c.id) +
                '">' +
                esc(localizedChoiceLabel(ex, c)) +
                '</button>'
        }
        html += '</div>'
        return html
    }

    function bindExploreUi(el) {
        var comfortBtn = el.querySelector('#explore-comfort')
        if (comfortBtn) {
            comfortBtn.onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_UI_TOGGLE', { panel: 'comfort' })
            }
        }
        var helpBtn = el.querySelector('#explore-help')
        if (helpBtn) {
            helpBtn.onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_UI_TOGGLE', { panel: 'help' })
            }
        }
        var findsBtn = el.querySelector('#explore-finds-btn')
        if (findsBtn) {
            findsBtn.onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_UI_TOGGLE', { panel: 'finds' })
            }
        }
        var closes = el.querySelectorAll('[data-explore-panel-close]')
        for (var ci = 0; ci < closes.length; ci++) {
            closes[ci].onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_UI_TOGGLE', { panel: 'close' })
            }
        }
        var skipTut = el.querySelector('#explore-tutorial-skip')
        if (skipTut) {
            skipTut.onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_TUTORIAL_SKIP', {})
            }
        }
        var resetTut = el.querySelector('#comfort-tutorial-reset')
        if (resetTut) {
            resetTut.onclick = function() {
                playCue('ui')
                store.dispatch('EXPLORE_TUTORIAL_RESET', {})
            }
        }
        var muteChk = el.querySelector('#comfort-mute')
        if (muteChk) {
            muteChk.onchange = function() {
                store.dispatch('SET_SENSORY', {
                    sound: muteChk.checked ? 'off' : 'on'
                })
                playCue('ui')
            }
        }
        var motionChk = el.querySelector('#comfort-motion')
        if (motionChk) {
            motionChk.onchange = function() {
                store.dispatch('SET_SENSORY', {
                    motion: motionChk.checked ? 'reduced' : 'off'
                })
                playCue('ui')
            }
        }
        var calmChk = el.querySelector('#comfort-calm')
        if (calmChk) {
            calmChk.onchange = function() {
                store.dispatch('SET_SENSORY', { calmVisuals: calmChk.checked })
                playCue('ui')
            }
        }
        var simplifyChk = el.querySelector('#comfort-simplify')
        if (simplifyChk) {
            simplifyChk.onchange = function() {
                store.dispatch('SET_SENSORY', { simplifyUI: simplifyChk.checked })
                playCue('ui')
            }
        }
        var photoChk = el.querySelector('#comfort-photos')
        if (photoChk) {
            photoChk.onchange = function() {
                store.dispatch('SET_SENSORY', { realPhotos: photoChk.checked })
                playCue('ui')
            }
        }
        var choiceBtns = el.querySelectorAll('[data-choice-id]')
        for (var di = 0; di < choiceBtns.length; di++) {
            ;(function(btn) {
                btn.onclick = function() {
                    playCue('tap')
                    store.dispatch('EXPLORE_DIALOGUE_PICK', {
                        choiceId: btn.getAttribute('data-choice-id'),
                        label: btn.textContent
                    })
                }
            })(choiceBtns[di])
        }
    }

    function renderExplore() {
        var ex = store.state.explore
        var app = store.state.app
        var totalPickups = config.campus.pickups.length
        var inspect = exploreSystem.getInspect
            ? exploreSystem.getInspect(store.state)
            : null
        var studyTab = ex.studyTab || 'meaning'
        var soundOff =
            app &&
            app.sensory &&
            app.sensory.sound === 'off'
        var M = appSystem.MODES
        var mode = app.gameMode
        var padDisabled =
            mode === M.EXPLORE && !ex.nearId
        var tutClass =
            !ex.tutorialDone && ex.tutorialStep
                ? ' tut-step-' + ex.tutorialStep
                : ''

        var html =
            '<div class="game-shell explore-shell ' +
            sensoryClasses() +
            tutClass +
            '">' +
            '<div class="explore-top">' +
            '<div>' +
            '<p class="eyebrow">' + t('campusExplore') + '</p>' +
            '<h1>' + t('walkTalkDiscover') + '</h1>' +
            '<p class="explore-objective" id="explore-objective">' +
            '<span class="obj-icon" aria-hidden="true">★</span> ' +
            t('exploreObjective') +
            '</p>' +
            '<p class="explore-sub">' + t('exploreSub') + '</p>' +
            visualScheduleHtml() +
            '</div>' +
            '<div class="explore-stats" role="toolbar" aria-label="Explore tools">' +
            '<button type="button" class="btn" id="explore-comfort" title="Comfort settings">' + t('comfortSettings') + '</button>' +
            '<button type="button" class="btn" id="explore-help" title="Help">' + t('helpBtn') + '</button>' +
            '<button type="button" class="btn mute-fab' +
            (soundOff ? ' is-muted' : '') +
            '" id="explore-mute" aria-pressed="' +
            (soundOff ? 'true' : 'false') +
            '">' +
            (soundOff ? t('muteBtn') : t('unmuteBtn')) +
            '</button>' +
            '<button type="button" class="btn badge-chip" id="explore-finds-btn" title="Open finds list">★ ' + t('findsList') + ' <strong id="explore-found">' +
            ex.foundCount +
            '</strong>/' +
            totalPickups +
            '</button>' +
            '<button type="button" class="btn" id="explore-home">' + t('questMap') + '</button>' +
            '<button type="button" class="btn-lang" id="lang-toggle-btn" title="' + t('langToggleTitle') + '">' + t('langToggle') + '</button>' +
            '</div></div>' +
            '<div class="explore-stage explore-stage-3d' +
            tutClass +
            '" id="explore-stage">' +
            '<div class="explore-world" id="explore-world">' +
            exploreWorldHtml() +
            '</div>' +
            '<button type="button" class="prox-prompt' +
            (ex.nearId ? ' show' : '') +
            '" id="explore-prompt" aria-label="' +
            esc(ex.nearLabel || t('verbInteract')) +
            '">' +
            '<span class="prox-key" aria-hidden="true">E</span>' +
            '<span class="prox-sep" aria-hidden="true">·</span>' +
            '<span class="prox-action" id="prox-action">' +
            esc(ex.nearAction || t('verbInteract')) +
            '</span>' +
            '<span class="prox-sep" aria-hidden="true">·</span>' +
            '<span class="prox-object" id="prox-object">' +
            esc(ex.nearObject || '') +
            '</span></button>' +
            dialogueChoicesHtml(
                ex,
                mode === M.DIALOGUE && ex.dialoguePhase === 'choose'
            ) +
            '<div class="explore-toast' +
            (mode === M.DIALOGUE ? ' explore-toast--dialogue' : '') +
            (ex.toastT > 0 || mode === M.DIALOGUE ? ' show' : '') +
            '" id="explore-toast">' +
            esc(ex.toast || '') +
            '</div>' +
            '<div class="explore-confirm' +
            (ex.confirmT > 0 ? ' show' : '') +
            '" id="explore-confirm">' +
            esc(ex.confirmMsg || '') +
            '</div>' +
            '<div class="explore-pad" aria-label="Move pad">' +
            '<button type="button" class="pad-btn" data-pad="up">▲</button>' +
            '<div class="pad-mid">' +
            '<button type="button" class="pad-btn" data-pad="left">◀</button>' +
            '<button type="button" class="pad-btn pad-act' +
            (padDisabled ? ' pad-disabled' : '') +
            '" id="explore-act">E</button>' +
            '<button type="button" class="pad-btn" data-pad="right">▶</button>' +
            '</div>' +
            '<button type="button" class="pad-btn" data-pad="down">▼</button>' +
            '</div></div>' +
            exploreHelpPanelHtml(app.exploreHelpOpen) +
            exploreComfortPanelHtml(app) +
            exploreFindsPanelHtml(ex, app.exploreFindsOpen) +
            exploreTutorialHtml(ex)

        if (inspect) {
            html += inspectCardHtml(inspect, studyTab)
        }

        html += '</div>'
        rootEl.innerHTML = html
        explorePaintSig =
            String(ex.foundCount) +
            '|' +
            (ex.inspectId || '') +
            '|' +
            (ex.studyTab || 'meaning') +
            '|' +
            (app.sensory && app.sensory.calmVisuals ? 'C' : '') +
            (app.sensory && app.sensory.realPhotos === false ? '0' : '1') +
            '|' +
            ((window.i18n && window.i18n.currentLocale) || 'en')
        exploreHudSig = ''

        mountExploreThree(rootEl.querySelector('#explore-stage'))

        rootEl.querySelector('#explore-home').onclick = function() {
            if (window.exploreThree) window.exploreThree.dispose()
            store.dispatch('SET_GAME_MODE', { mode: 'MENU' })
        }
        var muteBtn = rootEl.querySelector('#explore-mute')
        if (muteBtn) {
            muteBtn.onclick = function() {
                var cur =
                    (store.state.app &&
                        store.state.app.sensory &&
                        store.state.app.sensory.sound) ||
                    'on'
                var next = cur === 'off' ? 'on' : 'off'
                store.dispatch('SET_SENSORY', { sound: next })
                playCue('ui')
            }
        }
        function doInteract() {
            playCue('tap')
            store.dispatch('EXPLORE_INTERACT', {})
        }
        var act = rootEl.querySelector('#explore-act')
        if (act) act.onclick = doInteract
        var prox = rootEl.querySelector('#explore-prompt')
        if (prox) prox.onclick = doInteract
        bindInspectCard()
        bindExploreUi(rootEl)
        bindLangToggle(rootEl)

        var pads = rootEl.querySelectorAll('[data-pad]')
        for (var p = 0; p < pads.length; p++) {
            ;(function(btn) {
                var dir = btn.getAttribute('data-pad')
                function set(on) {
                    if (
                        on &&
                        window.appSystem &&
                        !appSystem.canMoveExplore(store.state)
                    ) {
                        return
                    }
                    window.exploreInput[dir] = on
                    if (on) window.exploreInput.target = null
                }
                btn.addEventListener('mousedown', function(ev) {
                    ev.preventDefault()
                    set(true)
                })
                btn.addEventListener('mouseup', function() {
                    set(false)
                })
                btn.addEventListener('mouseleave', function() {
                    set(false)
                })
                btn.addEventListener(
                    'touchstart',
                    function(ev) {
                        ev.preventDefault()
                        set(true)
                    },
                    { passive: false }
                )
                btn.addEventListener('touchend', function() {
                    set(false)
                })
            })(pads[p])
        }

        var stage = rootEl.querySelector('#explore-stage')
        var world = rootEl.querySelector('#explore-world')
        if (stage && world) {
            stage.addEventListener('click', function(ev) {
                if (ev.target.closest('button')) return
                // Three.js canvas handles its own raycast clicks
                if (
                    window.exploreThree &&
                    window.exploreThree.isActive &&
                    window.exploreThree.isActive()
                ) {
                    return
                }
                var rect = world.getBoundingClientRect()
                var localX =
                    ((ev.clientX - rect.left) / rect.width) * config.campus.width
                var localY =
                    ((ev.clientY - rect.top) / rect.height) * config.campus.height
                store.dispatch('EXPLORE_SET_TARGET', { x: localX, y: localY })
            })
        }

        var worldBtns = rootEl.querySelectorAll('[data-world]')
        for (var w = 0; w < worldBtns.length; w++) {
            worldBtns[w].addEventListener('click', function(ev) {
                ev.stopPropagation()
                // Walk toward then interact soon — set target to entity
                var id = ev.currentTarget.getAttribute('data-world')
                var ent = null
                var doors = config.campus.doors
                for (var i = 0; i < doors.length; i++) {
                    if (doors[i].id === id) {
                        ent = {
                            x: doors[i].x + doors[i].w / 2,
                            y: doors[i].y + doors[i].h / 2
                        }
                    }
                }
                var npcs = config.campus.npcs
                for (var n = 0; n < npcs.length; n++) {
                    if (npcs[n].id === id) ent = { x: npcs[n].x, y: npcs[n].y }
                }
                var picks = config.campus.pickups
                for (var p = 0; p < picks.length; p++) {
                    if (picks[p].id === id) ent = { x: picks[p].x, y: picks[p].y }
                }
                if (ent) {
                    if (
                        store.state.explore &&
                        store.state.explore.nearId === id &&
                        store.state.app.gameMode === 'EXPLORE'
                    ) {
                        window.exploreInput._autoInteract = false
                        store.dispatch('EXPLORE_INTERACT', {})
                    } else {
                        window.exploreInput._autoInteract = true
                        window.exploreInput._autoInteractId = id
                        store.dispatch('EXPLORE_SET_TARGET', {
                            x: ent.x,
                            y: ent.y
                        })
                    }
                }
            })
        }
    }

    function liveUpdateExplore() {
        var state = store.state
        if (!rootEl || state.app.screen !== 'explore') return
        var ex = state.explore
        if (!ex) return

        // Side-effect: enter mission — calm title card ≥0.5s then suspend Explore
        if (ex.pendingMission) {
            var m = ex.pendingMission
            if (!window._questTransition) {
                window._questTransition = {
                    title: m.scenarioTitle,
                    started: typeof performance !== 'undefined' ? performance.now() : Date.now(),
                    mission: m
                }
                showQuestTransition(m.scenarioTitle)
                return
            }
            var elapsed =
                (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
                window._questTransition.started
            if (elapsed < 550) return
            var mission = window._questTransition.mission
            window._questTransition = null
            hideQuestTransition()
            if (window.exploreThree) window.exploreThree.dispose()
            store.dispatch('EXPLORE_CLEAR_MISSION', {})
            playCue('ui')
            store.dispatch('START_SCENARIO', { scenarioId: mission.scenarioId })
            store.dispatch('SESSION_START', {
                scenarioId: mission.scenarioId,
                scenarioTitle: mission.scenarioTitle,
                goal: mission.goal
            })
            store.dispatch('SET_GAME_MODE', { mode: 'QUEST' })
            store.dispatch('STORY_CLEAR_SCREEN_REQUEST', {})
            store.dispatch('AUDIO_SCENE', {
                sceneKey: store.state.story.sceneKey
            })
            return
        }

        var sig =
            String(ex.foundCount) +
            '|' +
            (ex.inspectId || '') +
            '|' +
            (ex.studyTab || 'meaning') +
            '|' +
            (state.app.sensory && state.app.sensory.calmVisuals ? 'C' : '') +
            (state.app.sensory && state.app.sensory.realPhotos === false ? '0' : '1') +
            '|' +
            ((window.i18n && window.i18n.currentLocale) || 'en')
        if (sig !== explorePaintSig) {
            var threeLive =
                window.exploreThree &&
                window.exploreThree.isActive &&
                window.exploreThree.isActive()
            var shell = rootEl.querySelector('.explore-shell')
            if (threeLive && shell) {
                // Keep WebGL canvas alive; only refresh study overlay + pickups
                patchExploreInspect()
                window.exploreThree.sync(state)
                explorePaintSig = sig
                return
            }
            lastSignature = ''
            paint()
            return
        }

        if (
            window.exploreThree &&
            window.exploreThree.isActive &&
            window.exploreThree.isActive()
        ) {
            window.exploreThree.sync(state)
        } else {
            var player = rootEl.querySelector('#explore-player')
            var world = rootEl.querySelector('#explore-world')
            var stage = rootEl.querySelector('#explore-stage')
            if (player && world && stage) {
                player.style.left = ex.x + 'px'
                player.style.top = ex.y + 'px'
                player.className = 'explore-player facing-' + ex.facing
                var vw = stage.clientWidth
                var vh = stage.clientHeight
                var camX = Math.max(
                    0,
                    Math.min(config.campus.width - vw, ex.x - vw / 2)
                )
                var camY = Math.max(
                    0,
                    Math.min(config.campus.height - vh, ex.y - vh / 2)
                )
                world.style.transform =
                    'translate(' + -camX + 'px,' + -camY + 'px)'
            }
        }

        var mode = state.app.gameMode
        var M = appSystem.MODES
        var toastText = ''
        var toastShow = false
        var promptShow = false
        var promptAction = ''
        var promptObject = ''
        var promptKind = ''
        var promptAria = ''

        if (mode === M.DIALOGUE) {
            // Dialogue uses toast for the line; one prompt for Next/Bye only
            var npcName =
                window.i18n && window.i18n.localizeNpcName
                    ? window.i18n.localizeNpcName({
                          id: ex.dialogueNpcId,
                          name: ex.dialogueName
                      })
                    : ex.dialogueName
            if (ex.dialoguePhase === 'choose') {
                var ask =
                    ex.dialogueLine === 'What next?'
                        ? t('dialogueNext')
                        : t('dialogueAsk')
                toastText = npcName ? npcName + '：' + ask : ask
                if (!window.i18n || !window.i18n.isZh || !window.i18n.isZh()) {
                    toastText = npcName ? npcName + ': ' + ask : ask
                }
            } else {
                var beat =
                    window.i18n && window.i18n.localizeNpcBeat
                        ? window.i18n.localizeNpcBeat(
                              ex.dialogueNpcId,
                              ex.dialogueScriptId,
                              ex.dialogueBeatIndex || 0,
                              ex.dialogueLine
                          )
                        : ex.dialogueLine
                toastText = npcName ? npcName + (window.i18n && window.i18n.isZh && window.i18n.isZh() ? '：' : ': ') + beat : beat
            }
            toastShow = !!toastText
            if (ex.dialoguePhase === 'choose') {
                promptShow = false
            } else {
                promptShow = true
                promptAction = ex.dialogueIsLast ? t('verbBye') : t('verbNext')
                promptObject = (window.i18n && window.i18n.localizeNpcName
                    ? window.i18n.localizeNpcName({ id: ex.dialogueNpcId, name: ex.dialogueName })
                    : ex.dialogueName) || t('talkHero')
                promptKind = 'npc'
                promptAria = ex.dialogueIsLast
                    ? t('finishConversation')
                    : t('nextDialogueLine')
            }
        } else if (mode === M.REST_STATION) {
            // Rest copy once in toast; prompt is only Leave (not a second Rest)
            toastText = ex.toast || t('restToast')
            toastShow = true
            promptShow = true
            promptAction = t('verbLeave')
            promptObject = ex.nearObject || t('calmSpot')
            promptKind = 'station'
            promptAria = t('leaveCalmStation')
        } else if (mode === M.LOOK_TOAST && ex.toast) {
            toastText = ex.toast
            toastShow = true
            // No second prompt while reading a look fact
            promptShow = false
        } else if (mode === M.EXPLORE && ex.nearId) {
            // Single shared prompt: [E] · Verb · Name
            promptShow = true
            promptAction = ex.nearAction || t('verbInteract')
            promptObject = ex.nearObject || ''
            promptKind = ex.nearKind || ''
            promptAria = ex.nearLabel || t('verbInteract')
            if (ex.toastT > 0 && ex.toast) {
                toastText = ex.toast
                toastShow = true
            }
        } else if (ex.toastT > 0 && ex.toast) {
            toastText = ex.toast
            toastShow = true
        }

        // Only touch DOM when HUD content actually changed (stops talk "refresh" flicker)
        var sensory = state.app.sensory || {}
        var hudSig =
            mode +
            '|' +
            (toastShow ? toastText : '') +
            '|' +
            (promptShow ? promptAction + ':' + promptObject + ':' + promptKind : '') +
            '|' +
            ex.foundCount +
            '|' +
            (mode === M.DIALOGUE ||
            mode === M.STUDY_CARD ||
            mode === M.REST_STATION
                ? 'F'
                : 'M') +
            '|' +
            (ex.confirmT > 0 ? ex.confirmMsg : '') +
            '|' +
            ex.tutorialStep +
            '|' +
            (ex.tutorialDone ? '1' : '0') +
            '|' +
            (ex.dialoguePhase || '') +
            '|' +
            (sensory.calmVisuals ? 'C' : '') +
            (sensory.simplifyUI ? 'S' : '') +
            (sensory.realPhotos === false ? '0' : '1') +
            '|' +
            (state.app.exploreHelpOpen ? 'H' : '') +
            (state.app.exploreComfortOpen ? 'O' : '') +
            (state.app.exploreFindsOpen ? 'F' : '') +
            '|' +
            ((window.i18n && window.i18n.currentLocale) || 'en') +
            '|' +
            (mode === M.DIALOGUE && ex.dialoguePhase === 'choose'
                ? (ex.dialogueChoices || [])
                      .map(function(c) {
                          return localizedChoiceLabel(ex, c)
                      })
                      .join(',')
                : '')
        if (hudSig !== exploreHudSig) {
            exploreHudSig = hudSig
            var prompt = rootEl.querySelector('#explore-prompt')
            if (prompt) {
                var actEl = rootEl.querySelector('#prox-action')
                var objEl = rootEl.querySelector('#prox-object')
                if (actEl) actEl.textContent = promptAction
                if (objEl) objEl.textContent = promptObject
                if (promptAria) prompt.setAttribute('aria-label', promptAria)
                if (promptShow) {
                    prompt.classList.add('show')
                    if (promptKind) prompt.setAttribute('data-kind', promptKind)
                    else prompt.removeAttribute('data-kind')
                } else if (mode !== M.STUDY_CARD) {
                    prompt.classList.remove('show')
                    prompt.removeAttribute('data-kind')
                }
            }
            var toast = rootEl.querySelector('#explore-toast')
            if (toast) {
                toast.textContent = toastText
                if (toastShow) toast.classList.add('show')
                else toast.classList.remove('show')
                if (mode === M.DIALOGUE && toastShow) {
                    toast.classList.add('explore-toast--dialogue')
                } else {
                    toast.classList.remove('explore-toast--dialogue')
                }
            }
            var confirmEl = rootEl.querySelector('#explore-confirm')
            if (confirmEl) {
                confirmEl.textContent = ex.confirmT > 0 ? ex.confirmMsg || '' : ''
                if (ex.confirmT > 0) confirmEl.classList.add('show')
                else confirmEl.classList.remove('show')
            }
            var actPad = rootEl.querySelector('#explore-act')
            if (actPad) {
                if (mode === M.EXPLORE && !ex.nearId) {
                    actPad.classList.add('pad-disabled')
                } else {
                    actPad.classList.remove('pad-disabled')
                }
            }
            var tutText = rootEl.querySelector('#explore-tutorial-text')
            if (tutText && !ex.tutorialDone && ex.tutorialStep) {
                tutText.textContent = tutorialStepText(ex.tutorialStep)
            }
            var tutEl = rootEl.querySelector('#explore-tutorial')
            if (tutEl) {
                if (!ex.tutorialDone && ex.tutorialStep) tutEl.classList.add('open')
                else tutEl.classList.remove('open')
            }
            var shell = rootEl.querySelector('.explore-shell')
            var stageEl = rootEl.querySelector('#explore-stage')
            var tutCls =
                !ex.tutorialDone && ex.tutorialStep
                    ? ' tut-step-' + ex.tutorialStep
                    : ''
            if (shell) {
                shell.className =
                    'game-shell explore-shell ' + sensoryClasses() + tutCls
            }
            if (stageEl) {
                stageEl.className =
                    'explore-stage explore-stage-3d' +
                    tutCls +
                    (stageEl.classList.contains('explore-three-on')
                        ? ' explore-three-on'
                        : '') +
                    (stageEl.classList.contains('explore-frozen')
                        ? ' explore-frozen'
                        : '')
            }
            // Dialogue choice row — hide+clear after pick so leftover gold
            // buttons cannot cover Next/Bye E (display:flex used to beat [hidden])
            var choiceRow = rootEl.querySelector('#dialogue-choices')
            if (choiceRow) {
                var choosing =
                    mode === M.DIALOGUE &&
                    ex.dialoguePhase === 'choose' &&
                    (ex.dialogueChoices || []).length > 0
                if (choosing) {
                    choiceRow.hidden = false
                    choiceRow.classList.add('is-open')
                    choiceRow.removeAttribute('aria-hidden')
                    var choices = ex.dialogueChoices || []
                    var existing = choiceRow.querySelectorAll('[data-choice-id]')
                    var needRebuild = existing.length !== choices.length
                    if (!needRebuild) {
                        for (var ck = 0; ck < choices.length; ck++) {
                            if (
                                existing[ck].getAttribute('data-choice-id') !==
                                choices[ck].id
                            ) {
                                needRebuild = true
                                break
                            }
                        }
                    }
                    if (needRebuild) {
                        choiceRow.innerHTML = ''
                        for (var ci = 0; ci < choices.length; ci++) {
                            var btn = document.createElement('button')
                            btn.type = 'button'
                            btn.className = 'btn dialogue-choice-btn'
                            btn.setAttribute('data-choice-id', choices[ci].id)
                            btn.textContent = localizedChoiceLabel(ex, choices[ci])
                            btn.onclick = function(ev) {
                                playCue('tap')
                                store.dispatch('EXPLORE_DIALOGUE_PICK', {
                                    choiceId: ev.currentTarget.getAttribute(
                                        'data-choice-id'
                                    ),
                                    label: ev.currentTarget.textContent
                                })
                            }
                            choiceRow.appendChild(btn)
                        }
                    } else {
                        for (var cj = 0; cj < choices.length; cj++) {
                            existing[cj].textContent = localizedChoiceLabel(
                                ex,
                                choices[cj]
                            )
                        }
                    }
                } else {
                    choiceRow.hidden = true
                    choiceRow.classList.remove('is-open')
                    choiceRow.setAttribute('aria-hidden', 'true')
                    choiceRow.innerHTML = ''
                }
            }
            var stage = rootEl.querySelector('#explore-stage')
            if (stage) {
                if (
                    mode === M.DIALOGUE ||
                    mode === M.STUDY_CARD ||
                    mode === M.REST_STATION
                ) {
                    stage.classList.add('explore-frozen')
                } else {
                    stage.classList.remove('explore-frozen')
                }
            }
            var foundEl = rootEl.querySelector('#explore-found')
            if (foundEl) foundEl.textContent = String(ex.foundCount)
            // Side panels visibility
            var helpPanel = rootEl.querySelector('#explore-help-panel')
            if (helpPanel) {
                if (state.app.exploreHelpOpen) helpPanel.classList.add('open')
                else helpPanel.classList.remove('open')
            }
            var comfortPanel = rootEl.querySelector('#explore-comfort-panel')
            if (comfortPanel) {
                if (state.app.exploreComfortOpen) comfortPanel.classList.add('open')
                else comfortPanel.classList.remove('open')
            }
            var findsPanel = rootEl.querySelector('#explore-finds-panel')
            if (findsPanel) {
                if (state.app.exploreFindsOpen) findsPanel.classList.add('open')
                else findsPanel.classList.remove('open')
            }
        }

        // Click-to-talk: fire once when we arrive at the intended target
        if (
            window.exploreInput &&
            window.exploreInput._autoInteract &&
            !window.exploreInput.target &&
            mode === M.EXPLORE &&
            ex.nearId &&
            (!window.exploreInput._autoInteractId ||
                window.exploreInput._autoInteractId === ex.nearId)
        ) {
            window.exploreInput._autoInteract = false
            window.exploreInput._autoInteractId = null
            store.dispatch('EXPLORE_INTERACT', {})
        }

        if (ex._pendingNpcScriptSave) {
            ex._pendingNpcScriptSave = false
            store.dispatch('PROGRESS_NPC_SCRIPTS', {
                index: ex.npcScriptIndex || {},
                familiarity: ex.npcFamiliarity || {}
            })
        }

        if (
            window.exploreThree &&
            window.exploreThree.refreshSchedule
        ) {
            window.exploreThree.refreshSchedule(state.app.progress)
        }
    }

    function renderMenu() {
        var S = config.strings
        var ch = activeCharacter()
        var html =
            '<div class="game-shell title-shell ' +
            sensoryClasses() +
            '">' +
            '<div class="title-stage">' +
            sceneStackHtml(config.getScene('title')) +
            '<div class="title-badge">' + t('titleBadge') + '</div>' +
            '<div class="title-hero breathe' +
            heroMoodClass(store.state.story) +
            '"' +
            heroStyleAttr('drop-shadow(0 10px 0 rgba(42, 74, 66, 0.2))') +
            '>' +
            floatNameHtml() +
            ch.svg +
            '</div></div>' +
            '<div class="title-panel">' +
            '<div class="title-panel-top">' +
            '<p class="eyebrow">' + t('navPlay') + '</p>' +
            '<button type="button" class="btn-lang" id="lang-toggle-btn" title="' + t('langToggleTitle') + '">' + t('langToggle') + '</button>' +
            '</div>' +
            '<h1>' +
            esc(t('brandName')) +
            '</h1>' +
            '<p class="tagline">' +
            esc(t('brandTag')) +
            '</p>' +
            '<div class="start-cta">' +
            '<button type="button" class="btn btn-start" id="btn-start">' +
            t('start') +
            '</button>' +
            '<p class="start-hint">' +
            t('startHint') +
            '</p>' +
            '</div>' +
            '<p class="lede">' +
            t('menuBlurb') +
            '</p>' +
            '<p class="pitch">' +
            t('pitch') +
            '</p>' +
            customizeHtml() +
            missionMapHtml() +
            '<h2 class="missions-label">' + t('chooseHero') + '</h2>' +
            '<div class="hero-picker" id="hero-picker">'

        for (var h = 0; h < config.characters.length; h++) {
            var opt = config.characters[h]
            var selected = opt.id === ch.id ? ' selected' : ''
            html +=
                '<button type="button" class="hero-option' +
                selected +
                '" data-hero="' +
                esc(opt.id) +
                '" style="--hero-accent:' +
                esc(opt.accent) +
                '">' +
                '<div class="hero-option-art">' +
                opt.svg +
                '</div>' +
                '<div class="hero-option-copy">' +
                '<span class="hero-class">' +
                esc(opt.classLabel) +
                '</span>' +
                '<strong>' +
                esc(opt.displayName) +
                '</strong>' +
                '<span>' +
                esc(opt.blurb) +
                '</span>' +
                '</div></button>'
        }

        html +=
            '</div>' +
            '<p class="hero-card"><strong>' +
            esc(playerLabel()) +
            '</strong> · ' +
            esc(ch.role) +
            '<br><span>' +
            esc(ch.motivation) +
            '</span></p>' +
            '<p class="hint-keys">' + t('hintKeys') + '</p>' +
            '<h2 class="missions-label">' + t('jumpQuest') + '</h2>' +
            '<div class="mission-grid">'

        for (var i = 0; i < config.scenarios.length; i++) {
            var s = config.scenarios[i]
            var sl =
                window.i18n && window.i18n.localizeScenario
                    ? window.i18n.localizeScenario(s)
                    : s
            html +=
                '<button class="mission-card" data-start="' +
                esc(s.id) +
                '">' +
                '<div class="mission-art">' +
                config.getVisual(s.visual) +
                '</div>' +
                '<div class="mission-copy">' +
                '<div class="mission-chips">' +
                '<span class="chip">' + t('questNumber') + (i + 1) + '</span>' +
                '<span class="chip soft">' +
                esc(sl.minutes || t('minutes4')) +
                '</span>' +
                '<span class="chip soft">' +
                esc(sl.difficulty || t('difficultyEasy')) +
                '</span></div>' +
                '<strong>' +
                esc(sl.title) +
                '</strong>' +
                '<span class="goal">' +
                esc(sl.goal) +
                '</span>' +
                '</div>' +
                '<span class="mission-play">' + t('playBtn') + '</span>' +
                '</button>'
        }

        html +=
            '</div>' +
            secondaryNav() +
            '<p class="footnote">' +
            t('footnote') +
            '</p></div></div>'

        rootEl.innerHTML = html
        bindNav(rootEl)
        bindCustomize(rootEl)
        bindLangToggle(rootEl)

        function startCampus() {
            playCue('ui')
            var input = rootEl.querySelector('#player-name')
            if (input) {
                store.dispatch('SET_PLAYER_NAME', { name: input.value })
            }
            store.dispatch('ENTER_EXPLORE', {})
        }

        var startBtn = rootEl.querySelector('#btn-start')
        if (startBtn) {
            startBtn.onclick = startCampus
        }

        var heroBtns = rootEl.querySelectorAll('[data-hero]')
        for (var hi = 0; hi < heroBtns.length; hi++) {
            heroBtns[hi].addEventListener('click', function(ev) {
                playCue('ui')
                var input = rootEl.querySelector('#player-name')
                if (input) {
                    store.dispatch('SET_PLAYER_NAME', { name: input.value })
                }
                store.dispatch('SELECT_CHARACTER', {
                    characterId: ev.currentTarget.getAttribute('data-hero')
                })
            })
        }

        var starts = rootEl.querySelectorAll('[data-start]')
        for (var j = 0; j < starts.length; j++) {
            starts[j].addEventListener('click', function(ev) {
                playCue('ui')
                var input = rootEl.querySelector('#player-name')
                if (input) {
                    store.dispatch('SET_PLAYER_NAME', { name: input.value })
                }
                var id = ev.currentTarget.getAttribute('data-start')
                var scenario = config.getScenario(id)
                store.dispatch('START_SCENARIO', { scenarioId: id })
                store.dispatch('SESSION_START', {
                    scenarioId: scenario.id,
                    scenarioTitle: scenario.title,
                    goal: scenario.goal
                })
                store.dispatch('SET_GAME_MODE', { mode: 'QUEST' })
                store.dispatch('STORY_CLEAR_SCREEN_REQUEST', {})
                store.dispatch('AUDIO_SCENE', { sceneKey: store.state.story.sceneKey })
            })
        }
    }

    function renderPlay() {
        var S = config.strings
        var story = store.state.story
        var step = storySystem.getVisibleStep(store.state)
        var scene = config.getScene(story.sceneKey)
        var fadeClass = story.sceneFade > 0 ? ' fade' : ''

        var hero = activeCharacter()

        if (step.kind === 'choice') {
            var html =
                '<div class="game-shell play-shell ' +
                sensoryClasses() +
                '"><div class="game-bezel">' +
                hud(story) +
                '<div class="stage" id="stage">' +
                ambientHtml() +
                fogHtml() +
                pathWashHtml(story) +
                '<div class="parallax">' +
                '<div class="stage-bg' +
                fadeClass +
                '">' +
                sceneStackHtml(scene) +
                '</div></div>' +
                npcHtml(story.sceneKey) +
                '<button type="button" class="stage-hero breathe' +
                heroMoodClass(story) +
                (story.heroPulse > 0 ? ' wave' : '') +
            '" id="hero-btn" aria-label="' + t('talkHero') + '"' +
            heroStyleAttr() +
            '>' +
            floatNameHtml() +
            hero.svg +
            '</button>' +
            toastHtml(story) +
            sparkleHtml(story) +
            '<div class="choice-overlay">' +
                '<p class="choice-prompt">' +
                esc(step.choice.question) +
                '</p>' +
                feelingsHtml(story) +
                '<div class="choice-row">'

            for (var i = 0; i < step.choice.options.length; i++) {
                var opt = step.choice.options[i]
                html +=
                    '<button class="game-choice ' +
                    esc(opt.kind) +
                    '" data-opt="' +
                    esc(opt.id) +
                    '">' +
                    '<span class="game-choice-key">' +
                    (i + 1) +
                    '</span>' +
                    '<span class="game-choice-tag">' +
                    esc(opt.kind === 'expected' ? S.helpfulPlan : S.anotherTry) +
                    '</span>' +
                    '<span class="game-choice-text">' +
                    esc(opt.label) +
                    '</span></button>'
            }

            html +=
                '</div></div></div>' +
                '<div class="dialog-box choice-mode">' +
                '<div class="nameplate">' +
                esc(playerLabel()) +
                '</div>' +
                '<p class="dialog-coach">“' +
                esc(step.choice.prompt) +
                '”</p>' +
            '<button type="button" class="btn-quit" data-nav="menu">' + t('questMap') + '</button>' +
            '</div></div>' +
            (store.state.app.paused ? pauseOverlayHtml() : '') +
            '</div>'

            rootEl.innerHTML = html
            bindNav(rootEl)
            bindPauseControls(rootEl)
            bindStageExtras(rootEl)
            bindFeelings(rootEl)

            var choices = rootEl.querySelectorAll('[data-opt]')
            for (var c = 0; c < choices.length; c++) {
                choices[c].addEventListener('click', function(ev) {
                    if (store.state.app.paused) return
                    if (store.state.story.choiceLocked) return
                    var optionId = ev.currentTarget.getAttribute('data-opt')
                    var option = null
                    for (var k = 0; k < step.choice.options.length; k++) {
                        if (step.choice.options[k].id === optionId) option = step.choice.options[k]
                    }
                    if (!option) return
                    for (var lock = 0; lock < choices.length; lock++) {
                        choices[lock].disabled = true
                        choices[lock].classList.add('locked')
                    }
                    playCue(option.kind === 'expected' ? 'helpful' : 'repair')
                    store.dispatch('SESSION_RECORD_CHOICE', {
                        nodeId: step.nodeId,
                        optionId: option.id,
                        label: option.label,
                        kind: option.kind
                    })
                    store.dispatch('STORY_CHOOSE', { optionId: option.id })
                    store.dispatch('AUDIO_SCENE', {
                        sceneKey: store.state.story.sceneKey
                    })
                })
            }
            return
        }

        var s = step.sentence
        var shown = step.shownText || ''
        var canAdvance =
            step.revealDone && (!step.interactRequired || step.interactDone)
        var nextLabel = !step.revealDone
            ? t('skipReveal')
            : step.interactRequired && !step.interactDone
              ? t('tapGlow')
              : t('next') + ' ▸'
        var html2 =
            '<div class="game-shell play-shell ' +
            sensoryClasses() +
            '"><div class="game-bezel">' +
            hud(story) +
            '<div class="stage" id="stage">' +
            ambientHtml() +
            fogHtml() +
            pathWashHtml(story) +
            '<div class="parallax">' +
            '<div class="stage-bg' +
            fadeClass +
            '">' +
            sceneStackHtml(scene) +
            '</div></div>' +
            npcHtml(story.sceneKey) +
            '<button type="button" class="stage-hero breathe' +
            heroMoodClass(story) +
            (story.heroPulse > 0 ? ' wave' : '') +
            '" id="hero-btn" aria-label="' + t('talkHero') + '"' +
            heroStyleAttr() +
            '>' +
            floatNameHtml() +
            hero.svg +
            '</button>' +
            '<div class="prop-badge">' +
            config.getVisual(s.visual) +
            '</div>' +
            hotspotHtml(story) +
            toastHtml(story) +
            sparkleHtml(story) +
            '</div>' +
            '<div class="dialog-box">' +
            '<div class="dialog-meta">' +
            '<div class="nameplate">' +
            esc(playerLabel()) +
            '</div>' +
            '<span class="type-pill">' +
            esc(rulesLib.typeLabel(s.type)) +
            '</span>' +
            (step.interactOptional && !step.interactDone
                ? '<span class="type-pill interact-pill">' +
                  esc(step.interactHint || t('optionalLook')) +
                  '</span>'
                : '') +
            (step.revealDone
                ? '<span class="type-pill soft-pill">' + t('tapContinue') + '</span>'
                : '') +
            '</div>' +
            '<p id="dialog-text" class="dialog-text">' +
            esc(shown) +
            '<span class="caret' +
            (step.revealDone ? ' hide' : '') +
            '">▌</span></p>' +
            '<div class="dialog-actions">' +
            '<button class="btn-next' +
            (canAdvance || !step.revealDone ? '' : ' wait') +
            '" id="next-btn">' +
            nextLabel +
            '</button>' +
            '<button type="button" class="btn-quit" data-nav="menu">' + t('questMap') + '</button>' +
            '</div></div></div>' +
            (store.state.app.paused ? pauseOverlayHtml() : '') +
            '</div>'

        rootEl.innerHTML = html2
        bindNav(rootEl)
        bindPauseControls(rootEl)
        bindStageExtras(rootEl)
        rootEl.querySelector('#next-btn').addEventListener('click', function() {
            if (store.state.app.paused) return
            playCue('next')
            store.dispatch('STORY_ADVANCE', {})
            store.dispatch('AUDIO_SCENE', {
                sceneKey: store.state.story.sceneKey
            })
        })
    }

    function bindFeelings(el) {
        var btns = el.querySelectorAll('[data-feeling]')
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener('click', function(ev) {
                ev.stopPropagation()
                if (store.state.app.paused) return
                playCue('tap')
                store.dispatch('PICK_FEELING', {
                    feeling: ev.currentTarget.getAttribute('data-feeling')
                })
            })
        }
    }

    function starRow(n) {
        var out = ''
        var count = Math.max(1, Math.min(5, n || 1))
        for (var i = 0; i < count; i++) out += '★'
        return out
    }

    function closingLineFor(story) {
        var sc = config.getScenario(story.scenarioId)
        if (!sc || !sc.nodes || !sc.nodes.conclusion) {
            return t('closingFallback')
        }
        var lines = sc.nodes.conclusion.sentences || []
        if (!lines.length) return t('closingFallback')
        var raw = lines[lines.length - 1].text || ''
        var hero =
            (store.state.app && store.state.app.playerName) ||
            ''
        return config.formatStoryText
            ? config.formatStoryText(raw, hero)
            : raw
    }

    function renderComplete() {
        var S = config.strings
        var story = store.state.story
        var progress =
            (store.state.app && store.state.app.progress) || config.defaultProgress()
        var showOther =
            config.branchesMissingOther &&
            config.branchesMissingOther(progress, story.scenarioId)
        var html =
            '<div class="game-shell complete-shell">' +
            '<div class="complete-card">' +
            '<div class="complete-burst">' +
            config.getVisual('star') +
            '</div>' +
            '<h1>' +
            t('storyComplete') +
            '</h1>' +
            '<div class="star-row" aria-label="Calm stars">' +
            starRow(story.stars) +
            '</div>' +
            '<p class="closing-line">' +
            esc(closingLineFor(story)) +
            '</p>' +
            visualScheduleHtml() +
            (store.state.app.lastUnlockToast
                ? '<p class="unlock-note">' +
                  esc(store.state.app.lastUnlockToast) +
                  '</p>'
                : '') +
            '<div class="actions">' +
            '<button class="btn primary" id="again">' + t('replayQuest') + '</button>' +
            (showOther
                ? '<button class="btn" id="other-path">' + t('tryOtherPath') + '</button>'
                : '') +
            '<button class="btn" id="to-campus">' + t('backToCampus') + '</button>' +
            '<button class="btn" id="home">' +
            t('allStories') +
            '</button>' +
            '<button type="button" id="educator-hold" class="btn linkish educator-hold">' + t('educatorHold') + '</button>' +
            '</div></div></div>'

        rootEl.innerHTML = html
        bindEducatorHold(rootEl)
        bindLangToggle(rootEl)

        rootEl.querySelector('#again').onclick = function() {
            store.dispatch('STORY_RESET_PLAY', {})
            var sc = config.getScenario(story.scenarioId)
            store.dispatch('SESSION_START', {
                scenarioId: sc.id,
                scenarioTitle: sc.title,
                goal: sc.goal
            })
            store.dispatch('SET_GAME_MODE', { mode: 'QUEST' })
            store.dispatch('STORY_CLEAR_SCREEN_REQUEST', {})
        }
        var other = rootEl.querySelector('#other-path')
        if (other) {
            other.onclick = function() {
                store.dispatch('STORY_RESET_PLAY', {})
                var sc2 = config.getScenario(story.scenarioId)
                store.dispatch('SESSION_START', {
                    scenarioId: sc2.id,
                    scenarioTitle: sc2.title,
                    goal: sc2.goal
                })
                store.dispatch('SET_GAME_MODE', { mode: 'QUEST' })
                store.dispatch('STORY_CLEAR_SCREEN_REQUEST', {})
            }
        }
        rootEl.querySelector('#to-campus').onclick = function() {
            hideQuestTransition()
            store.dispatch('ENTER_EXPLORE', {})
        }
        rootEl.querySelector('#home').onclick = function() {
            hideQuestTransition()
            store.dispatch('SET_GAME_MODE', { mode: 'MENU' })
        }
    }

    function branchSummaryLine(progress, scenarioId, title) {
        var b = progress.branches && progress.branches[scenarioId]
        if (!b || (!b.expected && !b.alternative)) {
            return title + ': not played yet.'
        }
        if (b.expected && b.alternative) {
            return (
                title +
                ': tried both the helpful plan and the another-try path (with repair).'
            )
        }
        if (b.expected) {
            return title + ': completed the helpful plan path.'
        }
        return (
            title +
            ': chose another try first, then completed the repair path calmly.'
        )
    }

    function renderEducator() {
        var S = config.strings
        var saved = store.state.session.saved
        var summary = sessionSystem.summarize(saved)
        var progress =
            (store.state.app && store.state.app.progress) || config.defaultProgress()
        var studied = progress.studied || {}
        var picks = (config.campus && config.campus.pickups) || []
        var html =
            '<div class="game-shell panel-shell"><div class="panel">' +
            '<button class="btn-quit" id="edu-close">' + t('eduClose') + '</button>' +
            '<h1>' +
            t('educatorTitle') +
            '</h1><p class="lede">' +
            t('educatorBlurb') +
            '</p><section class="summary-grid">'

        for (var qi = 0; qi < config.scenarios.length; qi++) {
            var qs = config.scenarios[qi]
            html +=
                '<article class="stat"><h3>' +
                esc(qs.title) +
                '</h3><p>' +
                esc(branchSummaryLine(progress, qs.id, qs.title)) +
                '</p></article>'
        }

        var ids = Object.keys(summary)
        if (ids.length) {
            html += '<p class="lede">Session counts (local device only)</p>'
            for (var i = 0; i < ids.length; i++) {
                var row = summary[ids[i]]
                html +=
                    '<article class="stat"><h3>' +
                    esc(row.title) +
                    '</h3><p><strong>' +
                    row.plays +
                    '</strong> plays · helpful path <strong>' +
                    row.expected +
                    '</strong> · another-try <strong>' +
                    row.alternative +
                    '</strong></p></article>'
            }
        }

        html +=
            '</section><h2>' + t('studiedFinds') + '</h2><ul class="studied-list">'
        var studiedN = 0
        for (var p = 0; p < picks.length; p++) {
            var pk = picks[p]
            var ok = !!studied[pk.id]
            if (ok) studiedN++
            html +=
                '<li class="' +
                (ok ? 'done' : '') +
                '">' +
                (ok ? '✓ ' : '○ ') +
                esc(pk.label || pk.id) +
                '</li>'
        }
        html +=
            '</ul><p class="hint-keys">' +
            studiedN +
            ' / ' +
            picks.length +
            t('findsStudied') +
            '</p>' +
            visualScheduleHtml() +
            '<button class="btn danger" id="clear">' +
            t('clearLogs') +
            '</button><h2>' +
            t('recentSessions') +
            '</h2><div class="session-list">'

        if (!saved.length) html += '<p class="empty">No sessions logged.</p>'
        else {
            for (var s = 0; s < Math.min(saved.length, 12); s++) {
                var sess = saved[s]
                html +=
                    '<article class="session"><h3>' +
                    esc(sess.scenarioTitle) +
                    '</h3><div class="path-timeline" aria-label="Choice path">'
                for (var c = 0; c < sess.choices.length; c++) {
                    var ch = sess.choices[c]
                    if (c > 0) {
                        html +=
                            '<span class="path-edge ' + esc(ch.kind) + '"></span>'
                    }
                    html +=
                        '<div class="path-step ' +
                        esc(ch.kind) +
                        '"><span class="tag ' +
                        esc(ch.kind) +
                        '">' +
                        esc(ch.kind === 'expected' ? 'helpful' : 'another try') +
                        '</span><span class="path-label">' +
                        esc(ch.label) +
                        '</span></div>'
                }
                if (!sess.choices.length) {
                    html += '<p class="empty">' + t('noChoicesPlay') + '</p>'
                }
                html += '</div></article>'
            }
        }
        html += '</div></div></div>'
        rootEl.innerHTML = html
        var closeBtn = rootEl.querySelector('#edu-close')
        if (closeBtn) {
            closeBtn.onclick = function() {
                store.dispatch('CLOSE_EDUCATOR', {})
            }
        }
        rootEl.querySelector('#clear').onclick = function() {
            if (window.confirm(t('clearConfirm'))) {
                store.dispatch('SESSION_CLEAR', {})
            }
        }
        bindLangToggle(rootEl)
    }

    function renderRules() {
        var S = config.strings
        var html =
            '<div class="game-shell panel-shell"><div class="panel">' +
            '<button class="btn-quit" data-nav="menu">' + t('backMissions') + '</button>' +
            '<h1>' +
            esc(S.rulesTitle) +
            '</h1>' +
            '<section class="rule-block"><h2>' + t('rulesHow') + '</h2>' +
            '<p>' + t('rulesHowBody') + '</p></section>' +
            '<section class="rule-block"><h2>' + t('rulesSocial') + '</h2><ul>' +
            '<li>' + t('rulesType') + '</li>' +
            '<li>' + t('rulesRating') + '</li>' +
            '<li>' + t('rulesPerson') + '</li></ul></section>' +
            '<div class="reports">'

        for (var i = 0; i < config.scenarios.length; i++) {
            var reports = rulesLib.validateScenarioPaths(config.scenarios[i])
            for (var r = 0; r < reports.length; r++) {
                var rep = reports[r]
                html +=
                    '<article class="report ' +
                    (rep.ok ? 'ok' : 'bad') +
                    '"><h3>' +
                    esc(config.scenarios[i].title) +
                    '</h3><p>Rating <strong>' +
                    rep.rating.toFixed(2) +
                    '</strong> · ' +
                    (rep.ok ? 'PASS' : 'FAIL') +
                    '</p></article>'
            }
        }
        html += '</div></div></div>'
        rootEl.innerHTML = html
        bindNav(rootEl)
        bindLangToggle(rootEl)
    }

    function handleStorySideEffects(state) {
        if (state.story && state.story.requestScreen) {
            var screen = state.story.requestScreen
            if (screen === 'complete') {
                var sid =
                    (state.session.current &&
                        state.session.current.scenarioId) ||
                    state.story.scenarioId
                if (sid) {
                    store.dispatch('PROGRESS_COMPLETE_MISSION', {
                        scenarioId: sid,
                        expected: !!state.story.branchExpected,
                        alternative: !!state.story.branchAlternative
                    })
                }
                if (state.session.current) {
                    store.dispatch('SESSION_COMPLETE', {})
                }
                playCue('complete')
            }
            store.dispatch('SET_SCREEN', { screen: screen })
            store.dispatch('STORY_CLEAR_SCREEN_REQUEST', {})
        }
    }

    function paint() {
        var state = store.state
        var sig =
            state.app.screen +
            '|' +
            state.app.gameMode +
            '|' +
            state.story.scenarioId +
            '|' +
            state.story.nodeId +
            '|' +
            state.story.sentenceIndex +
            '|' +
            state.story.stepKind +
            '|' +
            state.story.done +
            '|' +
            state.story.stars +
            '|' +
            state.story.toast +
            '|' +
            state.story.sceneKey +
            '|' +
            state.story.interactDone +
            '|' +
            state.story.interactRequired +
            '|' +
            state.story.interactOptional +
            '|' +
            state.story.branchExpected +
            '|' +
            state.story.branchAlternative +
            '|' +
            state.app.characterId +
            '|' +
            state.app.playerName +
            '|' +
            state.app.outfitId +
            '|' +
            (state.app.sensory
                ? state.app.sensory.motion +
                  state.app.sensory.sound +
                  state.app.sensory.contrast
                : '') +
            '|' +
            (state.app.progress ? state.app.progress.badges.join(',') : '') +
            '|' +
            state.story.heroMood +
            '|' +
            state.story.pathWash +
            '|' +
            state.story.feelingsPick +
            '|' +
            state.app.paused +
            '|' +
            state.session.saved.length +
            '|' +
            (state.session.current ? state.session.current.choices.length : -1) +
            '|' +
            (state.explore
                ? state.explore.foundCount + ':' + (state.explore.inspectId || '')
                : '') +
            '|' +
            ((window.i18n && window.i18n.currentLocale) || 'en')

        if (sig === lastSignature) return
        lastSignature = sig

        // Fully dispose campus only when leaving Explore for real (not Educator pause)
        var resumeExplore =
            state.app.gameMode === 'EDUCATOR_VIEW' &&
            (state.app.educatorResumeMode === 'EXPLORE' ||
                state.app.educatorResumeMode === 'DIALOGUE' ||
                state.app.educatorResumeMode === 'STUDY_CARD' ||
                state.app.educatorResumeMode === 'REST_STATION' ||
                state.app.educatorResumeMode === 'LOOK_TOAST')
        if (
            state.app.screen !== 'explore' &&
            !resumeExplore &&
            window.exploreThree &&
            window.exploreThree.dispose
        ) {
            window.exploreThree.dispose()
        }

        if (state.app.screen === 'play') renderPlay()
        else if (state.app.screen === 'explore') renderExplore()
        else if (state.app.screen === 'complete') renderComplete()
        else if (state.app.screen === 'educator') renderEducator()
        else if (state.app.screen === 'rules') renderRules()
        else renderMenu()
    }

    function liveUpdate() {
        var state = store.state
        if (!rootEl) return
        if (state.app.screen === 'explore') {
            liveUpdateExplore()
            return
        }
        if (state.app.screen !== 'play') return
        var textEl = rootEl.querySelector('#dialog-text')
        if (textEl && state.story.stepKind === 'sentence') {
            var shown = state.story.lineText.slice(0, Math.floor(state.story.revealChars))
            var caret = state.story.revealDone ? '' : '<span class="caret">▌</span>'
            textEl.innerHTML = esc(shown) + caret
            var nextBtn = rootEl.querySelector('#next-btn')
            if (nextBtn) {
                nextBtn.textContent = state.story.revealDone
                    ? t('next') + ' ▸'
                    : t('skipReveal')
            }
        }
        var fill = rootEl.querySelector('#progress-fill')
        if (fill) fill.style.width = progressPct(state.story) + '%'
        var stars = rootEl.querySelector('#star-count')
        if (stars) stars.textContent = String(state.story.stars)
        var hudStars = rootEl.querySelector('.hud-stars')
        if (hudStars) {
            if (state.story.starFlash > 0) hudStars.classList.add('flash')
            else hudStars.classList.remove('flash')
        }
        var toast = rootEl.querySelector('#star-toast')
        if (state.story.toast && state.story.toastT > 0) {
            if (!toast) {
                var stage = rootEl.querySelector('.stage')
                if (stage) {
                    var el = document.createElement('div')
                    el.className = 'star-toast'
                    el.id = 'star-toast'
                    el.textContent = state.story.toast
                    stage.appendChild(el)
                }
            }
        } else if (toast) {
            toast.parentNode.removeChild(toast)
        }
    }

    var renderApp = {
        mount: function(el) {
            rootEl = el
            if (unsubStory) unsubStory()
            if (unsubApp) unsubApp()
            if (unsubSession) unsubSession()
            if (unsubExplore) unsubExplore()

            unsubStory = store.subscribeTo('story', function(state) {
                handleStorySideEffects(state)
                lastSignature = ''
                paint()
            })
            unsubApp = store.subscribeTo('app', function() {
                lastSignature = ''
                paint()
            })
            unsubSession = store.subscribeTo('session', function() {
                lastSignature = ''
                paint()
            })
            unsubExplore = store.subscribeTo('explore', function(state) {
                // While on the explore screen, patch incrementally so the
                // WebGL canvas is never torn down by a full repaint.
                if (
                    state.app.screen === 'explore' &&
                    rootEl &&
                    rootEl.querySelector('#explore-stage')
                ) {
                    liveUpdateExplore()
                    return
                }
                lastSignature = ''
                paint()
            })

            // Re-render whenever the locale changes
            document.addEventListener('localechange', function() {
                lastSignature = ''
                explorePaintSig = ''
                exploreHudSig = ''
                if (
                    window.exploreThree &&
                    window.exploreThree.refreshSchedule &&
                    store.state.app &&
                    store.state.app.progress
                ) {
                    window.exploreThree.refreshSchedule(store.state.app.progress)
                }
                paint()
            })

            paint()
        },

        render: function() {
            liveUpdate()
        }
    }

    window.renderApp = renderApp
})()
