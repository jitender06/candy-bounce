// Source coordinates refer to the approved 1672 x 941 First Bite painting.
// Sample only unobstructed sky and scenery. Feather the edges of each layer
// so that the composition works on wide phones as well as tablets.
export const valleyShader = `
uniform shader art;
uniform float2 size;
uniform float seconds;

half4 sampleAt(float x,float y) {
 return art.eval(float2(x,y));
}

float mirror(float x){
 return 1.0-abs(2.0*fract(x*0.5)-1.0);
}

half4 main(float2 xy){
 float2 uv=xy/size;
 float x=uv.x*1672.0;
 float y=uv.y*941.0;
 float drift=sin(seconds*0.17);
 float u=mirror((x+sin(y*.02)*26.0)/835.0+0.16+0.02*drift);
 half4 sky=sampleAt(480.0+430.0*u,115.0+y*0.62);
 if(y>338.0){
  half4 dusk=sampleAt(460.0+175.0*mirror(x/508.0),375.0+240.0*mirror((y-338.0)/298.0));
  sky=mix(sky,dusk,smoothstep(338.0,419.0,y));
 }
 sky.rgb*=1.0-0.13*(1.0-smoothstep(0.0,195.0,y));
 float2 sun=(float2(x,y)-float2(553.0,661.0))/float2(345.0,220.0);
 sky=mix(sky,half4(1.0,0.93,0.66,1.0),0.78*exp(-dot(sun,sun)));
 // Banks of high clouds drift at different speeds.
 float side=x<836.0?x:1672.0-x;
 float a=side*0.86+18.0+16.0*drift;
 float b=y+(x<836.0?12.0:59.0);
 if(a<296.0 && b>125.0 && b<299.0){
  float w=(1.0-smoothstep(220.0,296.0,a))*smoothstep(125.0,155.0,b)*(1.0-smoothstep(265.0,299.0,b));
  sky=mix(sky,sampleAt(a,b),w);
 }
 // Waterfall islands. The moving highlights are confined to the streams.
 float ix=side*(x<836.0?1.0:1.36);
 float iy=x<836.0?y:y*1.36-156.0;
 if(ix<311.0 && iy>284.0 && iy<528.0){
  float w=smoothstep(284.0,308.0,iy)*(1.0-smoothstep(475.0,528.0,iy))*(1.0-smoothstep(211.0,270.0,ix));
  half4 rock=sampleAt(ix,iy);
  float flow=smoothstep(374.0,390.0,iy)*(1.0-smoothstep(464.0,495.0,iy))*(1.0-smoothstep(8.0,17.0,abs(ix-173.0)));
  rock.rgb+=flow*(0.055+0.05*sin(iy*0.18-seconds*5.0+ix*0.34));
  sky=mix(sky,rock,w*(x<836.0?1.0:0.72));
 }
 if(x>787.0 && x<1053.0 && y>456.0 && y<702.0){
  float w=smoothstep(787.0,870.0,x)*(1.0-smoothstep(1023.0,1053.0,x))*smoothstep(456.0,511.0,y)*(1.0-smoothstep(597.0,702.0,y));
  half4 farRock=sampleAt(x,y);
  farRock.rgb+=(1.0-smoothstep(3.0,12.0,abs(x-976.0)))*smoothstep(543.0,559.0,y)*(0.05+0.04*sin(y*.24-seconds*6.0));
  sky=mix(sky,farRock,w*.89);
 }
 float h=y+62.0*cos(uv.x*6.28)+16.0*sin(uv.x*14.0+seconds*0.16);
 if(h>614.0){
  float q=mirror((x+32.0*drift)/604.0+0.22);
  float v=719.0+218.0*mirror((h-614.0)/330.0);
  sky=mix(sky,sampleAt(536.0+530.0*q,v),smoothstep(614.0,793.0,h));
 }
 // Warm foreground clouds with stronger parallax at the edges.
 float z=side*.78+12.0+10.0*sin(seconds*.29);
 float k=576.0+(y-633.0)*.73-z*.19;
 if(z<163.0 && k>578.0 && k<809.0){
  float w=smoothstep(578.0,626.0,k)*(1.0-smoothstep(98.0,163.0,z))*(1.0-smoothstep(782.0,809.0,k));
  sky=mix(sky,sampleAt(z,k),w);
 }
 return sky;
}
`;
// The platform's top edge passes just below Nomi's feet in the painting.
export const platform =
  "M1056 633 Q1050 606 1093 582 L1086 572 L1110 576 L1138 566 L1128 549 Q1106 537 1138 531 Q1163 533 1142 547 L1148 564 L1167 550 L1164 574 L1192 577 L1208 590 L1250 592 L1290 600 L1356 602 L1411 594 L1466 584 L1518 566 L1546 564 L1540 540 L1557 551 L1564 532 Q1540 524 1568 519 Q1588 523 1571 534 L1566 553 L1589 545 L1580 561 L1609 575 L1618 590 Q1637 614 1616 638 L1596 638 L1566 669 L1549 679 L1543 720 L1549 753 L1536 749 L1539 773 L1531 779 L1530 752 L1521 730 L1536 698 L1519 686 L1480 707 L1447 704 L1453 729 L1441 725 L1438 756 L1427 746 L1429 729 L1410 738 L1385 723 L1343 751 L1329 755 L1276 796 L1259 789 L1236 757 L1210 748 L1195 730 L1160 721 L1138 695 L1117 684 L1128 719 L1119 735 L1124 754 L1114 748 L1114 774 L1107 777 L1104 747 L1095 739 L1104 705 L1082 712 L1086 696 L1096 688 L1089 657 L1085 633 L1070 642 Z";
