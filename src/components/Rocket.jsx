import { useEffect, useRef } from 'react'
import * as T from 'three'


// Each stop gives viewport x/y, apparent diameter, heading and bank.
const routes = [
  [[.78,.54,460,31,-18],[.64,.5,760,104,42],[.12,.58,310,213,125]],
  [[.06,.56,108,210,150]],
  [[.05,.42,96,165,220],[.46,.72,210,90,300],[.95,.55,98,35,360]],
  [[.95,.38,90,180,410],[.5,.63,140,250,490],[.05,.54,95,205,550]],
  [[.06,.59,100,110,630],[.94,.41,160,55,720]],
  [[.92,.68,104,215,790],[.67,.32,130,285,870],[.96,.46,95,100,990]],
  [[.88,.77,98,210,1080],[.42,.34,170,300,1160],[.05,.51,88,190,1260]],
  [[.055,.41,92,166,1320],[.06,.75,98,195,1400]],
  [[.13,.62,88,55,1440],[.38,.48,98,40,1490]],
  [[.05,.54,80,12,1530]],
  [[.94,.6,125,0,1620]]
]
function mount(canvas, entrance, showcase) {
  let renderer
  try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}) } catch { renderer=null }
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,40)
  camera.position.z=10
  let env
  if (renderer) {
    const studio = new T.Scene()
    studio.background = new T.Color(0x92796b)
    const panelGeometry = new T.PlaneGeometry()
    const panels = [
      { position:[-3,2,4], size:[2.4,8], color:0xffe4cd, power:4.4 },
      { position:[3,.4,3], size:[1.1,7], color:0xfff2dd, power:3.1 },
      { position:[-2,-2,-4], size:[3,5], color:0xf19762, power:2.3 }
    ]
    for (const {position,size,color,power} of panels) {
      const material = new T.MeshBasicMaterial({color})
      material.color.multiplyScalar(power)
      const panel = new T.Mesh(panelGeometry,material)
      panel.position.set(...position)
      panel.scale.set(...size,1)
      panel.lookAt(0,0,0)
      studio.add(panel)
    }
    const pm = new T.PMREMGenerator(renderer)
    env = pm.fromScene(studio,.025)
    scene.environment = env.texture
    studio.children.forEach(panel=>panel.material.dispose())
    panelGeometry.dispose()
    pm.dispose()
  }
  const ship=new T.Group()
  scene.add(ship)
  const key=new T.DirectionalLight(0xffead7,1.15)
  key.position.set(4,6,5)
  const rim=new T.DirectionalLight(0xffbd86,4)
  rim.position.set(-4,2,-2)
  scene.add(key,rim)
  const violet = new T.MeshPhysicalMaterial({
    color:0xff791d, metalness:.74, roughness:.29, clearcoat:.20, clearcoatRoughness:.32
  })
  const copper = new T.MeshStandardMaterial({color:0xb57950,metalness:.78,roughness:.33})

  function addPart(geometry,material,x,y,z) {
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    ship.add(mesh)
    return mesh
  }
  const sphere=new T.SphereGeometry(1,64,40)
  for(const [radius,y] of [[.76,-.36],[.50,.99],[.36,1.94]]) {
    addPart(sphere,violet,0,y,0).scale.setScalar(radius)
  }
  const silhouette=new T.Shape()
  silhouette.moveTo(.72,-.48)
  silhouette.quadraticCurveTo(.89,-.78,.94,-1.17)
  silhouette.quadraticCurveTo(.78,-1.08,.57,-.91)
  silhouette.quadraticCurveTo(.70,-.69,.72,-.48)
  const blade=new T.ExtrudeGeometry(silhouette,{
    depth:.085,bevelSize:.021,bevelThickness:.025,bevelSegments:4
  })
  blade.translate(0,0,-.0425)
  for(const side of [-1,1]) addPart(blade,[violet,copper],0,0,0).scale.x=side

  const burnTime = {value: 0}
  const flame = new T.Group()
  flame.position.y = -1.13
  ship.add(flame)
  // Revolved shells give the exhaust depth as the rocket banks.
  for (const core of [false, true]) {
    const profile = []
    for (let ring = 0; ring <= 40; ring++) {
      const t = ring / 40
      const width = (.15 + .18 * Math.sin(Math.PI * t)) * (1 - t) ** .78
      profile.push(new T.Vector2(width * (core ? .68 : 1), -t * (core ? .83 : 1.45)))
    }
    const material = new T.ShaderMaterial({
      uniforms: {time: burnTime, lengthY: {value: core ? .83 : 1.45}, core: {value: Number(core)}},
      transparent: true, depthWrite: false,
      vertexShader: `
        uniform float time, lengthY;
        varying float t, facing, ripple;
        void main(){
          t = clamp(-position.y / lengthY, 0., 1.);
          float angle = atan(position.z, position.x);
          ripple = sin(3.*angle + 14.*t - time*8.) + .45*sin(5.*angle - 21.*t + time*11.);
          vec3 p = position;
          p.xz *= 1. + .14*t*ripple;
          p.y += .09*t*t*ripple;
          p.x += .095*t*t*sin(10.*t-time*6.);
          p.z += .052*t*t*cos(12.*t-time*7.);
          vec4 view = modelViewMatrix * vec4(p,1.);
          facing = abs(dot(normalize(normalMatrix*normal),normalize(-view.xyz)));
          gl_Position = projectionMatrix*view;
        }`,
      fragmentShader: `
        uniform float core;
        varying float t, facing, ripple;
        void main(){
          float heat = clamp(.65*facing + .45*(1.-t) + .09*ripple,0.,1.);
          vec3 gasBlue = mix(vec3(.08,.32,1.), vec3(.40,.86,1.), heat * core);
          float burn = t + .035 * ripple;
          vec3 color = mix(gasBlue, vec3(1.,.85,.28), smoothstep(.22,.53,burn));
          color = mix(color, vec3(1.,.36,.045), smoothstep(.49,.83,burn));
          float alpha = mix(.22+.42*facing,.90,core)*(1.-smoothstep(.64,1.,t));
          gl_FragColor = vec4(color,alpha);
        }`
    })
    const shell = new T.Mesh(new T.LatheGeometry(profile.reverse(), 36), material)
    shell.renderOrder = core ? 1 : 2
    flame.add(shell)
  }
  const sparks = new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:0xff9a31}), 24)
  sparks.frustumCulled = false
  flame.add(sparks)
  const ember = new T.Object3D()
  function animateFire(seconds, thrust) {
    burnTime.value = seconds
    flame.scale.y = 1 + .16*thrust
    for (let i=0; i<sparks.count; i++) {
      const age = (seconds*(.75+.045*(i%9)) + i*.618034) % 1
      const angle = i*2.4 + age*.7
      const spread = .11 + age*(.13+.04*(i%5))
      ember.position.set(Math.cos(angle)*spread, -.10-age*(1.24+.085*(i%6)), Math.sin(angle)*spread)
      const radius = .011*Math.sin(Math.PI*age)
      ember.scale.set(radius,radius*(2+age),radius)
      ember.updateMatrix()
      sparks.setMatrixAt(i,ember.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
  addPart(new T.CylinderGeometry(.19,.16,.08,40),copper,0,-1.10,0)
  const main=document.querySelector('.landing-copy')
  const sections=[...main.querySelectorAll(':scope > section')]
  const sequence=document.querySelector(".flight-sequence")
  const home=document.getElementById("home")
  const palettes=[
    ["#fbf9ff","#070708"],["#eee6ff","#21152f"],["#fff7ef","#120e0b"],
    ["#fbf9ff","#070708"],["#e6ddff","#24153e"],["#faf8ff","#09080b"],
    ["#edeaff","#151220"],["#fff6e9","#16110d"],["#eee3ff","#201331"],
    ["#fbf9ff","#0b0b0c"],["#ffebd5","#28160d"]
  ]
  // Offsets from the hero pose: viewport fractions in x/y, camera distance in z.
  const approach = new T.CubicBezierCurve3(
    new T.Vector3(-.92, .32, 2.1),
    new T.Vector3(-.55, .31, 1.2),
    new T.Vector3(-.075, .14, .25),
    new T.Vector3(0, 0, 0)
  )
  const arrivalPose = new T.Vector3()
  const flightDirection = new T.Vector3()
  const born=performance.now()
  let boundaries=[],chapter=-1,speed=0
  let sceneStart,sceneEnd,folderStart,folderSpan
  let previous=-1,points=[],frame,last=0,launch=-Infinity,small,map
  let canvasSide = 100
  let fullResolution = 896
  function measure(){
    small=innerWidth<800
    canvasSide = small ? Math.ceil(Math.max(innerWidth * 1.65, innerHeight * .91)) : 896
    fullResolution = small ? Math.min(1536, Math.ceil(canvasSide * devicePixelRatio)) : 896
    if (renderer && canvas.width !== fullResolution) renderer.setSize(fullResolution, fullResolution, false)
    canvas.style.width = canvas.style.height = canvasSide + 'px'
    canvas.style.left = canvas.style.top = -canvasSide / 2 + 'px'
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight)
    const starts=[0,...sections.map(s=>Math.max(0,s.getBoundingClientRect().top+scrollY-innerHeight*.42)),max]
    const folder=main.querySelector(".process-step-stack")?.getBoundingClientRect()
    folderStart=folder ? folder.top+scrollY : Infinity
    folderSpan=folder ? Math.max(1,folder.height-innerHeight) : 1
    boundaries=starts.slice(0,-1)
    map=main.querySelector(".flight-map")?.getBoundingClientRect()
    if(map) map={x:map.x,y:map.y+scrollY,w:map.width}
    points=[]
    routes.forEach((row,i)=>row.forEach((pose,j)=>{
      const t=starts[i]+(starts[i+1]-starts[i])*j/row.length
      points.push([Math.min(max,t),...pose])
    }))
    sceneStart=sequence.getBoundingClientRect().top+scrollY
    sceneEnd=sceneStart+Math.max(1,(sequence.offsetHeight-innerHeight)*.58)
    points=points.filter(p=>p[0]===0 || p[0]>=starts[1])
    points.push(
      [sceneStart*.52,.88,.47,650,72,26],
      [sceneStart,.76,.45,790,135,70],
      [(sceneStart+sceneEnd)/2,.47,.51,910,225,116],
      [sceneEnd,.15,.55,710,322,166],
      [(sceneEnd+starts[1])/2,.06,.54,420,402,182]
    )
    points.sort((a,b)=>a[0]-b[0])
    points=points.filter((p,j)=>!j || p[0]>points[j-1][0])
    // Take the short turn across the 360 degree boundary.
    for(let j=1;j<points.length;j++){
      const delta=points[j][4]-points[j-1][4]
      points[j][4]-=360*Math.round(delta/360)
    }
  }
  function fly(){launch=performance.now()}
  function draw(now){
    frame=requestAnimationFrame(draw)
    if (entrance.current.offset === 0 && now-last < 30 && Math.abs(scrollY-previous) < 1) return
    const dt=Math.max(1,now-last)
    speed+=(Math.min(1,Math.abs(scrollY-previous)/dt*.4)-speed)*(1-Math.exp(-dt/120))
    last=now
    const active=Math.max(0,boundaries.findLastIndex(y=>scrollY>=y))
    if(active!==chapter){
      chapter=active
      const [light,dark]=palettes[active]
      home.style.setProperty("--scene-light",light)
      home.style.setProperty("--scene-dark",dark)
    }
    previous=scrollY
    const i=points.findLastIndex(p=>p[0]<=scrollY)
    const a=points[Math.max(0,i)],b=points[i+1]||a
    const u=T.MathUtils.clamp((scrollY-a[0])/Math.max(1,b[0]-a[0]),0,1)
    // Time-weighted cubic tangents carry momentum across section boundaries.
    const before=points[i-1]||a,after=points[i+2]||b
    const span=b[0]-a[0]
    function mix(k){
      const left=span*(b[k]-before[k])/Math.max(1,b[0]-before[0])
      const right=span*(after[k]-a[k])/Math.max(1,after[0]-a[0])
      return T.MathUtils.lerp(a[k],b[k],u*u*(3-2*u))+u*(1-u)*((1-u)*left-u*right)
    }
    const stage=(scrollY-sceneStart)/(sceneEnd-sceneStart)
    const age=(now-launch)/1000
    
    entrance.current.onFrame?.()
    const intro=entrance.current.offset
    const finale=T.MathUtils.smoothstep(scrollY,boundaries.at(-1)-innerHeight*.65,boundaries.at(-1))
    let x=small?innerWidth-28:innerWidth*mix(1)
    let y=innerHeight*mix(2)+4*Math.sin(now*.002)
    // Sweep around the folder while its six cards advance.
    const process=(scrollY-folderStart)/folderSpan
    const orbitWeight=T.MathUtils.smoothstep(process,-.14,.12)*(1-T.MathUtils.smoothstep(process,.88,1.14))
    const angle=process*Math.PI*2
    if(orbitWeight>0 && !small){
      x=T.MathUtils.lerp(x,innerWidth*(.5-.39*Math.cos(angle)),orbitWeight)
      y=T.MathUtils.lerp(y,innerHeight*(.52-.31*Math.sin(angle)),orbitWeight)
    }
    let route=0
    if(map && !small){
      const p=T.MathUtils.clamp((scrollY-map.y+innerHeight*.78)/(innerHeight*.54),0,1)
      route=Math.min(1,p*6,(1-p)*6)
      const q=T.MathUtils.clamp((p-.16)/.68,0,1)
      x=T.MathUtils.lerp(x,map.x+(42+316*q)*map.w/400,route)
      y=T.MathUtils.lerp(y,map.y-scrollY+(76-220*q+184*q*q)*map.w/400-18,route)
    }
    const opening=1-T.MathUtils.smoothstep(scrollY,0,innerHeight*.82)
    // Keep the opening pose beside the desktop copy and below the mobile actions.
    x=T.MathUtils.lerp(small ? innerWidth*mix(1) : x,innerWidth*(small ? .73 : .79),opening)
    y=T.MathUtils.lerp(y,innerHeight*(small ? .83 : .54)+Math.sin(now*.00155)*(small ? 5 : 12)*T.MathUtils.smoothstep(1-intro,.85,1)-scrollY*.15,opening)
    const focus=T.MathUtils.smoothstep(stage,-.55,0)*(1-T.MathUtils.smoothstep(stage,1,1.55))
    const unit=Math.min(innerWidth/950,innerHeight/510,2.5)
    const desktop=Math.max(Math.min(innerHeight*1.24,innerWidth*.95),mix(3)*unit*1.42)
    const mobile=T.MathUtils.lerp(Math.max(innerWidth*1.65,innerHeight*.91)*(1+focus*.32),Math.min(innerWidth*1.65,innerHeight*.76),opening)
    const size=small?mobile:T.MathUtils.lerp(desktop,Math.min(innerHeight*1.02,innerWidth*.72),opening)
    // Orbit the model and push through the close-up before pulling back.
    const orbit=Math.sin(mix(5)*Math.PI/180)
    const closeup=Math.exp(-((stage-.46)**2)/.08)
    const arrival = 1 - intro
    if (intro > 0) approach.getPoint(arrival, arrivalPose)
    else arrivalPose.set(0, 0, 0)
    const bank = Math.sin(Math.PI * arrival) ** 2
    const radius=10-2.55*closeup-1.1*finale+arrivalPose.z
    camera.position.setFromSphericalCoords(radius,Math.PI/2+.24*orbit,.48*orbit)
    camera.lookAt(0,0,0)
    key.position.set(4+4*orbit,6,5)
    rim.intensity=1.45+.65*closeup
    const lightAngle=mix(5)*Math.PI/180
    scene.environmentRotation.set(.12*Math.sin(lightAngle),.45+lightAngle*.74,-.16)
    x += innerWidth * arrivalPose.x
    y += innerHeight * arrivalPose.y * (small ? .75 : 1)
    // Cross in front of the device scene only while outside the reading area.
    // Follow the same scrubbed clock as the hinge and screen illumination.
    const progress = showcase.current.progress
    const pass = T.MathUtils.smoothstep(progress, 0, .19) * (1 - T.MathUtils.smoothstep(progress, .57, 1))
    const crossing = T.MathUtils.smoothstep(progress, .04, .54)
    x = T.MathUtils.lerp(x, innerWidth * (.11 + .78 * crossing), pass)
    y = T.MathUtils.lerp(y, innerHeight * (.56 - .14 * Math.sin(Math.PI * crossing)), pass)
    let displaySize = T.MathUtils.lerp(size, Math.min(innerWidth * .46, innerHeight * .57), pass)
    const through = showcase.current.portalPass
    const behindWord = T.MathUtils.smoothstep(through, 0, .62) * (1 - progress)
    const eyeX = innerWidth * showcase.current.eyeX
    const wordWidth = showcase.current.wordWidth
    x = T.MathUtils.lerp(x, eyeX + wordWidth * (.32 * through - .28), behindWord)
    y = T.MathUtils.lerp(y, innerHeight * .5 + wordWidth * .095 * (1 - through) ** 2, behindWord)
    displaySize = T.MathUtils.lerp(displaySize, wordWidth * .27, behindWord)
    // Settle the rocket inside the final contact scene instead of carrying the
    // previous waypoint beyond the viewport edge.
    if (finale > 0) {
      x = T.MathUtils.lerp(x, innerWidth * (small ? .72 : .79), finale)
      y = T.MathUtils.lerp(y, innerHeight * (small ? .74 : .63), finale)
      displaySize = T.MathUtils.lerp(
        displaySize,
        small
          ? Math.max(innerWidth * 1.48, innerHeight * .86)
          : Math.min(innerHeight * 1.02, innerWidth * .72),
        finale
      )
    }
    const foreground=stage>1.12 && scrollY<boundaries[1]-innerHeight*.32
    canvas.classList.toggle("flight-front",age<1.15)
    const edge=Math.min(x,innerWidth-x)/innerWidth
    const side=1-T.MathUtils.smoothstep(edge,.05,.34)
    const background=small ? .23+side*.14 : .24+side*.45
    const visibility=T.MathUtils.lerp(background+focus*.25,1,opening)
    const portalFade = 1 - T.MathUtils.smoothstep(through, .8, 1) * (1 - T.MathUtils.smoothstep(progress,.90,1))
    canvas.style.opacity=Math.max(route*.48,visibility,finale*.55,foreground ? .76 * (1 - T.MathUtils.smoothstep(progress, .4, .69)) : 0,age<1.15?1:0)* T.MathUtils.smoothstep(arrival, 0, .16) * portalFade
    canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+displaySize/canvasSide+')'
    function sectionWeight(index) {
      const start=boundaries[index], end=boundaries[index+1]
      const transition=Math.min(innerHeight*.52,(end-start)*.35)
      return T.MathUtils.smoothstep(scrollY,start-transition,start)*
        (1-T.MathUtils.smoothstep(scrollY,end-transition,end))
    }
    const reveal=sectionWeight(3)
    const edgeTurn=sectionWeight(4)+.9*sectionWeight(5)
    const restingHeading = -.24 + orbit*.35
    let flightHeading = restingHeading
    if (intro > 0) {
      approach.getTangent(arrival, flightDirection)
      flightHeading = -Math.atan2(flightDirection.x * innerWidth, -flightDirection.y * innerHeight * (small ? .75 : 1))
      flightHeading = T.MathUtils.lerp(flightHeading, restingHeading, T.MathUtils.smoothstep(arrival, .83, 1))
    }
    ship.rotation.set(
      .14 + orbit*.22 + reveal*.32 - bank*.09,
      .24 + orbit*.56 + edgeTurn*.68 + bank*.22,
      T.MathUtils.lerp(flightHeading, -1.26, Math.max(pass, behindWord))
    )
    animateFire((now-born)/1000, speed + entrance.current.flare + .8 * bank * (1 - T.MathUtils.smoothstep(arrival, .52, .83)))
    if(renderer && !renderer.getContext().isContextLost()){
      if (portalFade === 0) return
      // Keep the small portal silhouette at device resolution without shading a full-size canvas.
      const required = displaySize * devicePixelRatio
      // The subdued orbit behind the process cards needs fewer pixels than the hero close-up.
      const targetResolution = small && orbitWeight > 0 ? Math.min(fullResolution, 768) : fullResolution
      if (small && required < 448 && canvas.width > 512) renderer.setSize(512, 512, false)
      else if (required > 512 && canvas.width !== targetResolution) renderer.setSize(targetResolution, targetResolution, false)
      if(canvas.style.background) canvas.style.background=''
      renderer.render(scene,camera)
    }else{
      canvas.style.background='url(/violet-rocket.svg) center / contain no-repeat'
      canvas.style.transform+=' rotate(-4deg)'
    }
  }
  const observer=new ResizeObserver(measure)
  observer.observe(document.body);sections.forEach(s=>observer.observe(s))
  window.addEventListener('resize',measure)
  window.addEventListener('rocket-launch',fly)
  measure();frame=requestAnimationFrame(draw)
  return ()=>{
    home.style.removeProperty("--scene-light")
    home.style.removeProperty("--scene-dark")
    cancelAnimationFrame(frame);observer.disconnect()
    window.removeEventListener('resize',measure);window.removeEventListener('rocket-launch',fly)
    const materials=new Set()
    ship.traverse(piece=>{
      if (!piece.isMesh) return
      if (piece.isInstancedMesh) piece.dispose()
      piece.geometry.dispose()
      for(const material of [].concat(piece.material)) materials.add(material)
    })
    materials.forEach(material=>material.dispose())
    env?.dispose();renderer?.dispose()
  }
}
export default function Rocket({ entrance, showcase }){
  const ref=useRef(null)
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let dispose
    function sync(){dispose?.();ref.current.hidden=media.matches;dispose=media.matches?undefined:mount(ref.current, entrance, showcase)}
    sync();media.addEventListener('change',sync)
    return ()=>{media.removeEventListener('change',sync);dispose?.()}
  },[entrance, showcase])
  return <canvas ref={ref} aria-hidden="true" className="flight-rocket" style={{position:'fixed',left:-50,top:-50,width:100,height:100,pointerEvents:'none',zIndex:30}}/>
}










