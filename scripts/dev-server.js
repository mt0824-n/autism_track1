/**
 * Tiny static server for public/ — no npx, no network fetch.
 * Usage: node scripts/dev-server.js [port]
 */
var http = require('http')
var fs = require('fs')
var path = require('path')

var root = path.join(__dirname, '..', 'public')
var port = parseInt(process.argv[2] || process.env.PORT || '3000', 10)

var TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.map': 'application/json'
}

function safeJoin(base, reqPath) {
    var decoded = decodeURIComponent((reqPath || '/').split('?')[0])
    var cleaned = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '')
    var full = path.join(base, cleaned)
    if (!full.startsWith(base)) return null
    return full
}

function send(res, code, body, type) {
    res.writeHead(code, {
        'Content-Type': type || 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store'
    })
    res.end(body)
}

if (!fs.existsSync(root)) {
    console.error('Missing public/. Run: npm run build')
    process.exit(1)
}

var server = http.createServer(function(req, res) {
    var filePath = safeJoin(root, req.url === '/' ? '/index.html' : req.url)
    if (!filePath) {
        send(res, 403, 'Forbidden')
        return
    }

    fs.stat(filePath, function(err, st) {
        if (!err && st.isDirectory()) {
            filePath = path.join(filePath, 'index.html')
        }
        fs.readFile(filePath, function(readErr, data) {
            if (readErr) {
                send(res, 404, 'Not found: ' + req.url)
                return
            }
            var ext = path.extname(filePath).toLowerCase()
            send(res, 200, data, TYPES[ext] || 'application/octet-stream')
        })
    })
})

server.listen(port, '127.0.0.1', function() {
    console.log('StoryPath → http://127.0.0.1:' + port + '/')
    console.log('(serving public/ — Ctrl+C to stop)')
})
