// Sample only the cloud fields in the approved Sugarcloud Valley painting.
// The two layers rise from the bottom at different speeds.
export const cloudShader = `
uniform shader art;
uniform float2 size;
uniform float progress;
half4 main(float2 xy){
 float t=progress;
 float2 uv=xy/size;
 float2 p=uv-float2(.46,.47);
 float aspect=size.x/size.y;
 float u=p.x*aspect;
 float farX=.5+p.x*(.92-.22*t)+.025*t;
 float farY=clamp(.50+p.y*.84+(t-.5)*.83,.01,.99);
 half3 cloud=art.eval(float2(542.+498.*farX,720.+214.*farY)).rgb;
 float side=abs(u-.08);
 float nearX=.92-abs(p.x-.03)*1.7+.05*t;
 float nearY=clamp(.5+.89*p.y+1.24*(t-.5)+.04*sin(u*5.),.01,.99);
 half3 nearCloud=art.eval(float2(5.+174.*nearX,588.+212.*nearY)).rgb;
 float layer=smoothstep(.14,.58,p.y+.18*side+.08*sin(6.*u)+.77*(t-.5));
 half3 rgb=mix(cloud,nearCloud,layer);
 float light=exp(-3.5*u*u-6.*p.y*p.y);
 rgb=mix(rgb,half3(1.,.91,.73),.4*light);
 float detail=.058*sin(7.*u+1.2*t)+.035*sin(15.*u-2.*t)+.018*sin(29.*u)+.14*(rgb.g-.72);
 float y=1.-uv.y+detail;
 float front=mix(-.34,1.34,min(t/.44,1.));
 float back=mix(-.34,1.34,max(0.,(t-.56)/.44));
 float a=smoothstep(-.13,.13,front-y)*smoothstep(-.13,.13,y-back);
 float rim=min(abs(front-y),abs(y-back));
 rgb=mix(rgb,half3(1.,.95,.79),.43*exp(-65.*rim*rim));
 return half4(rgb*a,a);
}
`;
