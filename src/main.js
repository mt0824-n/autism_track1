// Entry point — seed, system init, game loop.
// This is the only file allowed to call Date.now().

;(function() {
    'use strict'

    function init() {
        var seed = Date.now()
        store.resetState(seed)

        appSystem.init(store)
        storySystem.init(store)
        sessionSystem.init(store)
        if (window.audioSystem) audioSystem.init(store)
        if (window.exploreSystem) exploreSystem.init(store)

        var appRoot = document.getElementById('app')
        renderApp.mount(appRoot)
        inputHandler.mount()
    }

    var FIXED_DT = 1 / 60
    var accumulator = 0
    var lastTime = 0

    function gameLoop(timestamp) {
        if (!lastTime) lastTime = timestamp
        var elapsed = Math.min((timestamp - lastTime) / 1000, 0.1)
        lastTime = timestamp
        accumulator += elapsed

        while (accumulator >= FIXED_DT) {
            store.tick()
            appSystem.update(store.state, FIXED_DT)
            storySystem.update(store.state, FIXED_DT)
            sessionSystem.update(store.state, FIXED_DT)
            if (window.audioSystem) audioSystem.update(store.state, FIXED_DT)
            if (window.exploreSystem) exploreSystem.update(store.state, FIXED_DT)
            accumulator -= FIXED_DT
        }

        render(store.state)
        requestAnimationFrame(gameLoop)
    }

    function render(state) {
        // Visual-only hook; DOM updates are subscription-driven in renderApp.
        renderApp.render(state)
    }

    init()
    requestAnimationFrame(gameLoop)
})()
