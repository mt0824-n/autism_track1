/**
 * Three.js campus view for Explore mode (HTTPS).
 * Gameplay still lives in exploreSystem + store; this is presentation only.
 * Modern look: ACES tone mapping, gradient sky, stylized low-poly world,
 * jointed characters with walk animation. Calm by design (ART_BIBLE.md).
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

var api = {
    active: false,
    _raf: 0,
    _host: null,
    _renderer: null,
    _scene: null,
    _camera: null,
    _ground: null,
    _player: null,
    _pickups: {},
    _npcs: {},
    _doors: {},
    _labels: [],
    _rings: [],
    _stations: [],
    _clouds: [],
    _stars: [],
    _hints: {},
    _proxBillboard: null,
    _focusRing: null,
    _walkPing: null,
    _lastWalkKey: '',
    _raycaster: null,
    _pointer: null,
    _clock: null,
    _reduced: false,
    _motionFull: false,
    _lastSurprise: 0,
    _lastPos: null,
    // Frozen camera pose during talk/study/rest (prevents E-to-talk view swing)
    _camLock: null,
    _lookScratch: null,
    _scheduleBoard: null,
    _scheduleSig: '',
    _animals: {},
    _features: {},
    _calm: false,
    _posScratch: { x: 0, y: 0 },
    _buildingRoots: {},
    _glbLoadToken: 0
}

// Deterministic scatter (architecture forbids Math.random)
function makePrng(seed) {
    var s = seed >>> 0
    return function() {
        s = (s * 1664525 + 1013904223) >>> 0
        return s / 4294967296
    }
}

function hex(c) {
    return new THREE.Color(c || '#88cc88')
}

function canvasFont(weight, sizePx) {
    var fam =
        window.i18n && window.i18n.isZh && window.i18n.isZh()
            ? '"Microsoft JhengHei","Noto Sans TC","PingFang TC",sans-serif'
            : '"Trebuchet MS", Verdana, sans-serif'
    return weight + ' ' + sizePx + 'px ' + fam
}

function t3(key, fallback) {
    return window.i18n && window.i18n.t ? window.i18n.t(key) : fallback
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
}

function makeLabel(text, color) {
    var canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    var ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, 256, 64)
    ctx.fillStyle = 'rgba(255,251,240,0.94)'
    ctx.strokeStyle = '#2A4A42'
    ctx.lineWidth = 5
    roundRect(ctx, 10, 12, 236, 40, 18)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = color || '#24564f'
    ctx.font = canvasFont('700', 21)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 128, 32)
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    var mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false
    })
    var spr = new THREE.Sprite(mat)
    spr.scale.set(72, 18, 1)
    spr.renderOrder = 20
    return spr
}

function makeStarSprite() {
    var canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    var ctx = canvas.getContext('2d')
    ctx.translate(64, 64)
    ctx.fillStyle = '#FFD86B'
    ctx.strokeStyle = '#B8860B'
    ctx.lineWidth = 5
    ctx.beginPath()
    for (var i = 0; i < 10; i++) {
        var r = i % 2 === 0 ? 52 : 22
        var a = (Math.PI / 5) * i - Math.PI / 2
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    var spr = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
    )
    spr.scale.set(30, 30, 1)
    spr.renderOrder = 19
    return spr
}

function makeGrassTexture() {
    var size = 256
    var canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    var ctx = canvas.getContext('2d')
    ctx.fillStyle = '#79c274'
    ctx.fillRect(0, 0, size, size)
    // Soft mowing stripes
    ctx.fillStyle = 'rgba(255,255,255,0.045)'
    for (var s = 0; s < size; s += 64) {
        ctx.fillRect(0, s, size, 32)
    }
    // Deterministic speckles
    var rnd = makePrng(20260809)
    for (var i = 0; i < 420; i++) {
        var x = rnd() * size
        var y = rnd() * size
        var light = rnd() > 0.5
        ctx.fillStyle = light
            ? 'rgba(210,240,180,' + (0.10 + rnd() * 0.12) + ')'
            : 'rgba(38,102,60,' + (0.08 + rnd() * 0.10) + ')'
        ctx.beginPath()
        ctx.ellipse(x, y, 1.4 + rnd() * 2.4, 1 + rnd() * 1.6, rnd() * 3.14, 0, 6.3)
        ctx.fill()
    }
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(9, 6)
    tex.anisotropy = 4
    return tex
}

function makeSky() {
    var geo = new THREE.SphereGeometry(2600, 24, 16)
    var mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
            topColor: { value: hex('#6fb7ee') },
            midColor: { value: hex('#aadcf7') },
            botColor: { value: hex('#fdf3dc') }
        },
        vertexShader:
            'varying vec3 vPos; void main(){ vPos = position; ' +
            'gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader:
            'uniform vec3 topColor; uniform vec3 midColor; uniform vec3 botColor; ' +
            'varying vec3 vPos; void main(){ float h = normalize(vPos).y; ' +
            'vec3 c = h > 0.25 ? mix(midColor, topColor, smoothstep(0.25, 0.9, h)) ' +
            ': mix(botColor, midColor, smoothstep(-0.05, 0.25, h)); ' +
            'gl_FragColor = vec4(c, 1.0); }'
    })
    var sky = new THREE.Mesh(geo, mat)
    sky.renderOrder = -10
    return sky
}

function makeCloud(rnd) {
    var g = new THREE.Group()
    var mat = new THREE.MeshStandardMaterial({
        color: hex('#ffffff'),
        roughness: 1,
        transparent: true,
        opacity: 0.92,
        flatShading: false
    })
    var puffs = 3 + Math.floor(rnd() * 3)
    for (var i = 0; i < puffs; i++) {
        var r = 26 + rnd() * 26
        var puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat)
        puff.position.set(i * 34 - puffs * 15, rnd() * 10, rnd() * 18 - 9)
        puff.scale.y = 0.6
        g.add(puff)
    }
    return g
}

function makeTree(kind, scale) {
    var g = new THREE.Group()
    var trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(4, 5.5, 22, 7),
        new THREE.MeshStandardMaterial({ color: hex('#8a6240'), roughness: 0.9 })
    )
    trunk.position.y = 11
    trunk.castShadow = true
    g.add(trunk)
    if (kind === 'pine') {
        var pineMat = new THREE.MeshStandardMaterial({
            color: hex('#4c9e5f'),
            roughness: 0.85,
            flatShading: true
        })
        for (var i = 0; i < 3; i++) {
            var cone = new THREE.Mesh(
                new THREE.ConeGeometry(24 - i * 6, 26, 8),
                pineMat
            )
            cone.position.y = 28 + i * 15
            cone.castShadow = true
            g.add(cone)
        }
    } else {
        var leafMat = new THREE.MeshStandardMaterial({
            color: hex(kind === 'mint' ? '#6cc482' : '#57ad63'),
            roughness: 0.85,
            flatShading: true
        })
        var top = new THREE.Mesh(new THREE.SphereGeometry(20, 9, 7), leafMat)
        top.position.y = 38
        top.castShadow = true
        g.add(top)
        var side = new THREE.Mesh(new THREE.SphereGeometry(13, 8, 6), leafMat)
        side.position.set(12, 30, 4)
        side.castShadow = true
        g.add(side)
        var side2 = new THREE.Mesh(new THREE.SphereGeometry(11, 8, 6), leafMat)
        side2.position.set(-11, 32, -5)
        side2.castShadow = true
        g.add(side2)
    }
    g.scale.setScalar(scale || 1)
    return g
}

function makeBush(scale) {
    var bush = new THREE.Mesh(
        new THREE.SphereGeometry(9, 8, 6),
        new THREE.MeshStandardMaterial({
            color: hex('#5fb36d'),
            roughness: 0.9,
            flatShading: true
        })
    )
    bush.scale.set(scale, scale * 0.7, scale)
    bush.position.y = 5 * scale
    bush.castShadow = true
    return bush
}

function makeLamp() {
    var g = new THREE.Group()
    var pole = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2, 44, 6),
        new THREE.MeshStandardMaterial({ color: hex('#3c5a52'), roughness: 0.6 })
    )
    pole.position.y = 22
    pole.castShadow = true
    g.add(pole)
    var bulb = new THREE.Mesh(
        new THREE.SphereGeometry(4.4, 10, 8),
        new THREE.MeshStandardMaterial({
            color: hex('#fff3c4'),
            emissive: hex('#ffdf8e'),
            emissiveIntensity: 0.85,
            roughness: 0.4
        })
    )
    bulb.position.y = 46
    g.add(bulb)
    return g
}

function makeBench() {
    var g = new THREE.Group()
    var wood = new THREE.MeshStandardMaterial({ color: hex('#b07f4f'), roughness: 0.85 })
    var seat = new THREE.Mesh(new THREE.BoxGeometry(34, 3, 12), wood)
    seat.position.y = 10
    seat.castShadow = true
    g.add(seat)
    var back = new THREE.Mesh(new THREE.BoxGeometry(34, 10, 2.4), wood)
    back.position.set(0, 17, -5)
    back.castShadow = true
    g.add(back)
    var legMat = new THREE.MeshStandardMaterial({ color: hex('#4d4d55'), roughness: 0.6 })
    var l1 = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 10), legMat)
    l1.position.set(-13, 5, 0)
    g.add(l1)
    var l2 = l1.clone()
    l2.position.x = 13
    g.add(l2)
    return g
}

/**
 * Jointed low-poly person with a friendly face.
 * opts: { body, accent, hair, skin, hat, glasses, longHair }
 */
function makePerson(opts) {
    opts = opts || {}
    var g = new THREE.Group()
    var skin = new THREE.MeshStandardMaterial({
        color: hex(opts.skin || '#f2c79b'),
        roughness: 0.65
    })
    var bodyMat = new THREE.MeshStandardMaterial({
        color: hex(opts.body || '#3D7C74'),
        roughness: 0.6
    })
    var accentMat = new THREE.MeshStandardMaterial({
        color: hex(opts.accent || '#F59E0B'),
        roughness: 0.55
    })
    var hairMat = new THREE.MeshStandardMaterial({
        color: hex(opts.hair || '#5b4232'),
        roughness: 0.8
    })

    // Legs (pivot at hip so they swing)
    function leg(x) {
        var pivot = new THREE.Group()
        pivot.position.set(x, 20, 0)
        var mesh = new THREE.Mesh(new THREE.CapsuleGeometry(3.6, 11, 4, 8), accentMat)
        mesh.position.y = -9
        mesh.castShadow = true
        pivot.add(mesh)
        var shoe = new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 10), hairMat)
        shoe.position.set(0, -17.4, 1.6)
        shoe.castShadow = true
        pivot.add(shoe)
        return pivot
    }
    var legL = leg(-5.4)
    var legR = leg(5.4)
    g.add(legL)
    g.add(legR)

    // Torso
    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(9.4, 13, 4, 10), bodyMat)
    torso.position.y = 31
    torso.castShadow = true
    g.add(torso)

    // Arms (pivot at shoulder)
    function arm(x) {
        var pivot = new THREE.Group()
        pivot.position.set(x, 38, 0)
        var mesh = new THREE.Mesh(new THREE.CapsuleGeometry(2.9, 11, 4, 8), bodyMat)
        mesh.position.y = -8
        mesh.castShadow = true
        pivot.add(mesh)
        var hand = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 6), skin)
        hand.position.y = -15.5
        pivot.add(hand)
        return pivot
    }
    var armL = arm(-12)
    var armR = arm(12)
    g.add(armL)
    g.add(armR)

    // Head + friendly face
    var head = new THREE.Group()
    head.position.y = 53
    var skull = new THREE.Mesh(new THREE.SphereGeometry(10.5, 14, 12), skin)
    skull.castShadow = true
    head.add(skull)
    var eyeMat = new THREE.MeshStandardMaterial({ color: hex('#2b2b33'), roughness: 0.3 })
    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(1.5, 6, 6), eyeMat)
    eyeL.position.set(-3.6, 1.4, 9.2)
    head.add(eyeL)
    var eyeR = eyeL.clone()
    eyeR.position.x = 3.6
    head.add(eyeR)
    var blushMat = new THREE.MeshStandardMaterial({
        color: hex('#f5a08c'),
        roughness: 1,
        transparent: true,
        opacity: 0.55
    })
    var blushL = new THREE.Mesh(new THREE.SphereGeometry(1.7, 6, 6), blushMat)
    blushL.position.set(-6.4, -1.6, 8.2)
    blushL.scale.z = 0.4
    head.add(blushL)
    var blushR = blushL.clone()
    blushR.position.x = 6.4
    head.add(blushR)
    var smile = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.7, 6, 12, Math.PI),
        eyeMat
    )
    smile.position.set(0, -2.6, 9.4)
    smile.rotation.z = Math.PI
    head.add(smile)

    // Hair cap
    var hair = new THREE.Mesh(
        new THREE.SphereGeometry(10.9, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        hairMat
    )
    hair.position.y = 2.2
    head.add(hair)
    if (opts.longHair) {
        var back = new THREE.Mesh(new THREE.SphereGeometry(8.4, 10, 8), hairMat)
        back.position.set(0, -4, -6.4)
        back.scale.set(1, 1.35, 0.75)
        head.add(back)
    }
    if (opts.hat) {
        var capTop = new THREE.Mesh(
            new THREE.SphereGeometry(10.8, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.42),
            accentMat
        )
        capTop.position.y = 3.4
        head.add(capTop)
        var brim = new THREE.Mesh(new THREE.BoxGeometry(13, 1.6, 8), accentMat)
        brim.position.set(0, 4.4, 10)
        head.add(brim)
    }
    if (opts.glasses) {
        var glassMat = new THREE.MeshStandardMaterial({
            color: hex('#2A4A42'),
            roughness: 0.35
        })
        var rimL = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.5, 6, 14), glassMat)
        rimL.position.set(-3.6, 1.4, 9.6)
        head.add(rimL)
        var rimR = rimL.clone()
        rimR.position.x = 3.6
        head.add(rimR)
        var bridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 0.8), glassMat)
        bridge.position.set(0, 1.4, 9.8)
        head.add(bridge)
    }
    g.add(head)

    g.userData.limbs = { legL: legL, legR: legR, armL: armL, armR: armR, head: head }
    return g
}

function roleStyle(role, extra) {
    if (role === 'teacher')
        return { body: '#3D7C74', accent: '#e8b64c', hair: '#464e57' }
    if (role === 'friend')
        return { body: '#4aa8e0', accent: '#f0995a', hair: '#c96f28', skin: '#f6d0a9' }
    if (role === 'peer')
        return { body: '#e77a90', accent: '#8a63d2', hair: '#6d4fc4', longHair: true }
    if (role === 'librarian')
        return {
            body: '#8f7ae0',
            accent: '#c9b78a',
            hair: '#6b4a2f',
            glasses: true,
            longHair: true
        }
    if (role === 'coach')
        return { body: '#4d9e58', accent: '#e8b64c', hair: '#8a5a34', hat: true }
    if (role === 'player')
        return {
            body: (extra && extra.shirt) || '#EA580C',
            accent: '#FDE68A',
            hair: '#5B3A29'
        }
    if (role === 'vendor')
        return {
            body: (extra && extra.shirt) || '#DC2626',
            accent: '#1D4ED8',
            hair: '#4a3524',
            hat: true
        }
    return { body: '#4f7dd9', accent: '#e0d3ae', hair: '#3f3f46' }
}

function flatMat(color, roughness) {
    return new THREE.MeshStandardMaterial({
        color: hex(color),
        roughness: roughness != null ? roughness : 0.88,
        flatShading: true
    })
}

function addFrontDoor(g, cx, frontZ, w, h) {
    var door = new THREE.Mesh(
        new THREE.BoxGeometry(w || 28, h || 40, 3),
        flatMat('#b07f4f', 0.75)
    )
    door.position.set(cx, (h || 40) / 2 + 2, frontZ)
    door.castShadow = true
    g.add(door)
}

