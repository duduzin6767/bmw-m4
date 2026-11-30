import {publicAsset} from '../publicAsset'
import {
  ACESFilmicToneMapping, AmbientLight, Box3, Color, DirectionalLight, EquirectangularReflectionMapping, Matrix3, Matrix4, Mesh,
  MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Sphere, Texture, Vector3, WebGLRenderer, type Group,
} from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {poseAt} from './assemblyMotion'
import {collectExplodedParts,moveExplodedParts} from './explodedParts'
import {liteModelUrl, modelUrl, type CameraAngle,type InspectionPart} from './studioModel'
import {paints} from '../data/paints'
import {rims,upholstery,type Appearance} from '../data/finishes'

type EngineView = {
  draw: (angle: CameraAngle, progress?:number, inspection?:InspectionPart) => void
  setAppearance: (appearance: Appearance) => void
  copyFrame: (destination: HTMLCanvasElement) => boolean
  setOrbit: (yaw: number, pitch: number) => void
  dispose: () => void
  readonly mode: 'webgl'|'canvas'
}
type Render = {
  resize: (width: number, height: number) => void
  draw: (showGround?:boolean, showBackFaces?:boolean) => void
  dispose: () => void
}

function makeWebGL(canvas: HTMLCanvasElement, scene: Scene, camera: PerspectiveCamera, onLightReady: () => void): Render {
  const renderer = new WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power', failIfMajorPerformanceCaveat:false})
  renderer.toneMapping=ACESFilmicToneMapping
  renderer.toneMappingExposure=1.02
  renderer.setClearColor(0x000000,0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<=760?1.35:2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  const ground=new Mesh(new PlaneGeometry(22,22),new ShadowMaterial({opacity:.23}))
  ground.rotation.x=-Math.PI/2
  ground.position.y=-.012
  ground.receiveShadow=true
  scene.add(ground)
  const studio=new RoomEnvironment()
  const baker=new PMREMGenerator(renderer)
  const reflections=baker.fromScene(studio,.085)
  scene.environment=reflections.texture
  scene.environmentIntensity=.93
  let environment: Texture | undefined
  let disposed=false
  new HDRLoader().loadAsync(publicAsset('environments/studio-small-09.hdr')).then((texture)=>{
    if(disposed){texture.dispose();return}
    environment=texture
    texture.mapping=EquirectangularReflectionMapping
    scene.environment=texture
    scene.environmentRotation.y=.82
    onLightReady()
  }).catch(()=>{ /* The generated studio remains available for this scene. */ })
  baker.dispose()
  studio.dispose()
  return {
    resize: (width,height) => renderer.setSize(width,height,false),
    draw(showGround=true){
      ground.visible=showGround
      renderer.render(scene,camera)
    },
    dispose() {
      disposed=true
      scene.environment=null
      scene.remove(ground)
      ground.geometry.dispose()
      ground.material.dispose()
      environment?.dispose()
      reflections.dispose()
      renderer.dispose()
    },
  }
}

type CpuMesh = {
  mesh: Mesh
  source: {array: Float32Array; count: number}
  indices: number[]
  projected: Float32Array
  depths: Float32Array
  shading: Float32Array
  opacity: number
}

function makeCanvas(canvas: HTMLCanvasElement, root: Group, camera: PerspectiveCamera): Render {
  const ctx = canvas.getContext('2d', {alpha: true})
  if (!ctx) throw new Error('Canvas indisponível')
  let width=0
  let height=0
  const meshes: CpuMesh[] = []
  let frame: ImageData
  let pixels: Uint32Array
  let depth: Float32Array
  const vector=new Vector3()
  const light=new Vector3(.22,.87,.44).normalize()
  const rim=new Vector3(-.77,.29,-.61).normalize()
  const softbox=new Vector3(-.32,.87,.37).normalize()
  const projected=new Vector3()
  const mvp=new Matrix4()
  const viewProjection=new Matrix4()
  const color=new Color()
  const normalMatrix=new Matrix3()
  const shadowCenter=new Vector3()
  root.updateMatrixWorld(true)
  root.traverse((object)=>{
    if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return
    const {geometry, material}=object
    const position=geometry.attributes.position
    const count=position.count
    const points=new Float32Array(count*3)
    for(let index=0;index<count;index++){
      points[index*3]=position.getX(index)
      points[index*3+1]=position.getY(index)
      points[index*3+2]=position.getZ(index)
    }
    const source={array:points,count}
    const indices=geometry.index ? Array.from(geometry.index.array as ArrayLike<number>) : Array.from({length:source.count},(_,i)=>i)
    if(!geometry.attributes.normal) geometry.computeVertexNormals()
    const normals=geometry.attributes.normal
    const shading=new Float32Array(count*3)
    normalMatrix.getNormalMatrix(object.matrixWorld)
    const polished=material.metalness>.25||material.name.startsWith('M4 Dark Glass')
    const emission=material.emissive.clone().multiplyScalar(material.emissiveIntensity*.28)
    for(let i=0;i<count;i++){
      const normal=vector.set(normals.getX(i),normals.getY(i),normals.getZ(i)).applyNormalMatrix(normalMatrix)
      const direct=Math.max(0,normal.dot(light))
      const edge=Math.max(0,normal.dot(rim))
      const reflection=Math.pow(Math.max(0,normal.dot(softbox)),9)
      const specular=reflection*(polished?.15:.033)
      color.copy(material.color).multiplyScalar(.34+direct*.69+edge*.27).addScalar(specular)
      color.add(emission)
      const rgb=color.getHex()
      shading[i*3]=rgb>>16&255
      shading[i*3+1]=rgb>>8&255
      shading[i*3+2]=rgb&255
    }
    meshes.push({mesh:object, source, indices, projected:new Float32Array(source.count*2),
      depths:new Float32Array(source.count), shading, opacity:material.transparent?material.opacity:1})
  })
  meshes.sort((a,b)=>b.opacity-a.opacity)
  return {
    resize(w,h) {
      const scale=Math.min(window.devicePixelRatio||1,1.3,1200/w,700/h)
      width=Math.max(1,Math.round(w*scale))
      height=Math.max(1,Math.round(h*scale))
      canvas.width=width
      canvas.height=height
      frame=ctx.createImageData(width,height)
      pixels=new Uint32Array(frame.data.buffer)
      depth=new Float32Array(width*height)
    },
    draw(showGround=true,showBackFaces=false) {
      root.updateMatrixWorld(true)
      camera.updateMatrixWorld(true)
      viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      pixels.fill(0)
      depth.fill(Infinity)
      for(const data of meshes){
        const {mesh,source,indices,projected:screen,depths,shading,opacity}=data
        if(!mesh.visible||mesh.parent?.visible===false) continue
        mvp.multiplyMatrices(viewProjection,mesh.matrixWorld)
        for(let i=0;i<source.count;i++){
          const j=i*3
          vector.fromArray(source.array,j)
          projected.copy(vector).applyMatrix4(mvp)
          screen[i*2]=(projected.x+1)*width*.5
          screen[i*2+1]=(1-projected.y)*height*.5
          depths[i]=projected.z
        }
        for(let i=0;i<indices.length;i+=3) {
          const a=indices[i], b=indices[i+1], c=indices[i+2]
          const za=depths[a], zb=depths[b], zc=depths[c]
          if(Math.abs(za)>1||Math.abs(zb)>1||Math.abs(zc)>1) continue
          const ax=screen[a*2], ay=screen[a*2+1]
          const bx=screen[b*2], by=screen[b*2+1]
          const cx=screen[c*2], cy=screen[c*2+1]
          const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
          if(showBackFaces?Math.abs(area)<.012:area>=-.012) continue
          const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx)))
          const maxX=Math.min(width-1,Math.ceil(Math.max(ax,bx,cx)))
          const minY=Math.max(0,Math.floor(Math.min(ay,by,cy)))
          const maxY=Math.min(height-1,Math.ceil(Math.max(ay,by,cy)))
          const ca=a*3,cb=b*3,cc=c*3
          const uStep=(by-cy)/area
          const vStep=(cy-ay)/area
          for(let y=minY;y<=maxY;y++){
            const py=y+.5
            const px=minX+.5
            let u=((bx-px)*(cy-py)-(by-py)*(cx-px))/area
            let v=((cx-px)*(ay-py)-(cy-py)*(ax-px))/area
            let pixel=y*width+minX
            for(let x=minX;x<=maxX;x++,pixel++,u+=uStep,v+=vStep){
              const w=1-u-v
              if(u<0||v<0||w<0) continue
              const z=u*za+v*zb+w*zc
              if(z>=depth[pixel]) continue
              depth[pixel]=z
              const red=u*shading[ca]+v*shading[cb]+w*shading[cc]
              const green=u*shading[ca+1]+v*shading[cb+1]+w*shading[cc+1]
              const blue=u*shading[ca+2]+v*shading[cb+2]+w*shading[cc+2]
              const behind=pixels[pixel]
              if(opacity===1||behind===0) {
                pixels[pixel]=(Math.round(opacity*255)<<24)|(blue<<16)|(green<<8)|red
              } else {
                const inverse=1-opacity
                const r=red*opacity+(behind&255)*inverse
                const g=green*opacity+(behind>>8&255)*inverse
                const b=blue*opacity+(behind>>16&255)*inverse
                pixels[pixel]=0xff000000|(b<<16)|(g<<8)|r
              }
            }
          }
        }
      }
      ctx.putImageData(frame,0,0)
      if(!showGround) return
      shadowCenter.set(0,.01,0).project(camera)
      const radiusX=Math.min(width*.36,height*.71)
      const radiusY=height*.095
      ctx.save()
      ctx.globalCompositeOperation='destination-over'
      ctx.translate((shadowCenter.x+1)*width*.5,(1-shadowCenter.y)*height*.5)
      ctx.scale(radiusX,radiusY)
      const shadow=ctx.createRadialGradient(0,0,0,0,0,1)
      shadow.addColorStop(0,'#1821316b')
      shadow.addColorStop(.50,'#1821313d')
      shadow.addColorStop(1,'#18213100')
      ctx.fillStyle=shadow
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    },
    dispose:()=>ctx.clearRect(0,0,width,height),
  }
}

