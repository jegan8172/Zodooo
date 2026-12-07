import { useEffect, useRef } from 'react'
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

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
function mount(canvas) {
  let renderer
  try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}) } catch { renderer=null }
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,40)
  camera.position.z=10
  let env
  if(renderer){
  const room=new RoomEnvironment(), pm=new T.PMREMGenerator(renderer)
  env=pm.fromScene(room,.04)
  scene.environment=env.texture
  room.dispose();pm.dispose()
  }
  const ship=new T.Group()
  scene.add(ship)
  const key=new T.DirectionalLight(0xffecd7,2.2)
  key.position.set(4,6,5)
  const rim=new T.DirectionalLight(0x997aff,4)
  rim.position.set(-4,2,-2)
  scene.add(key,rim)
  const enamel=new T.MeshStandardMaterial({color:0xff720c,metalness:.48,roughness:.22})
  const violet=new T.MeshStandardMaterial({color:0x7138ef,metalness:.55,roughness:.2})
  const sphere=new T.SphereGeometry(1,40,28)
  function part(g,m,x,y,z,a,b,c){
    const obj=new T.Mesh(g,m)
    obj.position.set(x,y,z);obj.scale.set(a,b,c);ship.add(obj);return obj
  }
  part(sphere,enamel,0,-.23,0,.72,.75,.72)
  part(sphere,enamel,0,.99,0,.46,.46,.46)
  part(sphere,enamel,0,1.83,0,.31,.31,.31)
  part(sphere,violet,0,-.96,0,.36,.13,.36)
  ship.position.y=-.04
  const trim=new T.MeshStandardMaterial({color:0xffcf84,metalness:.84,roughness:.18})
  part(new T.TorusGeometry(.225,.033,12,56),trim,0,-.19,.69,1,1,1)
  part(sphere,new T.MeshStandardMaterial({color:0x331379,metalness:.65,roughness:.11}),0,-.19,.69,.216,.216,.09)
  part(sphere,trim,0,-.97,0,.38,.045,.38)
  for(const side of [-1,1]){
    const fin=part(sphere,enamel,side*.71,-.65,0,.15,.44,.17)
    fin.rotation.z=side*.49
  }
  const flame=new T.ConeGeometry(.25,.82,32)
  flame.translate(0,.41,0);flame.rotateZ(Math.PI)
  const fire=part(flame,new T.MeshBasicMaterial({color:0xff9822}),0,-1,0,1,1,1)
  const core=part(flame,new T.MeshBasicMaterial({color:0xffed94}),0,-1,.13,.52,.66,.52)
  const sparks=Array.from({length:9},()=>part(sphere,fire.material,0,0,0,1,1,1))
  const main=document.querySelector('.landing-copy')
  const sections=[...main.querySelectorAll(':scope > section')]
  let previous=-1,mobileStart=0,points=[],frame,last=0,launch=-Infinity,small,map
  function measure(){
    small=innerWidth<800
    mobileStart=document.querySelector(".launch-copy").offsetHeight-innerHeight*.21
    renderer?.setSize(small?384:896,small?384:896,false)
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight)
    const starts=[0,...sections.map(s=>Math.max(0,s.getBoundingClientRect().top+scrollY-innerHeight*.42)),max]
    map=main.querySelector(".flight-map")?.getBoundingClientRect()
    if(map) map={x:map.x,y:map.y+scrollY,w:map.width}
    points=[]
    routes.forEach((row,i)=>row.forEach((pose,j)=>{
      const t=starts[i]+(starts[i+1]-starts[i])*j/row.length
      points.push([Math.min(max,t),...pose])
    }))
    points.sort((a,b)=>a[0]-b[0])
  }
  function fly(){launch=performance.now()}
  function draw(now){
    frame=requestAnimationFrame(draw)
    if(now-last<30 && Math.abs(scrollY-previous)<1)return
    last=now
    previous=scrollY
    const i=points.findLastIndex(p=>p[0]<=scrollY)
    const a=points[Math.max(0,i)],b=points[i+1]||a
    const u=T.MathUtils.clamp((scrollY-a[0])/Math.max(1,b[0]-a[0]),0,1)
    const t=u*u*(3-2*u),mix=k=>T.MathUtils.lerp(a[k],b[k],t)
    const age=(now-launch)/1000
    const lift=age<.85?(age/.85)**2:0
    let x=small?innerWidth-28:innerWidth*mix(1)
    let y=innerHeight*(mix(2)-lift)-Math.sin(Math.PI*u)*Math.min(85,Math.abs(a[1]-b[1])*160)+4*Math.sin(now*.002)
    let route=0
    if(map && !small){
      const p=T.MathUtils.clamp((scrollY-map.y+innerHeight*.78)/(innerHeight*.54),0,1)
      route=Math.min(1,p*6,(1-p)*6)
      const q=T.MathUtils.clamp((p-.16)/.68,0,1)
      x=T.MathUtils.lerp(x,map.x+(42+316*q)*map.w/400,route)
      y=T.MathUtils.lerp(y,map.y-scrollY+(76-220*q+184*q*q)*map.w/400-18,route)
    }
    const opening=1-T.MathUtils.smoothstep(scrollY,0,innerHeight*.82)
    if(small){
      x=T.MathUtils.lerp(innerWidth*mix(1),innerWidth*.5,opening)
      y=T.MathUtils.lerp(y,mobileStart-scrollY,opening)
    }
    const size=small?T.MathUtils.lerp(innerWidth*.6,Math.min(innerWidth*.85,innerHeight*.48),opening):mix(3)*Math.min(innerWidth/950,innerHeight/510,2.5)
    const edge=Math.min(x,innerWidth-x)
    const background=small ? .13:T.MathUtils.clamp(.66-edge/innerWidth*1.8,.13,.54)
    const visibility=T.MathUtils.lerp(background,1,opening)
    canvas.style.opacity=Math.max(route,visibility)*(age<.85?1:Math.min(1,(age-.85)*2))
    canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+size/100+')'
    ship.rotation.set(.14*Math.sin(now*.001),mix(5)*Math.PI/180,-mix(4)*Math.PI/180,'ZXY')
    fire.scale.y=.86+.1*Math.sin(now*.025)+lift*.6
    core.scale.y=fire.scale.y*.67
    sparks.forEach((s,j)=>{
      const p=(now*.0014+j/9)%1
      s.position.set(.16*Math.sin(j*5)*p,-1.55-p*.73,0)
      s.scale.setScalar(.033*(1-p))
    })
    if(renderer && !renderer.getContext().isContextLost()){
      canvas.style.background=''
      renderer.render(scene,camera)
    }else{
      canvas.style.background='url(/rocket-fallback.svg) center / contain no-repeat'
      canvas.style.transform+=' rotate('+mix(4)+'deg)'
    }
  }
  const observer=new ResizeObserver(measure)
  observer.observe(document.body);sections.forEach(s=>observer.observe(s))
  window.addEventListener('resize',measure)
  window.addEventListener('rocket-launch',fly)
  measure();frame=requestAnimationFrame(draw)
  return ()=>{
    cancelAnimationFrame(frame);observer.disconnect()
    window.removeEventListener('resize',measure);window.removeEventListener('rocket-launch',fly)
    ship.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
    env?.dispose();renderer?.dispose()
  }
}
export default function Rocket(){
  const ref=useRef(null)
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let dispose
    function sync(){dispose?.();ref.current.hidden=media.matches;dispose=media.matches?undefined:mount(ref.current)}
    sync();media.addEventListener('change',sync)
    return ()=>{media.removeEventListener('change',sync);dispose?.()}
  },[])
  return <canvas ref={ref} aria-hidden="true" className="flight-rocket" style={{position:'fixed',left:-50,top:-50,width:100,height:100,pointerEvents:'none',zIndex:30}}/>
}