function addWindowRow(g, b, frontZ, count, winH, winW, yOff) {
    var winMat = flatMat('#8FB9C9', 0.28)
    winMat.metalness = 0.2
    winMat.emissive = hex('#6F9EAE')
    winMat.emissiveIntensity = 0.06
    var frameMat = flatMat('#D8D2C5', 0.72)
    var n = count || Math.max(2, Math.floor(b.w / 100))
    for (var i = 0; i < n; i++) {
        var wx = b.x + (b.w / (n + 1)) * (i + 1)
        var fh = winH || 28
        var fw = winW || 22
        var frame = new THREE.Mesh(new THREE.BoxGeometry(fw + 4, fh + 4, 2), frameMat)
        frame.position.set(wx, (yOff || 48), frontZ)
        g.add(frame)
        var win = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 2.4), winMat)
        win.position.set(wx, (yOff || 48), frontZ + 0.4)
        g.add(win)
    }
}

function makeBuildingSign(text, width, height, boardColor, textColor) {
    var sign = new THREE.Group()
    var board = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 3),
        flatMat(boardColor || '#E8E1D2', 0.78)
    )
    board.castShadow = true
    sign.add(board)

    var canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    var ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = textColor || '#263B35'
    ctx.font = canvasFont('700', 54)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, canvas.width / 2, canvas.height / 2)
    var texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    var face = new THREE.Mesh(
        new THREE.PlaneGeometry(width * 0.9, height * 0.72),
        new THREE.MeshStandardMaterial({
            map: texture,
            transparent: true,
            roughness: 0.72
        })
    )
    face.position.z = 1.6
    sign.add(face)
    return sign
}

function makeGableRoof(width, depth, rise, color) {
    var w = width / 2
    var d = depth / 2
    var points = new Float32Array([
        -w, 0, -d, w, 0, -d, 0, rise, -d,
        -w, 0, d, w, 0, d, 0, rise, d,
        -w, 0, -d, 0, rise, -d, -w, 0, d,
        0, rise, -d, 0, rise, d, -w, 0, d,
        0, rise, -d, w, 0, -d, 0, rise, d,
        w, 0, -d, w, 0, d, 0, rise, d,
        -w, 0, -d, -w, 0, d, w, 0, -d,
        w, 0, -d, -w, 0, d, w, 0, d
    ])
    var geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
    geometry.computeVertexNormals()
    var roof = new THREE.Mesh(geometry, flatMat(color, 0.86))
    roof.castShadow = true
    roof.receiveShadow = true
    return roof
}

function makeHallBuilding(b) {
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var h = 110
    var wallMat = flatMat(b.fill || '#FFF8EC', 0.82)
    var roofCol = b.roof || b.accent || '#5B21B6'

    var body = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.h), wallMat)
    body.position.set(cx, h / 2, cz)
    body.castShadow = true
    body.receiveShadow = true
    g.add(body)

    var base = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 8, 12, b.h + 8),
        flatMat('#8A8174', 0.9)
    )
    base.position.set(cx, 6, cz)
    g.add(base)

    var roofMat = flatMat(roofCol, 0.72)
    var roof = new THREE.Mesh(new THREE.BoxGeometry(b.w + 22, 12, b.h + 22), roofMat)
    roof.position.set(cx, h + 6, cz)
    roof.castShadow = true
    g.add(roof)

    // Stone columns across the civic entrance
    var frontZ = b.y + b.h + 2
    var colMat = flatMat('#D8D2C5', 0.84)
    var colCount = 5
    for (var ci = 0; ci < colCount; ci++) {
        var colX = b.x + (b.w / (colCount + 1)) * (ci + 1)
        var col = new THREE.Mesh(new THREE.BoxGeometry(10, 62, 10), colMat)
        col.position.set(colX, 31, frontZ)
        col.castShadow = true
        g.add(col)
    }

    // Clock tower + bell
    var tower = new THREE.Mesh(new THREE.BoxGeometry(48, 36, 48), wallMat)
    tower.position.set(cx, h + 30, cz)
    tower.castShadow = true
    g.add(tower)
    var towerRoof = new THREE.Mesh(new THREE.ConeGeometry(34, 28, 4), flatMat(roofCol, 0.7))
    towerRoof.position.set(cx, h + 62, cz)
    towerRoof.rotation.y = Math.PI / 4
    towerRoof.castShadow = true
    g.add(towerRoof)
    var clock = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 10, 3, 16),
        flatMat('#FFE08A', 0.5)
    )
    clock.rotation.x = Math.PI / 2
    clock.position.set(cx, h + 48, frontZ - 8)
    g.add(clock)
    var bell = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), flatMat('#FDE68A', 0.55))
    bell.position.set(cx, h + 78, cz)
    g.add(bell)

    // Wide front steps
    for (var si = 0; si < 3; si++) {
        var step = new THREE.Mesh(
            new THREE.BoxGeometry(b.w * 0.55 + si * 18, 5, 14),
            flatMat('#e8dfd0', 0.9)
        )
        step.position.set(cx, 2.5 + si * 5, frontZ + 10 + si * 12)
        step.receiveShadow = true
        g.add(step)
    }

    // Banner flags
    var flagColors = ['#F87171', '#60A5FA', '#FDE68A']
    for (var fi = 0; fi < 3; fi++) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 38, 6), flatMat('#4b5563', 0.6))
        var fx = b.x + 40 + fi * (b.w - 80) / 2
        pole.position.set(fx, 19, frontZ + 6)
        g.add(pole)
        var flag = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 1.5), flatMat(flagColors[fi], 0.75))
        flag.position.set(fx + 8, 30, frontZ + 6)
        g.add(flag)
    }

    addWindowRow(g, b, frontZ, 4, 32, 24, 72)
    addFrontDoor(g, cx, frontZ, 32, 44)
    var hallSign = makeBuildingSign(t3('signHall', 'MAIN HALL'), 120, 24, '#D8D2C5', '#34413D')
    hallSign.position.set(cx, 99, frontZ + 4)
    g.add(hallSign)
    return g
}

function makeLibraryBuilding(b) {
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var h = 88
    var wallMat = flatMat(b.fill || '#FFFBEB', 0.82)
    var roofCol = b.roof || b.accent || '#1D4ED8'

    var body = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.h), wallMat)
    body.position.set(cx, h / 2, cz)
    body.castShadow = true
    body.receiveShadow = true
    g.add(body)

    var roof = makeGableRoof(b.w + 18, b.h + 18, 32, roofCol)
    roof.position.set(cx, h, cz)
    g.add(roof)

    var frontZ = b.y + b.h + 1.5
    // Tall arched windows (stacked rectangles + arch cap)
    var winMat = flatMat('#bfe3f5', 0.2)
    var archCount = 3
    for (var wi = 0; wi < archCount; wi++) {
        var wx = b.x + (b.w / (archCount + 1)) * (wi + 1)
        var pane = new THREE.Mesh(new THREE.BoxGeometry(28, 52, 2.5), winMat)
        pane.position.set(wx, 52, frontZ)
        g.add(pane)
        var arch = new THREE.Mesh(new THREE.SphereGeometry(14, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), winMat)
        arch.position.set(wx, 78, frontZ)
        g.add(arch)
        var frame = new THREE.Mesh(new THREE.BoxGeometry(32, 58, 2), flatMat('#D8D2C5', 0.72))
        frame.position.set(wx, 50, frontZ - 0.2)
        g.add(frame)
    }

    addFrontDoor(g, cx, frontZ, 30, 42)
    var librarySign = makeBuildingSign(t3('signLibrary', 'LIBRARY'), 104, 24, '#E8E1D2', '#263B35')
    librarySign.position.set(cx, 84, frontZ + 4)
    g.add(librarySign)

    var libraryCanopy = new THREE.Mesh(
        new THREE.BoxGeometry(78, 5, 24),
        flatMat('#4E5968', 0.82)
    )
    libraryCanopy.position.set(cx, 48, frontZ + 11)
    libraryCanopy.castShadow = true
    g.add(libraryCanopy)

    // Stone owl statue
    var owl = new THREE.Group()
    var owlBody = new THREE.Mesh(new THREE.BoxGeometry(14, 18, 12), flatMat('#9ca3af', 0.92))
    owlBody.position.y = 9
    owl.add(owlBody)
    var owlHead = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 14), flatMat('#a8b0ba', 0.9))
    owlHead.position.y = 24
    owl.add(owlHead)
    var eyeL = new THREE.Mesh(new THREE.SphereGeometry(2.5, 6, 6), flatMat('#1f2937', 0.4))
    eyeL.position.set(-4, 26, 7)
    owl.add(eyeL)
    var eyeR = eyeL.clone()
    eyeR.position.x = 4
    owl.add(eyeR)
    owl.position.set(cx + b.w * 0.32, 0, frontZ + 22)
    g.add(owl)

    return g
}

function makeCafeBuilding(b) {
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var h = 82
    var wallMat = flatMat(b.fill || '#FFF7ED', 0.82)
    var roofCol = b.roof || b.accent || '#D97706'

    var body = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.h), wallMat)
    body.position.set(cx, h / 2, cz)
    body.castShadow = true
    body.receiveShadow = true
    g.add(body)

    var roof = makeGableRoof(b.w + 18, b.h + 18, 24, roofCol)
    roof.position.set(cx, h, cz)
    g.add(roof)
    var awning = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 24, 4, 22),
        flatMat('#7C3F25', 0.82)
    )
    awning.position.set(cx, 38, b.y + b.h + 14)
    g.add(awning)

    var frontZ = b.y + b.h + 1.5
    addWindowRow(g, b, frontZ, 4, 34, 28, 50)
    var cafeSign = makeBuildingSign(t3('signCafeteria', 'CAFETERIA'), 116, 24, '#E8E1D2', '#4A3327')
    cafeSign.position.set(cx, 76, frontZ + 4)
    g.add(cafeSign)

    // Patio umbrellas
    var umbrellaSpots = [
        { x: cx - 50, z: frontZ + 36 },
        { x: cx + 40, z: frontZ + 42 },
        { x: cx, z: frontZ + 50 }
    ]
    var umbrellaColors = ['#F87171', '#34D399', '#60A5FA']
    for (var ui = 0; ui < umbrellaSpots.length; ui++) {
        var um = new THREE.Group()
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 34, 6), flatMat('#6b7280', 0.65))
        pole.position.y = 17
        um.add(pole)
        var canopy = new THREE.Mesh(
            new THREE.ConeGeometry(18, 8, 8),
            flatMat(umbrellaColors[ui % 3], 0.78)
        )
        canopy.position.y = 36
        um.add(canopy)
        var table = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 2, 8), flatMat('#b07f4f', 0.85))
        table.position.y = 12
        um.add(table)
        um.position.set(umbrellaSpots[ui].x, 0, umbrellaSpots[ui].z)
        g.add(um)
    }

    addFrontDoor(g, cx, frontZ, 30, 40)

    // Food-truck side window (west face)
    var sideX = b.x - 1.5
    var truck = new THREE.Mesh(new THREE.BoxGeometry(4, 28, 36), flatMat('#F59E0B', 0.75))
    truck.position.set(sideX, 14, cz)
    g.add(truck)
    var serveWin = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 20), flatMat('#fef3c7', 0.6))
    serveWin.position.set(sideX - 1, 18, cz)
    g.add(serveWin)

    return g
}

function makeClassBuilding(b) {
    var g = new THREE.Group()
    var roofCol = b.roof || b.accent || '#15803D'
    var wallMat = flatMat(b.fill || '#ECFDF5', 0.82)
    var blockW = Math.floor(b.w / 3) - 4
    var blockH = 72
    var numbers = ['101', '102', '103']

    for (var bi = 0; bi < 3; bi++) {
        var bx = b.x + 8 + bi * (blockW + 6)
        var bz = b.y + 12
        var bw = blockW
        var bh = b.h - 24
        var cx = bx + bw / 2
        var cz = bz + bh / 2

        var block = new THREE.Mesh(new THREE.BoxGeometry(bw, blockH, bh), wallMat)
        block.position.set(cx, blockH / 2, cz)
        block.castShadow = true
        block.receiveShadow = true
        g.add(block)

        var broof = new THREE.Mesh(
            new THREE.BoxGeometry(bw + 8, 8, bh + 8),
            flatMat(roofCol, 0.72)
        )
        broof.position.set(cx, blockH + 4, cz)
        broof.castShadow = true
        g.add(broof)

        // Classroom entrances face the central plaza (north edge).
        var frontZ = bz - 1.2
        addFrontDoor(g, cx, frontZ, 20, 34)

        // Door number plaque
        var num = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 1.5), flatMat('#ffffff', 0.7))
        num.position.set(cx, 42, frontZ + 2)
        g.add(num)
        var numCanvas = document.createElement('canvas')
        numCanvas.width = 64
        numCanvas.height = 32
        var nctx = numCanvas.getContext('2d')
        nctx.fillStyle = '#15803D'
        nctx.font = '700 22px sans-serif'
        nctx.textAlign = 'center'
        nctx.textBaseline = 'middle'
        nctx.fillText(numbers[bi] || String(101 + bi), 32, 16)
        var numTex = new THREE.CanvasTexture(numCanvas)
        numTex.colorSpace = THREE.SRGBColorSpace
        var numSign = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 6),
            new THREE.MeshStandardMaterial({ map: numTex, roughness: 0.8 })
        )
        numSign.position.set(cx, 42, frontZ - 2.5)
        numSign.rotation.y = Math.PI
        g.add(numSign)

        var win = new THREE.Mesh(new THREE.BoxGeometry(16, 18, 2), flatMat('#bfe3f5', 0.25))
        win.position.set(cx + bw * 0.28, 48, frontZ)
        g.add(win)
    }

    var classSign = makeBuildingSign(t3('signClassrooms', 'CLASSROOMS'), 126, 24, '#E8E1D2', '#2F4935')
    classSign.position.set(b.x + b.w / 2, 68, b.y - 4)
    classSign.rotation.y = Math.PI
    g.add(classSign)

    // Covered walkway links the three classroom doors.
    var walkwayRoof = new THREE.Mesh(
        new THREE.BoxGeometry(b.w - 18, 5, 24),
        flatMat('#4F6B50', 0.84)
    )
    walkwayRoof.position.set(b.x + b.w / 2, 52, b.y - 12)
    walkwayRoof.castShadow = true
    g.add(walkwayRoof)
    for (var pi = 0; pi < 4; pi++) {
        var post = new THREE.Mesh(
            new THREE.BoxGeometry(5, 50, 5),
            flatMat('#D8D2C5', 0.86)
        )
        post.position.set(b.x + 24 + pi * ((b.w - 48) / 3), 25, b.y - 20)
        post.castShadow = true
        g.add(post)
    }

    return g
}

