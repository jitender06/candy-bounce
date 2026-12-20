export type Point={x:number,y:number}
export type Rope=[Point,Point]
export const start={x:205,y:64}, mouth={x:583,y:244}
export const stars=[{x:205,y:181},{x:363,y:238},{x:502,y:211}]
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
export function closest([a,b]:Rope,p:Point){
 const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)))
 return {x:a.x+x*t,y:a.y+y*t}
}
export const valid=(r:Rope)=>distance(...r)>=40&&distance(...r)<=300.01&&
 r.every(p=>p.x>=12&&p.x<=788&&p.y>=14&&p.y<=435)&&distance(closest(r,start),start)>25&&
 distance(closest(r,{x:640,y:243}),{x:640,y:243})>69&&distance(closest(r,mouth),mouth)>25
export const initial=()=>({...start,vx:0,vy:0,age:0,mask:0,hold:0,dip:0,trail:[] as Point[],status:'ready' as 'ready'|'fly'|'won'})
export type Flight=ReturnType<typeof initial>
export const dt=1/120
export function tick(f:Flight,r:Rope|null){
 f.age++
 if(f.hold){
  f.hold--
  f.dip=Math.sin(Math.PI*f.hold/16)*Math.min(26,Math.hypot(f.vx,f.vy)*.04)
  return
 }
 f.vy+=850*dt
 f.x+=f.vx*dt; f.y+=f.vy*dt
 if(f.age%5===0){
  f.trail.push({x:f.x,y:f.y})
  if(f.trail.length>11)f.trail.shift()
 }
 stars.forEach((s,i)=>{if(distance(f,s)<33)f.mask|=1<<i})
 if(distance(f,mouth)<35){f.status='won';return}
 if(r){
  const p=closest(r,f),d=distance(p,f)||.001,nx=(f.x-p.x)/d,ny=(f.y-p.y)/d
  const dot=f.vx*nx+f.vy*ny
  if(d<22&&dot<0){
   f.x=p.x+22*nx;f.y=p.y+22*ny
   f.vx=(f.vx-2*dot*nx)*.98;f.vy=(f.vy-2*dot*ny)*.98
   f.hold=16
  }
 }
 if(f.x < -19||f.x>819||f.y>469||f.y< -19||f.age>1200||(f.hold&&Math.hypot(f.vx,f.vy)<35)){
  Object.assign(f,initial(),{trail:f.trail})
 }
}
