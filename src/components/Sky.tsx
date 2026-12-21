import { useEffect, useRef, useState } from 'react'

export default function Sky({ image, en }: { image: string; en: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id:number; x:number; initial:number } | null>(null)
  const draw = useRef<((value:number)=>void) | null>(null)
  const [position, setPosition] = useState(50)
  const [showHint, setShowHint] = useState(true)
  const [moved, setMoved] = useState(false)

  useEffect(() => {
    const node = canvas.current
    if (!node) return
    let closed = false
    let dispose: (() => void) | undefined
    // Keep the pixel sky draggable if WebGL is unavailable.
    import('three').then(THREE => {
      if (closed || !node.getContext('webgl2',{alpha:true})) return
      const renderer = new THREE.WebGLRenderer({canvas:node,alpha:true})
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
      const camera = new THREE.PerspectiveCamera(54,1,0.1,50)
      const scene = new THREE.Scene()
      const geometry = new THREE.BufferGeometry()
      const points: number[] = []
      for(let i=0; i<800; i++){
        points.push(Math.random()*24-12, Math.random()*12-6, -2-Math.random()*8)
      }
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
      const material = new THREE.PointsMaterial({size:0.027, color:0xfff5cd, transparent:true, opacity:.85})
      scene.add(new THREE.Points(geometry, material))
      const resize = () => {
        const width = node.clientWidth, height = node.clientHeight
        if(!width || !height) return
        camera.aspect=width/height
        camera.updateProjectionMatrix()
        renderer.setSize(width,height,false)
        renderer.render(scene,camera)
      }
      const observer = new ResizeObserver(resize)
      observer.observe(node)
      draw.current = value => {
        camera.position.x=(value-50)*0.085
        renderer.render(scene,camera)
      }
      camera.position.x=(Number(node.parentElement?.getAttribute('aria-valuenow') ?? 50)-50)*0.085
      resize()
      dispose = () => {
        observer.disconnect()
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        draw.current=null
      }
    }).catch(()=>{ /* The background supports the same controls without WebGL. */ })
    return () => {closed=true; dispose?.()}
  },[])
  useEffect(()=>draw.current?.(position),[position])
  function move(x:number) {
    setPosition(Math.max(0,Math.min(x,100)))
    setMoved(true)
  }
  return <>
    <div id="sky" role="slider" aria-label={en ? 'Sky map position' : '하늘 지도 위치'} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round(position)} tabIndex={0}
      style={{backgroundImage:'url('+image+')',backgroundPosition:position+'% center'}}
      onPointerDown={event=>{
        if(!event.isPrimary || event.button!==0) return
        drag.current={id:event.pointerId,x:event.clientX,initial:position}
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={event=>{
        const start=drag.current
        if(!start || event.pointerId!==start.id) return
        const dx=start.x-event.clientX
        if(!moved && Math.abs(dx)<6)return
        move(start.initial+dx*100/event.currentTarget.clientWidth)
      }}
      onLostPointerCapture={()=>{drag.current=null}}
      onKeyDown={event=>{
        const targets: Record<string,number>={ArrowLeft:position-5,ArrowRight:position+5,Home:0,End:100}
        if(Object.hasOwn(targets,event.key)){event.preventDefault();move(targets[event.key])}
      }}>
      <canvas aria-hidden="true" ref={canvas}/>
      <span hidden={!showHint || moved}>{en ? 'Drag left or right' : '좌우로 드래그해 보세요'}</span>
    </div>
    <div className="controls">
      <label><input type="checkbox" checked={showHint} onChange={e=>{setShowHint(e.target.checked);setMoved(false)}}/> {en ? 'Show drag hint' : '드래그 안내'}</label>
      <button className="action" onClick={()=>{setPosition(50);setMoved(false)}}>{en ? 'Reset position' : '처음 위치로'}</button>
    </div>
  </>
}