function makeGymBuilding(b) {
    // Outdoor basketball court (not a house GLB) — StoryPath calm gym yard
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var courtW = b.w * 0.88
    var courtD = b.h * 0.88

    var pad = new THREE.Mesh(
        new THREE.BoxGeometry(courtW + 36, 2.5, courtD + 36),
        flatMat('#8B8F91', 0.94)
    )
    pad.position.set(cx, 1.2, cz)
    pad.receiveShadow = true
    g.add(pad)

    var court = new THREE.Mesh(
        new THREE.BoxGeometry(courtW, 1.5, courtD),
        flatMat('#B65F3A', 0.9)
    )
    court.position.set(cx, 2.6, cz)
    court.receiveShadow = true
    g.add(court)

    var lineY = 3.5
    var lineMat = flatMat('#F4F1E8', 0.76)

    function lineBox(w, d, x, z) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), lineMat)
        m.position.set(x, lineY, z)
        g.add(m)
    }

    lineBox(courtW, 2.2, cx, cz - courtD / 2)
    lineBox(courtW, 2.2, cx, cz + courtD / 2)
    lineBox(2.2, courtD, cx - courtW / 2, cz)
    lineBox(2.2, courtD, cx + courtW / 2, cz)
    lineBox(2.2, courtD, cx, cz)

    var ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.min(courtW, courtD) * 0.12, 1.1, 6, 24),
        lineMat
    )
    ring.rotation.x = Math.PI / 2
    ring.position.set(cx, lineY, cz)
    g.add(ring)

    var keyW = courtW * 0.28
    var keyD = courtD * 0.22
    var paintMat = flatMat('#91422F', 0.88)
    var paint1 = new THREE.Mesh(new THREE.BoxGeometry(keyW, 0.5, keyD), paintMat)
    paint1.position.set(cx, lineY - 0.2, cz - courtD / 2 + keyD / 2 + 4)
    g.add(paint1)
    var paint2 = new THREE.Mesh(new THREE.BoxGeometry(keyW, 0.5, keyD), paintMat)
    paint2.position.set(cx, lineY - 0.2, cz + courtD / 2 - keyD / 2 - 4)
    g.add(paint2)

    function makeHoop(atZ, faceSign) {
        var hoop = new THREE.Group()
        var pole = new THREE.Mesh(
            new THREE.CylinderGeometry(2.2, 2.6, 52, 8),
            flatMat('#374151', 0.65)
        )
        pole.position.y = 26
        pole.castShadow = true
        hoop.add(pole)
        var arm = new THREE.Mesh(
            new THREE.BoxGeometry(4, 4, 18),
            flatMat('#4B5563', 0.7)
        )
        arm.position.set(0, 50, faceSign * 10)
        hoop.add(arm)
        var backboard = new THREE.Mesh(
            new THREE.BoxGeometry(28, 18, 2),
            flatMat('#D9E0E1', 0.5)
        )
        backboard.position.set(0, 52, faceSign * 18)
        backboard.castShadow = true
        hoop.add(backboard)
        var square = new THREE.Mesh(
            new THREE.BoxGeometry(10, 8, 2.2),
            flatMat('#4B5563', 0.58)
        )
        square.position.set(0, 48, faceSign * 18.2)
        hoop.add(square)
        var rim = new THREE.Mesh(
            new THREE.TorusGeometry(6, 0.9, 6, 16),
            flatMat('#F97316', 0.45)
        )
        rim.rotation.x = Math.PI / 2
        rim.position.set(0, 44, faceSign * 22)
        hoop.add(rim)
        var net = new THREE.Mesh(
            new THREE.CylinderGeometry(5.5, 3.5, 10, 8, 1, true),
            new THREE.MeshStandardMaterial({
                color: hex('#E8E5DD'),
                roughness: 0.9,
                transparent: true,
                opacity: 0.45,
                side: THREE.DoubleSide
            })
        )
        net.position.set(0, 38, faceSign * 22)
        hoop.add(net)
        hoop.position.set(cx, 0, atZ)
        g.add(hoop)
    }

    makeHoop(cz - courtD / 2 - 2, 1)
    makeHoop(cz + courtD / 2 + 2, -1)

    var shed = new THREE.Mesh(
        new THREE.BoxGeometry(48, 36, 36),
        flatMat(b.fill || '#FFF1F2', 0.82)
    )
    shed.position.set(b.x + 28, 18, b.y + 24)
    shed.castShadow = true
    g.add(shed)
    var shedRoof = new THREE.Mesh(
        new THREE.BoxGeometry(54, 6, 42),
        flatMat(b.roof || '#C2410C', 0.72)
    )
    shedRoof.position.set(b.x + 28, 38, b.y + 24)
    g.add(shedRoof)

    var gymSign = makeBuildingSign(t3('signBasketball', 'BASKETBALL COURT'), 126, 22, '#E8E1D2', '#263B35')
    gymSign.position.set(cx, 25, b.y + 5)
    gymSign.rotation.y = Math.PI
    g.add(gymSign)

    return g
}

function makeGoal(atX, atZ, faceSign) {
    var goal = new THREE.Group()
    var postMat = flatMat('#F8FAFC', 0.55)
    var netMat = new THREE.MeshStandardMaterial({
        color: hex('#E8E5DD'),
        roughness: 0.9,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    })
    var left = new THREE.Mesh(new THREE.BoxGeometry(3, 28, 3), postMat)
    left.position.set(faceSign * 10, 14, -16)
    goal.add(left)
    var right = left.clone()
    right.position.z = 16
    goal.add(right)
    var bar = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 35), postMat)
    bar.position.set(faceSign * 10, 28, 0)
    goal.add(bar)
    var net = new THREE.Mesh(new THREE.BoxGeometry(12, 24, 32), netMat)
    net.position.set(faceSign * 4, 12, 0)
    goal.add(net)
    goal.position.set(atX, 0, atZ)
    return goal
}

function makeFootballPitch(b) {
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var courtW = b.w * 0.92
    var courtD = b.h * 0.88

    var pad = new THREE.Mesh(
        new THREE.BoxGeometry(courtW + 28, 2.2, courtD + 28),
        flatMat('#6B8F6E', 0.94)
    )
    pad.position.set(cx, 1.1, cz)
    pad.receiveShadow = true
    g.add(pad)

    var pitch = new THREE.Mesh(
        new THREE.BoxGeometry(courtW, 1.4, courtD),
        flatMat('#3F8F4A', 0.9)
    )
    pitch.position.set(cx, 2.4, cz)
    pitch.receiveShadow = true
    g.add(pitch)

    var lineY = 3.3
    var lineMat = flatMat('#F4F1E8', 0.76)
    function lineBox(w, d, x, z) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), lineMat)
        m.position.set(x, lineY, z)
        g.add(m)
    }
    lineBox(courtW, 2, cx, cz - courtD / 2)
    lineBox(courtW, 2, cx, cz + courtD / 2)
    lineBox(2, courtD, cx - courtW / 2, cz)
    lineBox(2, courtD, cx + courtW / 2, cz)
    lineBox(2, courtD, cx, cz)
    var ring = new THREE.Mesh(
        new THREE.TorusGeometry(Math.min(courtW, courtD) * 0.1, 1, 6, 20),
        lineMat
    )
    ring.rotation.x = Math.PI / 2
    ring.position.set(cx, lineY, cz)
    g.add(ring)

    var faces =
        (window.config.campus && window.config.campus.footballGoals) || {
            westFaceSign: 1,
            eastFaceSign: -1
        }
    // faceSign > 0 offsets net/posts toward +X. West uses +1 so the net sits on the pitch.
    g.add(makeGoal(cx - courtW / 2 + 6, cz, faces.westFaceSign))
    g.add(makeGoal(cx + courtW / 2 - 6, cz, faces.eastFaceSign))

    var ball = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), flatMat('#F8FAFC', 0.55))
    ball.position.set(cx + 18, 7, cz + 10)
    ball.castShadow = true
    g.add(ball)
    var pent = new THREE.Mesh(new THREE.SphereGeometry(2.2, 6, 5), flatMat('#111827', 0.6))
    pent.position.set(cx + 18, 9, cz + 12)
    g.add(pent)

    var sign = makeBuildingSign(t3('signFootball', 'FOOTBALL PITCH'), 132, 22, '#E8E1D2', '#14532D')
    sign.position.set(cx, 22, b.y + 6)
    sign.rotation.y = Math.PI
    g.add(sign)
    return g
}

function makeVolleyballCourt(b) {
    var g = new THREE.Group()
    var cx = b.x + b.w / 2
    var cz = b.y + b.h / 2
    var courtW = b.w * 0.9
    var courtD = b.h * 0.86

    var pad = new THREE.Mesh(
        new THREE.BoxGeometry(courtW + 24, 2.2, courtD + 24),
        flatMat('#C4B07A', 0.94)
    )
    pad.position.set(cx, 1.1, cz)
    pad.receiveShadow = true
    g.add(pad)

    var court = new THREE.Mesh(
        new THREE.BoxGeometry(courtW, 1.4, courtD),
        flatMat('#E4C98A', 0.88)
    )
    court.position.set(cx, 2.4, cz)
    court.receiveShadow = true
    g.add(court)

    var lineY = 3.3
    var lineMat = flatMat('#FFF8EC', 0.7)
    function lineBox(w, d, x, z) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), lineMat)
        m.position.set(x, lineY, z)
        g.add(m)
    }
    lineBox(courtW, 2, cx, cz - courtD / 2)
    lineBox(courtW, 2, cx, cz + courtD / 2)
    lineBox(2, courtD, cx - courtW / 2, cz)
    lineBox(2, courtD, cx + courtW / 2, cz)
    lineBox(courtW, 2, cx, cz)

    var postMat = flatMat('#4B5563', 0.65)
    var p1 = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.2, 36, 8), postMat)
    p1.position.set(cx - courtW / 2 + 4, 18, cz)
    p1.castShadow = true
    g.add(p1)
    var p2 = p1.clone()
    p2.position.x = cx + courtW / 2 - 4
    g.add(p2)
    var net = new THREE.Mesh(
        new THREE.BoxGeometry(courtW - 12, 16, 1.2),
        new THREE.MeshStandardMaterial({
            color: hex('#E8E5DD'),
            roughness: 0.85,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide
        })
    )
    net.position.set(cx, 22, cz)
    g.add(net)

    var vball = new THREE.Mesh(new THREE.SphereGeometry(4.5, 10, 8), flatMat('#F8FAFC', 0.5))
    vball.position.set(cx + 16, 6.5, cz - 22)
    vball.castShadow = true
    g.add(vball)
    var panel = new THREE.Mesh(new THREE.SphereGeometry(2, 6, 5), flatMat('#F87171', 0.55))
    panel.position.set(cx + 17, 8, cz - 20)
    g.add(panel)

    var sign = makeBuildingSign(t3('signVolleyball', 'VOLLEYBALL COURT'), 148, 22, '#E8E1D2', '#713F12')
    sign.position.set(cx, 22, b.y + 6)
    sign.rotation.y = Math.PI
    g.add(sign)
    return g
}

function makeCampusFence(width, height) {
    var g = new THREE.Group()
    g.name = 'campusFence'
    var fence = (window.config.campus && window.config.campus.fence) || {}
    var inset = fence.inset != null ? fence.inset : 16
    var postH = fence.postH != null ? fence.postH : 32
    var postMat = flatMat('#365B45', 0.82)
    var postDark = flatMat('#2F4F3E', 0.88)
    var meshMat = new THREE.MeshStandardMaterial({
        color: hex('#7A9E7E'),
        roughness: 0.92,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    })
    var x0 = inset
    var z0 = inset
    var x1 = width - inset
    var z1 = height - inset
    var spacing = 72

    function addPost(x, z, dark) {
        var p = new THREE.Mesh(new THREE.BoxGeometry(3.2, postH, 3.2), dark ? postDark : postMat)
        p.position.set(x, postH / 2, z)
        p.castShadow = true
        g.add(p)
    }

    function addRail(mx, mz, w, d) {
        var rail = new THREE.Mesh(new THREE.BoxGeometry(w, postH * 0.55, d), meshMat)
        rail.position.set(mx, postH * 0.42, mz)
        g.add(rail)
    }

    function edge(ax, az, bx, bz, skipEnds) {
        var dx = bx - ax
        var dz = bz - az
        var len = Math.sqrt(dx * dx + dz * dz)
        var n = Math.max(2, Math.round(len / spacing))
        for (var i = 0; i <= n; i++) {
            if (skipEnds && (i === 0 || i === n)) continue
            var t = i / n
            addPost(ax + dx * t, az + dz * t, i === 0 || i === n)
        }
        var railW = Math.abs(dx) > Math.abs(dz) ? Math.max(4, len - 4) : 1.2
        var railD = Math.abs(dz) > Math.abs(dx) ? Math.max(4, len - 4) : 1.2
        addRail((ax + bx) / 2, (az + bz) / 2, railW, railD)
    }

    edge(x0, z0, x1, z0, false)
    edge(x0, z1, x1, z1, false)
    edge(x0, z0, x0, z1, true)
    edge(x1, z0, x1, z1, true)
    return g
}

function vanSideTexture() {
    var canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    var ctx = canvas.getContext('2d')
    ctx.fillStyle = '#F8FAFC'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#DC2626'
    ctx.fillRect(0, 0, 512, 28)
    ctx.fillStyle = '#1D4ED8'
    ctx.fillRect(0, 228, 512, 28)
    ctx.fillStyle = '#1E3A5F'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '700 72px sans-serif'
    ctx.fillText('雪糕', 256, 100)
    ctx.font = '700 36px sans-serif'
    ctx.fillText('ICE CREAM', 256, 168)
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.needsUpdate = true
    return tex
}

function makeSofteeVan() {
    var g = new THREE.Group()
    g.name = 'softeeVan'
    var spec = (window.config.campus && window.config.campus.softeeVan) || {}
    var scale = spec.scale || 1
    var bodyLen = 88
    var bodyW = 36
    var serveLen = bodyLen * 0.62
    var cabinLen = bodyLen * 0.32

    var chassis = new THREE.Mesh(
        new THREE.BoxGeometry(bodyLen * 0.92, 8, bodyW * 0.82),
        flatMat('#374151', 0.85)
    )
    chassis.position.y = 10
    g.add(chassis)

    var wheelMat = flatMat('#1F2937', 0.7)
    var wheelGeo = new THREE.CylinderGeometry(6, 6, 4, 10)
    var spots = [
        [-bodyLen * 0.32, 6, -bodyW * 0.42],
        [-bodyLen * 0.32, 6, bodyW * 0.42],
        [bodyLen * 0.28, 6, -bodyW * 0.42],
        [bodyLen * 0.28, 6, bodyW * 0.42]
    ]
    for (var wi = 0; wi < spots.length; wi++) {
        var wh = new THREE.Mesh(wheelGeo, wheelMat)
        wh.rotation.z = Math.PI / 2
        wh.position.set(spots[wi][0], spots[wi][1], spots[wi][2])
        g.add(wh)
    }

    var body = new THREE.Mesh(
        new THREE.BoxGeometry(serveLen, 28, bodyW * 0.92),
        flatMat('#F8FAFC', 0.72)
    )
    body.position.set(-bodyLen * 0.12, 24, 0)
    body.castShadow = true
    g.add(body)

    var cabin = new THREE.Mesh(
        new THREE.BoxGeometry(cabinLen, 24, bodyW * 0.88),
        flatMat('#F1F5F9', 0.7)
    )
    cabin.position.set(bodyLen * 0.32, 22, 0)
    cabin.castShadow = true
    g.add(cabin)

    var glass = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 12, bodyW * 0.7),
        flatMat('#7DD3FC', 0.3)
    )
    glass.position.set(bodyLen * 0.32 + cabinLen / 2 - 0.4, 26, 0)
    g.add(glass)

    var bumper = new THREE.Mesh(
        new THREE.BoxGeometry(6, 8, bodyW * 0.9),
        flatMat('#DC2626', 0.65)
    )
    bumper.position.set(bodyLen * 0.48, 10, 0)
    g.add(bumper)
    var nose = new THREE.Mesh(
        new THREE.BoxGeometry(bodyLen * 0.9, 4, bodyW * 0.94),
        flatMat('#B91C1C', 0.7)
    )
    nose.position.set(0, 8, 0)
    g.add(nose)

    var stripe = new THREE.Mesh(
        new THREE.BoxGeometry(bodyLen * 0.92, 3, bodyW * 0.96),
        flatMat('#1D4ED8', 0.6)
    )
    stripe.position.set(0, 39, 0)
    g.add(stripe)

    var swirlCream = new THREE.Mesh(new THREE.ConeGeometry(5, 10, 8), flatMat('#FFF7ED', 0.55))
    swirlCream.position.set(-bodyLen * 0.08, 48, 0)
    g.add(swirlCream)
    var swirlTop = new THREE.Mesh(new THREE.SphereGeometry(3.2, 8, 6), flatMat('#7C4A1A', 0.6))
    swirlTop.position.set(-bodyLen * 0.08, 54, 0)
    g.add(swirlTop)
    var cone = new THREE.Mesh(new THREE.ConeGeometry(3.5, 8, 6), flatMat('#E8B86D', 0.7))
    cone.rotation.x = Math.PI
    cone.position.set(-bodyLen * 0.08, 42, 0)
    g.add(cone)

    var sideTex = vanSideTexture()
    var sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.7 })
    var sideGeo = new THREE.PlaneGeometry(serveLen * 0.9, 18)
    var sideN = new THREE.Mesh(sideGeo, sideMat)
    sideN.position.set(-bodyLen * 0.12, 24, bodyW * 0.47)
    g.add(sideN)
    var sideS = new THREE.Mesh(sideGeo, sideMat)
    sideS.position.set(-bodyLen * 0.12, 24, -bodyW * 0.47)
    sideS.rotation.y = Math.PI
    g.add(sideS)

    var hatch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 14, 16), flatMat('#0F172A', 0.45))
    hatch.position.set(-bodyLen * 0.12 - serveLen / 2 + 0.6, 26, 0)
    g.add(hatch)
    var windowGlass = new THREE.Mesh(new THREE.BoxGeometry(1, 10, 12), flatMat('#93C5FD', 0.25))
    windowGlass.position.set(-bodyLen * 0.12 - serveLen / 2 - 0.2, 27, 0)
    g.add(windowGlass)
    var shelf = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, 18), flatMat('#E2E8F0', 0.75))
    shelf.position.set(-bodyLen * 0.12 - serveLen / 2 - 5, 18, 0)
    g.add(shelf)

    if (scale !== 1) g.scale.set(scale, scale, scale)
    return g
}

