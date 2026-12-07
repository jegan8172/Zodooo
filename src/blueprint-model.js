import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const finishes = {
  software: { color: 0x879aff, loops: 3, twist: 0.56 },
  automation: { color: 0x4fdfc4, loops: 2, twist: 0.94 },
  security: { color: 0xffae72, loops: 4, twist: 0.32 },
}

export function createModel(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  host.append(renderer.domElement)
  const scene = new THREE.Scene()
  const studio = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(studio, 0.04).texture
  studio.dispose()
  pmrem.dispose()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  camera.position.set(0.3, 1.0, 6.3)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.enableZoom = false
  controls.enablePan = false
  controls.autoRotateSpeed = 1.7
  controls.rotateSpeed = 0.78
  // Vertical swipes still scroll the landing page.
  renderer.domElement.style.touchAction = 'pan-y'
  renderer.domElement.style.cursor = 'grab'

  const crystal = new THREE.MeshPhysicalMaterial({
    color: 0x879aff, metalness: 0.22, roughness: 0.12, transmission: 0.38,
    thickness: 0.8, ior: 1.5, clearcoat: 1, flatShading: true,
  })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.84, 1), crystal)
  scene.add(core)
  const metal = new THREE.MeshStandardMaterial({ color: 0xdbe6ff, metalness: 0.93, roughness: 0.2 })
  const accent = new THREE.MeshStandardMaterial({ color: 0x879aff, metalness: 0.58, roughness: 0.22 })
  const bands = []
  for (let i = 0; i < 4; i++) {
    const points = Array.from({ length: 96 }, (_, j) => {
      const t = j * Math.PI / 48
      return new THREE.Vector3(1.5 * Math.cos(t), 1.04 * Math.sin(t), 0.21 * Math.sin(2 * t))
    })
    const curve = new THREE.CatmullRomCurve3(points, true)
    const band = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, i === 0 ? 0.065 : 0.04, 10, true), i === 0 ? accent : metal)
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), accent)
    bead.position.copy(curve.getPoint(i / 4))
    band.add(bead)
    scene.add(band)
    bands.push(band)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false, frame = 0, last = 0
  function render(now) {
    frame = 0
    controls.autoRotate = !reduced.matches
    controls.enableDamping = !reduced.matches
    controls.update(last ? Math.min((now - last) / 1000, 0.05) : 0)
    last = now
    renderer.render(scene, camera)
    if (!reduced.matches) schedule()
  }
  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(render)
  }
  controls.addEventListener('change', schedule)
  reduced.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; schedule() }).observe(host)
  new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight) return
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    camera.aspect = host.clientWidth / host.clientHeight
    camera.zoom = Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    schedule()
  }).observe(host)
  return { select(category) {
    const finish = finishes[category] || finishes.software
    crystal.color.setHex(finish.color)
    accent.color.setHex(finish.color)
    bands.forEach((band, i) => {
      band.visible = i < finish.loops
      band.rotation.set(i * Math.PI / finish.loops + 0.2, i * finish.twist, -0.45 + i * 0.36)
    })
    schedule()
  } }
}
