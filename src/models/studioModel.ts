import {publicAsset} from '../publicAsset'

export const modelUrl=publicAsset('models/m4-competition-teardown.glb')
export const liteModelUrl=publicAsset('models/m4-competition-teardown-lite.glb')

export const modelCredits={
  author:'SRT Performance',
  source:'https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b',
  license:'https://creativecommons.org/licenses/by/4.0/',
}

export const cameraAngles=[
  {id:'front',label:'Carro'},
  {id:'wheel',label:'Roda'},
  {id:'interior',label:'Interior 360°'},
] as const

export type CameraAngle=typeof cameraAngles[number]['id']