function makeParkingPad(px, pz) {
    var g = new THREE.Group()
    g.name = 'softeePad'
    var spec = (window.config.campus && window.config.campus.softeeVan) || {}
    var padW = Math.max(120, (spec.w || 88) + 62)
    var padD = Math.max(64, (spec.d || 36) + 31)
    var pad = new THREE.Mesh(new THREE.BoxGeometry(padW, 1.6, padD), flatMat('#3F3F46', 0.95))
    pad.position.set(px, 0.8, pz)
    pad.receiveShadow = true
    g.add(pad)
    var line = new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, padD * 0.78), flatMat('#F8FAFC', 0.7))
    line.position.set(px - padW * 0.43, 1.6, pz)
    g.add(line)
    var postMat = flatMat('#2F4F3E', 0.85)
    var gp1 = new THREE.Mesh(new THREE.BoxGeometry(4, 36, 4), postMat)
    gp1.position.set(px + padW * 0.43, 18, pz - padD * 0.34)
    gp1.castShadow = true
    g.add(gp1)
    var gp2 = gp1.clone()
    gp2.position.set(px + padW * 0.43, 18, pz + padD * 0.34)
    g.add(gp2)
    return g
}

function makeBuilding(b) {
    var style = b.style || b.id
    if (style === 'hall' || b.id === 'hall') return makeHallBuilding(b)
    if (style === 'library' || b.id === 'library') return makeLibraryBuilding(b)
    if (style === 'cafe' || b.id === 'cafeteria') return makeCafeBuilding(b)
    if (style === 'class' || b.id === 'classrooms') return makeClassBuilding(b)
    if (style === 'gym' || b.id === 'gym') return makeGymBuilding(b)
    if (style === 'football' || b.id === 'football') return makeFootballPitch(b)
    if (style === 'volleyball' || b.id === 'volleyball') return makeVolleyballCourt(b)

    // Fallback generic block
    var g = new THREE.Group()
    var h = 78 + Math.min(b.w, b.h) * 0.1
    var wallMat = flatMat(b.fill, 0.8)
    var body = new THREE.Mesh(new THREE.BoxGeometry(b.w, h, b.h), wallMat)
    body.position.set(b.x + b.w / 2, h / 2, b.y + b.h / 2)
    body.castShadow = true
    g.add(body)
    var roof = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 14, 10, b.h + 14),
        flatMat(b.roof || b.accent, 0.7)
    )
    roof.position.set(b.x + b.w / 2, h + 5, b.y + b.h / 2)
    g.add(roof)
    addFrontDoor(g, b.x + b.w / 2, b.y + b.h + 1.2)
    return g
}

function loadGltf(url) {
    return new Promise(function(resolve, reject) {
        try {
            var loader = new GLTFLoader()
            loader.load(
                url,
                function(gltf) {
                    resolve(gltf)
                },
                undefined,
                function(err) {
                    reject(err || new Error('GLB load failed: ' + url))
                }
            )
        } catch (e) {
            reject(e)
        }
    })
}

/** Paint Kenney/Meshy GLBs with StoryPath campus palette (walls / roof / accent). */
function paintBuildingGltf(root, b) {
    var wall = hex(b.fill || '#E8D5F5')
    var roof = hex(b.roof || b.accent || '#3D7C74')
    var accent = hex(b.accent || b.pathColor || '#E8C47A')
    var ink = hex('#2A4A42')
    var glass = hex('#7DD3FC')

    root.updateMatrixWorld(true)
    var worldBox = new THREE.Box3().setFromObject(root)
    var minY = worldBox.min.y
    var maxY = worldBox.max.y
    var spanY = Math.max(0.001, maxY - minY)

    root.traverse(function(obj) {
        if (!obj.isMesh || !obj.material) return
        var mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        var localBox = new THREE.Box3().setFromObject(obj)
        var midY = (localBox.min.y + localBox.max.y) * 0.5
        var t = (midY - minY) / spanY
        var size = new THREE.Vector3()
        localBox.getSize(size)
        var isFlatRoofish = size.y < size.x * 0.4 && size.y < size.z * 0.4 && t > 0.5
        var isWindowish =
            size.y > 0.01 &&
            (size.x < spanY * 0.28 || size.z < spanY * 0.28) &&
            t > 0.2 &&
            t < 0.78

        var color = wall
        if (isFlatRoofish || t > 0.68) color = roof
        else if (isWindowish) color = glass
        else if (t < 0.12) color = ink.clone().lerp(wall, 0.45)

        for (var i = 0; i < mats.length; i++) {
            var src = mats[i]
            var painted = new THREE.MeshStandardMaterial({
                color: color.clone(),
                roughness: isWindowish ? 0.35 : 0.78,
                metalness: 0.04,
                flatShading: true,
                vertexColors: false,
                emissive: isWindowish ? glass.clone() : new THREE.Color(0x000000),
                emissiveIntensity: isWindowish ? 0.12 : 0
            })
            // Soft door/trim accents on medium-height vertical slabs
            if (
                !isFlatRoofish &&
                !isWindowish &&
                t > 0.15 &&
                t < 0.45 &&
                size.y > size.x * 0.8
            ) {
                painted.color.copy(accent)
                painted.roughness = 0.7
            }
            // Strip baked textures / vertex color so campus palette reads clearly
            painted.map = null
            painted.normalMap = null
            painted.roughnessMap = null
            painted.metalnessMap = null
            painted.aoMap = null
            painted.emissiveMap = null
            mats[i] = painted
            if (src && typeof src.dispose === 'function') src.dispose()
        }
        obj.material = Array.isArray(obj.material) ? mats : mats[0]
        if (obj.geometry && obj.geometry.attributes && obj.geometry.attributes.color) {
            obj.geometry.deleteAttribute('color')
        }
        obj.castShadow = true
        obj.receiveShadow = true
    })

    // Explicit roof cap — Kenney suburban kits are often one pale mesh.
    // Positions/sizes must be local to `root` (already scaled by fitBuildingGltf).
    root.updateMatrixWorld(true)
    var after = new THREE.Box3().setFromObject(root)
    var afterSize = new THREE.Vector3()
    after.getSize(afterSize)
    var afterCenter = new THREE.Vector3()
    after.getCenter(afterCenter)
    if (afterSize.x > 4 && afterSize.z > 4) {
        var sx = root.scale.x || 1
        var sy = root.scale.y || 1
        var sz = root.scale.z || 1
        var roofHWorld = Math.max(6, afterSize.y * 0.14)
        var roofMesh = new THREE.Mesh(
            new THREE.BoxGeometry(
                (afterSize.x * 1.04) / sx,
                roofHWorld / sy,
                (afterSize.z * 1.04) / sz
            ),
            new THREE.MeshStandardMaterial({
                color: roof,
                roughness: 0.82,
                metalness: 0.02,
                flatShading: true
            })
        )
        var roofWorld = new THREE.Vector3(
            afterCenter.x,
            after.max.y + roofHWorld * 0.45,
            afterCenter.z
        )
        root.worldToLocal(roofWorld)
        roofMesh.position.copy(roofWorld)
        roofMesh.castShadow = true
        roofMesh.receiveShadow = true
        roofMesh.name = 'storypath-roof-cap'
        root.add(roofMesh)

        var trimHWorld = Math.max(10, afterSize.y * 0.22)
        var trim = new THREE.Mesh(
            new THREE.BoxGeometry(
                Math.min(18, afterSize.x * 0.12) / sx,
                trimHWorld / sy,
                Math.min(14, afterSize.z * 0.1) / sz
            ),
            new THREE.MeshStandardMaterial({
                color: accent,
                roughness: 0.75,
                metalness: 0.05,
                flatShading: true
            })
        )
        var trimWorld = new THREE.Vector3(
            afterCenter.x + afterSize.x * 0.28,
            after.max.y + roofHWorld + trimHWorld * 0.35,
            afterCenter.z - afterSize.z * 0.15
        )
        root.worldToLocal(trimWorld)
        trim.position.copy(trimWorld)
        trim.castShadow = true
        trim.name = 'storypath-roof-trim'
        root.add(trim)
    }
}

/** Fit a GLB into campus building footprint (x/z plane); keep capsules as fallback. */
function fitBuildingGltf(root, b, opts) {
    opts = opts || {}
    var pad = opts.fitPadding != null ? opts.fitPadding : 0.9
    var rotY = opts.rotY || 0
    var yOffset = opts.yOffset || 0

    root.rotation.set(0, rotY, 0)
    root.updateMatrixWorld(true)

    var box = new THREE.Box3().setFromObject(root)
    var size = new THREE.Vector3()
    box.getSize(size)
    if (size.x < 0.001 || size.z < 0.001) return

    var sx = (b.w * pad) / size.x
    var sz = (b.h * pad) / size.z
    var scale = Math.min(sx, sz)
    // Cap extreme Meshy scales so a huge mesh still roughly fits the pad
    if (!isFinite(scale) || scale <= 0) scale = 1
    root.scale.setScalar(scale)
    root.updateMatrixWorld(true)

    box = new THREE.Box3().setFromObject(root)
    var center = new THREE.Vector3()
    box.getCenter(center)
    var minY = box.min.y

    var targetX = b.x + b.w / 2
    var targetZ = b.y + b.h / 2
    root.position.x += targetX - center.x
    root.position.z += targetZ - center.z
    root.position.y += -minY + yOffset

    root.traverse(function(obj) {
        if (obj.isMesh) {
            obj.castShadow = true
            obj.receiveShadow = true
        }
    })
}

function mountBuildingGlbs(c) {
    var map =
        window.config &&
        window.config.assets3d &&
        window.config.assets3d.buildings
    if (!map) return

    var token = api._glbLoadToken
    var ids = Object.keys(map)
    for (var i = 0; i < ids.length; i++) {
        ;(function(buildingId) {
            var cfg = map[buildingId]
            if (!cfg || !cfg.url) return
            var root = api._buildingRoots[buildingId]
            var bCfg = null
            for (var bi = 0; bi < c.buildings.length; bi++) {
                if (c.buildings[bi].id === buildingId) {
                    bCfg = c.buildings[bi]
                    break
                }
            }
            if (!root || !bCfg) return

            loadGltf(cfg.url)
                .then(function(gltf) {
                    if (token !== api._glbLoadToken || !api.active) return
                    var model = gltf.scene || (gltf.scenes && gltf.scenes[0])
                    if (!model) return

                    // Clear procedural placeholder children
                    while (root.children.length) {
                        var ch = root.children[0]
                        root.remove(ch)
                        disposeObject(ch)
                    }

                    var wrap = new THREE.Group()
                    wrap.add(model)
                    fitBuildingGltf(wrap, bCfg, cfg)
                    paintBuildingGltf(wrap, bCfg)
                    root.add(wrap)
                })
                .catch(function() {
                    // Silent fail — keep procedural capsule/block
                })
        })(ids[i])
    }
}

function scheduleBoardTexture(progress) {
    var canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 320
    var ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f4efe3'
    ctx.fillRect(0, 0, 512, 320)
    ctx.strokeStyle = '#2A4A42'
    ctx.lineWidth = 10
    ctx.strokeRect(12, 12, 488, 296)
    ctx.fillStyle = '#24564f'
    ctx.font = canvasFont('700', 36)
    ctx.textAlign = 'center'
    ctx.fillText(t3('scheduleLabel', 'Schedule'), 256, 58)
    var slots = [
        { id: 'fire-drill', label: t3('schedDrill', 'Drill') },
        { id: 'noisy-cafeteria', label: t3('schedLunch', 'Lunch') },
        { id: 'ask-for-help', label: t3('schedHelp', 'Help') }
    ]
    var done = (progress && progress.completed) || {}
    var w = 130
    var gap = 24
    var startX = (512 - (w * 3 + gap * 2)) / 2
    for (var i = 0; i < slots.length; i++) {
        var x = startX + i * (w + gap)
        var ok = !!done[slots[i].id]
        ctx.fillStyle = ok ? '#c8e6c4' : '#e7e0d2'
        roundRect(ctx, x, 100, w, 160, 18)
        ctx.fill()
        ctx.strokeStyle = '#2A4A42'
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.fillStyle = '#24564f'
        ctx.font = canvasFont('700', 48)
        ctx.fillText(ok ? '★' : '○', x + w / 2, 175)
        ctx.font = canvasFont('700', 26)
        ctx.fillText(slots[i].label, x + w / 2, 230)
    }
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.needsUpdate = true
    return tex
}

function makeScheduleBoard(progress) {
    var g = new THREE.Group()
    var post = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 7, 90, 8),
        new THREE.MeshStandardMaterial({ color: hex('#8b6a45'), roughness: 0.85 })
    )
    post.position.y = 45
    g.add(post)
    var board = new THREE.Mesh(
        new THREE.BoxGeometry(140, 88, 6),
        new THREE.MeshStandardMaterial({
            map: scheduleBoardTexture(progress),
            roughness: 0.7
        })
    )
    board.position.y = 110
    board.castShadow = true
    g.add(board)
    g.userData.boardMesh = board
    return g
}

function refreshSchedule(progress) {
    if (!api._scheduleBoard || !api._scheduleBoard.userData.boardMesh) return
    var done = (progress && progress.completed) || {}
    var loc = (window.i18n && window.i18n.currentLocale) || 'en'
    var sig =
        loc +
        '|' +
        (done['fire-drill'] ? '1' : '0') +
        (done['noisy-cafeteria'] ? '1' : '0') +
        (done['ask-for-help'] ? '1' : '0')
    if (sig === api._scheduleSig) return
    api._scheduleSig = sig
    var mesh = api._scheduleBoard.userData.boardMesh
    var old = mesh.material.map
    mesh.material.map = scheduleBoardTexture(progress)
    mesh.material.needsUpdate = true
    if (old) old.dispose()
}

function makeSensoryStation(st) {
    var g = new THREE.Group()
    g.position.set(st.x, 0, st.y)
    g.userData.worldId = st.id
    g.userData.kind = 'station'
    g.userData.stationKind = st.kind

    var base = new THREE.Mesh(
        new THREE.CylinderGeometry(22, 26, 6, 16),
        new THREE.MeshStandardMaterial({
            color: hex('#a9e8c8'),
            roughness: 0.85,
            emissive: hex('#6EE7B7'),
            emissiveIntensity: 0.08
        })
    )
    base.position.y = 3
    base.receiveShadow = true
    g.add(base)

    var count = 10
    var dummy = new THREE.Object3D()
    var geo = new THREE.SphereGeometry(3.2, 8, 8)
    var mat = new THREE.MeshStandardMaterial({
        color: hex(st.kind === 'glow' ? '#FFE08A' : '#7DD3FC'),
        emissive: hex(st.kind === 'glow' ? '#FDE68A' : '#38BDF8'),
        emissiveIntensity: 0.25,
        roughness: 0.4
    })
    var inst = new THREE.InstancedMesh(geo, mat, count)
    inst.castShadow = true
    for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2
        dummy.position.set(Math.cos(a) * 14, 14, Math.sin(a) * 14)
        dummy.updateMatrix()
        inst.setMatrixAt(i, dummy.matrix)
    }
    inst.instanceMatrix.needsUpdate = true
    g.add(inst)
    g.userData.inst = inst
    g.userData.count = count
    g.userData.dummy = dummy

    // No floating chip/nameplate — shared HUD prompt owns Rest UI
    return g
}

