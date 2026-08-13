/**
 * Headless smoke test: load game, open explore, click a mission door path,
 * capture console errors + screenshots. Run: node scripts/smoke-test.js
 * Requires a local server on :3111 serving public/ (script starts one).
 */
var http = require('http')
var fs = require('fs')
var path = require('path')
var puppeteer = require('puppeteer-core')

var ROOT = path.join(__dirname, '..', 'public')
var PORT = 3111

var MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
}

var server = http.createServer(function(req, res) {
    var urlPath = decodeURIComponent(req.url.split('?')[0])
    if (urlPath === '/') urlPath = '/index.html'
    var file = path.join(ROOT, urlPath)
    fs.readFile(file, function(err, data) {
        if (err) {
            res.writeHead(404)
            res.end('not found: ' + urlPath)
            return
        }
        res.writeHead(200, {
            'Content-Type': MIME[path.extname(file)] || 'application/octet-stream'
        })
        res.end(data)
    })
})

function findBrowser() {
    var candidates = [
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
    ]
    for (var i = 0; i < candidates.length; i++) {
        if (fs.existsSync(candidates[i])) return candidates[i]
    }
    throw new Error('No Chrome/Edge found')
}

async function main() {
    await new Promise(function(res) {
        server.listen(PORT, res)
    })
    var browser = await puppeteer.launch({
        executablePath: findBrowser(),
        headless: 'new',
        args: [
            '--use-angle=swiftshader',
            '--enable-unsafe-swiftshader',
            '--no-sandbox',
            '--window-size=1280,800'
        ]
    })
    var page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 800 })

    var errors = []
    page.on('console', function(msg) {
        if (msg.type() === 'error' || msg.type() === 'warning') {
            errors.push('[console.' + msg.type() + '] ' + msg.text())
        }
    })
    page.on('pageerror', function(err) {
        errors.push('[pageerror] ' + err.message)
    })
    page.on('requestfailed', function(req) {
        errors.push('[requestfailed] ' + req.url() + ' ' + req.failure().errorText)
    })

    await page.goto('http://localhost:' + PORT + '/', {
        waitUntil: 'networkidle0',
        timeout: 30000
    })
    await new Promise(function(r) { setTimeout(r, 1500) })
    await page.screenshot({ path: path.join(__dirname, 'shot-1-menu.png') })

    // Enter explore
    var hasExplore = await page.$('#enter-explore')
    console.log('enter-explore button present:', !!hasExplore)
    if (hasExplore) {
        await page.click('#enter-explore')
        await new Promise(function(r) { setTimeout(r, 3500) })
        await page.screenshot({ path: path.join(__dirname, 'shot-2-explore.png') })
        var info = await page.evaluate(function() {
            var st = window.store.state
            return {
                screen: st.app.screen,
                threeActive:
                    !!(window.exploreThree &&
                    window.exploreThree.isActive &&
                    window.exploreThree.isActive()),
                threeDefined: typeof window.exploreThree,
                canvas: !!document.querySelector('.explore-three-canvas'),
                x: st.explore && st.explore.x,
                y: st.explore && st.explore.y
            }
        })
        console.log('explore state:', JSON.stringify(info))

        // Walk right for a second (keyboard)
        await page.keyboard.down('d')
        await new Promise(function(r) { setTimeout(r, 1200) })
        await page.keyboard.up('d')
        var pos = await page.evaluate(function() {
            return {
                x: Math.round(window.store.state.explore.x),
                y: Math.round(window.store.state.explore.y)
            }
        })
        console.log('after walk:', JSON.stringify(pos))
        await page.screenshot({ path: path.join(__dirname, 'shot-3-walked.png') })

        // Visit an NPC — proximity prompt, talk (DIALOGUE), confirm, cooldown
        await page.evaluate(function() {
            var npc = window.config.campus.npcs[0]
            window.store.state.explore.x = npc.x + 40
            window.store.state.explore.y = npc.y + 55
            window.store.state.app.lastConfirmAt = 0
            window.exploreSystem.update(window.store.state, 0.016)
        })
        await new Promise(function(r) { setTimeout(r, 400) })
        var prox = await page.evaluate(function() {
            var el = document.querySelector('#explore-prompt')
            var ex = window.store.state.explore
            return {
                show: el && el.classList.contains('show'),
                action: ex.nearAction,
                object: ex.nearObject,
                kind: ex.nearKind,
                mode: window.store.state.app.gameMode,
                hints: (ex.hints || []).length
            }
        })
        console.log('proximity prompt:', JSON.stringify(prox))
        await page.screenshot({ path: path.join(__dirname, 'shot-5-npc.png') })
        await page.evaluate(function() {
            window.store.state.app.lastConfirmAt = 0
            window.store.dispatch('EXPLORE_INTERACT', {})
        })
        await new Promise(function(r) { setTimeout(r, 500) })
        var dialogue = await page.evaluate(function() {
            var x0 = window.store.state.explore.x
            window.exploreInput.right = true
            window.exploreSystem.update(window.store.state, 0.1)
            window.exploreInput.right = false
            return {
                mode: window.store.state.app.gameMode,
                line: window.store.state.explore.dialogueLine,
                beats: (window.store.state.explore.dialogueBeats || []).length,
                beat: window.store.state.explore.dialogueBeatIndex,
                frozen: window.store.state.explore.x === x0
            }
        })
        console.log('dialogue:', JSON.stringify(dialogue))
        await page.screenshot({ path: path.join(__dirname, 'shot-5b-talk.png') })
        // Advance through full script (Next… Bye)
        await page.evaluate(function() {
            var beats = window.store.state.explore.dialogueBeats || []
            for (var i = 0; i < beats.length; i++) {
                window.store.state.app.lastConfirmAt = 0
                window.store.dispatch('EXPLORE_INTERACT', {})
            }
        })
        await new Promise(function(r) { setTimeout(r, 300) })
        var afterTalk = await page.evaluate(function() {
            window.exploreSystem.update(window.store.state, 0.016)
            return {
                mode: window.store.state.app.gameMode,
                cooling: Object.keys(window.store.state.explore.coolDowns || {}).length > 0,
                nearId: window.store.state.explore.nearId
            }
        })
        console.log('after dialogue close:', JSON.stringify(afterTalk))

        // Collect a pickup → study card overlay should appear over 3D
        await page.evaluate(function() {
            var p = window.config.campus.pickups[0]
            window.store.state.explore.x = p.x
            window.store.state.explore.y = p.y + 30
            window.store.state.explore.coolDowns = {}
            window.store.state.app.lastConfirmAt = 0
            window.store.state.app.gameMode = 'EXPLORE'
            window.exploreSystem.update(window.store.state, 0.016)
            window.store.dispatch('EXPLORE_INTERACT', {})
        })
        await new Promise(function(r) { setTimeout(r, 1200) })
        var study = await page.evaluate(function() {
            return {
                overlay: !!document.querySelector('#inspect-overlay'),
                mode: window.store.state.app.gameMode,
                threeStillOn:
                    !!(window.exploreThree && window.exploreThree.isActive()),
                canvasAttached: !!document.querySelector('.explore-three-canvas')
            }
        })
        console.log('study card:', JSON.stringify(study))
        await page.screenshot({ path: path.join(__dirname, 'shot-6-study.png') })
        await page.evaluate(function() {
            window.store.dispatch('EXPLORE_CLOSE_INSPECT', {})
        })
        await new Promise(function(r) { setTimeout(r, 400) })

        // Teleport to a mission door and interact (tests quest handoff)
        var mission = await page.evaluate(function() {
            var door = null
            for (var i = 0; i < window.config.campus.doors.length; i++) {
                if (window.config.campus.doors[i].kind === 'mission') {
                    door = window.config.campus.doors[i]
                    break
                }
            }
            window.store.state.explore.x = door.x + door.w / 2
            window.store.state.explore.y = door.y + door.h / 2
            window.store.dispatch('EXPLORE_INTERACT', {})
            return door.label
        })
        await new Promise(function(r) { setTimeout(r, 2000) })
        var afterDoor = await page.evaluate(function() {
            return {
                screen: window.store.state.app.screen,
                scenario: window.store.state.story.scenarioId
            }
        })
        console.log('mission door "' + mission + '" →', JSON.stringify(afterDoor))
        await page.screenshot({ path: path.join(__dirname, 'shot-4-mission.png') })
    }

    console.log('--- console/page errors (' + errors.length + ') ---')
    errors.slice(0, 30).forEach(function(e) {
        console.log(e)
    })

    await browser.close()
    server.close()
}

main().catch(function(err) {
    console.error('SMOKE FAIL:', err)
    process.exit(1)
})
