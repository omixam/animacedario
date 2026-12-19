// All samples are functions of normalized time, including procedural scenes.
// Seeking and rendering a still never depend on earlier frames.
function lesson(i,t,{ctx,w,c,bg,ink,rect,ball,line,points,label,clip,move,cursor,flower}){
 const {sin,cos,abs,exp,sqrt,PI,floor,min,max}=Math
 const a=t*tau,b=sin(a),v=(1-cos(a))/2,mid='#938f86',soft='#cecac1',paper='#faf9f6'
 const ease=(start,end,x=t)=>smooth(clamp((x-start)/(end-start)))
 const fract=x=>x-floor(x),rand=x=>fract(sin(53.93*x+18.28)*43758.5453)
 const many=(n,fn)=>{for(let j=0;j<n;j++)fn(j)}
 const fade=(alpha,fn)=>{ctx.save();ctx.globalAlpha*=clamp(alpha);fn();ctx.restore()}
 const poly=(ps,color=c)=>{ctx.beginPath();for(const [x,y] of ps)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 const ellipse=(x,y,rx,ry,col=c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fillStyle=col;ctx.fill()}
 const rule=(y=160)=>line([[46,y],[304,y]],mid,1)
 const ring=(x,y,r,col=c,width=2)=>line(points(80,u=>[x+r*cos(tau*u),y+r*sin(tau*u)]),col,width)
 const text=(s,x,y,size=13,col=c)=>{ctx.font='600 '+size+'px OpenMono, monospace';ctx.fillStyle=col;ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(s,x,y)}
 const path=(x,y,r,angle)=>[x+r*cos(angle),y+r*sin(angle)]
 const dashed=(p,q)=>line([p,q],mid,1,[3,5])
 const ramp=(x,y,X,Y,...colors)=>{
  const g=ctx.createLinearGradient(x,y,X,Y)
  colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col))
  return g
 }
 // Two rigid links and a pivot. The hinge angle makes each pose legible.
 const hinge=(x,y,r,opening,scale=1)=>move(x,y,r,scale,()=>{
  const joint=[0,-14]
  for(const side of [-1,1]){
   const end=path(...joint,37,PI/2+side*opening)
   line([joint,end],side<0?mid:c,13)
  }
  ball(...joint,7);ball(...joint,2.7,bg)
 })
 const leap=u=>[62+226*u,142-88*4*u*(1-u)]
 const pose=(u,size=1)=>hinge(...leap(u),(u-.5)*1.5,.23+.98*sin(PI*u),size)
 switch(i){
 // Drawing, poses and cadence
 case 96:{
  const f=ease(.09,.62)
  many(5,j=>{
   const focus=j===2
   fade(focus?1:1-.77*f,()=>hinge(59+j*58,121-(focus?51*f:0),0,.46+(focus?.58*f:0),focus?.94+.56*f:.94))
  })
  break
 }
 case 97:
 case 98:{
  // Same nine poses, two authoring orders. Play the finished motion last.
  const order=i===97?[0,8,4,2,6,1,3,5,7]:[0,1,2,3,4,5,6,7,8]
  const n=min(9,1+floor(13*t)),playback=t>=.71
  const u=playback?clamp((t-.71)/.27):order[n-1]/8
  for(const j of order.slice(0,n)){
   if(j!==u*8)fade(playback?.1:.26,()=>pose(j/8,.66))
  }
  pose(u,.72)
  many(9,j=>{
   const x=62+226*j/8
   rect(x-10,174,20,5,2,order.indexOf(j)<n?mid:soft)
  })
  ball(62+226*u,176,5)
  break
 }
 case 99:{
  const u=ease(.04,.87),x=69+210*u
  const angle=.58*sin(3*a)*sin(PI*t)
  rule(142)
  rect(x-24,98,48,44,10)
  line([[x,103],path(x,103,43,-PI/2+angle)],c,4)
  ball(...path(x,103,43,-PI/2+angle),8)
  break
 }
 case 100:{
  const lift=sin(PI*clamp((t-.15)/.7))
  const squash=sin(PI*clamp(t/.15))+sin(PI*clamp((t-.85)/.15))
  rule(155)
  many(2,j=>{
   const x=99+j*152,h=lift*(j?85:32),stretch=1+(j?.45:.06)*(lift-squash)
   move(x,155-h,0,1,()=>ellipse(0,-21*stretch,21/stretch,21*stretch))
  })
  break
 }
 case 101:{
  const u=.5*(ease(.05,.4)+ease(.6,.95))
  dashed([62,142],[288,142])
  line(points(52,leap),soft,1.5)
  for(const key of [0,.5,1])fade(.18,()=>pose(key,1.05))
  pose(u,1.05)
  break
 }
 case 102:{
  const u=ease(.32,.68),x=64+222*u
  const stretch=sin(PI*clamp((u-.24)/.52))
  ellipse(x,100,24+69*stretch,24-10*stretch)
  break
 }
 case 103:
 case 104:{
  const frame=min(47,floor(t*48)),step=i===103?2:1,pose=frame-frame%step
  const phi=tau*pose/48
  ring(175,86,55,soft)
  line([path(175,86,20,phi),path(175,86,55,phi)],mid,3)
  ball(...path(175,86,55,phi),14)
  text(String(pose/step+1).padStart(2,'0'),175,86,19)
  many(12,j=>rect(68+18*j,163,15,12,2,j<=frame%12?c:soft))
  many(12/step,j=>rect(68+18*j*step,179,18*step-3,4,2,j===floor(frame%12/step)?c:soft))
  break
 }
 case 105:{
  // Constant belt speed in stance. Swing leg returns over a bent knee.
  const h=101+4*cos(2*a),hip=[175,h]
  rule(161)
  ctx.save();clip(46,162,258,14);many(8,j=>rect(46+j*40-40*fract(t*2),166,13,2,1,mid));ctx.restore()
  for(const j of [1,0]){
   const u=fract(t+j*.5),col=j?mid:c
   const x=u<.5?195-80*u:155+40*ease(.5,1,u)
   const foot=[x,155-(u<.5?0:15*sin(tau*(u-.5)))]
   const dx=x-175,dy=foot[1]-h,L=Math.hypot(dx,dy),off=sqrt(max(0,32**2-L*L/4))
   line([hip,[175+dx/2+off*dy/L,h+dy/2-off*dx/L],foot,[x+9,foot[1]]],col,10)
   const arm=cos(tau*u)
   line([[178,h-36],[176-15*arm,h-14],[185-24*arm,h+5]],col,9)
   if(j){line([hip,[179,h-36]],c,19);ball(181,h-57,14)}
  }
  break
 }
 case 106:{
  // A held contrapposto with feet planted and a small breath.
  const shoulder=[173+2*b,79-5*v]
  rule(164)
  line([[151,158],[161,128],[177,111],[191,132],[205,158]],c,11)
  line([shoulder,[200,94],[185,112]],mid,9)
  line([[177,111],shoulder],c,20)
  ball(shoulder[0]+3*b,shoulder[1]-27,15)
  line([shoulder,[151,96+2*b],[165,110]],c,9)
  break
 }
 case 107:{
  const x=j=>54+240*(j/12)**2
  rule(100)
  many(13,j=>ball(x(j),100,4,mid))
  ball(x(min(12,floor(t*14))),100,13)
  break
 }
 case 108:{
  const n=floor(t*10)%5
  const outline=(x,y,r,k)=>line(points(80,u=>{
   const angle=u*tau
   return path(x,y,r+1.7*sin(angle*7+n+k)+1.2*cos(angle*15+n*3),angle)
  }),c,4)
  outline(175,100,60,0)
  outline(175,100,38,2)
  outline(175,100,16,4)
  break
 }
 // Physics
 case 109:{
  rule()
  const u=min(1,t/.9)
  many(7,j=>{if(j/7<u)ball(175,32+112*(j/7)**2,3,mid)})
  ball(175,32+112*u*u,16)
  break
 }
 case 110:{
  many(2,j=>{
   const y=76+69*j,z=min(t,j?.5:1)
   rule(y)
   if(j)many(43,k=>line([[47+6*k,y+6],[51+6*k,y]],mid,1))
   rect(49+440*(z-z*z/(j?1:2)),y-31,31,31,5)
  })
  break
 }
 case 111:{
  // Compare identical launches in air and a denser fluid.
  many(2,j=>{
   const y=68+76*j,k=j?3.7:.6
   if(j)rect(36,111,278,65,10,soft)
   const x=u=>61+300*(1-exp(-k*u))/k
   many(7,n=>{if(n/7<t)ball(x(n/7),y,3,mid)})
   ball(x(t),y,16)
  })
  break
 }
 case 112:
 case 114:{
  rule(124)
  const heavy=i===114,hit=heavy?.42:.5
  const x=heavy?155+146*(min(t,hit)-hit)+73*max(t-hit,0):155-195*abs(t-hit)
  const y=heavy?195+219*max(t-hit,0):195+195*abs(t-hit)
  ball(x,104,20);ball(y,104,20,mid)
  if(heavy){text('3m',x,104,13,bg);text('m',y,104,13,bg)}
  break
 }
 case 113:{
  rule(168)
  ;[.25,.58,1].forEach((r,j)=>{
   const x=91+84*j,u=3*t-1
   let z=u,speed=r
   while(z>2*speed&&speed>.01){z-=2*speed;speed*=r}
   const height=u<0?1-u*u:max(0,z*(2*speed-z))
   ball(x,152-114*height,16)
   text('e '+String(r).replace('.',','),x,183,12)
  })
  break
 }
 case 115:{
  const theta=-.4+1.24*t*t
  move(175,101,theta,1,()=>{
   rect(-99,-6,198,12,6);ball(0,0,14);ball(0,0,5,bg)
   line([[85,-49],[85,-13]],c,3);poly([[77,-25],[93,-25],[85,-10]])
  })
  break
 }
 case 116:{
  // r²·angular speed is constant. Integral of (1 - 0.6 cos a)/r0².
  const r=46/sqrt(1-.6*cos(a))
  move(175,100,2*(a-.6*b),1,()=>{
   line([[-r,0],[r,0]],mid,5);ball(0,0,7);ball(-r,0,14);ball(r,0,14)
  })
  break
 }
 case 117:{
  const xy=path(175,32,118,PI/2+.92*cos(a))
  line([[175,32],xy],c,3);ball(175,32,6);ball(...xy,20)
  break
 }
 case 118:{
  const y=103+47*(cos(2*a)+sin(2*a)/PI)*exp(-4*t)
  rect(0,103,350,97,0,soft);ball(175,y,32)
  fade(.35,()=>rect(0,103,350,97,0,mid));rule(103)
  break
 }
 case 119:
 case 120:{
  const inward=i===119
  ring(175,100,26,mid);ball(175,100,16)
  many(8,j=>{
   const r=inward?87-50*t*t:36+51*(1-(1-t)**3)
   const theta=j*PI/4+(inward?.6*t:0)
   ball(...path(175,100,r,theta),7)
  })
  break
 }
 case 121:{
  const x=106+51*cos(a),y=-35+27*b
  const theta=Math.atan2(y,x)-Math.acos(Math.hypot(x,y)/174)
  const joint=path(89,139,87,theta),tip=[89+x,139+y]
  line(points(72,u=>[195+51*cos(u*tau),104+27*sin(u*tau)]),mid,1,[3,4])
  ellipse(89,151,32,7,mid)
  line([[89,139],joint,tip],c,13)
  for(const pt of [[89,139],joint,tip]){ball(...pt,12);ball(...pt,5,bg)}
  ring(...tip,18,mid,1)
  break
 }
 // Components
 case 122:{
  const u=ease(.14,.72),lift=ease(0,.15)-ease(.72,.93)
  ;[1,2,0].forEach(j=>{
   const y=38+45*(j?j-ease(j*.5-.38,j*.5,u):2*u),x=82+(j?0:lift*16)
   rect(x,y,186,36,8,j?soft:c)
   text(['A','B','C'][j],x+22,y+18,16,j?c:bg)
   many(3,k=>rect(x+151,y+12+5*k,16,2,1,j?mid:bg))
   if(!j)cursor(x+156,y+20)
  })
  break
 }
 case 123:{
  rect(86,19,178,162,12,paper);clip(88,22,174,156)
  const dy=63*ease(.02,.39)-21*ease(.4,.5)-42*ease(.76,.95)
  dashed([97,79],[253,79])
  if(t<.41){
   const y=30+min(18,dy/3)
   line([[175,y-11],[175,y+6]],c,3)
   line([[169,y],[175,y+6],[181,y]],c,3)
  }else line(points(30,u=>path(175,46,10,(t-.41)*tau*4+u*4.6)),c,3)
  rect(88,23+dy,174,170,0,paper)
  many(4,j=>{rect(101,35+dy+j*40,148,30,6,j||t<.77?soft:c)})
  if(t<.41)cursor(196,74+dy)
  break
 }
 case 124:{
  rect(60,42,230,116,14,paper)
  ball(103,83,23,soft);rect(139,65,112,13,5,soft);rect(139,88,83,10,4,soft);rect(83,122,177,12,4,soft)
  fade(ease(.37,.69),()=>{
   rect(60,42,230,116,14,paper)
   ball(103,83,23);ball(103,78,7,bg);ellipse(103,96,12,6,bg)
   text('Ana Castro',192,72,17);text('Ilustración',190,94,14,mid)
   rect(83,122,177,12,4,c)
  })
  break
 }
 case 125:
 case 126:{
  const fixed=i===126,y=fixed?112:94
  rect(53,y,244,12,6,soft)
  if(fixed){
   const u=clamp(t*1.14)
   if(u)rect(53,y,244*u,12,6)
   text(Math.round(u*100)+' %',175,82,22)
  }else{
   clip(53,y,244,12)
   rect(53-84+328*t,y,84,12,6)
  }
  break
 }
 case 127:{
  many(3,j=>{rect(59+81*j,75,70,50,9,soft);text(['Aa','Bb','Cc'][j],94+81*j,100,21)})
  const x=54+81*(ease(.22,.31)+ease(.55,.64)-2*ease(.91,1))
  ctx.beginPath();ctx.roundRect(x,70,80,60,14);ctx.lineWidth=3;ctx.strokeStyle=c;ctx.stroke()
  text('Tab',175,157,14)
  break
 }
 case 128:{
  const on=t>.16&&t<.72
  rect(93,56,164,58,29,on?c:soft)
  text(on?'Guardado':'Guardar',on?185:175,85,19,on?bg:c)
  if(on)line([[119,84],[124,89],[132,80]],bg,2.4)
  if(t<.25)cursor(210,109-10*ease(0,.16))
  if(t>.16)text(on?'Enviando…':'Error · Deshecho',175,142,15)
  break
 }
 case 129:{
  // Keep the destination visible while the inverted geometry settles.
  const u=ease(.24,.79)
  const target=j=>[112+(j%2)*68,37+floor(j/2)*68]
  fade(ease(.01,.19)-ease(.77,.94),()=>many(4,j=>{
   const [x,y]=target(j)
   line([[x,y],[x+58,y],[x+58,y+58],[x,y+58],[x,y]],mid,1.5,[3,4])
  }))
  many(4,j=>{
   const [x1,y1]=target(j),x0=65+j*57,y0=75
   const size=50+8*u,x=x1+(x0-x1)*(1-u),y=y1+(y0-y1)*(1-u)
   rect(x,y,size,size,9,[c,mid,ink,'#79756c'][j])
   text(j+1,x+size/2,y+size/2,18,bg)
  })
  break
 }
 case 130:{
  const f=ease(.15,.83)
  rect(67,26,216,148,12,paper)
  fade(1-f,()=>many(3,j=>{rect(135,49+43*j,117,10,5);rect(135,64+43*j,75,6,3,mid);if(j)rect(82,40+43*j,38,38,6,soft)}))
  fade(f,()=>{rect(82,125,157,10,4);rect(82,144,102,7,3,mid)})
  rect(82,40,38+148*f,38+34*f,7)
  ball(101+74*f,59+17*f,10+12*f,bg)
  break
 }
 case 131:
 case 134:{
  const horizontal=i===131
  const u=horizontal?ease(.13,.74):.79*ease(.04,.49)+.21*ease(.57,.76)
  ctx.save();clip(73,35,204,125)
  many(2,j=>{
   const x=73+(horizontal?214*(j-u):0),y=35+(horizontal?0:135*(j-u))
   rect(x,y,204,125,10,j?mid:c)
   if(j)flower(x+102,y+62,44,6,.45)
   else ball(x+102,y+62,33,bg)
  })
  ctx.restore()
  if(horizontal){
   if(t<.54)cursor(245-160*u,129)
   many(2,j=>ball(166+18*j,176,4,Math.round(u)===j?c:soft))
  }else{rect(286,35,4,125,2,soft);rect(286,35+63*u,4,62,2)}
  break
 }
 case 132:{
  clip(58,27,234,146)
  rect(58,27,234,146,10,soft)
  move(175,100,0,1+v,()=>{
   many(9,j=>many(7,k=>ball((j-4)*29,(k-3)*29,3,mid)))
   flower(0,0,34,7,.55)
  })
  for(const s of [-1,1]){const x=175+s*43*(1+v),y=100+s*16*(1+v);ball(x,y,11,paper);ring(x,y,11)}
  break
 }
 case 133:{
  const u=ease(0,.36),f=ease(.6,.81)
  rect(188-123*f,65-24*f,91+129*f,70+52*f,9,mid)
  rect(188-123*f,54-24*f,42,24,6,mid)
  fade(f,()=>many(3,j=>rect(82+49*j,57,38,43,5,soft)))
  const x=62+147*u-30*f,y=78+29*f
  rect(x,y,42,45,6);cursor(x+27,y+26)
  if(t>.36&&t<.6)line(points(48,z=>path(x+27,y+26,26,tau*z*(t-.36)/.24)),bg,3)
  break
 }
 // Type
 case 135:{
  const u=ease(.07,.8)
  label('SUBE',175,147-99*u,55)
  break
 }
 case 136:{
  label('A',109,104,75);label('V',178-27*v,104,75);label('A',226-27*v,104,75)
  const x=143-13.5*v
  line([[x,54],[x,146]],mid,1,[3,4])
  break
 }
 case 137:{
  many(3,j=>{const y=100+(j-1)*(34+24*v);line([[80,y+10],[270,y+10]],mid,1);text('Línea '+(j+1),175,y,32)})
  break
 }
 case 138:{
  rule(121)
  label('H',136,100,64);label('2',175,109+18*v,35);label('O',214,100,64)
  break
 }
 case 139:{
  // OpenMono has no wdth axis. Expand only the centres of these glyphs.
  const glyphs=widthSample(),advance=36+19*v
  for(let j=0;j<5;j++){
   const x=175+(j-2.5)*advance,src=j*240
   const slice=(left,width,offset,size)=>ctx.drawImage(glyphs,src+left,0,width,400,x+offset,50,size,100)
   slice(0,108,0,16.3)
   slice(108,24,16,advance-32)
   slice(132,108,advance-16.3,16.3)
  }
  break
 }
 case 140:{
  move(175,102,0,1,()=>{
   ctx.transform(1,0,-.39*v,1,0,0)
   text('RITMO',0,0,64)
  })
  break
 }
 case 141:{
  const route=x=>108+36*sin(x*.023+a)
  line(points(120,z=>[36+278*z,route(36+278*z)]),mid,1)
  Array.from('ANIMACEDARIO').forEach((ch,j)=>{
   const x=54+j*22
   move(x,route(x),Math.atan(.828*cos(x*.023+a)),1,()=>text(ch,0,-13,23))
  })
  break
 }
 case 142:{
  // Custom fi with a common crossbar and terminal.
  const u=ease(.1,.53),join=ease(.53,.73)
  const x=215-22*u
  line([[x,90],[x,137]],c,11)
  ball(x,66,7)
  line([[143,137],[143,81],...points(30,q=>[143+(32+18*join)*(1-cos(q*PI/2)),81-24*sin(q*PI/2)]),[175+18*join,58+8*join]],c,11)
  line([[125,89],[169+24*join,89]],c,10)
  break
 }
 case 143:{
  const n=String(floor(t*12)*7033).padStart(5,'0')
  many(5,j=>{rect(74+41*j,68,38,64,5,soft);text(n[j],93+41*j,101,43)})
  break
 }
 case 144:{
  many(4,j=>{
   const x=94+54*j,u=clamp(t*2.35-.39*j),old='1959'[j],next='2000'[j]
   rect(x-24,62,48,76,6)
   const half=(top,ch,k=1)=>{
    if(k<.001)return
    move(x,100,0,1,()=>{ctx.scale(1,k);clip(-24,top?-38:0,48,38);rect(-24,-38,48,76,6,c);text(ch,0,0,59,bg);fade((1-k)*.75,()=>rect(-24,-38,48,76,6,ink))})
   }
   half(true,next);half(false,old)
   half(u<.5,u<.5?old:next,abs(cos(PI*u)))
   rect(x-24,99,48,2,0,ink)
  })
  break
 }
 case 145:{
  const word='ANIMACEDARIO'
  text(word,175,102,34,soft)
  const span=ctx.measureText(word).width
  const beat=min(5,floor(6*t)),ends=[0,1,3,5,7,9,12]
  const x=175-span/2,advance=span/word.length
  const head=ends[beat]+(ends[beat+1]-ends[beat])*ease(beat/6,(beat+.8)/6)
  line([[x+advance*ends[beat],130],[x+advance*ends[beat+1],130]],mid,2)
  clip(x,68,advance*head,60);text(word,175,102,34)
  break
 }
 case 146:{
  clip(0,20,350,160)
  ;['Dirección','Alba Sol','Montaje','Leo Martín','Sonido','Ana Luna'].forEach((s,j)=>{
   text(s,175,166+37*j-312*t,j%2?25:14,j%2?c:mid)
  })
  break
 }
 case 147:{
  text('Hola',166,101,49);if(t<.5)rect(232,73,3,54)
  break
 }
 // Vector graphics
 case 148:{
  const arc=u=>path(175,100,64,tau*u-PI/2)
  ring(175,100,64,soft,3)
  const end=t+.44+.19*b
  line(points(100,u=>arc(t+(end-t)*u)),c,10)
  for(const u of [t,end]){ball(...arc(u),8);ball(...arc(u),3,bg)}
  break
 }
 case 149:{
  // A non-circular track makes it clear that only the dash phase changes.
  ctx.beginPath()
  ctx.roundRect(75,48,200,104,26)
  ctx.strokeStyle=soft;ctx.lineWidth=2;ctx.stroke()
  const period=(2*(200+104-4*26)+tau*26)/22
  ctx.lineWidth=5;ctx.strokeStyle=c;ctx.lineCap='round'
  ctx.setLineDash([period*.46,period*.54])
  ctx.lineDashOffset=-4*t*period
  ctx.stroke()
  break
 }
 case 150:{
  line(points(120,u=>[61+228*u,100+43*sin(tau*u)]),c,3+31*v)
  break
 }
 case 151:
 case 152:{
  const curve=u=>[55+240*u,100+48*sin(tau*u)]
  line(points(90,curve),mid,2,[3,5])
  move(...curve(smooth(t)),i===152?Math.atan(48*tau*cos(tau*smooth(t))/240):0,1,()=>{
   if(i===151)rect(-16,-16,32,32,6)
   else poly([[-17,-15],[22,0],[-17,15],[-10,0]])
  })
  break
 }
 case 153:
 case 154:{
  const luma=i===153,x=100+150*v
  // Source matte above, same coverage applied to the striped layer below.
  const mask=luma?ramp(x-75,0,x+75,0,ink,paper,ink):c
  ctx.save();clip(55,19,240,72)
  if(luma)rect(55,19,240,72,0,mask)
  else{many(24,j=>many(8,k=>rect(55+10*j,19+10*k,10,10,0,(j+k)%2?soft:paper)));ball(x,55,35)}
  ctx.restore()
  many(35,j=>{
   const dx=56+j*7-x
   fade(luma?1-abs(dx)/75:1,()=>{
    const h=luma?35:sqrt(max(0,35**2-dx**2))
    if(h)rect(x+dx,144-h,4,h*2,2)
   })
  })
  break
 }
 case 155:{
  const x=175+96*b
  rect(58,44,234,112,16,ramp(x-136,0,x+136,0,ink,mid,paper,mid,ink))
  break
 }
 case 156:{
  many(11,j=>move(82+18*j,100,j*.24*v,1-j*.046,()=>{
   line([[-24,-42],[24,-42],[24,42],[-24,42],[-24,-42]],c,2)
  }))
  break
 }
 case 157:{
  many(12,j=>move(175,100,j*tau/12+a/12,1,()=>rect(23+20*v,-5,35,10,5)))
  break
 }
 case 158:{
  poly(points(190,u=>{
   const theta=tau*u
   return path(175,100,56+10*sin(3*theta+a)+7*cos(7*theta-2*a)+4*sin(11*theta+a),theta)
  }))
  break
 }
 case 159:{
  const loop=u=>[175+106*sin(u*tau),100-49*sin(2*u*tau)]
  line(points(140,loop),mid,2);ring(175,100,17,mid,1)
  many(9,j=>ball(...loop(t-(8-j)*.011),3+j,c))
  break
 }
 case 160:{
  const d=1+67*v
  const g=ramp(175-d,0,175+d,0,c,bg)
  many(6,j=>rect(54,44+19*j,242,14,7,g))
  dashed([175,26],[175,174])
  break
 }
 // Spatial studies
 case 161:case 162:case 163:case 164:case 165:
 case 167:case 168:case 169:case 170:{
  const ortho=i===164,scene=i>=167,projection=i===163||ortho
  const yaw=i===165?.38+1.38*ease(0,.35):i===170?a:i===169?.65*v:projection?0:.62
  const pitch=i===165?.25+1.22*ease(.34,.68):i===169?.18+.62*v:scene?.2:projection?.22:.38
  const roll=i===167?.57*b:i===165?1.57*ease(.67,1):0
  const project=([x,y,z])=>{
   const X=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw)
   const Y=y*cos(pitch)-Z*sin(pitch)+(i===168?43*b:0)
   const depth=y*sin(pitch)+Z*cos(pitch)
   const scale=(scene?.83:1)*(ortho?1:440/(440+depth))
   return [175+(X*cos(roll)-Y*sin(roll))*scale,(projection?85:100)+(Y*cos(roll)+X*sin(roll))*scale,depth]
  }
  if(i===165){
   const step=min(2,floor(t*3))
   ;['Y','X','Z'].forEach((axis,j)=>{
    if(step===j)ball(145+30*j,180,11)
    text(axis,145+30*j,180,13,step===j?bg:mid)
   })
  }
  const faces=[]
  function box(x,y,z,rx,ry,rz,bevel=0){
   const face=(vertices,col)=>{
    const pts=vertices.map(project)
    faces.push({pts,col,z:pts.reduce((s,p)=>s+p[2],0)/pts.length})
   }
   const layer=(depth,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*(rx-d),y+v*(ry-d),z+depth])
   const layers=[layer(-rz,bevel),layer(-rz+bevel,0),layer(rz-bevel,0),layer(rz,bevel)]
   face(layers[0],c);face(layers[3],'#56534d')
   many(3,k=>{
    if(!bevel&&k!==1)return
    many(4,j=>{
     const h=(j+1)%4,L=layers[k],R=layers[k+1]
     face([L[j],L[h],R[h],R[j]],(k===1?[mid,'#716e66',ink,soft]:['#bab5a9','#a39e92','#59554e',paper])[j])
    })
   })
  }
  if(scene){
   for(let j=-4;j<=4;j++){
    line([project([j*50,49,-180]),project([j*50,49,200])],soft,1)
    line([project([-200,49,j*50]),project([200,49,j*50])],soft,1)
   }
   box(0,1,0,30,48,30)
   box(-98,25,25,21,24,21);box(92,15,3,17,34,17)
  }else if(projection){
   for(const x of [-64,64])box(x,0,x<0?101*b:-101*b,25,25,25)
   many(2,j=>{const x=j?240:110
    const z=(j?-1:1)*b
    text(z>.09?'Lejos':z<-.09?'Cerca':'Centro',x,163,13)
    rect(x-33,181,66,2,1,mid);ball(x+32*z,182,4)})
  }else box(0,0,0,44,44,i===161?1+50*v:39,i===162?16*v:0)
  faces.sort((l,r)=>r.z-l.z).forEach(({pts,col})=>{poly(pts,col);line([...pts,pts[0]],col,.7)})
  break
 }
 case 166:{
  ;[0,2,1].forEach(j=>{
   ctx.save()
   const blur=abs(j-2*v)*3*w/350
   if(blur>.1)ctx.filter='blur('+blur+'px)'
   move(80+90*j,74+27*j,0,.7+.32*j,()=>{
    flower(0,0,46,8,.52);ball(0,0,10,bg)
   })
   ctx.restore()
  })
  break
 }
 case 171:
 case 172:
 case 173:{
  const rim=i===172,shadow=i===173
  const y=shadow?118-54*v:100,r=shadow?40:65
  if(rim)rect(0,0,350,200,0,ink)
  if(shadow)fade(.68-.35*v,()=>ellipse(181+50*v,158,43+12*v,10+6*v,mid))
  const g=ctx.createRadialGradient(175-r*.32,y-r*.36,0,175,y,r)
  if(rim){
   g.addColorStop(0,ink);g.addColorStop(.9,ink);g.addColorStop(1,mid)
  }else{
   g.addColorStop(0,shadow?paper:'rgb('+(250-69*v)+' '+(249-69*v)+' '+(246-69*v)+')');g.addColorStop(shadow?.32:.06+.55*v,shadow?mid:'#827f76');g.addColorStop(1,c)
  }
  ball(175,y,r,g)
  if(rim){
   many(6,j=>fade(.14,()=>line(points(70,u=>path(175,100,64-j,a+2.7*(u-.5))),paper,7-j)))
  }
  break
 }
 // Generative motion
 case 177:{
  // Equal speed, three lifetimes. Distance encodes the time alive.
  many(3,j=>{
   const x=98+77*j,life=(j+1)/3
   rect(x-20,154,40,6,3)
   text(['1/3','2/3','3/3'][j],x,177,14)
   for(let n=0;n<6;n++){
    const age=fract(t+n/6)
    if(age<life)fade(min(1,(life-age)*12),()=>ball(x,144-118*age,6))
   }
  })
  break
 }
 case 174:case 175:case 176:case 178:{
  const twins=i===178,rate=i===176
  const origin=u=>i===175?175+87*sin(u*tau):175
  many(twins?2:1,copy=>{
   move(twins?85+175*copy:175,twins?137:160,0,twins?.65:1,()=>{
    if(twins)text('Semilla 42',0,39,19)
    many(90,j=>{
     const time=rate?sqrt(j/90):j/90
     const life=.57
     const age=rate?t-time:fract(t-time)
     if(age<0||age>life)return
     const f=age/life,dx=(rand(j+42)-.5)*(i===175?60:230)
     const x=origin(time)-175+dx*f
     const y=-f*(100+38*rand(j+100))*(i===174||twins?3.4-3.4*f:1)
     fade(min(1,(1-f)*5),()=>ball(x,y,2+3*rand(j+18)))
    })
    rect(origin(t)-175-15,0,30,7,3)
   })
  })
  break
 }
 case 179:
 case 180:{
  const n=floor(12*t)
  // 1D gradient noise on a periodic lattice, with quintic interpolation.
  function noise(x){
   const j=floor(x),u=x-j,s=u**3*(10+u*(-15+6*u))
   const grad=k=>2*rand(k%8)-1
   return grad(j)*u*(1-s)+grad(j+1)*(u-1)*s
  }
  rule(100)
  line(points(144,(u,j)=>[42+266*u,100+(i===179?92*(rand(n*150+j)-.5):131*noise(8*(t+u)))]),c,2)
  break
 }
 case 181:{
  many(7,j=>many(11,k=>{
   const x=45+26*k,y=33+22*j,angle=Math.atan2(y-100,x-175)+PI/2
   move(x,y,angle,1,()=>{line([[-7,0],[6,0]],mid,1);poly([[8,0],[3,-3],[3,3]],mid)})
  }))
  many(33,j=>ball(...path(175,100,22+62*rand(j),a*(1+j%2)+j*2.4),3))
  break
 }
 case 182:{
  const agents=flockAt(t)
  for(const [x,y,angle] of agents)move(x,y,angle,1,()=>poly([[8,0],[-6,-4],[-3,0],[-6,4]]))
  break
 }
 case 183:case 184:case 185:case 186:{
  const dual=i>=185,amp=i===184?12+54*v:dual?24:42
  many(dual?2:1,j=>{
   const y=dual?62+77*j:100
   rule(y)
   const cycles=i===185?1+2*j:2
   const angle=i===185?a*cycles:a-j*PI/2
   const wave=u=>[45+260*u,y+amp*sin(tau*cycles*u-angle)]
   line(points(180,wave),j?mid:c,3);ball(...wave(.5),6)
   if(i===184)for(const d of [-1,1])dashed([45,y+amp*d],[305,y+amp*d])
  })
  break
 }
 // Editing and sound
 case 187:case 188:case 189:case 190:case 191:case 192:case 193:{
  const cut=i===189||i===190,second=(i===187||cut)&&t>=.5
  const u=i===188?.6*t+(t>=.5?.4:0):i===191?t<.34?t:t<.72?.34:t-.38:
   i===192?floor(18*t)/18:i===193?t<.2?2*t:t<.8?.4+(t-.2)/3:.6+2*(t-.8):t
  ctx.save()
  const y=cut?12:22
  clip(53,y,244,132)
  rect(53,y,244,132,0,second?c:soft)
  if(i===192){
   ball(76+198*u,143-90*sin(PI*u),18,paper)
   poly([[53,137],[95,96],[146,141],[215,104],[297,146],[297,165],[53,165]],mid)
   poly([[53,157],[118,122],[174,149],[260,125],[297,148],[297,165],[53,165]])
  }else if(second){
   // Cut from a wide shot to a moving close-up of the same wheel.
   move(175,y+66,174*u/24,1,()=>{
    ball(0,0,53,paper)
    line([[0,0],[0,-43]],c,6)
    ball(0,0,9)
   })
  }else{
   const x=88+174*u
   line([[53,y+99],[297,y+99]],mid,2)
   many(9,j=>rect(67+27*j,y+105,2,6,1,mid))
   move(x,y+74,174*u/24,1,()=>{
    ball(0,0,24)
    line([[0,0],[0,-18]],paper,3)
    ball(0,0,4,paper)
   })
  }
  ctx.restore()
  if(cut){
   const split=i===189?.32:.68
   ;[.5,split].forEach((ratio,j)=>{
    const y=149+j*21,x=90+194*ratio
    text(j?'Audio':'Vídeo',65,y+8,11)
    rect(90,y,x-90,17,2,soft);rect(x,y,284-x,17,2,c)
    text('A',100,y+8,11);text('B',274,y+8,11,bg)
   })
   const x=90+194*t
   rect(x-2,145,5,46,2,paper);rect(x-1,145,2,46,1,ink)
  }else if(i===191||i===193||i===188){
   text('Tiempo',78,177,12)
   rect(110,176,178,2,1,mid);ball(110+178*t,177,4)
   if(i===191&&t>=.34&&t<.72)many(2,j=>rect(69+j*8,40,5,19,1))
   if(i===193)text(t<.2||t>=.8?'1×':'1/6×',87,46,15)
  }
  break
 }
 case 194:case 195:{
  const pulse=signalLevel(i,t)
  if(i===194){
   many(4,j=>ball(115+40*j,173,5,j===floor(4*t)%4?c:soft))
   move(175,91,floor(4*t)*PI/4,1,()=>rect(-32-19*pulse,-32-19*pulse,64+38*pulse,64+38*pulse,10))
  }else{
   flower(175,87,26+43*pulse,7,.25+.25*pulse)
   line(points(128,u=>[54+242*u,170-20*signalLevel(i,u)]),mid,2)
   ball(54+242*t,170-20*pulse,5)
  }
  break
 }
 case 196:{
  // Slow the sweep so the carrier remains legible between display frames.
  rule(100)
  line(points(330,u=>[49+252*u,100+53*waveform(.04*(t+u))]),c,2.4)
  break
 }
 case 197:{
  many(12,j=>{const h=110*band(j,t);rect(63+19*j,157-h,14,h,4)})
  text('Graves',99,176,12);text('Agudos',247,176,12)
  break
 }
 case 198:{
  // One mouth at a constant scale, with a timed vowel strip.
  const j=min(2,floor(t*3)),f=signalLevel(i,t)
  const rx=38+[1,21,-16][j]*f,ry=2+[32,6,25][j]*f
  ellipse(175,81,rx,ry,c)
  if(ry>5)ellipse(175,81+ry*.55,rx*.59,ry*.19,mid)
  many(3,k=>{
   rect(85+61*k,145,58,32,6,k===j?c:soft)
   text('AIU'[k],114+61*k,161,18,k===j?bg:c)
  })
  rect(85,182,180*t,2,1,mid)
  break
 }
 case 199:{
  const gain=signalLevel(i,t)
  ;['Voz','Música'].forEach((s,j)=>{
   text(s,78,74+j*52,15)
   rect(120,63+j*52,171,22,6,soft)
   const width=171*(j?1-.8*gain:gain)
   if(width)rect(120,63+j*52,width,22,6,j?mid:c)
  })
  break
 }
 }
}