function makeMissionPortal(door) {
    var g = new THREE.Group()
    var cx = door.x + door.w / 2
    var cz = door.y + door.h / 2
    g.position.set(cx, 0, cz)
    g.userData.worldId = door.id
    g.userData.kind = 'door'

    var isMission = door.kind === 'mission'
    var postMat = new THREE.MeshStandardMaterial({
        color: hex('#2A4A42'),
        roughness: 0.5
    })
    var glowMat = new THREE.MeshStandardMaterial({
        color: hex(isMission ? '#FFE08A' : '#A7F3D0'),
        emissive: hex(isMission ? '#f5b942' : '#34D399'),
        emissiveIntensity: 0.35,
        roughness: 0.3,
        transparent: true,
        opacity: 0.9
    })
    var postL = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3, 44, 8), postMat)
    postL.position.set(-door.w / 2, 22, 0)
    postL.castShadow = true
    g.add(postL)
    var postR = postL.clone()
    postR.position.x = door.w / 2
    g.add(postR)
    var lintel = new THREE.Mesh(
        new THREE.BoxGeometry(door.w + 10, 5, 6),
        postMat
    )
    lintel.position.y = 46
    lintel.castShadow = true
    g.add(lintel)
    var panel = new THREE.Mesh(new THREE.PlaneGeometry(door.w - 4, 40), glowMat)
    panel.position.y = 22
    panel.material.side = THREE.DoubleSide
    g.add(panel)
    // Soft glow pad on the ground
    var pad = new THREE.Mesh(
        new THREE.CircleGeometry(door.w * 0.7, 24),
        new THREE.MeshBasicMaterial({
            color: hex(isMission ? '#ffe9ad' : '#bdf5dd'),
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        })
    )
    pad.rotation.x = -Math.PI / 2
    pad.position.y = 0.8
    g.add(pad)

    if (isMission) {
        var star = makeStarSprite()
        star.position.y = 62
        g.add(star)
        api._stars.push(star)
    }
    // No always-on door nameplate (Quiet garden / quest titles) —
    // the single HUD prompt shows Verb · Name when nearest.
    return g
}

function disposeObject(obj) {
    if (!obj) return
    obj.traverse(function(child) {
        if (child.geometry) child.geometry.dispose()
        if (child.material) {
            if (child.material.map) child.material.map.dispose()
            child.material.dispose()
        }
    })
}

function makeProxBillboard() {
    var canvas = document.createElement('canvas')
    canvas.width = 320
    canvas.height = 96
    var tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearFilter
    var spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
            map: tex,
            transparent: true,
            depthTest: false
        })
    )
    spr.scale.set(90, 27, 1)
    spr.renderOrder = 30
    spr.visible = false
    spr.userData.canvas = canvas
    spr.userData.ctx = canvas.getContext('2d')
    spr.userData.tex = tex
    spr.userData.sig = ''
    return spr
}

function paintProxBillboard(spr, action, objectName, kind) {
    var loc = (window.i18n && window.i18n.currentLocale) || 'en'
    var sig = loc + '|' + action + '|' + objectName + '|' + kind
    if (spr.userData.sig === sig) return
    spr.userData.sig = sig
    var ctx = spr.userData.ctx
    var canvas = spr.userData.canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // Card
    ctx.fillStyle = 'rgba(255,251,240,0.96)'
    ctx.strokeStyle = '#2A4A42'
    ctx.lineWidth = 6
    roundRect(ctx, 8, 12, 304, 72, 22)
    ctx.fill()
    ctx.stroke()
    // Key badge colors by kind (match HUD)
    var keyFill = '#F5C542'
    if (kind === 'npc') keyFill = '#A7F3D0'
    if (kind === 'pickup') keyFill = '#FDE68A'
    if (kind === 'door') keyFill = '#FFE08A'
    if (kind === 'station') keyFill = '#C4B5FD'
    ctx.fillStyle = keyFill
    ctx.strokeStyle = '#2A4A42'
    ctx.lineWidth = 5
    roundRect(ctx, 22, 24, 52, 48, 14)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#1f3d38'
    ctx.font = canvasFont('900', 28)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('E', 48, 49)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#1f3d38'
    ctx.font = canvasFont('800', 24)
    var actMax =
        window.i18n && window.i18n.isZh && window.i18n.isZh() ? 8 : 14
    ctx.fillText(
        String(action || t3('verbInteract', 'Interact')).slice(0, actMax),
        90,
        42
    )
    ctx.fillStyle = 'rgba(31,61,56,0.72)'
    ctx.font = canvasFont('650', 18)
    var objMax =
        window.i18n && window.i18n.isZh && window.i18n.isZh() ? 10 : 22
    ctx.fillText(String(objectName || '').slice(0, objMax), 90, 66)
    spr.userData.tex.needsUpdate = true
}

function makeHintDot() {
    var g = new THREE.Group()
    var disc = new THREE.Mesh(
        new THREE.CircleGeometry(8, 16),
        new THREE.MeshBasicMaterial({
            color: hex('#FFE08A'),
            transparent: true,
            opacity: 0.75,
            depthWrite: false
        })
    )
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 1.2
    g.add(disc)
    var stem = new THREE.Mesh(
        new THREE.SphereGeometry(5, 10, 8),
        new THREE.MeshBasicMaterial({
            color: hex('#fff7d6'),
            transparent: true,
            opacity: 0.9
        })
    )
    stem.position.y = 14
    g.add(stem)
    g.userData.stem = stem
    g.userData.disc = disc
    return g
}

function makeFocusRing() {
    var ring = new THREE.Mesh(
        new THREE.RingGeometry(18, 26, 36),
        new THREE.MeshBasicMaterial({
            color: hex('#FFE08A'),
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 1.1
    ring.visible = false
    return ring
}

function makeWalkPing() {
    var ring = new THREE.Mesh(
        new THREE.RingGeometry(6, 14, 28),
        new THREE.MeshBasicMaterial({
            color: hex('#7DD3FC'),
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 1.4
    ring.visible = false
    return ring
}

function syncHints(ex) {
    if (!api._scene) return
    var canPrompt =
        window.appSystem && appSystem.canPromptExplore
            ? appSystem.canPromptExplore(store.state)
            : true
    var list = canPrompt ? ex.hints || [] : []
    var keep = {}
    for (var i = 0; i < list.length; i++) {
        var h = list[i]
        keep[h.id] = true
        var mesh = api._hints[h.id]
        if (!mesh) {
            mesh = makeHintDot()
            api._scene.add(mesh)
            api._hints[h.id] = mesh
        }
        mesh.position.set(h.x, 0, h.y)
        mesh.visible = true
        // Tint by kind
        var col = '#FFE08A'
        if (h.kind === 'npc') col = '#A7F3D0'
        if (h.kind === 'door') col = '#FDE68A'
        if (h.kind === 'station') col = '#C4B5FD'
        if (h.kind === 'pickup') col = '#FFE08A'
        mesh.userData.disc.material.color.copy(hex(col))
    }
    var ids = Object.keys(api._hints)
    for (var j = 0; j < ids.length; j++) {
        if (!keep[ids[j]]) {
            api._scene.remove(api._hints[ids[j]])
            disposeObject(api._hints[ids[j]])
            delete api._hints[ids[j]]
        }
    }
}

function syncProximityFx(ex, t) {
    var mode =
        window.store && store.state.app && store.state.app.gameMode
    var canPrompt =
        window.appSystem && appSystem.canPromptExplore
            ? appSystem.canPromptExplore(store.state)
            : mode === 'EXPLORE'

    // Focus ring under nearest interactable
    if (api._focusRing) {
        if (canPrompt && ex.nearId) {
            api._focusRing.visible = true
            api._focusRing.position.set(ex.nearX, 1.1, ex.nearY)
            if (api._focusRing.material) {
                api._focusRing.material.color.copy(hex(focusRingColor(ex.nearKind)))
            }
            var pulse = api._reduced ? 1 : 1 + Math.sin(t * 2.2) * 0.08
            api._focusRing.scale.set(pulse, pulse, pulse)
        } else {
            api._focusRing.visible = false
        }
    }

    // No world-space text prompt — single shared HUD prompt only

    // Distant indicator idle bob
    if (!api._reduced) {
        var hintIds = Object.keys(api._hints)
        for (var i = 0; i < hintIds.length; i++) {
            var stem = api._hints[hintIds[i]].userData.stem
            if (stem) stem.position.y = 14 + Math.sin(t * 2 + i) * 1.5
        }
    }

    // Click-to-move destination ping
    if (api._walkPing) {
        var wt = ex.walkTarget
        if (wt && window.exploreInput && window.exploreInput.target) {
            var key = Math.round(wt.x) + ',' + Math.round(wt.y)
            if (key !== api._lastWalkKey) {
                api._lastWalkKey = key
                api._walkPing.userData.life = 1
            }
            api._walkPing.visible = true
            api._walkPing.position.set(wt.x, 1.4, wt.y)
            var life = api._walkPing.userData.life
            if (typeof life !== 'number') life = 1
            life = Math.max(0.25, life - 0.012)
            api._walkPing.userData.life = life
            var grow = 1 + (1 - life) * 1.4
            api._walkPing.scale.set(grow, grow, grow)
            api._walkPing.material.opacity = 0.25 + life * 0.45
        } else {
            api._walkPing.visible = false
            api._lastWalkKey = ''
        }
    }
}

function makeGuideLine(ax, az, bx, bz, color, width) {
    var dx = bx - ax
    var dz = bz - az
    var len = Math.sqrt(dx * dx + dz * dz) || 1
    var mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(len, width || 14),
        new THREE.MeshStandardMaterial({
            color: hex(color),
            roughness: 1,
            metalness: 0,
            transparent: true,
            opacity: 0.8
        })
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set((ax + bx) / 2, 0.7, (az + bz) / 2)
    mesh.rotation.z = -Math.atan2(dz, dx)
    mesh.receiveShadow = true
    return mesh
}

function makeBentPath(ax, az, bx, bz, color, width, bendAmt) {
    var g = new THREE.Group()
    var midX = (ax + bx) / 2
    var midZ = (az + bz) / 2
    var dx = bx - ax
    var dz = bz - az
    var len = Math.sqrt(dx * dx + dz * dz) || 1
    var perpX = (-dz / len) * (bendAmt || 35)
    var perpZ = (dx / len) * (bendAmt || 35)
    midX += perpX
    midZ += perpZ
    g.add(makeGuideLine(ax, az, midX, midZ, color, width))
    g.add(makeGuideLine(midX, midZ, bx, bz, color, width))
    return g
}

function pathColorForBuilding(c, b) {
    var paths = c.paths || []
    for (var i = 0; i < paths.length; i++) {
        if (paths[i].buildingId === b.id) return paths[i].color
    }
    return b.pathColor || '#eadcae'
}

function makeAnimal(kind, def) {
    var g = new THREE.Group()
    if (kind === 'dog') {
        var bodyCol = '#c4a574'
        if (def && def.variant === 'search') bodyCol = '#e8e4dc'
        if (def && def.variant === 'helper') bodyCol = '#b08968'
        var body = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 28), flatMat(bodyCol, 0.88))
        body.position.y = 8
        body.castShadow = true
        g.add(body)
        var head = new THREE.Mesh(new THREE.BoxGeometry(12, 11, 14), flatMat('#d4b896', 0.85))
        head.position.set(0, 12, 16)
        g.add(head)
        var earL = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 3), flatMat('#a08060', 0.9))
        earL.position.set(-5, 18, 14)
        g.add(earL)
        var earR = earL.clone()
        earR.position.x = 5
        g.add(earR)
        var tail = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 10), flatMat(bodyCol, 0.88))
        tail.position.set(0, 10, -16)
        tail.rotation.x = 0.4
        g.add(tail)
        var legGeo = new THREE.BoxGeometry(4, 8, 4)
        var legMat = flatMat('#8b6914', 0.85)
        ;[[-6, -8], [6, -8], [-6, 8], [6, 8]].forEach(function(p) {
            var leg = new THREE.Mesh(legGeo, legMat)
            leg.position.set(p[0], 4, p[1])
            g.add(leg)
        })
        if (def && (def.variant === 'helper' || def.variant === 'search')) {
            var vestCol = def.variant === 'search' ? '#F59E0B' : '#DC2626'
            var vest = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 18), flatMat(vestCol, 0.7))
            vest.position.set(0, 12, 2)
            g.add(vest)
            if (def.variant === 'helper') {
                var patch = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 0.8), flatMat('#F8FAFC', 0.55))
                patch.position.set(0, 13, 11.2)
                g.add(patch)
                var crossV = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.2, 0.9), flatMat('#DC2626', 0.5))
                crossV.position.set(0, 13, 11.6)
                g.add(crossV)
                var crossH = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.6, 0.9), flatMat('#DC2626', 0.5))
                crossH.position.set(0, 13, 11.6)
                g.add(crossH)
            }
        }
    } else if (kind === 'cat') {
        var catCol = def && def.coat === 'orange' ? '#E2A05A' : '#9ca3af'
        var catHead = def && def.coat === 'orange' ? '#F0C07A' : '#b0b8c4'
        var cBody = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 22), flatMat(catCol, 0.88))
        cBody.position.y = 7
        cBody.castShadow = true
        g.add(cBody)
        var cHead = new THREE.Mesh(new THREE.SphereGeometry(7, 8, 6), flatMat(catHead, 0.85))
        cHead.position.set(0, 12, 12)
        g.add(cHead)
        var cEar1 = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 4), flatMat(catCol, 0.9))
        cEar1.position.set(-4, 18, 12)
        g.add(cEar1)
        var cEar2 = cEar1.clone()
        cEar2.position.x = 4
        g.add(cEar2)
        var cTail = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 14), flatMat(catCol, 0.88))
        cTail.position.set(0, 10, -14)
        cTail.rotation.x = -0.5
        g.add(cTail)
    } else if (kind === 'bird') {
        var bBody = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), flatMat('#60A5FA', 0.85))
        bBody.scale.set(1.2, 1, 1.4)
        g.add(bBody)
        var bHead = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), flatMat('#3B82F6', 0.85))
        bHead.position.set(0, 3, 5)
        g.add(bHead)
        var bBeak = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 4), flatMat('#FBBF24', 0.7))
        bBeak.rotation.x = Math.PI / 2
        bBeak.position.set(0, 2, 9)
        g.add(bBeak)
        var bWingL = new THREE.Mesh(new THREE.BoxGeometry(12, 2, 6), flatMat('#93C5FD', 0.8))
        bWingL.position.set(-7, 0, 0)
        bWingL.rotation.z = 0.3
        g.add(bWingL)
        var bWingR = bWingL.clone()
        bWingR.position.x = 7
        bWingR.rotation.z = -0.3
        g.add(bWingR)
        g.userData.isBird = true
    } else if (kind === 'duck') {
        var dBody = new THREE.Mesh(new THREE.SphereGeometry(8, 8, 6), flatMat('#FDE68A', 0.85))
        dBody.scale.set(1.3, 1, 1.5)
        dBody.position.y = 6
        g.add(dBody)
        var dHead = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), flatMat('#FDE68A', 0.85))
        dHead.position.set(0, 10, 8)
        g.add(dHead)
        var dBeak = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 4), flatMat('#F97316', 0.75))
        dBeak.position.set(0, 9, 14)
        g.add(dBeak)
    } else {
        var fallback = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), flatMat('#888888', 0.9))
        fallback.position.y = 5
        g.add(fallback)
    }
    return g
}

