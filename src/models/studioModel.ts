import {publicAsset} from '../publicAsset'

export const modelUrl=publicAsset('models/m4-csl-studio.glb')
export const liteModelUrl=publicAsset('models/m4-csl-studio-lite.glb')

export const modelCredits={
  source:'https://sketchfab.com/3d-models/bmw-m4-csl-2023-26d05968e63b4fc28205cbb9abb0ea41',
  license:'https://creativecommons.org/licenses/by/4.0/',
}

export const cameraAngles=[
  {id:'front',label:'Carro'},
  {id:'wheel',label:'Roda'},
  {id:'interior',label:'Interior'},
] as const

export type CameraAngle=typeof cameraAngles[number]['id']
