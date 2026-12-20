import React,{useState,useEffect,useRef} from 'react'
import {View,Text,Pressable,useWindowDimensions,GestureResponderEvent} from 'react-native'
import {StatusBar} from 'expo-status-bar'
import {Canvas,Group,Path,Circle} from '@shopify/react-native-skia'
import Storage from '@react-native-async-storage/async-storage'
import * as Haptics from 'expo-haptics'
import {Bird,Sky,Gem,Mint} from './src/game/Sky'
import {Point,Rope,stars,initial,closest,valid,distance,tick,dt} from './src/game/flight'
const count=(n:number)=>[1,2,4].filter(b=>n&b).length
export default function App(){
 const {width,height}=useWindowDimensions(),s=Math.min(width/800,height/450),left=(width-800*s)/2,top=(height-450*s)/2
 const [rope,set]=useState<Rope|null>(null),[draft,draw]=useState<Rope|null>(null)
 const history=useRef<(Rope|null)[]>([])
 const [f,show]=useState(initial),[paused,pause]=useState(false),[best,save]=useState(-1)
 const [hint,tutorial]=useState(true),[message,say]=useState('')
 const drag=useRef<{p:Point,mode:number,r:Rope|null}|null>(null)
 const ready=f.status==='ready',won=f.status==='won',r=draft??rope
 useEffect(()=>{Storage.getItem('first-bite').then(v=>{if(v!==null){save(Number(v));tutorial(false)}})},[])
 useEffect(()=>{
  if(!message)return
  const t=setTimeout(()=>say(''),1400)
  return ()=>clearTimeout(t)
 },[message])
 useEffect(()=>{
  if(paused||f.status!=='fly')return
  const sim={...f,trail:[...f.trail]}
  let last=performance.now(),acc=0,id=0
  function loop(){
   const now=performance.now()
   acc+=Math.min(.08,(now-last)/1000);last=now
   while(acc>=dt&&sim.status==='fly'){
    tick(sim,rope);acc-=dt
    if(sim.hold===16)void Haptics.selectionAsync()
   }
   show({...sim})
   if(sim.status==='fly')id=requestAnimationFrame(loop)
   if(sim.status==='won'){
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    void Storage.setItem('first-bite',String(Math.max(best,count(sim.mask))))
   }
  }
  id=requestAnimationFrame(loop)
  return ()=>cancelAnimationFrame(id)
 },[paused,f.status,rope])
 function retry(){
  if(won)save(Math.max(best,count(f.mask)))
  show({...initial(),trail:won?[]:f.trail});pause(false);say('')
 }
 function edit(next:Rope|null){history.current.push(rope);set(next);show(initial());say('')}
 function point(e:GestureResponderEvent){return {x:(e.nativeEvent.pageX-left)/s,y:(e.nativeEvent.pageY-top)/s}}
 function begin(e:GestureResponderEvent){
  const p=point(e)
  const mode=!rope?-1:distance(rope[0],p)<34?0:distance(rope[1],p)<34?1:distance(closest(rope,p),p)<27?2:3
  if(mode===3){say('Move your rope or tap Remove');return}
  drag.current={p,mode,r:rope};tutorial(false);say('');show(initial())
 }
 function move(e:GestureResponderEvent,end=false){
  const d=drag.current
  if(!d)return
  const p=point(e)
  let next:Rope
  if(d.mode===2&&d.r){
   const shift=(a:Point)=>({x:a.x+p.x-d.p.x,y:a.y+p.y-d.p.y})
   next=[shift(d.r[0]),shift(d.r[1])]
  }else{
   const a=d.r?d.r[1-d.mode]:d.p,k=Math.min(1,300/distance(a,p))
   const b={x:a.x+k*(p.x-a.x),y:a.y+k*(p.y-a.y)}
   next=d.mode===0?[b,a]:[a,b]
   if(k<1&&(!draft||distance(...draft)<299.9))void Haptics.selectionAsync()
  }

  if(end){
   if(valid(next))edit(next);else say('Move it a little')
   drag.current=null;draw(null)
  }else draw(next)
 }
 const bad=!!draft&&!valid(draft)
 const length=r?distance(...r):0
 const hit=r&&f.hold?closest(r,f):null
 const path=r?`M${r[0].x} ${r[0].y} ${hit?'Q'+hit.x+' '+(hit.y+f.dip*2):'L'} ${r[1].x} ${r[1].y}`:''
 function button(label:string,action:()=>void,big=false){
  return <Pressable accessibilityRole="button" onPress={action} hitSlop={4} style={({pressed})=>({backgroundColor:pressed?'#582399':big?'#8c42e6':'#fff8ee',paddingHorizontal:big?24:14,paddingVertical:8,borderRadius:32,borderBottomWidth:4,borderColor:big?'#572195':'#dda2ba'})}>
   <Text style={{fontSize:big?19:15,fontWeight:'900',color:big?'white':'#653492'}}>{label}</Text></Pressable>
 }
 const row={position:'absolute' as const,flexDirection:'row' as const,gap:10,alignItems:'center' as const}
 const text={color:'#613483',fontWeight:'900' as const,fontSize:16}
 const tip=bad?'Move it a little':draft?length>299.9?'Max length!':Math.round(100-length/3)+'% left':message||(hint?'Drag anywhere in the sky to draw a rope.':'')
 return <View style={{flex:1}}>
 <StatusBar hidden/>
 <Sky {...{width,height,s,left,top}}/>
 <View style={{position:'absolute',inset:0}} onStartShouldSetResponder={()=>ready&&!paused}
 onResponderGrant={begin} onResponderMove={move} onResponderRelease={e=>move(e,true)}
 onResponderTerminate={()=>{drag.current=null;draw(null)}} >
 <Canvas style={{flex:1}} pointerEvents="none">
 <Group transform={[{translateX:left},{translateY:top},{scale:s}]}>
 <Bird f={f}/>
 {stars.map((p,i)=>f.mask&(1<<i)?null:<Gem key={i} {...p}/>)}
 {ready&&f.trail.map((p,i)=><Circle key={i} cx={p.x} cy={p.y} r={3} color="#ffffffaa"/>)}
 {r&&<Group>
 {['#12668f',bad?'#f94162':'#12d7cb',bad?'#ffa6a4':'#8ffff2'].map((c,i)=>
 <Path key={c} path={path} style="stroke" strokeCap="round" strokeWidth={[12,9,3][i]} color={c} transform={[{translateY:2-i*2}]}/>)}
 {ready&&r.map((p,i)=><Group key={i}><Circle cx={p.x} cy={p.y} r={12} color="#15779b"/><Circle cx={p.x} cy={p.y} r={9} color="white"/></Group>)}
 </Group>}
 {!won&&<Mint f={f}/>}
 </Group></Canvas></View>
 <View style={{...row,top:10,left:28}}>{button('Ⅱ',()=>pause(true))}<Text style={{...text,color:'white'}}>First Bite</Text></View>
 <View pointerEvents="none" style={{...row,top:10,alignSelf:'center'}}>{stars.map((_,i)=><Text key={i} style={{fontSize:29,color:f.mask&(1<<i)?'#ffdb33':'white'}}>{f.mask&(1<<i)?'★':'☆'}</Text>)}</View>
 <Text style={{...text,position:'absolute',right:32,top:20,color:'white'}}>{r?0:1} rope left</Text>
 {ready&&!!tip&&<Text pointerEvents="none" style={{...text,position:'absolute',alignSelf:'center',top:height*.63,backgroundColor:'#fff9edee',padding:9,borderRadius:15}}>{tip}</Text>}
 {ready&&<View style={{...row,left:25,bottom:14}}>
 {button('Undo',()=>{if(history.current.length){set(history.current.pop()!);show(initial())}})}
 {rope&&button('Remove',()=>edit(null))}
 </View>}
 <View style={{...row,right:28,bottom:14}}>{ready?button('▶  Play',()=>{tutorial(false);show({...initial(),status:'fly'})},true):button('Retry',retry,true)}</View>
 {(won||paused)&&<View style={{position:'absolute',inset:0,justifyContent:'center',alignItems:'flex-start',paddingLeft:width*.16,backgroundColor:'#44205e44'}}>
 <View style={{backgroundColor:'#fff7ed',padding:24,borderRadius:36,gap:12,alignItems:'center'}}>
 <Text style={{...text,fontSize:25}}>{won?'Mmm, delicious!':'Paused'}</Text>
 {won&&<Text style={text}>★ {count(f.mask)} / 3    Previous best {best<0?'—':best}</Text>}
 {paused&&button('Resume',()=>pause(false))}
 {button(won?'Play again':'Retry',retry,true)}
 </View></View>}
 </View>
}
