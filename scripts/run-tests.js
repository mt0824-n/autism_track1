/**
 * Headless test runner: serves the repo root and opens tests/index.html
 * in Chrome/Edge, printing the TestRunner summary. Run: node scripts/run-tests.js
 */
var http = require('http')
var fs = require('fs')
var path = require('path')
var puppeteer = require('puppeteer-core')

var ROOT = path.join(__dirname, '..')
var PORT = 3112

var MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css'
}

var server = http.createServer(function(req, res) {
    var urlPath = decodeURIComponent(req.url.split('?')[0])
    var file = path.join(ROOT, urlPath)
    fs.readFile(file, function(err, data) {
        if (err) {
            res.writeHead(404)
            res.end('not found')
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
        args: ['--no-sandbox']
    })
    var page = await browser.newPage()
    await page.goto('http://localhost:' + PORT + '/tests/index.html', {
        waitUntil: 'networkidle0'
    })
    await new Promise(function(r) { setTimeout(r, 800) })
    var out = await page.evaluate(function() {
        var passed = 0
        var failed = []
        for (var i = 0; i < window.TestRunner.results.length; i++) {
            var r = window.TestRunner.results[i]
            if (r.pass) passed++
            else failed.push(r.message)
        }
        return { passed: passed, failed: failed }
    })
    console.log(out.passed + ' passed, ' + out.failed.length + ' failed')
    out.failed.forEach(function(m) {
        console.log('FAIL: ' + m)
    })
    await browser.close()
    server.close()
    process.exit(out.failed.length ? 1 : 0)
}

main().catch(function(err) {
    console.error('TEST RUN FAIL:', err)
    process.exit(1)
})
