function ease(progress:number, start:number, end:number){
  const t=Math.min(1,Math.max(0,(progress-start)/(end-start)))
  return t*t*t*(t*(6*t-15)+10)
}

export function poseAt(progress: number) {
  return {
    hoodAngle: -1.08 * ease(progress,.035,.43),
    engineRise: .98 * ease(progress,.44,.88),
    engineForward: .67 * ease(progress,.61,1),
    rightDoorAngle: 1.12 * ease(progress,.48,.86),
    leftDoorAngle: -1.12 * ease(progress,.52,.90),
    trunkAngle: 1.08 * ease(progress,.53,.89),
    wheelTravel: 1.02 * ease(progress,.61,.99),
    bumperTravel: 1.16 * ease(progress,.66,1),
    radiatorTravel: ease(progress,.74,1),
    headlightTravel: ease(progress,.79,1),
  }
}

export function describePose(progress: number) {
  if (progress <= .035) return 'Capô fechado'
  if (progress < .43) return 'Capô abrindo'
  if (progress < .49) return 'Capô aberto'
  if (progress < .65) return 'Motor subindo, portas e porta-malas abrindo'
  if (progress < .79) return 'Rodas e para-choque dianteiro se separando'
  if (progress < .99) return 'Radiador e faróis se separando'
  return 'Motor, rodas, para-choque, radiador e faróis separados'
}
