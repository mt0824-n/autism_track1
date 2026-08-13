/**
 * Copy src/ → public/ for static HTTPS hosting,
 * and vendor Three.js ES module for exploreThree.
 */
var fs = require('fs')
var path = require('path')

var root = path.join(__dirname, '..')
var src = path.join(root, 'src')
var out = path.join(root, 'public')
var threeSrc = path.join(
    root,
    'node_modules',
    'three',
    'build',
    'three.module.min.js'
)
var gltfLoaderSrc = path.join(
    root,
    'node_modules',
    'three',
    'examples',
    'jsm',
    'loaders',
    'GLTFLoader.js'
)
var bufferGeomUtilsSrc = path.join(
    root,
    'node_modules',
    'three',
    'examples',
    'jsm',
    'utils',
    'BufferGeometryUtils.js'
)

function rmDir(dir) {
    if (!fs.existsSync(dir)) return
    fs.rmSync(dir, { recursive: true, force: true })
}

function copyDir(from, to) {
    fs.mkdirSync(to, { recursive: true })
    var entries = fs.readdirSync(from, { withFileTypes: true })
    for (var i = 0; i < entries.length; i++) {
        var ent = entries[i]
        var fromPath = path.join(from, ent.name)
        var toPath = path.join(to, ent.name)
        if (ent.isDirectory()) copyDir(fromPath, toPath)
        else fs.copyFileSync(fromPath, toPath)
    }
}

if (!fs.existsSync(src)) {
    console.error('Missing src/ folder')
    process.exit(1)
}

rmDir(out)
copyDir(src, out)

var vendorDir = path.join(out, 'vendor')
fs.mkdirSync(vendorDir, { recursive: true })
if (fs.existsSync(threeSrc)) {
    fs.copyFileSync(threeSrc, path.join(vendorDir, 'three.module.min.js'))
    console.log('Vendored three.module.min.js → public/vendor/')
} else {
    console.warn(
        'WARNING: three not installed (npm install). 3D explore will fall back to SVG.'
    )
}
if (fs.existsSync(gltfLoaderSrc)) {
    var loadersDir = path.join(vendorDir, 'loaders')
    var utilsDir = path.join(vendorDir, 'utils')
    fs.mkdirSync(loadersDir, { recursive: true })
    fs.mkdirSync(utilsDir, { recursive: true })
    fs.copyFileSync(gltfLoaderSrc, path.join(loadersDir, 'GLTFLoader.js'))
    if (fs.existsSync(bufferGeomUtilsSrc)) {
        fs.copyFileSync(
            bufferGeomUtilsSrc,
            path.join(utilsDir, 'BufferGeometryUtils.js')
        )
    }
    console.log('Vendored GLTFLoader (+ BufferGeometryUtils) → public/vendor/')
} else {
    console.warn('WARNING: GLTFLoader not found — GLB buildings disabled.')
}

console.log('Built static site → public/ (from src/)')