async function loadModel(url: string, signal: AbortSignal) {
  const response=await fetch(url,{signal})
  if(!response.ok) throw new Error('Arquivo 3D indisponível')
  const buffer=await response.arrayBuffer()
  const result=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer,location.origin)
  if(signal.aborted) {
    disposeModel(result.scene)
    signal.throwIfAborted()
  }
  return result.scene
}

function disposeModel(root: Group) {
  root.traverse((object)=>{
    if(!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials=Array.isArray(object.material)?object.material:[object.material]
    for(const material of materials){
      for(const value of Object.values(material)) if(value instanceof Texture) value.dispose()
      material.dispose()
    }
  })
}

function applyAppearance(root:Group, appearance:Appearance) {
  const paint=paints[appearance.paint]
  root.traverse((object)=>{
    if(!(object instanceof Mesh)) return
    const materials=Array.isArray(object.material)?object.material:[object.material]
    for(const material of materials) {
      if(!(material instanceof MeshStandardMaterial)) continue
      if(material.name.startsWith('M4 Body Paint')) {
        material.color.setRGB(...(paint.color as readonly [number,number,number]))
        material.metalness=paint.metalness
        material.roughness=paint.roughness
        if(material instanceof MeshPhysicalMaterial) material.clearcoat=paint.clearcoat
      } else if(material.name.startsWith('M4 Upholstery')) {
        const {color}=upholstery[appearance.interior]
        material.color.setRGB(color[0],color[1],color[2])
      } else if(material.name.startsWith('M4 Wheel Finish')) {
        const {color}=rims[appearance.wheel]
        material.color.setRGB(color[0],color[1],color[2])
      }
    }
  })
}

function assemblyParts(model:Group) {
  const hood=model.getObjectByName('hood')
  const engine=model.getObjectByName('engine')
  const rightDoor=model.getObjectByName('door-right')
  const leftDoor=model.getObjectByName('door-left')
  const trunk=model.getObjectByName('trunk')
  const bumper=model.getObjectByName('front-bumper')
  const radiator=model.getObjectByName('radiator')
  const leftHeadlight=model.getObjectByName('headlight-left')
  const rightHeadlight=model.getObjectByName('headlight-right')
  const wheels=['wheel-fr','wheel-fl','wheel-rr','wheel-rl'].map(name=>model.getObjectByName(name)).filter(wheel=>wheel!==undefined)
  if(!hood||!engine||!rightDoor||!leftDoor||!trunk||!bumper||!radiator||!leftHeadlight||!rightHeadlight||wheels.length!==4) return
  const rest=[hood,rightDoor,leftDoor,trunk].map(part=>part.position.clone())
  const engineParts=[
    {name:'engine-cover',phase:'engineCover',offset:[0,.62,-.12]},
    {name:'engine-intake-left',phase:'engineLeftIntake',offset:[.77,.26,-.04]},
    {name:'engine-intake-right',phase:'engineRightIntake',offset:[-.77,.26,-.04]},
    {name:'engine-front',phase:'engineFront',offset:[0,.12,.52]},
    {name:'engine-rear',phase:'engineRear',offset:[.15,.10,-.56]},
  ] as const
  const engineSections=engineParts.flatMap(({name,phase,offset})=>{
    const object=engine.getObjectByName(name)
    return object ? [{object,phase,offset,rest:object.position.clone()}] : []
  })
  const additional=collectExplodedParts(model,rightDoor,leftDoor)
  const inspectionGroups={
    chassis:model.getObjectByName('chassis'),
    engine,
    brakes:additional.brakes.find(({corner})=>corner==='fl')?.group,
  }
  const meshes:{mesh:Mesh;visible:boolean}[]=[]
  model.traverse(object=>{if(object instanceof Mesh) meshes.push({mesh:object,visible:object.visible})})
  return {inspectionGroups,meshes,hood,engine,engineRest:engine.position.clone(),engineSections,rightDoor,leftDoor,trunk,bumper,radiator,leftHeadlight,rightHeadlight,wheels,rest,additional}
}

export async function createEngineView(host:HTMLDivElement, signal:AbortSignal, initial:Appearance):Promise<EngineView> {
  const scene=new Scene()
  const fill=new AmbientLight(0xeaf0ff,.40)
  scene.add(fill)
  const key=new DirectionalLight(0xfff9f0,1.68)
  key.position.set(-3.6,5.3,2.8)
  key.castShadow=true
  const shadowSize=window.innerWidth<=760?1024:1536
  key.shadow.mapSize.set(shadowSize,shadowSize)
  key.shadow.radius=2.4
  key.shadow.camera.left=-4.4
  key.shadow.camera.right=4.4
  key.shadow.camera.top=4.4
  key.shadow.camera.bottom=-4.4
  key.shadow.normalBias=.045
  key.shadow.bias=-.0001
  scene.add(key)
  const rim=new DirectionalLight(0xd9e7f9,.78)
  rim.position.set(3.5,3.7,-4)
  scene.add(rim)
  const camera=new PerspectiveCamera(34,1,.1,40)
  let canvas=document.createElement('canvas')
  let appearance=initial
  let orbitYaw=0
  let orbitPitch=0
  let replacingContext=false
  let mode: EngineView['mode']='webgl'
  let render: Render | undefined
  let model: Group | undefined
  let width=0
  let height=0
  let disposed=false
  let lastAngle:CameraAngle='front'
  let lastProgress=0
  let redraw=()=>{}
  let parts:ReturnType<typeof assemblyParts>|undefined
  let lastInspection:InspectionPart|undefined
  let isolated:InspectionPart|undefined

  try {
    render=makeWebGL(canvas,scene,camera,()=>redraw())
  } catch {
    canvas=document.createElement('canvas')
    mode='canvas'
  }

  function assign(next:Group){
    const assembly=assemblyParts(next)
    if(!assembly) {
      disposeModel(next)
      throw new Error('Peças do BMW M4 Competition ausentes no GLB')
    }
    applyAppearance(next,appearance)
    if(mode==='webgl') next.traverse((object)=>{
      if(!(object instanceof Mesh)) return
      const material=object.material
      object.castShadow=material instanceof MeshStandardMaterial&&!material.transparent
      object.receiveShadow=object.castShadow
    })
    model=next
    parts=assembly
    isolated=undefined
    scene.add(next)
  }

  try {
    if(render){
      try {assign(await loadModel(modelUrl,signal))}
      catch(error) {
        if(signal.aborted) throw error
        render.dispose()
        render=undefined
        mode='canvas'
        canvas=document.createElement('canvas')
      }
    }
    if(!render){
      assign(await loadModel(liteModelUrl,signal))
      render=makeCanvas(canvas,model!,camera)
    }
  } catch(error) {
    render?.dispose()
    if(model) disposeModel(model)
    throw error
  }
  canvas.setAttribute('aria-hidden','true')
  host.append(canvas)

  async function onContextLost(event:Event){
    event.preventDefault()
    if(mode!=='webgl'||disposed||replacingContext) return
    replacingContext=true
    try {
      const reduced=await loadModel(liteModelUrl,signal)
      if(disposed){disposeModel(reduced);return}
      const fallback=document.createElement('canvas')
      fallback.setAttribute('aria-hidden','true')
      applyAppearance(reduced,appearance)
      const software=makeCanvas(fallback,reduced,camera)
      render?.dispose()
      if(model){scene.remove(model);disposeModel(model)}
      assign(reduced)
      canvas.removeEventListener('webglcontextlost',onContextLost)
      canvas.replaceWith(fallback)
      canvas=fallback
      render=software
      mode='canvas'
      render.resize(width,height)
      view.draw(lastAngle,lastProgress,lastInspection)
    } catch {
      // Retain the canvas when the replacement asset cannot load.
    } finally {
      replacingContext=false
    }
  }
  if(mode==='webgl') canvas.addEventListener('webglcontextlost',onContextLost)
  const target=new Vector3()
  const inspectionBounds=new Box3()
  const inspectionSphere=new Sphere()
  const hoodRelease=new Vector3(0,1.8,2.0)
  const rightDoorRelease=new Vector3(-2.5,.65,-.65)
  const leftDoorRelease=new Vector3(2.5,.65,-.65)
  const trunkRelease=new Vector3(0,1.35,-1.65)
  const view:EngineView={
    get mode(){return mode},
    draw(requestedAngle,progress=0,inspection){
      lastAngle=requestedAngle
      lastProgress=progress
      lastInspection=inspection
      const w=host.clientWidth
      const h=host.clientHeight
      if(!w||!h||!render||!parts) return
      if(w!==width||h!==height){
        width=w; height=h
        render.resize(w,h)
      }
      const inspectionGroup=inspection&&parts.inspectionGroups[inspection]
      if(inspection!==isolated){
        const visibleMeshes=new Set()
        if(inspectionGroup) inspectionGroup.traverse(object=>visibleMeshes.add(object))
        for(const {mesh,visible} of parts.meshes) mesh.visible=visible&&(!inspectionGroup||visibleMeshes.has(mesh))
        isolated=inspection
      }
      fill.intensity=inspectionGroup ? .76 : .40
      const cabin=requestedAngle==='interior'
      const fov=cabin?72:34
      const near=cabin ? .025 : .1
      if(camera.aspect!==w/h||camera.fov!==fov||camera.near!==near){
        camera.aspect=w/h
        camera.fov=fov
        camera.near=near
        camera.updateProjectionMatrix()
      }
      const pose=poseAt(progress)
      const {hood,engine,engineRest,engineSections,rightDoor,leftDoor,trunk,bumper,radiator,leftHeadlight,rightHeadlight,wheels,rest,additional}=parts
      const release=pose.openings
      hood.position.copy(rest[0]).addScaledVector(hoodRelease,release)
      rightDoor.position.copy(rest[1]).addScaledVector(rightDoorRelease,release)
      leftDoor.position.copy(rest[2]).addScaledVector(leftDoorRelease,release)
      trunk.position.copy(rest[3]).addScaledVector(trunkRelease,release)
      moveExplodedParts(additional,pose)
      hood.rotation.x=pose.hoodAngle
      rightDoor.rotation.y=pose.rightDoorAngle
      leftDoor.rotation.y=pose.leftDoorAngle
      trunk.rotation.x=pose.trunkAngle
      for(let i=0;i<wheels.length;i++){
        const side=i%2===0?-1:1
        const longitudinal=i<2?.14:-.11
        wheels[i].position.set(side*pose.wheelTravel,.055*pose.wheelTravel,longitudinal*pose.wheelTravel)
      }
      bumper.position.set(0,-.074*pose.bumperTravel,pose.bumperTravel)
      radiator.position.set(0,.53*pose.radiatorTravel,.99*pose.radiatorTravel)
      leftHeadlight.position.set(.61*pose.headlightTravel,.24*pose.headlightTravel,.72*pose.headlightTravel)
      rightHeadlight.position.set(-.61*pose.headlightTravel,.24*pose.headlightTravel,.72*pose.headlightTravel)
      engine.position.set(engineRest.x,engineRest.y+pose.engineRise,engineRest.z+pose.engineForward)
      for(const {object,phase,offset,rest} of engineSections){
        const separation=pose[phase]
        object.position.set(rest.x+offset[0]*separation,rest.y+offset[1]*separation,rest.z+offset[2]*separation)
      }
      if(inspectionGroup) {
        inspectionBounds.setFromObject(inspectionGroup).getBoundingSphere(inspectionSphere)
        target.copy(inspectionSphere.center)
        const verticalHalfFov=camera.fov*Math.PI/360
        const limitingHalfFov=Math.atan(Math.tan(verticalHalfFov)*Math.min(1,camera.aspect))
        const distance=inspectionSphere.radius/Math.sin(limitingHalfFov)*1.01
        const angle=(inspection==='brakes'?Math.PI/2:.72)+orbitYaw
        const elevation=Math.min(1.22,Math.max(-.18,(inspection==='chassis'?.72:.34)+orbitPitch))
        camera.position.set(Math.sin(angle)*Math.cos(elevation)*distance,
          Math.sin(elevation)*distance,Math.cos(angle)*Math.cos(elevation)*distance).add(target)
      } else if(cabin) {
        // Look around from a fixed point between the front seats.
        const yaw=.37-orbitYaw
        const pitch=orbitPitch-.19
        camera.position.set(-.10,1.08,-.02)
        target.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
          .add(camera.position)
      } else if(requestedAngle==='wheel') {
        target.set(-.85,.38,1.56)
        camera.position.set(-2.55,.63,1.77)
      } else {
        const angle=.75-progress*.25+orbitYaw
        const elevation=Math.min(.88,Math.max(.04,.21+progress*.42+orbitPitch))
        const distance=(6.38+progress*6.85)*Math.max(1,(1.32+progress*.17)/camera.aspect)
        target.set(0,.63+progress*progress*.94,.06+progress*.18)
        camera.position.set(-Math.sin(angle)*Math.cos(elevation)*distance,
          Math.sin(elevation)*distance,Math.cos(angle)*Math.cos(elevation)*distance).add(target)
      }
      camera.lookAt(target)
      camera.updateMatrixWorld(true)
      render.draw(!inspectionGroup,inspection==='chassis')
    },
    copyFrame(destination){
      const context=destination.getContext('2d')
      if(!context||!render||!width||!height) return false
      destination.width=canvas.width
      destination.height=canvas.height
      // Read WebGL in the same frame so the compositor has not cleared its buffer.
      if(mode==='webgl') render.draw(!lastInspection)
      context.drawImage(canvas,0,0)
      return true
    },
    setAppearance(next){
      if(appearance.paint===next.paint&&appearance.interior===next.interior&&appearance.wheel===next.wheel) return
      appearance=next
      if(!model) return
      applyAppearance(model,appearance)
      if(mode==='canvas') {
        render?.dispose()
        render=makeCanvas(canvas,model,camera)
        if(width&&height) render.resize(width,height)
      }
      view.draw(lastAngle,lastProgress,lastInspection)
    },
    setOrbit(yaw,pitch){orbitYaw=yaw;orbitPitch=pitch},
    dispose(){
      disposed=true
      redraw=()=>{}
      key.shadow.dispose()
      canvas.removeEventListener('webglcontextlost',onContextLost)
      render?.dispose()
      if(model) disposeModel(model)
      canvas.remove()
    },
  }
  redraw=()=>view.draw(lastAngle,lastProgress,lastInspection)
  return view
}
