;(function() {
    'use strict'

    var DESCRIBE_FAMILY = {
        descriptive: true,
        perspective: true,
        affirmative: true
    }

    function validateStorySentences(sentences, options) {
        options = options || {}
        var minRating = options.minRating != null ? options.minRating : 4
        var maxAudienceCoaching = options.maxAudienceCoaching != null ? options.maxAudienceCoaching : 1
        var allowZeroCoaching = options.allowZeroCoaching !== false

        var issues = []
        var describeCount = 0
        var coachCount = 0

        for (var i = 0; i < sentences.length; i++) {
            var s = sentences[i]
            var type = s.type
            var text = (s.text || '').trim()
            var n = i + 1

            if (!text) {
                issues.push({ level: 'error', message: 'Sentence ' + n + ' is empty.' })
                continue
            }

            if (/\byou\b/i.test(text) && !/\byourself\b/i.test(text)) {
                issues.push({
                    level: 'error',
                    message: 'Sentence ' + n + ' uses second-person "you" (forbidden).'
                })
            }

            if (DESCRIBE_FAMILY[type]) {
                describeCount += 1
            } else if (type === 'coaching') {
                coachCount += 1
            } else {
                issues.push({
                    level: 'error',
                    message: 'Sentence ' + n + ' has unknown type "' + type + '".'
                })
            }
        }

        if (coachCount > maxAudienceCoaching) {
            issues.push({
                level: 'error',
                message: 'Too many coaching sentences (' + coachCount + '). Max ' + maxAudienceCoaching + ' per story path.'
            })
        }

        var denominator = coachCount === 0 ? (allowZeroCoaching ? 1 : 0) : coachCount
        var rating = denominator === 0 ? 0 : describeCount / denominator

        if (rating < minRating) {
            issues.push({
                level: 'error',
                message: 'Story Rating ' + rating.toFixed(2) + ' is below ' + minRating + '.'
            })
        }

        var hasError = false
        for (var j = 0; j < issues.length; j++) {
            if (issues[j].level === 'error') hasError = true
        }

        return {
            ok: !hasError,
            describeCount: describeCount,
            coachCount: coachCount,
            rating: rating,
            issues: issues
        }
    }

    function collectPathSentences(scenario, choiceTrail) {
        var out = []
        if (scenario.title) {
            out.push({ type: 'descriptive', text: scenario.title, role: 'title' })
        }

        function walk(nodeId, trailIndex) {
            var node = scenario.nodes[nodeId]
            if (!node) return

            if (node.sentences) {
                for (var i = 0; i < node.sentences.length; i++) {
                    out.push(node.sentences[i])
                }
            }

            if (node.choice) {
                if (node.choice.prompt) {
                    out.push({
                        type: 'coaching',
                        text: node.choice.prompt,
                        role: 'decision-prompt'
                    })
                }
                var picked = choiceTrail[trailIndex]
                var option = null
                for (var k = 0; k < node.choice.options.length; k++) {
                    if (node.choice.options[k].id === picked) {
                        option = node.choice.options[k]
                        break
                    }
                }
                if (option) walk(option.next, trailIndex + 1)
                return
            }

            if (node.next) walk(node.next, trailIndex)
        }

        walk(scenario.start, 0)
        return out
    }

    function validateScenarioPaths(scenario) {
        var reports = []

        function dfs(nodeId, trail) {
            var node = scenario.nodes[nodeId]
            if (!node) return

            if (node.choice) {
                for (var i = 0; i < node.choice.options.length; i++) {
                    var opt = node.choice.options[i]
                    dfs(opt.next, trail.concat([opt.id]))
                }
                return
            }

            if (node.next) {
                dfs(node.next, trail)
                return
            }

            var sentences = collectPathSentences(scenario, trail)
            var result = validateStorySentences(sentences)
            reports.push({
                trail: trail.slice(),
                ok: result.ok,
                describeCount: result.describeCount,
                coachCount: result.coachCount,
                rating: result.rating,
                issues: result.issues,
                sentences: sentences
            })
        }

        dfs(scenario.start, [])
        return reports
    }

    function typeLabel(type) {
        var map = {
            descriptive: 'Descriptive',
            perspective: 'Perspective',
            coaching: 'Coaching',
            affirmative: 'Affirmative'
        }
        return map[type] || type
    }

    window.rulesLib = {
        validateStorySentences: validateStorySentences,
        collectPathSentences: collectPathSentences,
        validateScenarioPaths: validateScenarioPaths,
        typeLabel: typeLabel
    }
})()
