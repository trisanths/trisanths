// Berkeley, looking west. Draw the panorama with plain Node. No source photos or external assets.
const fs = require("node:fs")
let seed = 94704
function R(a=0,b=1) {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return a+(b-a)*seed/4294967296
}
const num=n=>+n.toFixed(1)
const pick=a=>a[Math.floor(R(0,a.length))]
const point=(x,y)=>num(x)+' '+num(y)
let svg=''
const put=s=>svg+=s+'\n'
const path=(d,fill,attrs='')=>put('<path fill="'+fill+'" d="'+d+'" '+attrs+'/>')
const rect=(x,y,w,h,c)=>put('<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" fill="'+c+'"/>')
const ellipse=(x,y,w,h,c)=>put('<ellipse cx="'+num(x)+'" cy="'+num(y)+'" rx="'+num(w)+'" ry="'+num(h)+'" fill="'+c+'"/>')
const circle=(x,y,r,c)=>ellipse(x,y,r,r,c)
const stroke=(p,col,w,extra='')=>path(p,'none','stroke="'+col+'" stroke-width="'+w+'" '+extra)
const group=(attrs='')=>put('<g '+attrs+'>'), end=()=>put('</g>')
const W=1600,H=350
function grad(name,stops,x=0,y=H){
 put('<linearGradient id="'+name+'" gradientUnits="userSpaceOnUse" x2="'+x+'" y2="'+y+'">')
 for(let [p,c,o=1] of stops)put('<stop offset="'+p+'" stop-color="'+c+'" stop-opacity="'+o+'"/>')
 put('</linearGradient>')
}
function glow(name,c,a=.6){
 put('<radialGradient id="'+name+'"><stop stop-color="'+c+'" stop-opacity="'+a+'"/><stop offset=".35" stop-color="'+c+'" stop-opacity="'+num(a*.43)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>')
}
const url=n=>'url(#'+n+')'
function marks(n,fn,weight=1,opacity=1) {
 const d={}
 for(let i=0;i<n;i++){
  const [x,y,w,c]=fn(i)
  if(c && w>0)d[c]=(d[c]||'')+'M'+point(x,y)+'h'+num(w)
 }
 group('opacity="'+opacity+'"')
 for(let c in d)stroke(d[c],c,weight)
 end()
}
function ridgeline(pts,step,noise){
 let line=[],j=0
 for(let x=0;x<=W;x+=step){
  while (j<pts.length-2 && x>=pts[j+1][0]) j++
  let [x0,y0]=pts[j],[x1,y1]=pts[j+1]
  line.push([x,y0+(x-x0)*(y1-y0)/(x1-x0)+noise(x)])
 }
 return line
}
function ridge(pts,step,noise,fill) {
 let line=ridgeline(pts,step,noise)
 path('M'+line.map(p=>point(...p)).join(' ')+ ' V360 H0Z',fill)
 return line
}
put('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="382" viewBox="0 -32 1600 382" role="img" aria-labelledby="title desc">')
put('<title id="title">Berkeley, after sunset</title><desc id="desc">Sather Tower and the lights of Berkeley, looking out over San Francisco Bay toward the Golden Gate.</desc>')
put('<defs>')
grad('sky',[[0,'#081229'],[.24,'#182e55'],[.45,'#465682'],[.61,'#917099'],[.73,'#d8838c'],[.87,'#ffad77'],[1,'#ffc881']],0,205)
grad('bay',[[0,'#212b49'],[.55,'#644e78'],[.59,'#bd879f'],[.63,'#86779a'],[.68,'#586693'],[.75,'#374675'],[.90,'#162545']],0,350)
grad('hills',[[0,'#534364'],[.58,'#564160'],[.65,'#2c2f52'],[1,'#171f3a']])
grad('front',[[0,'#3e3350'],[.6,'#2a2c4b'],[.8,'#171e39'],[1,'#0a1329']])
grad('haze',[[0,'#0f2246',.65],[.23,'#24304d',.05],[.5,'#ffbad3',0],[.75,'#172752',.14],[1,'#081b42',.75]],1600,0)
glow('gold','#ff9271',.66)
glow('warm','#ffb763',.75)
glow('amber','#ff763c',.61)
glow('light','#fff3c5',.75)
glow('halo','#91c7ff',.36)
glow('dawn','#ffca85',.97)
glow('blue','#6faaff',.27)
put('</defs>')
rect(0,-32,W,H+32,url('sky'))
ellipse(675,192,520,117,url('gold'))
ellipse(670,190,232,58,url('dawn'))
ellipse(1110,96,620,67,url('blue'))
// Thin, wind-sheared strands of the marine layer.
for(let [x,y,w,h,c,alpha] of [
 [-65,77,520,9,'#222e56',.7],[298,81,165,2,'#44577e',.74],
 [5,107,558,6,'#4a4a77',.7],[145,116,331,3,'#d77a95',.54],
 [337,127,367,3,'#ffada4',.51],[401,141,240,5,'#f89385',.63],
 [512,154,323,2,'#ffd2a3',.8],[912,121,451,4,'#f2a4a3',.28],
 [837,126,294,1.7,'#ffafa3',.7],[672,139,434,5,'#bc718d',.6],
 [1116,91,513,9,'#354673',.84],[1267,102,419,2.8,'#b8869f',.72],
 [1236,67,387,5,'#2c3e68',.8],[27,143,392,3,'#ff9f95',.49],
 [-177,62,396,4,'#1a2a51',.6],[723,89,217,2,'#8082a4',.55]
]){
 group('opacity="'+alpha+'"')
 let d='M'+point(x,y),t=R(-.03,.018)
 for(let i=0;i<=40;i++){
  let a=i/40
  d+='L'+point(x+a*w,y+a*w*t-Math.sin(a*Math.PI)*h*R(.43,1))
 }
 path(d+' Q'+point(x+w*.62,y+w*t*.62+h*.5)+' '+point(x,y),c)
 for(let j=0;j<10;j++){
  let a=R(.05,.8),len=R(.1,.25)*w,b=y+a*w*t+R(-h,h)
  path('M'+point(x+a*w,b)+'l'+point(len,t*len)+'l'+point(-len*.55,-t*len*.55-R(.25,1.4))+'Z',c)
 }
 end()
}
rect(0,-32,W,262,url('haze'))
// The crescent and its faint earthshine.
ellipse(383,61,69,63,url('halo'))
circle(383,61,17,'#93aff3'+'25')
path('M370 50A17 17 0 1 0 399 66Q377 72 370 50Z','#ffedc8')
for(let i=0;i<192;i++){
 let x=R(0,1600),y=R(-28,130)
 if(Math.hypot(x-383,y-61)<20)continue
 circle(x,y,R(.36,1.24),pick(['#ebdcd8','#f9c99e','#92acde','#97b9ff','#a5c0fb'])+ (y<80?'c2':'80'))
}
for(let [x,y] of [[204,45],[579,86],[757,33],[999,76],[1327,38],[292,108],[923,109]]){
 circle(x,y,9,url('halo'))
 path('M'+point(x,y-4)+'l.7 3.3 3 .7-3 .7-.7 3.3-.7-3.3-3-.7 3-.7Z','#ffe7c9')
}
// Distant high ground, then the Marin Headlands.
ridge([[0,149],[50,153],[110,143],[230,166],[286,168],[353,175],[460,165],[570,187],[675,197],[756,171],[824,164],[896,167],[965,140],[1001,131],[1056,145],[1165,159],[1250,130],[1300,143],[1410,139],[1455,128],[1600,113]],4,x=>Math.sin(x*.042)*2+Math.sin(x*.09)*1.3+R(-1.4,1),'#805874')
ridge([[0,173],[140,165],[224,172],[260,186],[316,181],[409,187],[477,182],[546,187],[587,199],[705,200],[761,189],[799,182],[902,176],[974,156],[1010,164],[1102,151],[1278,171],[1453,140],[1600,157]],4,x=>Math.cos(x*.09)*1.9+R(-1,1),'#614964')
ridge([[0,181],[218,199],[645,202],[700,199],[757,195],[840,189],[887,181],[918,179],[970,186],[1107,171],[1238,192],[1378,174],[1448,175],[1600,162]],5,x=>R(-.8,.8),url('hills'))
rect(0,204,W,146,url('bay'))
ellipse(682,205,389,24,url('warm'))
ellipse(649,208,230,37,url('gold'))
marks(605,()=>[R(0,W),R(205,257),R(1,39),pick(['#6673a3','#3d4781','#ffd4a3','#eca593','#ebabb9'])],.9,.44)
marks(126,()=>[R(540,745),R(205,230),R(1,21),pick(['#fdc18e','#ffe3af','#eda48a'])],.9,.69)
// Downtown across the Bay.
function building(x,y,w,h,c,density=.5) {
 rect(x,y-h,w,h,c)
 let d=''
 for(let j=y-h+2.7;j<y-.6;j+=3.5)
  for(let k=x+1.1;k<x+w-1.9;k+=2.8)
   if(R()<density)d+='M'+point(k,j)+'h1.4'
 if(d)stroke(d,pick(['#ffbd86','#f99a65','#efac86','#adbcdf']),1.2)
}
for(let i=0;i<95;i++){
 let x=R(0,482)
 building(x,204,R(6,14),R(2,8)+Math.exp(-((x-239)**2)/11200)*R(4,42),'#564664',.36)
}
path('M215 191l1-36q1-18 4-23q3-3 7 0q4 6 5 23l2 36Z','#34344f')
for(let i=0;i<16;i++)stroke('M'+point(217+Math.max(0,4-i),134+i*3.4)+'h'+num(Math.min(6+i*1.8,14)),i<3?'#ffce9f':pick(['#89769b','#a17584','#ba8689','#59638c']),1.5)
path('M292 185l8-49 8 49Z M293 178v-14h3v14M304 178v-14h3v14','#423552')
stroke('M300 144l5 35','#ffb98b',1.25)
for(let i=0;i<55;i++){
 let x=R(23,540)
 building(x,205,R(7,18),R(3,10)+Math.exp(-((x-250)**2)/17200)*R(4,25),pick(['#403a5e','#3c3755','#373151','#443857']),.48)
}
marks(243,()=>[R(2,525),R(198,205),R(.8,3.6),pick(['#f28968','#ffc78b','#fff8cb'])],1.6)
for(let i=0;i<37;i++){
 let x=R(26,485),color=pick(['#fda680','#ffc178','#c8dbfd'])
 marks(13,j=>[x+R(-2,2),206+j*R(.5,1.6),R(.4,5.8),color],1,.62)
}
// A suspension bridge, almost lost in the last light.
group('transform="translate(486 0)"')
for (let x of [92,274]){
 rect(x-5,198,11,7,'#563745')
 for (let k of [x-4,x+3]) {
  rect(k-1,141,2.8,60,'#7b3c4b')
  rect(k-.8,141,.75,58,'#ae5650')
  circle(k,140,4,url('amber'))
  circle(k,140,1,'#ffb884')
 }
 for(let k=146;k<=189;k+=7.5)rect(x-3.5,k,7,1.9,'#7b3c4b')
}
stroke('M-12 195L92 144 Q183 218 274 144 L378 195','#794250',1.4)
for(let i=1;i<=61;i++){
 let x=i*6, t=(x-92)/182
 let y=(t<=0)?144+.49*(92-x):(t>=1)?144+.49*(x-274):144+148*t*(1-t)
 if(y<188)rect(x,y,.65,188-y,'#884852')
 if(i%4==1)circle(x,187.5,.9,'#ffe5b9')
}
stroke('M-6 193Q183 185 372 193','#5b3748',3.3)
stroke('M-6 191Q183 183 372 191','#ffb774',.9)
for (let x of [8,37,60,306,330,356])rect(x,191,1.9,13,'#6f4754')
end()
for(let x of [578,760]){
 marks(10,i=>[x+R(-2,2),205+i*1.2,R(.5,5),i%2?'#c8695e':'#ffc190'],.95,.66)
}
path('M455 204q24-1 40-7l20-1 22 4 10 2 44 2 M704 204l74-5 71-11 122 12 210 4','#443658')
marks(92,()=>[R(823,1389),R(194,204),R(.6,3),pick(['#ffc48c','#ff9265','#f8b088'])],1.5)
// A couple of ships at anchor.
for(let [x,y,w] of [[475,217,24],[867,214,36],[948,223,19]]){
 path('M'+point(x,y)+'l-3-3h'+w+'l-3 3Z','#292c50')
 rect(x+3,y-6,4,3,'#463656')
 circle(x+4,y-6,1.1,'#ffdb97')
}
// Berkeley below. Hills have independent depths, roads fan out towards us.
ridge([[0,227],[211,234],[357,240],[559,238],[965,230],[1271,201],[1478,208],[1600,190]],3,x=>R(-1.9,1.5),'#343255')
marks(654,()=>{let x=R(0,W);return [x,Math.min(235+x*.008,242-(x-762)*.033)+R(-1.4,50),R(1,3.8),pick(['#d87553','#ff9b64','#d1c3c7','#fdd89a','#857596'])]},1.6,.87)
for(let p of [40,345,1071,1422])ellipse(p,p>=1020?235:262,188,28,url('amber'))
const lamps=['#ffac63','#ff9753','#f78a56','#fee8a1','#ee6f45','#ffe4b2','#8d93c1','#f6b780','#ffb36e']
function light(x,y,size,col){
 ellipse(x,y,size*4.5,size*3.5,url('amber'))
 ellipse(x,y,size*2.5,size*2.15,url('warm'))
 rect(x-size*.75,y-size*.48,size*1.5,size*.96,col)
}
function street(x,y,x2,y2,n){
 stroke('M'+point(x,y)+'L'+point(x2,y2),'#b1655d',1.1)
 for(let i=0;i<n;i++){
  let t=i/n
  if(R()<.15)continue
  light(x+(x2-x)*t+R(-1,1),y+(y2-y)*t+R(-.7,.7),R(.85,1.7)+t*.66,'#fff1bf')
 }
}
street(650,244,391,309,37)
street(695,246,675,279,18)
street(907,242,1070,272,23)
street(256,242,36,275,22)
for(let i=0;i<55;i++){
 let x=R(0,W),y=R(243,266)-Math.max(0,x-900)*.039
 let h=R(3,14)
 if(i%5===0)h+=11
 building(x,y,R(7,23),h,pick(['#2f2e4e','#333454','#292b46','#282c46']),.44)
}
let crest=ridge([[0,239],[140,245],[230,267],[345,249],[379,256],[477,261],[555,271],[720,268],[794,251],[942,256],[1077,236],[1254,228],[1408,204],[1600,187]],2,x=>R(-2,2.5)+Math.sin(.07*x)*1.9,url('front'))
function h(x){return crest[Math.round(x/2)][1]}
marks(1563,()=>{let x=R(0,W);return [x,h(x)+R(.5,67),R(1.1,5.4),pick(lamps)]},1.7,.92)
for(let i=0;i<75;i++){let x=R(0,W);light(x,h(x)+R(3,52),R(1.4,3.1),pick(['#fff6d7','#ffc875','#ffc789']))}
street(443,269,148,326,42)
street(488,284,270,342,27)
street(747,267,812,317,18)
// Lookout through eucalyptus, redwoods and tile roofs.
function crown(x,y,w,h,c,detail=1){
 let d=''
 for(let j=0;j<=32*detail;j++){
   let a=Math.PI*j/(16*detail),v=R(.73,1.18)
   d+=(j?' ':'M')+point(x+Math.cos(a)*w*v,y+Math.sin(a)*h*v)
 }
 path(d+'Z',c)
}
function cypress(x,y,H,c,w=.094) {
 let d='M'+point(x,y-H)
 for(let i=1;i<=18;i++)d+=' '+point(x-Math.sin(.145*i)*R(.48,1.07)*w*H,y-H+i*H/18)
 for(let i=18;i>=1;i--)d+=' '+point(x+Math.sin(.145*i)*R(.49,1.09)*w*H,y-H+i*H/18)
 path(d+'Z',c)
}
function grove(x,y,ht,c){
 rect(x-ht*.021,y-ht*.88,ht*.042,ht*.91,c)
 for(let j=0;j<7;j++) {
  let xx=x+R(-.23,.24)*ht, yy=y-R(.4,.93)*ht
  stroke('M'+point(x,y-.19*ht)+'Q'+point(x,yy+.34*ht)+' '+point(xx,yy),c,num(ht*.028))
  crown(xx,yy,R(.13,.21)*ht,R(.09,.17)*ht,c,.5)
 }
}
for(let i=0;i<116;i++){
 let x=R(0,W)
 if(R()<.6)cypress(x,h(x)+35,R(17,57),'#171e39',R(.06,.135))
 else crown(x,h(x)+30,R(10,24),R(8,27),'#161f3b',.5)
}
function hall(x,y,w,b,ink,top){
 rect(x,y-b,w,b+15,ink)
 path('M'+point(x-5,y-b)+'l13-10h'+num(w-18)+'l15 10Z',top)
 stroke('M'+point(x-3,y-b)+'h'+num(w+6),'#68505b',1.6)
 for(let yi=y-b+6;yi<y;yi+=8.5){
  for(let xi=x+4;xi<x+w-5;xi+=8){
   rect(xi,yi,4,4.7,R()<.47?pick(lamps):'#3b3452')
  }
 }
}
for(let [x,y,w,b] of [[51,317,118,33],[329,309,73,23],[499,320,123,29],[783,316,87,34],[913,314,116,44],[1250,276,72,28],[1340,249,68,25],[1444,258,97,38]])
 hall(x,y,w,b,'#151d37','#43334a')
for(let [x,y,ht] of [[34,287,84],[207,329,64],[439,317,40],[620,339,68],[917,319,30],[1012,321,68],[1238,305,66],[1350,282,66],[1516,242,76],[1578,240,89]])
 grove(x,y,ht,'#121933')
// Sather Tower. Light against the western face, cool stone in shadow.
group('transform="translate(1145 0)"')
ellipse(-11,130,73,100,url('amber'))
ellipse(-13,125,54,70,url('warm'))
path('M-36 321L-33 105 6 105 8 321Z','#c7946d')
path('M6 105L30 106 33 320H8Z','#4d4a65')
path('M-35 315L-32 105H-28L-29 316Z M-1 320L0 105H6V320Z','#f1b97e')
path('M9 127h15l3 188H10Z','#3c435d')
path('M-26 140h24l-1 181h-25Z','#ab7762')
path('M-25 141h21l-1 176h-22Z','#ce956d')
for (let y=155;y<310;y+=19){
 stroke('M-32 '+y+'h37','#e9b682',.8,'opacity=".7"')
 for(let x of [-16,-10,15]){
  rect(x,y,2.5,6,x==15?'#202942':'#63424b')
  if((y+x)%3===0)rect(x+.4,y+1,1.9,4,'#ffda91')
 }
}
path('M-33 139V97H6V139Z','#e5b27f')
path('M6 139V96H30V139Z','#6d5970')
path('M-35 100H8L33 102 30 108H6L-33 107Z','#6a4951')
path('M-36 98H7V103H-36Z','#f8cf98')
path('M7 98l26 2v4l-26-1Z','#9e7580')
path('M-34 137H7V140H-34Z','#efc08a')
path('M7 137H31V140H7Z','#896c73')
for(let [x,sw,ink] of [[-13,1,'#724844'],[18,.69,'#4a354a']]){
 group('transform="translate('+x+' 121) scale('+sw+' 1)"')
 circle(0,0,13,ink)
 circle(0,0,11.5,'#ffdead')
 circle(0,0,24,url('light'))
 for(let a=0;a<360;a+=30)rectTick(a)
 function rectTick(a){stroke('M0 -8.8V-10.6',ink,1.3,'transform="rotate('+a+')"')}
 stroke('M-5.6 -3.6L0 0 6.9 -4.7',ink,1.9)
 end()
}
path('M-33 97V67H7V97Z','#ffe2ac')
path('M7 67L30 69V97H7Z','#a87c77')
for(let [x,w] of [[-30,8.5],[-18,8.5],[-6,8.5],[9.5,5.5],[16.5,5.5],[23.5,5.5]]){
 path('M'+x+' 95V78q0 -9 '+w/2+' -9t'+w/2+' 9V95Z',x>7?'#252939':'#663a36')
 rect(x+.6,76,w-1.2,18,x<7?'#c66c3a':'#905241')
 rect(x+.6,89,w-1.2,6,'#ffdc8e')
 ellipse(x+w/2,90,5,13,url('dawn'))
 path('M'+point(x+1,87)+'q1.4-1 1.4-4h'+num(w-4.8)+'q0 3 1.4 4Z','#4a3037')
}
stroke('M-35 95H32','#9a6258',1.7)
stroke('M-34 97H8','#ffffbc',2.5)
path('M-34 68V59H7V68Z','#efb57b')
path('M7 59H30V69H7Z','#987372')
path('M-31 58L-1 11 7 59Z','#6d7883')
path('M-1 11L7 59H29Z','#35435e')
path('M-31 58L-1 11 -22 58Z','#bd9981')
stroke('M-30 57L-1 11 7 57','#ffce8a',1.2)
stroke('M-1 16V5','#ffdb99',1.5)
circle(-1,10,2,'#fcdd93')
for(let x of [-33,6,29]){
 path('M'+point(x-2.4,59)+'v-8l2.4-5 2.4 5v8Z','#ebc38e')
}
rect(-36,58,44,3.5,'#ffdda2')
rect(8,58,25,3.5,'#a88076')
stroke('M-36 66H9','#ffffbe',2.2)
stroke('M8 66L32 67','#bc8c7d',2)
for(let y of [144,227,277]){ellipse(-26,y,26,50,url('warm'));ellipse(0,y,21,33,url('amber'))}
end()
hall(1012,345,205,44,'#15192e','#553f48')
hall(1299,314,185,50,'#1a2036','#533e4e')
for(let [x,y,ht] of [[1186,315,64],[1253,323,89],[1369,366,109],[1544,288,88],[391,382,52],[268,363,79],[1057,358,87],[790,351,41],[997,353,66],[1112,363,69],[1290,345,62],[1493,326,101]]){
 grove(x,y,ht,'#0e162d')
}
for(let x=0;x<W;x+=R(13,28)){
 let y=347-53*Math.pow(Math.abs((x-654)/937),2.5)+Math.sin(x/75)*11+R(-12,13)
 crown(x,y,R(18,47),R(12,31),'#0a1024',1)
}
for(let [x,y,ht] of [[3,368,188],[30,362,124],[120,370,77],[731,371,61],[963,370,79],[1217,380,158],[1447,358,138],[1479,364,113],[1559,355,208],[1583,355,181]]){
 cypress(x,y,ht,'#090e21',.101)
}
grove(44,365,137,'#0a1124')
grove(1592,317,186,'#080f20')
ridge([[0,300],[195,335],[338,342],[465,332],[555,340],[665,336],[754,350],[898,339],[977,310],[1070,323],[1150,319],[1212,306],[1280,330],[1463,294],[1600,246]],4,x=>R(-4,6),'#090f20')
for(let [x,y] of [[118,316],[160,319],[388,316],[464,307],[538,315],[806,301],[826,301],[1205,316],[1315,310],[1388,301],[1521,246]])light(x,y,R(1.4,3.2),'#ffdfa2')
put('</svg>')
if(require.main === module)fs.writeFileSync(require('node:path').join(__dirname,'berkeley.svg'),svg)
module.exports=svg