// Integrate separation, alignment and cohesion once at fixed time steps.
let flockFrames
function flockAt(t){
 const {sin,cos}=Math
 if(!flockFrames){
  let states=Array.from({length:22},(_,j)=>[71+10*Math.sqrt(j)*cos(j*2.4),93+12*Math.sqrt(j)*sin(j*2.4),1.25+.57*cos(5*j),.9*sin(j)])
  flockFrames=[]
  for(let n=0;n<=150;n++){
   flockFrames.push(states.map(([x,y,u,v])=>[x,y,Math.atan2(v,u)]))
   states=states.map(([x,y,u,v],j)=>{
    let dx=0,dy=0
    for(const [X,Y,U,V] of states){
     const d=Math.hypot(X-x,Y-y)
     if(d>0&&d<52){
      const k=.00025-Math.max(0,15-d)*.003
      dx+=(X-x)*k+.024*(U-u);dy+=(Y-y)*k+.024*(V-v)
     }
    }
    const vx=u+dx+.055*(1.29+.42*cos(.065*n+j)-u)
    const target=100+45*sin(.057*n+.014*(x-70)) + 19*sin(j+.031*n)
    const vy=v+dy+.003*(target-y)-.068*v
    return [x+vx,y+vy,vx,vy]
   })
  }
 }
 return flockFrames[Math.round(t*150)]
}
function waveform(seconds){
 return Math.sin(tau*225*seconds)*Math.cos(tau*25*seconds)
}
const band=(j,t)=>.08+.79*Math.exp(-.32*(j-5-4*Math.sin(t*tau))**2)+.09*Math.cos(j+t*tau*2)**2
function signalLevel(i,t){
 const f=t*Math.PI
 if(i===194)return Math.exp(-6*((t*4)%1))
 if(i===195)return .1+.9*Math.sin(f*3)**2*(.68+.32*Math.cos(f*8))
 if(i===198)return Math.min(1,Math.sin(3*f)**2*2)
 return smooth(clamp((t-.24)*16))*(1-smooth(clamp((t-.68)*7)))
}

// Cache a high-resolution upright sample. Each 240px cell is one advance.
let widthCanvas
function widthSample(){
 if(!widthCanvas){
  widthCanvas=document.createElement('canvas')
  widthCanvas.width=1200
  widthCanvas.height=400
  const ctx=widthCanvas.getContext('2d')
  ctx.font='600 400px OpenMono, monospace'
  ctx.fillStyle='#393731'
  ctx.fillText('HECHO',0,338)
 }
 return widthCanvas
}
