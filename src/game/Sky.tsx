import React from 'react'
import {Canvas,Fill,LinearGradient,Oval,Group,Path,Rect,Circle,vec,RadialGradient} from '@shopify/react-native-skia'
import {Flight,distance,mouth} from './flight'

export function Gem({x,y,r=18,color='#ffc632'}:{x:number,y:number,r?:number,color?:string}){
 const path=Array.from({length:10},(_,i)=>{
  const a=i*Math.PI/5,s=i%2?r*.57:r
  return (i?'L':'M')+(x+Math.sin(a)*s)+' '+(y-Math.cos(a)*s)
 }).join(' ')+'Z'
 return <Group>
  <Path path={path} style="stroke" strokeWidth={7} strokeJoin="round" color="#fff9ec"/>
  <Path path={path} style="stroke" strokeWidth={4} strokeJoin="round" color="#e88221"/>
  <Path path={path}><LinearGradient start={vec(x,y-r)} end={vec(x,y+r)} colors={['#fff89d',color,'#ff9b1a']}/></Path>
  <Path path={`M${x} ${y-7}l4 7 -4 6 -4 -6Z`} color="white"/>
 </Group>
}
function Island(){
 return <Group>
 <Path path="M-84 0 Q-68 55 -43 51 Q-23 101 3 75 Q35 78 48 47 Q75 42 84 0Z">
 <LinearGradient start={vec(-20,0)} end={vec(22,72)} colors={['#703780','#a663b0','#503284']}/></Path>
 <Path path="M-56 21 Q-44 60 -26 45 L-18 21 M-8 33 Q5 105 26 30 M39 21 Q43 60 64 18" color="#603681"/>
 <Oval x={-86} y={-20} width={172} height={46} color="#368e85"/>
 <Path path="M-88 0 Q-89 -24 0 -22 Q86 -23 88 0 Q83 15 62 12 Q54 33 30 17 Q1 37 -19 19 Q-49 32 -56 11 Q-80 17 -88 0">
 <LinearGradient start={vec(0,-18)} end={vec(0,25)} colors={['#fff986','#a2e753','#47af72']}/></Path>
 <Oval x={-70} y={-16} width={140} height={22} color="#d9f970"/>
 {[[-68,-4],[68,1],[44,9]].map(([x,y])=><Group key={x}>
 <Circle cx={x} cy={y} r={5} color="#fff9ed"/><Circle cx={x} cy={y} r={2} color="#ffb326"/>
 </Group>)}
 </Group>
}
export const Sky=React.memo(function Sky({width,height,s,left,top}:{width:number,height:number,s:number,left:number,top:number}){
 return <Canvas style={{width,height}}>
 <Fill><LinearGradient start={vec(0,0)} end={vec(0,height)} colors={['#9478df','#ea9fd3','#ffc29f','#ffe6b1']}/></Fill>
 <Group transform={[{translateX:left},{translateY:top},{scale:s}]}>
 <Circle cx={572} cy={311} r={236}><RadialGradient c={vec(572,311)} r={236} colors={['#fffed9','#fff0be00']}/></Circle>
 {[[30,222,.54],[463,336,.34],[820,130,.48]].map(([x,y,z])=>
 <Group key={x} opacity={.35} transform={[{translateX:x},{translateY:y},{scale:z}]}>
 <Rect x={-30} y={10} width={36} height={400} color="#c3faff"/>
 <Rect x={-22} y={10} width={7} height={400} color="white"/>
 <Island/></Group>)}
 {[0,1,2].map(k=><Group key={k} opacity={.55}>
 {Array.from({length:33},(_,i)=><Circle key={i} cx={i*50-400} cy={438+k*41+25*Math.cos(i*.95)-Math.max(0,Math.abs(i-16)-5)*10} r={62+21*Math.sin(i*4+k)} color={['#fff2de','#fffafa','#e6dbff'][k]}/>)}
 </Group>)}
 <Group transform={[{translateX:640},{translateY:297}]}><Island/></Group>
 </Group></Canvas>
})
export function Bird({f}:{f:Flight}){
 const won=f.status==='won',open=!won&&distance(f,mouth)<122
 return <Group transform={[{translateX:640},{translateY:239}]}>
 <Oval x={-50} y={47} width={100} height={12} color="#77446555"/>
 {[-1,1].map(i=><Oval key={i} x={i*20-14} y={42} width={28} height={13} color="#ff9823"/>)}
 <Path path="M30 14 Q80 -20 65 10 Q85 6 69 25 Q58 40 29 35" color="#7333ac"/>
 <Path path="M-20 -37 Q-61 -78 -16 -55 Q-38 -97 3 -56 Q35 -78 13 -39" color="#913fce"/>
 <Circle cx={0} cy={-1} r={53} color="#632795"/>
 <Circle cx={0} cy={-3} r={51}><RadialGradient c={vec(-18,-33)} r={79} colors={['#e6a6ff','#b361ed','#772bc1','#50168e']}/></Circle>
 <Path path="M-41 22 Q-39 3 -12 16 Q10 0 21 26 Q16 47 -4 48 Q-31 47 -41 22" color="#eed1ff"/>
 <Path path="M25 10 Q50 -6 48 23 Q45 39 24 34 Q12 21 25 10"><LinearGradient start={vec(35,6)} end={vec(40,34)} colors={['#d58cff','#8632c8']}/></Path>
 {[-34,1].map(x=><Group key={x}>
 <Oval x={x-14} y={-32} width={29} height={35} color="white"/>
 {won?<Path path={`M${x-8} -10 q8 -14 16 0`} style="stroke" strokeWidth={4} color="#321646"/>:<Group>
 <Oval x={x-13} y={-26+Math.sign(f.y-230)*3} width={20} height={25} color="#34174b"/>
 <Circle cx={x-7} cy={-19} r={4} color="white"/></Group>}
 </Group>)}
 <Oval x={5} y={3} width={18} height={9} color="#ff91c8"/>
 <Oval x={-65} y={-3} width={36} height={open?30:16} color="#ed8120"/>
 {open&&<Oval x={-65} y={-4} width={33} height={24} color="#81224c"/>}
 <Path path="M-69 4 Q-50 -16 -32 3 Q-43 10 -69 4" color="#ffda42"/>
 </Group>
}
export function Mint({f}:{f:Flight}){
 return <Group transform={[{translateX:f.x},{translateY:f.y+f.dip},{rotate:f.age*.021}]}>
 <Circle cx={0} cy={0} r={21} color="#90234c"/>
 <Circle cx={0} cy={0} r={19} color="#fff5db"/>
 {Array.from({length:7},(_,i)=><Group key={i} transform={[{rotate:i*Math.PI*2/7}]}>
 <Path path="M0 0 Q12 -4 19 0 A19 19 0 0 1 17 8 Q14 0 0 0" color="#f11644"/></Group>)}
 <Circle cx={0} cy={0} r={19}><RadialGradient c={vec(-4,-5)} r={24} colors={['#ffffff55','#ffffff00','#ac003c77']}/></Circle>
 <Oval x={-12} y={-14} width={13} height={6} color="#ffffffcc"/>
 </Group>
}
