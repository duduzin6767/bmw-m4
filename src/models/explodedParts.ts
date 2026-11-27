import {Box3, Group, Vector3, type Object3D} from 'three'
import type {poseAt} from './assemblyMotion'

const partGroups = [
  {name:'seat-left', prefixes:['seat_l_'], phase:'cabin', offset:[1.75,1.35,-.35]},
  {name:'seat-right', prefixes:['seat_r_'], phase:'cabin', offset:[-1.75,1.35,-.35]},
  {name:'windshield', prefixes:['windshield_'], phase:'glass', offset:[0,1.9,1.1]},
  {name:'rear-glass', prefixes:['backlight_'], phase:'glass', offset:[0,1.6,-1.8]},
  {name:'left-glass', prefixes:['sideglass_l_'], phase:'glass', offset:[1.95,1.7,-.8]},
  {name:'right-glass', prefixes:['sideglass_r_'], phase:'glass', offset:[-1.95,1.7,-.8]},
  {name:'shell', prefixes:['body_','enginebay_','fenderint_','trunkint_','tubs_'], phase:'body', offset:[0,2.65,-.25]},
  {name:'carbon-roof', prefixes:['roof_carbon_','roofline_'], phase:'body', offset:[0,3.55,-.75]},
  {name:'left-fender', prefixes:['fender_l_'], phase:'body', offset:[2.3,.95,.4]},
  {name:'right-fender', prefixes:['fender_r_'], phase:'body', offset:[-2.3,.95,.4]},
  {name:'sills', prefixes:['sideskirt_','sideskirtline_'], phase:'body', offset:[0,2.05,-.3]},
  {name:'rear-bumper', prefixes:['bumper_r_','bumperline_r_','diffuser_','diffuserline_','taillight_','taillightframe_'], phase:'mechanical', offset:[0,.55,-1.55]},
  {name:'dashboard', prefixes:['dash_','turn_signal_stalk_','steer_'], phase:'cabin', offset:[0,1.5,.1]},
  {name:'console', prefixes:['console_','interior_csl_'], phase:'cabin', offset:[0,1.65,-1.4]},
  {name:'transmission', prefixes:['transmission_','driveshaft_','transfercase_'], phase:'mechanical', offset:[1.0,.35,-.95]},
  {name:'exhaust', prefixes:['exhaust_','heatshield_'], phase:'mechanical', offset:[-1.15,.35,-1.1]},
  {name:'cooling', prefixes:['intercooler_','radsupport_','bumperbar_f_'], phase:'mechanical', offset:[0,.2,1.08]},
] as const

export function collectExplodedParts(model:Group,rightDoor:Object3D,leftDoor:Object3D) {
  const meshes=[...model.children]
  const groups=partGroups.map(({name,prefixes,phase,offset})=>{
    const parts=meshes.filter(mesh=>prefixes.some(prefix=>mesh.name.toLowerCase().startsWith('m4xnme_'+prefix)))
    const group=new Group()
    group.name='exploded-'+name
    model.add(group)
    group.add(...parts)
    return {group,phase,offset}
  })
  model.updateMatrixWorld(true)
  const brakesByCorner=new Map<string,Group>()
  for(const mesh of meshes) {
    const match=/^amdb11_brakedisc_fr\.(\d+)_/i.exec(mesh.name)
    if(!match) continue
    if(!brakesByCorner.has(match[1])) {
      const group=new Group()
      model.add(group)
      brakesByCorner.set(match[1],group)
    }
    brakesByCorner.get(match[1])!.add(mesh)
  }
  const brakes=Array.from(brakesByCorner.values(),group=>{
    const center=new Box3().setFromObject(group).getCenter(new Vector3())
    const corner=(center.z>=0?'F':'R')+(center.x<0?'R':'L')
    group.name='brake-'+corner.toLowerCase()
    return {group,corner,side:corner.endsWith('R')?-1:1}
  })
  const doorGlass=[rightDoor,leftDoor].flatMap((door,i)=>door.children
    .filter(mesh=>mesh.name.toLowerCase().startsWith('m4xnme_doorglass_'))
    .map(mesh=>({mesh,rest:mesh.position.clone(),side:i===0?-1:1})))
  return {groups,brakes,doorGlass}
}

export function moveExplodedParts(parts:ReturnType<typeof collectExplodedParts>,pose:ReturnType<typeof poseAt>) {
  for(const {group,phase,offset} of parts.groups) {
    const travel=pose[phase]
    group.position.set(offset[0]*travel,offset[1]*travel,offset[2]*travel)
  }
  for(const {group,side,corner} of parts.brakes) {
    group.position.set(side*.92*pose.brakes,.38*pose.brakes,(corner.startsWith('F')?.28:-.24)*pose.brakes)
  }
  for(const {mesh,rest,side} of parts.doorGlass) {
    mesh.position.set(rest.x+side*.48*pose.glass,rest.y+1.3*pose.glass,rest.z-.15*pose.glass)
  }
}
