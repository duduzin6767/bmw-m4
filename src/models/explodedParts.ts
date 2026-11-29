import {type Group, type Object3D} from 'three'
import type {poseAt} from './assemblyMotion'

const partGroups = [
  {name:'seat-left', phase:'cabin', offset:[1.75,1.35,-.35]},
  {name:'seat-right', phase:'cabin', offset:[-1.75,1.35,-.35]},
  {name:'windshield', phase:'glass', offset:[0,1.9,1.1]},
  {name:'rear-glass', phase:'glass', offset:[0,1.6,-1.8]},
  {name:'left-glass', phase:'glass', offset:[1.95,1.7,-.8]},
  {name:'right-glass', phase:'glass', offset:[-1.95,1.7,-.8]},
  {name:'shell', phase:'body', offset:[0,2.65,-.25]},
  {name:'carbon-roof', phase:'body', offset:[0,3.55,-.75]},
  {name:'sills', phase:'body', offset:[0,2.05,-.3]},
  {name:'rear-bumper', phase:'mechanical', offset:[0,.55,-1.55]},
  {name:'dashboard', phase:'cabin', offset:[0,1.5,.1]},
  {name:'console', phase:'cabin', offset:[0,1.65,-1.4]},
  {name:'exhaust', phase:'mechanical', offset:[-1.15,.35,-1.1]},
] as const

export function collectExplodedParts(model:Group,rightDoor:Object3D,leftDoor:Object3D) {
  const groups=partGroups.flatMap(({name,phase,offset})=>{
    const group=model.getObjectByName(name)
    return group ? [{group,phase,offset}] : []
  })
  const brakes=['fr','fl','rr','rl'].flatMap(corner=>{
    const group=model.getObjectByName('brake-'+corner)
    return group ? [{group,corner,side:corner.endsWith('r')?-1:1}] : []
  })
  const doorGlass=[rightDoor,leftDoor].flatMap((door,i)=>door.children
    .filter(mesh=>mesh.name.toLowerCase().startsWith('competition-door-glass'))
    .map(mesh=>({mesh,rest:mesh.position.clone(),side:i===0?-1:1})))
  return {groups,brakes,doorGlass}
}

export function moveExplodedParts(parts:ReturnType<typeof collectExplodedParts>,pose:ReturnType<typeof poseAt>) {
  for(const {group,phase,offset} of parts.groups) {
    const travel=pose[phase]
    group.position.set(offset[0]*travel,offset[1]*travel,offset[2]*travel)
  }
  for(const {group,side,corner} of parts.brakes) {
    group.position.set(side*.92*pose.brakes,.38*pose.brakes,(corner.startsWith('f')?.28:-.24)*pose.brakes)
  }
  for(const {mesh,rest,side} of parts.doorGlass) {
    mesh.position.set(rest.x+side*.48*pose.glass,rest.y+1.3*pose.glass,rest.z-.15*pose.glass)
  }
}
