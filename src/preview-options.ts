export const defaultMotion='Shimmer'
export const motions=[defaultMotion,'Pulse','Wave','Still']

export function previewQuery(loading:boolean,motion:string){
  if(!loading)return 'skelecho&view=original'
  return motion===defaultMotion?'skelecho':'skelecho&animation='+motion.toLowerCase()
}
