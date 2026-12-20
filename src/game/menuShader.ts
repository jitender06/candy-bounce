// The title and Nomi are painted into one image. The seam follows the
// negative space between the lettering, buttons and the edge of the island.
export const menuShader = `
uniform shader art;
uniform float4 frame;
float hash(float2 p){
 float3 q=fract(p.xyx*float3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(float2 p){
 float2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
 return mix(mix(hash(i),hash(i+float2(1,0)),f.x),
 mix(hash(i+float2(0,1)),hash(i+float2(1,1)),f.x),f.y);
}
half4 sky(float2 p){
 float2 q=float2(p.x,p.y*1.2+p.x*.19)*.008;
 q.y+=.43*noise(q*.78);
 float n=noise(q)*.55+noise(q*2.13)*.26+noise(q*4.31)*.13+noise(q*9.3)*.06;
 float wisps=noise(q*18.4)*.055+noise(q*38.4)*.032;
 n+=wisps-.043;
 float t=p.y+n*124.0;
 half3 base=mix(half3(.50,.28,.82),half3(.72,.51,.96),smoothstep(-180.0,153.0,t));
 base=mix(base,half3(1,.66,.79),smoothstep(122.0,630.0,t));
 base=mix(base,half3(.75,.45,.87),smoothstep(784.0,1260.0,t));
 float cloud=smoothstep(.49,.70,n)*(.21+.50*smoothstep(320.0,950.0,t));
 base+=half3(.64,.72,.85)*(wisps-.04);
 if(p.y>800.0){
 float cloudX=335.0+320.0*sin(p.x*.003+.63+.19*noise(q));
 float cloudY=898.0+39.0*sin((p.y-895.0)*.022+2.8*noise(q)+.006*p.x);
 half3 bank=art.eval(float2(cloudX,cloudY)).rgb;
 base=mix(base,bank,.72*smoothstep(800.0,945.0,p.y));
 }
 return half4(mix(base,half3(1,.88,.74),cloud),1);
}
half4 main(float2 p) {
 float x=(p.x-frame.x)/frame.w;
 float y=(p.y-frame.z)/frame.w;
 float gap=(frame.y-frame.x)/frame.w;
 float seam=809.0-32.0*smoothstep(341.0,447.0,y)-73.0*smoothstep(449.0,559.0,y);
 float a=clamp(x-seam,0.0,gap);
 float u=x-a;
 float v=clamp(y,1.0,940.0);
 float edge=min(min(u,1672.0-u),min(y,941.0-y));
 float blend=1.0-smoothstep(-37.0,20.0,edge);
 if(u<80.0)blend=max(blend,1.0-smoothstep(-25.0,65.0,u));
 if(y>810.0){
  float island=1.0-smoothstep(0.0,130.0,abs(u-1069.0));
  float vine=1.0-smoothstep(0.0,80.0,min(abs(u-778.0),abs(u-1288.0)));
  float cutoff=mix(846.0,919.0,max(island,vine));
  if(u>1400.0)cutoff=811.0;
  blend=max(blend,smoothstep(cutoff,960.0,y));
 }
 if(gap>0.0){
  float feather=5.0+12.0*smoothstep(565.0,820.0,y);
  float nearSeam=min(x-seam,seam+gap-x);
  blend=max(blend,smoothstep(-feather,38.0,nearSeam)*smoothstep(0.0,68.0,gap));
 }
 if(blend>=1.0)return sky(float2(x,y));
 half4 color=art.eval(float2(clamp(u,1.0,1671.0),v));
 if(blend>0.0)color=mix(color,sky(float2(x,y)),blend);
 return color;
}
`;
