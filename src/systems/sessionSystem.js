;(function() {
    'use strict'

    var STORAGE_KEY = 'storypath.sessions.v1'

    function readStorage() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY)
            if (!raw) return []
            var data = JSON.parse(raw)
            return Array.isArray(data) ? data : []
        } catch (e) {
            return []
        }
    }

    function writeStorage(sessions) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
        } catch (e) {
            // Ignore quota / private mode failures
        }
    }

    var sessionSystem = {
        init: function(store) {
            store.state.session = {
                current: null,
                saved: readStorage()
            }

            store.register('SESSION_START', function(state, payload) {
                state.session.current = {
                    id: 's_' + state.seed + '_' + state.session.saved.length,
                    scenarioId: payload.scenarioId,
                    scenarioTitle: payload.scenarioTitle,
                    goal: payload.goal,
                    startedTick: store.currentTick,
                    endedTick: null,
                    choices: [],
                    pathKinds: [],
                    completed: false
                }
            }, 'session')

            store.register('SESSION_RECORD_CHOICE', function(state, payload) {
                if (!state.session.current) return
                state.session.current.choices.push({
                    tick: store.currentTick,
                    nodeId: payload.nodeId,
                    optionId: payload.optionId,
                    label: payload.label,
                    kind: payload.kind
                })
                state.session.current.pathKinds.push(payload.kind)
            }, 'session')

            store.register('SESSION_COMPLETE', function(state) {
                if (!state.session.current) return
                state.session.current.endedTick = store.currentTick
                state.session.current.completed = true
                state.session.saved.unshift(state.session.current)
                if (state.session.saved.length > 50) {
                    state.session.saved = state.session.saved.slice(0, 50)
                }
                writeStorage(state.session.saved)
                state.session.current = null
            }, 'session')

            store.register('SESSION_CLEAR', function(state) {
                state.session.saved = []
                state.session.current = null
                writeStorage([])
            }, 'session')
        },

        update: function() {},

        summarize: function(saved) {
            var byScenario = {}
            for (var i = 0; i < saved.length; i++) {
                var s = saved[i]
                if (!byScenario[s.scenarioId]) {
                    byScenario[s.scenarioId] = {
                        title: s.scenarioTitle,
                        plays: 0,
                        expected: 0,
                        alternative: 0,
                        completed: 0
                    }
                }
                var row = byScenario[s.scenarioId]
                row.plays += 1
                if (s.completed) row.completed += 1
                for (var k = 0; k < s.pathKinds.length; k++) {
                    if (s.pathKinds[k] === 'expected') row.expected += 1
                    if (s.pathKinds[k] === 'alternative') row.alternative += 1
                }
            }
            return byScenario
        }
    }

    window.sessionSystem = sessionSystem
})()