function makeExploreMarker() {
    var g = new THREE.Group()
    g.name = 'exploreMarker'
    var orb = new THREE.Mesh(
        new THREE.SphereGeometry(6, 10, 8),
        new THREE.MeshStandardMaterial({
            color: hex('#FFE08A'),
            emissive: hex('#f5b942'),
            emissiveIntensity: 0.45,
            roughness: 0.35,
            metalness: 0.12
        })
    )
    orb.position.y = 22
    orb.castShadow = true
    g.add(orb)
    var disc = new THREE.Mesh(
        new THREE.CircleGeometry(8, 16),
        new THREE.MeshBasicMaterial({
            color: hex('#FFE08A'),
            transparent: true,
            opacity: 0.72,
            depthWrite: false
        })
    )
    disc.rotation.x = -Math.PI / 2
    disc.position.y = 1.5
    g.add(disc)
    g.userData.orb = orb
    g.userData.disc = disc
    return g
}

function makeFeatureProp(f) {
    var g = new THREE.Group()
    g.userData.worldId = f.id
    g.userData.kind = 'feature'
    g.userData.featureLabel = f.label

    var id = f.id || ''
    var label = (f.label || '').toLowerCase()

    if (id.indexOf('notice') >= 0 || label.indexOf('notice') >= 0 || label.indexOf('board') >= 0 && label.indexOf('score') < 0) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.5, 36, 6), flatMat('#8b6a45', 0.85))
        post.position.y = 18
        g.add(post)
        var board = new THREE.Mesh(new THREE.BoxGeometry(28, 20, 3), flatMat('#f4efe3', 0.8))
        board.position.y = 38
        g.add(board)
        var pin = new THREE.Mesh(new THREE.SphereGeometry(2, 6, 6), flatMat('#F87171', 0.7))
        pin.position.set(-6, 42, 2)
        g.add(pin)
    } else if (id.indexOf('trophy') >= 0 || label.indexOf('trophy') >= 0) {
        var caseBox = new THREE.Mesh(new THREE.BoxGeometry(24, 28, 14), flatMat('#dbeafe', 0.5))
        caseBox.position.y = 14
        g.add(caseBox)
        var cup = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 12, 8), flatMat('#FDE68A', 0.6))
        cup.position.y = 22
        g.add(cup)
    } else if (id.indexOf('shelf') >= 0 || label.indexOf('bookshelf') >= 0 || label.indexOf('book') >= 0) {
        var shelf = new THREE.Mesh(new THREE.BoxGeometry(22, 32, 12), flatMat('#b07f4f', 0.85))
        shelf.position.y = 16
        g.add(shelf)
        var bookColors = ['#F87171', '#60A5FA', '#34D399', '#FDE68A']
        for (var bi = 0; bi < 4; bi++) {
            var book = new THREE.Mesh(new THREE.BoxGeometry(4, 10, 8), flatMat(bookColors[bi], 0.75))
            book.position.set(-8 + bi * 5, 10 + (bi % 2) * 12, 0)
            g.add(book)
        }
    } else if (id.indexOf('nook') >= 0 || label.indexOf('nook') >= 0 || label.indexOf('beanbag') >= 0) {
        var bag = new THREE.Mesh(new THREE.SphereGeometry(12, 8, 6), flatMat('#A78BFA', 0.82))
        bag.scale.set(1.2, 0.7, 1)
        bag.position.y = 6
        g.add(bag)
    } else if (id.indexOf('vending') >= 0 || label.indexOf('vending') >= 0) {
        var machine = new THREE.Mesh(new THREE.BoxGeometry(16, 34, 12), flatMat('#374151', 0.8))
        machine.position.y = 17
        g.add(machine)
        var glass = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 1), flatMat('#7DD3FC', 0.3))
        glass.position.set(0, 22, 6.5)
        g.add(glass)
    } else if (id.indexOf('cart') >= 0 || label.indexOf('cart') >= 0 || label.indexOf('snack') >= 0) {
        var cart = new THREE.Mesh(new THREE.BoxGeometry(20, 14, 16), flatMat('#F59E0B', 0.78))
        cart.position.y = 10
        g.add(cart)
        var wheel = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 2, 8), flatMat('#1f2937', 0.7))
        wheel.rotation.z = Math.PI / 2
        wheel.position.set(-8, 3, 0)
        g.add(wheel)
        var wheel2 = wheel.clone()
        wheel2.position.x = 8
        g.add(wheel2)
    } else if (id.indexOf('whiteboard') >= 0 || label.indexOf('whiteboard') >= 0 || id.indexOf('board') >= 0 && label.indexOf('score') < 0 && label.indexOf('notice') < 0) {
        var wb = new THREE.Mesh(new THREE.BoxGeometry(30, 18, 2), flatMat('#ffffff', 0.75))
        wb.position.y = 22
        g.add(wb)
        var marker = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 1), flatMat('#FDE68A', 0.6))
        marker.position.set(0, 22, 1.5)
        g.add(marker)
    } else if (id.indexOf('locker') >= 0 || label.indexOf('locker') >= 0) {
        for (var li = 0; li < 2; li++) {
            var locker = new THREE.Mesh(new THREE.BoxGeometry(10, 28, 8), flatMat('#6b7280', 0.82))
            locker.position.set(-6 + li * 12, 14, 0)
            g.add(locker)
        }
    } else if (id.indexOf('bell') >= 0 || label.indexOf('bell') >= 0) {
        var bPost = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.5, 28, 6), flatMat('#8b6a45', 0.85))
        bPost.position.y = 14
        g.add(bPost)
        var bBell = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), flatMat('#FDE68A', 0.65))
        bBell.position.y = 32
        g.add(bBell)
    } else if (id.indexOf('hoop') >= 0 || label.indexOf('hoop') >= 0 || label.indexOf('basketball') >= 0) {
        var hPole = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 40, 6), flatMat('#374151', 0.65))
        hPole.position.y = 20
        g.add(hPole)
        var hBoard = new THREE.Mesh(new THREE.BoxGeometry(18, 12, 1.5), flatMat('#ffffff', 0.7))
        hBoard.position.y = 44
        g.add(hBoard)
        var hRim = new THREE.Mesh(new THREE.TorusGeometry(4, 0.7, 6, 10), flatMat('#F97316', 0.55))
        hRim.rotation.x = Math.PI / 2
        hRim.position.set(0, 38, 1)
        g.add(hRim)
    } else if (id.indexOf('flex') >= 0 || label.indexOf('weight') >= 0) {
        var rack = new THREE.Mesh(new THREE.BoxGeometry(20, 24, 10), flatMat('#4b5563', 0.8))
        rack.position.y = 12
        g.add(rack)
        var bar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 22, 6), flatMat('#9ca3af', 0.7))
        bar.rotation.z = Math.PI / 2
        bar.position.y = 20
        g.add(bar)
    } else if (id.indexOf('score') >= 0 || label.indexOf('scoreboard') >= 0) {
        var sb = new THREE.Mesh(new THREE.BoxGeometry(32, 16, 3), flatMat('#1f2937', 0.75))
        sb.position.y = 24
        g.add(sb)
        var score = new THREE.Mesh(new THREE.BoxGeometry(24, 8, 1), flatMat('#FDE68A', 0.5))
        score.position.set(0, 24, 2)
        g.add(score)
    } else if (id.indexOf('bauhinia') >= 0 || label.indexOf('bauhinia') >= 0) {
        var bTrunk = new THREE.Mesh(
            new THREE.CylinderGeometry(5, 7, 36, 7),
            flatMat('#8a6240', 0.9)
        )
        bTrunk.position.y = 18
        bTrunk.castShadow = true
        g.add(bTrunk)
        var canopyMat = flatMat('#C71585', 0.78)
        var canopy = new THREE.Mesh(new THREE.SphereGeometry(22, 10, 8), canopyMat)
        canopy.position.y = 48
        canopy.castShadow = true
        g.add(canopy)
        var bloom = new THREE.Mesh(new THREE.SphereGeometry(14, 8, 6), flatMat('#DA70D6', 0.72))
        bloom.position.set(12, 44, 4)
        g.add(bloom)
        var bloom2 = new THREE.Mesh(new THREE.SphereGeometry(12, 8, 6), flatMat('#E879F9', 0.7))
        bloom2.position.set(-10, 46, -6)
        g.add(bloom2)
        var petal = new THREE.Mesh(new THREE.SphereGeometry(4, 6, 5), flatMat('#F9A8D4', 0.55))
        petal.position.set(6, 58, 8)
        g.add(petal)
    } else if (id.indexOf('fountain') >= 0 || label.indexOf('fountain') >= 0) {
        var basin = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 6, 12), flatMat('#94A3B8', 0.55))
        basin.position.y = 3
        g.add(basin)
        var water = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 2, 12), flatMat('#7DD3FC', 0.35))
        water.position.y = 6
        g.add(water)
        var spout = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.4, 14, 8), flatMat('#CBD5E1', 0.5))
        spout.position.y = 12
        g.add(spout)
        var spray = new THREE.Mesh(new THREE.SphereGeometry(5, 8, 6), flatMat('#E0F2FE', 0.4))
        spray.position.y = 20
        g.add(spray)
    } else if (id.indexOf('football') >= 0 || label.indexOf('football') >= 0) {
        var fb = new THREE.Mesh(new THREE.SphereGeometry(7, 10, 8), flatMat('#F8FAFC', 0.5))
        fb.position.y = 7
        fb.castShadow = true
        g.add(fb)
        var patch = new THREE.Mesh(new THREE.SphereGeometry(3, 6, 5), flatMat('#111827', 0.6))
        patch.position.set(2, 9, 3)
        g.add(patch)
    } else if (id.indexOf('volleyball') >= 0 || label.indexOf('volleyball') >= 0) {
        var vb = new THREE.Mesh(new THREE.SphereGeometry(6.5, 10, 8), flatMat('#F8FAFC', 0.5))
        vb.position.y = 7
        vb.castShadow = true
        g.add(vb)
        var stripe = new THREE.Mesh(new THREE.SphereGeometry(2.8, 6, 5), flatMat('#F87171', 0.55))
        stripe.position.set(2, 8.5, 2)
        g.add(stripe)
    } else if (id.indexOf('softee') >= 0 || label.indexOf('ice cream') >= 0) {
        // Dedicated van mesh is spawned in mount() — skip the purple cube.
    } else {
        var marker = new THREE.Mesh(new THREE.BoxGeometry(12, 16, 12), flatMat('#C4B5FD', 0.8))
        marker.position.y = 8
        g.add(marker)
    }

    if (f.exploreMarker) {
        g.add(makeExploreMarker())
    }

    // Small glow pad so interactables are readable (yellow when this is an explore spot)
    var padCol = f.exploreMarker ? '#FFE08A' : '#C4B5FD'
    var pad = new THREE.Mesh(
        new THREE.CircleGeometry(10, 12),
        new THREE.MeshBasicMaterial({
            color: hex(padCol),
            transparent: true,
            opacity: f.exploreMarker ? 0.55 : 0.35,
            depthWrite: false
        })
    )
    pad.rotation.x = -Math.PI / 2
    pad.position.y = 0.6
    g.add(pad)

    return g
}

function makeQuietGarden(gx, gz) {
    var g = new THREE.Group()

    // Pond / fountain disc
    var pond = new THREE.Mesh(
        new THREE.CylinderGeometry(38, 42, 3, 24),
        flatMat('#7DD3FC', 0.35)
    )
    pond.position.set(gx, 1.5, gz)
    pond.receiveShadow = true
    g.add(pond)
    var fountain = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 8, 14, 8),
        flatMat('#9ca3af', 0.85)
    )
    fountain.position.set(gx, 7, gz)
    g.add(fountain)
    var spray = new THREE.Mesh(
        new THREE.SphereGeometry(5, 8, 6),
        flatMat('#bae6fd', 0.4)
    )
    spray.position.set(gx, 16, gz)
    g.add(spray)

    // Low hedges ring
    var hedgeMat = flatMat('#4ade80', 0.9)
    var hedgeCount = 10
    for (var hi = 0; hi < hedgeCount; hi++) {
        var angle = (hi / hedgeCount) * Math.PI * 2
        var hx = gx + Math.cos(angle) * 52
        var hz = gz + Math.sin(angle) * 52
        var hedge = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 8), hedgeMat)
        hedge.position.set(hx, 4, hz)
        hedge.rotation.y = angle
        hedge.castShadow = true
        g.add(hedge)
    }

    // Benches
    var bench1 = makeBench()
    bench1.position.set(gx - 30, 0, gz + 40)
    bench1.rotation.y = Math.PI * 0.15
    g.add(bench1)
    var bench2 = makeBench()
    bench2.position.set(gx + 28, 0, gz + 38)
    bench2.rotation.y = -Math.PI * 0.2
    g.add(bench2)

    return g
}

function focusRingColor(kind) {
    if (kind === 'pickup') return '#FDE68A'
    if (kind === 'door') return '#60A5FA'
    if (kind === 'npc') return '#6EE7B7'
    if (kind === 'station') return '#5EEAD4'
    if (kind === 'feature') return '#FFF8EC'
    return '#FFE08A'
}

function syncAnimals(ex, calm) {
    if (!api._scene) return
    var animalsState = (ex && ex.animals) || {}
    var animalList = (window.config && window.config.campus && window.config.campus.animals) || []
    var indexById = {}
    for (var ai = 0; ai < animalList.length; ai++) {
        indexById[animalList[ai].id] = ai
    }
    var ids = Object.keys(animalsState)
    var keep = {}
    for (var i = 0; i < ids.length; i++) {
        var id = ids[i]
        var a = animalsState[id]
        keep[id] = true
        var mesh = api._animals[id]
        if (!mesh) continue
        var elev = mesh.userData.isBird ? 40 : 0
        mesh.position.set(a.x, elev, a.y)
    }
    var allIds = Object.keys(api._animals)
    for (var j = 0; j < allIds.length; j++) {
        var aid = allIds[j]
        if (!api._animals[aid]) continue
        var inState = !!keep[aid] || !!animalsState[aid]
        var idx = indexById[aid]
        if (calm && idx != null && idx % 2 === 0) {
            api._animals[aid].visible = false
        } else {
            api._animals[aid].visible = inState
        }
    }
}

function mountAnimals(c, ex, calm) {
    api._animals = {}
    var list = c.animals || []
    var animalsState = (ex && ex.animals) || {}
    for (var i = 0; i < list.length; i++) {
        var def = list[i]
        var mesh = makeAnimal(def.kind, def)
        mesh.userData.worldId = def.id
        mesh.userData.kind = 'animal'
        mesh.userData.isBird = def.kind === 'bird'
        mesh.userData.animalIndex = i
        if (calm && i % 2 === 0) mesh.visible = false
        var st = animalsState[def.id]
        var px = st ? st.x : def.x
        var py = st ? st.y : def.y
        var elev = def.kind === 'bird' ? 40 : 0
        mesh.position.set(px, elev, py)
        api._scene.add(mesh)
        api._animals[def.id] = mesh
    }
}

function mountFeatures(c) {
    api._features = {}
    var list = c.features || []
    for (var i = 0; i < list.length; i++) {
        var f = list[i]
        var mesh = makeFeatureProp(f)
        mesh.position.set(f.x, 0, f.y)
        api._scene.add(mesh)
        api._features[f.id] = mesh
    }
}

