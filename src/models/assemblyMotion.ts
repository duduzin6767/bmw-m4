function ease(progress:number, start:number, end:number){
  const t=Math.min(1,Math.max(0,(progress-start)/(end-start)))
  return t*t*t*(t*(6*t-15)+10)
}

export function poseAt(progress: number) {
  return {
    hoodAngle:-1.08*ease(progress,.025,.25),
    engineRise:1.6*ease(progress,.21,.60),
    engineForward:1.05*ease(progress,.35,.78),
    engineCover:ease(progress,.33,.49),
    engineRightIntake:ease(progress,.39,.55),
    engineLeftIntake:ease(progress,.43,.59),
    engineFront:ease(progress,.47,.62),
    engineRear:ease(progress,.51,.66),
    rightDoorAngle:1.12*ease(progress,.23,.50),
    leftDoorAngle:-1.12*ease(progress,.23,.50),
    trunkAngle:1.08*ease(progress,.24,.52),
    openings:ease(progress,.64,.96),
    wheelTravel:1.62*ease(progress,.31,.65),
    bumperTravel:1.45*ease(progress,.28,.62),
    radiatorTravel:ease(progress,.35,.67),
    headlightTravel:ease(progress,.35,.70),
    brakes:ease(progress,.48,.80),
    cabin:ease(progress,.55,.87),
    glass:ease(progress,.58,.90),
    mechanical:ease(progress,.58,.94),
    body:ease(progress,.72,1),
  }
}

export function describePose(progress: number) {
  if(progress<=.025) return 'Carro montado'
  if(progress<.21) return 'Capô abrindo'
  if(progress<.38) return 'Motor saindo do cofre'
  if(progress<.60) return 'Tampa e componentes do motor se separando'
  if(progress<.66) return 'Rodas, discos e pinças se separando'
  if(progress<.80) return 'Bancos, vidros e componentes internos saindo'
  if(progress<.995) return 'Lataria e teto se separando do chassi'
  return 'Desmontagem completa'
}