function spawnCalmRing(x, z) {
    if (!api._scene || api._reduced) return
    var ring = new THREE.Mesh(
        new THREE.RingGeometry(8, 14, 32),
        new THREE.MeshBasicMaterial({
            color: hex('#FFE08A'),
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.set(x, 1.2, z)
    ring.userData.life = 1
    api._scene.add(ring)
    api._rings.push(ring)
}

function syncPickups(state) {
    var c = window.config.campus
    var found = (state.explore && state.explore.found) || {}
    for (var i = 0; i < c.pickups.length; i++) {
        var p = c.pickups[i]
        var mesh = api._pickups[p.id]
        var studied = !!found[p.id]
        if (!mesh) {
            mesh = new THREE.Group()
            mesh.position.set(p.x, 0, p.y)
            mesh.userData.worldId = p.id
            mesh.userData.kind = 'pickup'
            var orb = new THREE.Mesh(
                new THREE.IcosahedronGeometry(10, 1),
                new THREE.MeshStandardMaterial({
                    color: hex('#FFE08A'),
                    emissive: hex('#f5b942'),
                    emissiveIntensity: 0.4,
                    roughness: 0.25,
                    metalness: 0.15,
                    flatShading: true
                })
            )
            orb.position.y = 20
            orb.castShadow = true
            mesh.add(orb)
            mesh.userData.orb = orb
            var halo = new THREE.Mesh(
                new THREE.RingGeometry(13, 17, 28),
                new THREE.MeshBasicMaterial({
                    color: hex('#fff0bd'),
                    transparent: true,
                    opacity: 0.6,
                    side: THREE.DoubleSide,
                    depthWrite: false
                })
            )
            halo.rotation.x = -Math.PI / 2
            halo.position.y = 1
            mesh.add(halo)
            mesh.userData.halo = halo
            api._scene.add(mesh)
            api._pickups[p.id] = mesh
        }
        // Studied finds stay walkable/re-openable but dim (spec §3.4)
        if (studied && !mesh.userData.studied) {
            mesh.userData.hopT = 1
        }
        mesh.userData.studied = studied
        if (mesh.userData.orb && mesh.userData.orb.material) {
            mesh.userData.orb.material.emissiveIntensity = studied ? 0.08 : 0.4
            mesh.userData.orb.material.opacity = studied ? 0.55 : 1
            mesh.userData.orb.material.transparent = studied
        }
        if (mesh.userData.halo && mesh.userData.halo.material) {
            mesh.userData.halo.material.opacity = studied ? 0.2 : 0.6
        }
    }
}

function onPointer(ev) {
    if (!api.active || !api._host || !api._ground) return
    if (ev.target && ev.target.closest && ev.target.closest('button')) return
    if (!window.store) return

    var mode = store.state.app && store.state.app.gameMode
    var M = window.appSystem && appSystem.MODES

    // During dialogue: click anywhere advances/closes once (stable conversation)
    if (M && mode === M.DIALOGUE) {
        store.dispatch('EXPLORE_INTERACT', {})
        return
    }
    if (M && (mode === M.REST_STATION || mode === M.STUDY_CARD)) {
        return
    }
    // No click-to-walk while movement is frozen
    if (window.appSystem && !appSystem.canMoveExplore(store.state)) return

    var rect = api._renderer.domElement.getBoundingClientRect()
    api._pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
    api._pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    api._raycaster.setFromCamera(api._pointer, api._camera)

    var hits = api._raycaster.intersectObjects(api._scene.children, true)
    var target = null
    var targetKind = null
    for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object
        while (o && !o.userData.worldId && o.parent) o = o.parent
        if (o && o.userData.worldId) {
            target = { x: o.position.x, y: o.position.z, id: o.userData.worldId }
            targetKind = o.userData.kind || null
            break
        }
    }
    if (!target) {
        var gHit = api._raycaster.intersectObject(api._ground)
        if (gHit[0]) {
            target = { x: gHit[0].point.x, y: gHit[0].point.z }
        }
    }
    if (!target) return

    var ex = store.state.explore
    // Already in range of this NPC/object → talk immediately (no walk refresh loop)
    if (
        target.id &&
        ex &&
        ex.nearId === target.id &&
        mode === 'EXPLORE'
    ) {
        window.exploreInput._autoInteract = false
        window.exploreInput.target = null
        store.dispatch('EXPLORE_INTERACT', {})
        return
    }

    // Click NPC/pickup/door out of range → walk there, then talk once
    if (target.id) {
        window.exploreInput._autoInteract = true
        window.exploreInput._autoInteractId = target.id
    } else {
        window.exploreInput._autoInteract = false
        window.exploreInput._autoInteractId = null
    }
    store.dispatch('EXPLORE_SET_TARGET', { x: target.x, y: target.y })
}

function animatePerson(person, walking, t, phase) {
    var limbs = person.userData.limbs
    if (!limbs) return
    var amp = walking ? (api._reduced ? 0.3 : 0.55) : 0
    var speed = 9
    if (amp > 0) {
        var s = Math.sin(t * speed + (phase || 0))
        limbs.legL.rotation.x = s * amp
        limbs.legR.rotation.x = -s * amp
        limbs.armL.rotation.x = -s * amp * 0.8
        limbs.armR.rotation.x = s * amp * 0.8
    } else {
        limbs.legL.rotation.x *= 0.8
        limbs.legR.rotation.x *= 0.8
        limbs.armL.rotation.x *= 0.8
        limbs.armR.rotation.x *= 0.8
        if (api._motionFull) {
            // Gentle idle sway
            limbs.armL.rotation.z = Math.sin(t * 1.4 + (phase || 0)) * 0.05
            limbs.armR.rotation.z = -Math.sin(t * 1.4 + (phase || 0)) * 0.05
        }
    }
}

function setGroupFade(root, opacity) {
    if (!root) return
    root.traverse(function(obj) {
        if (!obj.material) return
        var mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        for (var i = 0; i < mats.length; i++) {
            var m = mats[i]
            if (!m) continue
            if (m.userData._baseOpacity == null) {
                m.userData._baseOpacity = m.opacity != null ? m.opacity : 1
                m.userData._baseTransparent = !!m.transparent
                m.userData._baseDepthWrite = m.depthWrite !== false
            }
            m.opacity = m.userData._baseOpacity * opacity
            m.transparent = opacity < 0.97 || m.userData._baseTransparent
            m.depthWrite = opacity > 0.8 && m.userData._baseDepthWrite
        }
    })
}

function fadeOccludingBuildings(ex) {
    var c = window.config && window.config.campus
    if (!c || !api._buildingRoots || !api._camera) return
    var cam = api._camera.position
    var list = c.buildings || []
    for (var bi = 0; bi < list.length; bi++) {
        var b = list[bi]
        var root = api._buildingRoots[b.id]
        if (!root) continue
        if (b.walkable) {
            setGroupFade(root, 1)
            continue
        }
        var pad = 10
        var camInside =
            cam.x > b.x - pad &&
            cam.x < b.x + b.w + pad &&
            cam.z > b.y - pad &&
            cam.z < b.y + b.h + pad
        var between = false
        if (!camInside) {
            var dx = ex.x - cam.x
            var dz = ex.y - cam.z
            var t0 = 0
            var t1 = 1
            function clip(p, q) {
                if (p === 0) return q >= 0
                var r = q / p
                if (p < 0) {
                    if (r > t1) return false
                    if (r > t0) t0 = r
                } else {
                    if (r < t0) return false
                    if (r < t1) t1 = r
                }
                return true
            }
            between =
                clip(-dx, cam.x - (b.x + pad)) &&
                clip(dx, b.x + b.w - pad - cam.x) &&
                clip(-dz, cam.z - (b.y + pad)) &&
                clip(dz, b.y + b.h - pad - cam.z) &&
                t0 <= t1 &&
                t0 > 0.02 &&
                t0 < 0.92
        }
        var fade = 1
        if (camInside) fade = 0.16
        else if (between) fade = 0.22
        setGroupFade(root, fade)
    }
}

function frame() {
    if (!api.active) return
    api._raf = requestAnimationFrame(frame)
    var state = window.store && window.store.state
    if (!state || !state.explore || state.app.screen !== 'explore') return

    var ex = state.explore
    var t = api._clock.getElapsedTime()

    var mode = state.app && state.app.gameMode
    var camFrozen =
        mode === 'DIALOGUE' ||
        mode === 'STUDY_CARD' ||
        mode === 'REST_STATION'

    // Player movement + walk cycle
    var moved = 0
    if (api._player) {
        if (api._lastPos) {
            var mdx = ex.x - api._lastPos.x
            var mdy = ex.y - api._lastPos.y
            moved = Math.sqrt(mdx * mdx + mdy * mdy)
        }
        if (!api._posScratch) api._posScratch = { x: 0, y: 0 }
        api._posScratch.x = ex.x
        api._posScratch.y = ex.y
        api._lastPos = api._posScratch
        api._player.position.set(ex.x, 0, ex.y)
        // During talk/study/rest: do not rotate the avatar (avoids view discomfort)
        if (!camFrozen) {
            var yaw = 0
            if (ex.facing === 'left') yaw = -Math.PI / 2
            if (ex.facing === 'right') yaw = Math.PI / 2
            if (ex.facing === 'up') yaw = Math.PI
            if (ex.facing === 'down') yaw = 0
            var cur = api._player.rotation.y
            var diff = yaw - cur
            while (diff > Math.PI) diff -= Math.PI * 2
            while (diff < -Math.PI) diff += Math.PI * 2
            api._player.rotation.y = cur + diff * 0.2
        }
        animatePerson(api._player, !camFrozen && moved > 0.2, t, 0)
    }

    // NPC idle
    var npcIds = Object.keys(api._npcs)
    for (var ni = 0; ni < npcIds.length; ni++) {
        animatePerson(api._npcs[npcIds[ni]], false, t, ni * 1.7)
    }

    syncPickups(state)
    syncHints(ex)
    syncAnimals(ex, api._calm)
    syncProximityFx(ex, t)

    // Gentle animal idle when not in calm mode
    if (!api._calm && !api._reduced) {
        var animalIds = Object.keys(api._animals)
        for (var ani = 0; ani < animalIds.length; ani++) {
            var am = api._animals[animalIds[ani]]
            if (!am || !am.visible) continue
            var baseY = am.userData.isBird ? 40 : 0
            var bounce = Math.sin(t * 1.8 + ani * 1.3) * (am.userData.isBird ? 2.5 : 1.2)
            am.position.y = baseY + bounce
        }
    }

    // Soft expanding ring on interact / surprise
    if (ex.surpriseT > 0.55 && api._lastSurprise <= 0.55) {
        spawnCalmRing(ex.x, ex.y)
    }
    api._lastSurprise = ex.surpriseT || 0

    for (var ri = api._rings.length - 1; ri >= 0; ri--) {
        var rg = api._rings[ri]
        rg.userData.life -= 0.016
        var grow = 1 + (1 - Math.max(0, rg.userData.life)) * 2.2
        rg.scale.set(grow, grow, grow)
        if (rg.material) rg.material.opacity = Math.max(0, rg.userData.life) * 0.5
        if (rg.userData.life <= 0) {
            api._scene.remove(rg)
            disposeObject(rg)
            api._rings.splice(ri, 1)
        }
    }

    // Pickups: gentle float/spin + hop when newly studied
    Object.keys(api._pickups).forEach(function(id) {
        var m = api._pickups[id]
        var orb = m.userData.orb
        if (!orb) return
        var hop = m.userData.hopT || 0
        if (hop > 0) {
            m.userData.hopT = Math.max(0, hop - 0.016)
            orb.position.y = 20 + Math.sin((1 - m.userData.hopT) * Math.PI) * 12
            return
        }
        if (api._motionFull) {
            orb.rotation.y = t * 0.8
            orb.position.y = 20 + Math.sin(t * 1.6 + m.position.x * 0.01) * 2.4
        } else if (!api._reduced) {
            orb.rotation.y = t * 0.35
            orb.position.y = 20 + Math.sin(t * 0.9 + m.position.x * 0.01) * 1.1
        } else {
            orb.position.y = 20
        }
    })

    // Mission stars: calm pulse
    if (!api._reduced) {
        for (var si2 = 0; si2 < api._stars.length; si2++) {
            var sc = 1 + Math.sin(t * 1.4 + si2) * 0.06
            api._stars[si2].scale.set(30 * sc, 30 * sc, 1)
        }
    }

    // Clouds drift (full motion only)
    if (api._motionFull) {
        for (var ci = 0; ci < api._clouds.length; ci++) {
            var cl = api._clouds[ci]
            cl.position.x += 0.06
            if (cl.position.x > 1900) cl.position.x = -300
        }
    }

    // Sensory stations: slow loop, stronger when nearby
    for (var si = 0; si < api._stations.length; si++) {
        var sg = api._stations[si]
        var active =
            ex.nearStationId === sg.userData.worldId ||
            (ex.nearId === sg.userData.worldId && ex.nearKind === 'station')
        var inst = sg.userData.inst
        var dummy = sg.userData.dummy
        var n = sg.userData.count
        if (!inst || !dummy) continue
        var speed = active ? (api._reduced ? 0.35 : 0.7) : 0.12
        for (var j = 0; j < n; j++) {
            var a = (j / n) * Math.PI * 2 + t * speed
            var wave =
                sg.userData.stationKind === 'waves'
                    ? Math.sin(t * 1.1 + j * 0.5) * (active ? 4 : 1)
                    : 0
            var radius =
                sg.userData.stationKind === 'wheel' ? 14 : 12 + (active ? 2 : 0)
            dummy.position.set(
                Math.cos(a) * radius,
                12 + wave + (active ? Math.sin(t * 1.2 + j) * 1.5 : 0),
                Math.sin(a) * radius
            )
            dummy.updateMatrix()
            inst.setMatrixAt(j, dummy.matrix)
        }
        inst.instanceMatrix.needsUpdate = true
    }

    // Fade far-away labels so the view stays calm and uncluttered
    api._labelTick = (api._labelTick || 0) + 1
    if (api._player && api._labelTick % 5 === 0) {
        var wp = new THREE.Vector3()
        for (var li = 0; li < api._labels.length; li++) {
            var lb = api._labels[li]
            lb.getWorldPosition(wp)
            var dist = wp.distanceTo(api._player.position)
            var fade = 1 - Math.min(1, Math.max(0, (dist - 300) / 260))
            lb.material.opacity = fade
            lb.visible = fade > 0.02
        }
    }

    // Camera: lock solid during talk/study/rest so pressing E never swings the view
    if (camFrozen) {
        if (!api._camLock) {
            api._camLock = {
                x: api._camera.position.x,
                y: api._camera.position.y,
                z: api._camera.position.z,
                lx: ex.x,
                ly: 30,
                lz: ex.y - 60
            }
        }
        api._camera.position.set(
            api._camLock.x,
            api._camLock.y,
            api._camLock.z
        )
        if (!api._lookScratch) api._lookScratch = new THREE.Vector3()
        api._lookScratch.set(api._camLock.lx, api._camLock.ly, api._camLock.lz)
        api._camera.lookAt(api._lookScratch)
    } else {
        api._camLock = null
        // Rigid 3/4 high-angle follow (same campus-wide). Do not pitch to
        // top-down when walking south — building fade keeps doors readable.
        var camX = ex.x - 30
        var camY = 260
        var camZ = ex.y + 340
        api._camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.12)
        if (!api._lookScratch) api._lookScratch = new THREE.Vector3()
        api._lookScratch.set(ex.x, 30, ex.y - 60)
        api._camera.lookAt(api._lookScratch)
    }
    fadeOccludingBuildings(ex)

    api._renderer.render(api._scene, api._camera)
}

function resize() {
    if (!api._host || !api._renderer || !api._camera) return
    var w = api._host.clientWidth || 640
    var h = api._host.clientHeight || 400
    api._renderer.setSize(w, h, false)
    api._camera.aspect = w / h
    api._camera.updateProjectionMatrix()
}

function scatterNature(scene, c) {
    var rnd = makePrng(97531)
    var plazaX = (c.plaza && c.plaza.x) || 800
    var plazaZ = (c.plaza && c.plaza.y) || 540
    var placed = 0
    var attempts = 0
    var kinds = ['round', 'pine', 'mint']
    while (placed < 26 && attempts < 400) {
        attempts++
        var x = 50 + rnd() * (c.width - 100)
        var z = 50 + rnd() * (c.height - 100)
        if (window.config.campusSolidAt(x, z, 46)) continue
        // Keep plaza, path band, walkable courts, and interactives clear
        if (Math.sqrt((x - plazaX) * (x - plazaX) + (z - plazaZ) * (z - plazaZ)) < 150) continue
        if (c.softeeVan) {
            var vx = c.softeeVan.x
            var vz = c.softeeVan.y
            if (Math.sqrt((x - vx) * (x - vx) + (z - vz) * (z - vz)) < 180) continue
        }
        if (Math.abs(z - plazaZ - 160) < 80 && x > 150 && x < 1450) continue
        var onCourt = false
        var blds = c.buildings || []
        for (var bi = 0; bi < blds.length; bi++) {
            var bd = blds[bi]
            if (!bd.walkable) continue
            if (x > bd.x - 18 && x < bd.x + bd.w + 18 && z > bd.y - 18 && z < bd.y + bd.h + 18) {
                onCourt = true
                break
            }
        }
        if (onCourt) continue
        var tooClose = false
        var pois = []
            .concat(c.doors || [])
            .concat(c.npcs || [])
            .concat(c.pickups || [])
            .concat(c.sensoryStations || [])
            .concat(c.features || [])
        for (var i = 0; i < pois.length; i++) {
            var px = pois[i].x + (pois[i].w ? pois[i].w / 2 : 0)
            var pz = pois[i].y + (pois[i].h ? pois[i].h / 2 : 0)
            var clearR = pois[i].id === 'feat-bauhinia' ? 90 : 80
            if (pois[i].id === 'feat-softee') clearR = 170
            if (Math.sqrt((x - px) * (x - px) + (z - pz) * (z - pz)) < clearR) {
                tooClose = true
                break
            }
        }
        if (tooClose) continue
        var tree = makeTree(kinds[placed % 3], 0.85 + rnd() * 0.5)
        tree.position.set(x, 0, z)
        tree.rotation.y = rnd() * Math.PI * 2
        scene.add(tree)
        placed++
        if (placed % 3 === 0) {
            var bush = makeBush(0.9 + rnd())
            bush.position.set(
                x + 24 + rnd() * 14,
                bush.position.y,
                z + 10 - rnd() * 20
            )
            scene.add(bush)
        }
    }
}

function mount(host, state) {
    dispose()
    if (!host || !THREE) return false
    if (!window.config || !window.config.campus) return false

    var canvasTest = document.createElement('canvas')
    var gl =
        canvasTest.getContext('webgl2') ||
        canvasTest.getContext('webgl') ||
        canvasTest.getContext('experimental-webgl')
    if (!gl) return false

    api._host = host
    var motion =
        state && state.app && state.app.sensory && state.app.sensory.motion
    api._reduced = motion === 'off'
    api._motionFull = motion === 'full'
    api._calm = !!(
        state &&
        state.app &&
        state.app.sensory &&
        state.app.sensory.calmVisuals
    )
    api._lastSurprise = 0
    api._lastPos = null
    api._camLock = null
    api._rings = []
    api._stars = []
    api._clouds = []
    api._labels = []
    api._hints = {}
    api._lastWalkKey = ''

    var c = window.config.campus
    var scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2('#d4ebf7', 0.00055)
    api._scene = scene
    scene.add(makeSky())

    var camera = new THREE.PerspectiveCamera(36, 1, 1, 5200)
    camera.position.set(c.spawn.x - 30, 250, c.spawn.y + 320)
    api._camera = camera

    var renderer = new THREE.WebGLRenderer({ antialias: !api._reduced, alpha: false })
    // Cap DPR for mobile/perf (debug-profiler recipe)
    var dprCap = api._reduced ? 1 : 1.75
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = !api._reduced
    if (THREE.PCFSoftShadowMap) renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.className = 'explore-three-canvas'
    renderer.domElement.setAttribute('aria-label', '3D campus')
    host.insertBefore(renderer.domElement, host.firstChild)
    api._renderer = renderer

    // Calm premium lighting stack (key + fill + rim) — soft, readable, not neon
    scene.add(new THREE.AmbientLight(0xfff4e6, 0.42))
    var hemi = new THREE.HemisphereLight(0xc8e7ff, 0x6fbf72, 0.72)
    scene.add(hemi)
    var sun = new THREE.DirectionalLight(0xffe8c8, 1.45)
    sun.position.set(420, 640, 260)
    sun.castShadow = !api._reduced
    var shadowRes = api._reduced ? 512 : 1536
    sun.shadow.mapSize.set(shadowRes, shadowRes)
    sun.shadow.radius = 4
    sun.shadow.bias = -0.00035
    sun.shadow.camera.left = -900
    sun.shadow.camera.right = 900
    sun.shadow.camera.top = 900
    sun.shadow.camera.bottom = -900
    sun.shadow.camera.far = 1800
    scene.add(sun)
    var fill = new THREE.DirectionalLight(0xb8d8ff, 0.35)
    fill.position.set(-320, 280, -180)
    scene.add(fill)
    var rim = new THREE.DirectionalLight(0xfff0d8, 0.28)
    rim.position.set(-80, 180, 420)
    scene.add(rim)

    // Ground with grass texture
    var ground = new THREE.Mesh(
        new THREE.PlaneGeometry(c.width + 400, c.height + 400),
        new THREE.MeshStandardMaterial({
            map: makeGrassTexture(),
            roughness: 0.92,
            metalness: 0,
            color: hex('#e8f5e4')
        })
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.set(c.width / 2, 0, c.height / 2)
    ground.receiveShadow = true
    scene.add(ground)
    api._ground = ground

    // Path ribbon + plaza (Roblox-style central hub)
    var plazaX = (c.plaza && c.plaza.x) || 800
    var plazaZ = (c.plaza && c.plaza.y) || 540
    var pathMat = new THREE.MeshStandardMaterial({
        color: hex('#e6d6a8'),
        roughness: 0.88,
        metalness: 0.02
    })
    var plaza = new THREE.Mesh(new THREE.CircleGeometry(108, 48), pathMat)
    plaza.rotation.x = -Math.PI / 2
    plaza.position.set(plazaX, 0.5, plazaZ)
    plaza.receiveShadow = true
    scene.add(plaza)
    var plazaInner = new THREE.Mesh(
        new THREE.CircleGeometry(42, 32),
        new THREE.MeshStandardMaterial({
            color: hex('#f3e9c4'),
            roughness: 0.82,
            metalness: 0.04
        })
    )
    plazaInner.rotation.x = -Math.PI / 2
    plazaInner.position.set(plazaX, 0.65, plazaZ)
    plazaInner.receiveShadow = true
    scene.add(plazaInner)
    var plazaRing = new THREE.Mesh(
        new THREE.RingGeometry(94, 104, 48),
        new THREE.MeshStandardMaterial({ color: hex('#c9b67a'), roughness: 0.95 })
    )
    plazaRing.rotation.x = -Math.PI / 2
    plazaRing.position.set(plazaX, 0.7, plazaZ)
    scene.add(plazaRing)

    // Soft wayfinding post at plaza center (landmark readability)
    var hubPost = new THREE.Group()
    var hubPole = new THREE.Mesh(
        new THREE.CylinderGeometry(4, 5, 54, 8),
        new THREE.MeshStandardMaterial({ color: hex('#8b6a45'), roughness: 0.85 })
    )
    hubPole.position.y = 27
    hubPost.add(hubPole)
    var hubTop = new THREE.Mesh(
        new THREE.SphereGeometry(10, 12, 10),
        new THREE.MeshStandardMaterial({
            color: hex('#f5e6a8'),
            emissive: hex('#e8d48a'),
            emissiveIntensity: 0.2,
            roughness: 0.55
        })
    )
    hubTop.position.y = 58
    hubPost.add(hubTop)
    hubPost.position.set(plazaX, 0, plazaZ)
    scene.add(hubPost)

    // Colored bent paths from plaza to every building door
    for (var pi = 0; pi < c.buildings.length; pi++) {
        var bld = c.buildings[pi]
        var pColor = pathColorForBuilding(c, bld)
        var doorX = bld.doorX != null ? bld.doorX : bld.x + bld.w / 2
        var doorZ = bld.doorY != null ? bld.doorY : bld.y + bld.h + 8
        var bend = 25 + (pi % 3) * 15
        if (pi % 2 === 0) bend = -bend
        scene.add(makeBentPath(plazaX, plazaZ, doorX, doorZ, pColor, 16, bend))
    }

    api._buildingRoots = {}
    api._glbLoadToken += 1
    for (var i = 0; i < c.buildings.length; i++) {
        var bEnt = c.buildings[i]
        var shell = new THREE.Group()
        shell.name = 'building-' + bEnt.id
        shell.add(makeBuilding(bEnt))
        api._buildingRoots[bEnt.id] = shell
        scene.add(shell)
    }

    // Async GLB swaps (hall → assets/main.glb); procedural stays on failure
    mountBuildingGlbs(c)

    // Quiet Garden decor near sensory stations (~100, 450)
    scene.add(makeQuietGarden(100, 450))

    // Perimeter fence + always-parked school ice cream van (DESIGN §30)
    scene.add(makeCampusFence(c.width, c.height))
    var vanSpec = c.softeeVan || { x: 1380, y: 520 }
    scene.add(makeParkingPad(vanSpec.x, vanSpec.y))
    var vanMesh = makeSofteeVan()
    vanMesh.position.set(vanSpec.x, 0, vanSpec.y)
    scene.add(vanMesh)

    // Chunky feature props at config positions
    mountFeatures(c)

    // Campus animals from config
    mountAnimals(c, state.explore || {}, api._calm)

    // Nature + furniture
    scatterNature(scene, c)
    var benchSpots = [
        { x: plazaX - 100, z: plazaZ + 80, r: 0.4 },
        { x: plazaX + 100, z: plazaZ + 80, r: -0.4 },
        { x: plazaX, z: plazaZ - 80, r: Math.PI }
    ]
    for (var bs = 0; bs < benchSpots.length; bs++) {
        var bench = makeBench()
        bench.position.set(benchSpots[bs].x, 0, benchSpots[bs].z)
        bench.rotation.y = benchSpots[bs].r
        scene.add(bench)
    }
    var lampSpots = [
        { x: 400, z: 660 },
        { x: 640, z: 690 },
        { x: 950, z: 730 },
        { x: 1200, z: 700 },
        { x: 680, z: 960 },
        { x: 1140, z: 970 },
        { x: 430, z: 620 }
    ]
    for (var ls = 0; ls < lampSpots.length; ls++) {
        var lamp = makeLamp()
        lamp.position.set(lampSpots[ls].x, 0, lampSpots[ls].z)
        scene.add(lamp)
    }

    // Clouds
    var cloudRnd = makePrng(555111)
    for (var cc = 0; cc < 6; cc++) {
        var cloud = makeCloud(cloudRnd)
        cloud.position.set(
            cloudRnd() * (c.width + 600) - 300,
            360 + cloudRnd() * 90,
            cloudRnd() * c.height
        )
        scene.add(cloud)
        api._clouds.push(cloud)
    }

    // Doors / portals
    for (var d = 0; d < c.doors.length; d++) {
        var portal = makeMissionPortal(c.doors[d])
        scene.add(portal)
        api._doors[c.doors[d].id] = portal
    }

    // Calm sensory stations
    api._stations = []
    var stations = c.sensoryStations || []
    for (var s = 0; s < stations.length; s++) {
        var stMesh = makeSensoryStation(stations[s])
        scene.add(stMesh)
        api._stations.push(stMesh)
    }

    // In-world schedule board (Build Spec §3.8) — plaza near spawn
    var boardProgress =
        state.app && state.app.progress ? state.app.progress : { completed: {} }
    api._scheduleBoard = makeScheduleBoard(boardProgress)
    api._scheduleBoard.position.set(760, 0, 620)
    api._scheduleBoard.rotation.y = 0.35
    scene.add(api._scheduleBoard)
    api._scheduleSig = ''
    refreshSchedule(boardProgress)

    // NPCs
    for (var n = 0; n < c.npcs.length; n++) {
        var npc = c.npcs[n]
        var person = makePerson(roleStyle(npc.role, npc))
        person.position.set(npc.x, 0, npc.y)
        person.userData.worldId = npc.id
        person.userData.kind = 'npc'
        // Face toward plaza
        person.rotation.y = Math.atan2(plazaX - npc.x, plazaZ - npc.y)
        // No always-on NPC nameplates — single HUD prompt only
        scene.add(person)
        api._npcs[npc.id] = person
    }

    // Player
    var player = makePerson({
        body: '#f2a93b',
        accent: '#2f6fbf',
        hair: '#4a3524',
        skin: '#f6cfa4'
    })
    player.position.set(state.explore.x, 0, state.explore.y)
    scene.add(player)
    api._player = player

    api._pickups = {}
    syncPickups(state)

    // World highlight only (no text billboard — HUD owns the one prompt)
    api._proxBillboard = null
    api._focusRing = makeFocusRing()
    scene.add(api._focusRing)
    api._walkPing = makeWalkPing()
    scene.add(api._walkPing)
    syncHints(state.explore || {})

    api._raycaster = new THREE.Raycaster()
    api._pointer = new THREE.Vector2()
    api._clock = new THREE.Clock()

    resize()
    window.addEventListener('resize', resize)
    renderer.domElement.addEventListener('click', onPointer)

    api.active = true
    host.classList.add('explore-three-on')
    var svgWorld = host.querySelector('#explore-world')
    if (svgWorld) svgWorld.style.visibility = 'hidden'

    frame()
    return true
}

function sync(state) {
    if (!api.active) return
    if (state && state.app && state.app.sensory) {
        api._reduced = state.app.sensory.motion === 'off'
        api._motionFull = state.app.sensory.motion === 'full'
        api._calm = !!state.app.sensory.calmVisuals
    }
    syncPickups(state)
    if (state && state.explore) syncAnimals(state.explore, api._calm)
}

function dispose() {
    api.active = false
    api._glbLoadToken += 1
    if (api._raf) cancelAnimationFrame(api._raf)
    api._raf = 0
    window.removeEventListener('resize', resize)
    if (api._renderer) {
        api._renderer.domElement.removeEventListener('click', onPointer)
        if (api._renderer.domElement.parentNode) {
            api._renderer.domElement.parentNode.removeChild(api._renderer.domElement)
        }
        api._renderer.dispose()
    }
    if (api._host) {
        api._host.classList.remove('explore-three-on')
        var svgWorld = api._host.querySelector('#explore-world')
        if (svgWorld) svgWorld.style.visibility = ''
    }
    if (api._scene) disposeObject(api._scene)
    api._host = null
    api._renderer = null
    api._scene = null
    api._camera = null
    api._ground = null
    api._player = null
    api._pickups = {}
    api._npcs = {}
    api._doors = {}
    api._labels = []
    api._rings = []
    api._stations = []
    api._clouds = []
    api._stars = []
    api._buildingRoots = {}
    api._hints = {}
    api._proxBillboard = null
    api._focusRing = null
    api._walkPing = null
    api._lastWalkKey = ''
    api._lastSurprise = 0
    api._lastPos = null
    api._camLock = null
    api._scheduleBoard = null
    api._scheduleSig = ''
    api._animals = {}
    api._features = {}
    api._calm = false
}

window.exploreThree = {
    available: true,
    mount: mount,
    sync: sync,
    dispose: dispose,
    refreshSchedule: refreshSchedule,
    makeCampusFence: makeCampusFence,
    makeSofteeVan: makeSofteeVan,
    makeExploreMarker: makeExploreMarker,
    footballGoalFaceSigns: function() {
        var g = window.config.campus && window.config.campus.footballGoals
        return {
            west: g ? g.westFaceSign : 1,
            east: g ? g.eastFaceSign : -1
        }
    },
    isActive: function() {
        return api.active
    }
}

export default window.exploreThree
