const featured=[0,16,18,69,65,29,17,27,64,41,58,68]
const clamp=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI,smooth=x=>x*x*(3-2*x)
// Keep the sampled geometry fixed. Only the leading edge changes between frames.
function makeTrace(n,point){
 const path=[],lengths=[0]
 for(let j=0;j<=n;j++){
  const [x,y]=point(j/n)
  if(j)lengths.push(lengths[j-1]+Math.hypot(x-path[j-1][0],y-path[j-1][1]))
  path.push([x,y])
 }
 return t=>{
  if(t>=1)return path
  const distance=t*lengths[n]
  let j=1
  while(j<n&&lengths[j]<distance)j++
  const f=(distance-lengths[j-1])/(lengths[j]-lengths[j-1])
  const [x,y]=path[j-1]
  return [...path.slice(0,j),[x+f*(path[j][0]-x),y+f*(path[j][1]-y)]]
 }
}
const writeTrace=makeTrace(600,z=>[57+235*z-18*Math.sin(z*5*tau),111-36*Math.cos(z*5*tau)+18*Math.sin(z*tau)])
const outlineTrace=makeTrace(360,z=>[175+71*Math.sin(z*tau),100-68*Math.cos(z*tau)**3])
function draw(canvas,i,t,k=1,pixelWidth){
 const ctx=canvas.getContext('2d'),bg='#edeae4',c='#393731',ink='#161510'
 const w=pixelWidth??Math.min(1400,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)))
 if(!w)return
 if(canvas.width!==w){canvas.width=w;canvas.height=w*4/7}
 const {sin,cos,exp,pow,abs}=Math
 ctx.setTransform(w/350,0,0,w/350,0,0)
 // En los planos sin filtro, solo la sombra de la figura entra en el encuadre.
 let shadowFocus=false
 function focus(radius){
  if('filter' in ctx){
   ctx.filter=radius>.1?'blur('+radius+'px)':'none'
   return
  }
  shadowFocus=radius>.1
  ctx.setTransform(w/350,0,0,w/350,shadowFocus?-2*w:0,0)
  ctx.shadowOffsetX=shadowFocus?2*w:0
  ctx.shadowBlur=shadowFocus?2*radius:0
  if(!shadowFocus)ctx.shadowColor='transparent'
 }
 function fill(){
  if(shadowFocus)ctx.shadowColor=ctx.fillStyle
  ctx.fill()
 }
 function rect(x,y,a,b,r=0,col=c){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,a,b,r);fill()}
 function ball(x,y,r,col=c){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=col;fill()}
 function line(points,col=c,width=2,dash=[]){ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 function points(n,f){return Array.from({length:n+1},(_,j)=>f(j/n,j))}
 function label(str,x=175,y=101,size=42,col=c){ctx.font='600 '+size+'px OpenMono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(str,x,y)}
 function clip(x,y,w,h){ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
 function move(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
 function flower(x,y,r,n,a=0){ctx.beginPath();points(240,u=>{const b=tau*u,R=r*(1-a*(.5+.5*cos(n*b)));ctx.lineTo(x+R*cos(b),y+R*sin(b))});ctx.fillStyle=c;fill()}
 function cursor(x,y){line([[x,y],[x+5,y+21],[x+10,y+12],[x+20,y+10],[x,y]],ink,2);ctx.fillStyle=ink;ctx.fill()}
 ctx.save();rect(0,0,350,200,0,bg)
 const a=t*tau,b=sin(a),p=smooth(t),v=(1-cos(a))/2,m=clamp(t*1.6),e=1-pow(1-m,3),X=65+220*p
 const track=()=>line([[55,100],[295,100]],c+'70',1.5,[3,5])
 if([47, 59, 83, 27, 39, 40, 37, 36, 45, 46, 60].includes(i))drawInteraction(i,t,{ctx,rect,ball,line,clip,move,label,c,ink,bg})
 else if([94, 192, 118, 42, 41, 52, 53, 54, 55, 48, 78, 142, 3, 4, 5, 8, 61, 95].includes(i))drawComparison(i,t,{ctx,rect,ball,line,points,clip,move,label,flower,c,bg,ink})
 else if(i>=96){lesson(i,t,{ctx,w,focus,c,bg,ink,rect,ball,line,points,label,clip,move,cursor,flower})}
 else if(i===0){
 for(let j=0;j<5;j++){let l=clamp((t-j*.095*k)/(1-.38*k)),z=(1-cos(l*tau))/2;rect(81+j*40,116-84*z,28,52,15,c);ball(95+j*40,130-84*z,4,bg)}
 }else if(i===16){
 const dest=226, f=u=>u<.55?1-(1-u/.55)**3+ .29*k*sin(u/.55*Math.PI/2)**3:1+.29*k*(1-smooth((u-.55)/.45))
 line([[dest,43],[dest,157]],ink+'90',1.5,[4,5]);track()
 for(let j=12;j>=0;j--){ctx.globalAlpha=1-j/13;ball(60+166*f(clamp(t-j*.022)),100,23-j*.9)}
 }else if([18,19,20,21].includes(i)){
 // Respuesta libre desde reposo. En las parejas solo varía una magnitud.
 function mechanism(y,ratio){
  const mass=i===21?ratio:1,stiffness=i===19?ratio:1,drag=i===20?ratio:1
  const decay=(i===20?8:3.8)*drag/mass,omega2=196*stiffness/mass
  const delta=omega2-decay*decay,rate=Math.sqrt(abs(delta))
  const response=rate<1e-5?1+decay*t:delta>0?
   cos(rate*t)+decay*sin(rate*t)/rate:Math.cosh(rate*t)+decay*Math.sinh(rate*t)/rate
  const x=230-71*exp(-decay*t)*response
  const solo=i===18,damped=i===20
  const r=solo?27:i===21?23*Math.sqrt(mass):19
  const offset=damped?10:0,left=65,right=x-r-12
  const wire=solo?3.1:i===19?1.1+2.6*ratio:2.6
  const amp=solo?18:damped?9:12
  const coils=solo?6:5
  // Tramos rectos tangentes en ambos extremos, con casquillos de anclaje.
  rect(47,y-(solo?44:30),6,solo?88:60,2)
  for(const sign of damped?[-1,1]:[0]){
   const h=y+sign*offset
   rect(52,h-5,6,10,1)
   rect(x-r-6,h-5,damped?16:9,10,1)
   if(sign===1){
    const length=32+ratio*10
    line([[54,h],[x-r,h]],c,3)
    rect(63,h-6,length,12,2)
    rect(67,h-2,length-4,4,1,bg)
    rect(70,h-1,length-7,2,1)
   }else{
    const path=[[54,h],[left,h]]
    for(let n=0;n<coils;n++){
     const x0=left+n*(right-left)/coils,step=(right-left)/coils
     path.push([x0+step*.25,h-amp],[x0+step*.75,h+amp])
    }
    line([...path,[right,h],[x-r,h]],c,wire)
   }
  }
  ball(x,y,r)
  ball(x,y,r*.21,bg)
 }
 if(i===18)mechanism(100,1)
 else{mechanism(57,.4);mechanism(143,k)}
 }else if(i===17){
 const r=.61, flight=.91/(1+2*(r+r*r+r**3+r**4+r**5))
 let u=t/flight-1,h=u<0?-u*(2+u):0
 for(let j=1;u>=0&&j<=5;j++){
  const speed=r**j
  if(u<2*speed){h=u*(2*speed-u);break}
  u-=2*speed
 }
 const y=148-114*h
 line([[46,169],[304,169]],c+'80');ball(60+230*(t<.82?t:.82+.18*(1-(1-t)**2/.18**2)/2)/.91,y,21)
 }else if(i===1||i===2||i===26){
 for(let j=0;j<4;j++){let h=i===1?clamp(4*t-j):i===2?t:clamp(t*1.6-j*.2);ball(100+50*j,145-(i===2?40+j*18:90)*smooth(h),18)}
 }else if(i>=11&&i<=15){
 let f=[x=>x**(1.5+k),x=>x,x=>x**3,x=>1-(1-x)**3,smooth][i-11]
 line([[90,38],[90,155],[260,155]],c+'80',1);line(points(80,u=>[90+170*u,155-f(u)*109]),c,4);ball(90+170*t,155-f(t)*109,11,ink)
 }else if(i===28||i===29){
 move(175,100,i===29?-.32:0,1,()=>{const orbit=u=>[108*cos(u*tau),46*sin(u*tau)];line(points(100,u=>orbit(i===29?u:.5+u*.5)),c+'ad',2,[4,5]);if(i===29)ball(0,0,29);ball(...orbit(i===29?t:.5+t*.5),14,ink)})
 }else if(i===25){for(let j=7;j>=0;j--)ball(60+215*smooth(clamp(t*1.6-j*.08)),95+j*5,22-j*2,j?c+'88':c)
 }else if(i<25){
 track();const z=({6:p,7:t,9:t,10:v,22:1-(1-t)**4,23:.5-.45*cos(3*a),24:t<.25?.2*(1-smooth(t*4)):smooth((t-.25)/.75)})[i]
 if(i===6||i===7)for(let j=0;j<=(i===6?2:10);j++)ball(55+240*j/(i===6?2:10),100,7,c+'77')
 ball(55+240*z,100,20)
 }else if(i<=40){
 const scale=({31:.78+.25*v,35:.2+.8*p})[i]??1

 if(i===33)ctx.globalAlpha=v
 move(i===34?-45+220*e:175,i===32?100+23*b:100,i===30?a:i===38?-.75*v:0,scale,()=>{

 rect(i===38?0:-54,i===38?0:-40,108,80,16)
 if(i===38)ball(0,0,6,ink);else ball(24,-14,10,bg)
 })
 }else if(i<=44){

 if(i===43){rect(83,38,184,39+74*v,10);rect(83,85+74*v,184,24,8,c+'77');label(v>.5?'−':'+',247,57,23,bg)}
 if(i===44){clip(75,38,200,124);for(let j=0;j<2;j++){rect(75+(j-v)*200,38,196,124,14,j?'#817d74':c);label(j+1,174+(j-v)*200,100,35,bg)}}
 }else if(i<=55||i===62){
 let x=175,y=100,r=0

 if(i===49)x+=sin(5*a)*13*(1-t)**2*smooth(clamp(t/.035))
 if(i===50)r=.22*sin(3*a)
 if(i===51){x+=70*b;y-=42*v}

 if(i===62)y+=v>.5?sin(a*4)*10:0

 move(x,y,r,1,()=>{rect(-51,-25,102,50,15);label('OK',0,1,18,bg)})
 if(i===51||i===62)cursor(i===62?215:x+18,i===62?123:y+12)
 }
 else if(i===58||i>=86&&i<=93){
 // Un mismo paisaje para distinguir giro, traslación, óptica y foco.
 const sweep=i===93?smooth(clamp((t-.32)/.36)):v
 const yaw=i===86?112*(.5-v):i===93?226*(.5-sweep):0
 const pitch=i===87?66*(v-.5):0
 const travel=i===88?142*(.5-v):i===58?116*(.5-v):0
 const zoom=i===90?1+.48*v:1
 const far=zoom*(i===89?1+.12*v:i===91?1-.32*v:1)
 const near=zoom*(i===89?1+.55*v:1)
 const rock='#aaa79e',ridge='#78766d'
 function silhouette(vertices,color){
  ctx.fillStyle=color;ctx.beginPath()
  for(const pt of vertices)ctx.lineTo(...pt)
  ctx.closePath();fill()
 }
 function pine(x,y,h,color){
  move(x,y,0,h/100,()=>{
   rect(-2.7,-30,5.4,32,1,color)
   silhouette([[0,-100],[16,-64],[9,-66],[23,-40],[13,-43],[29,-14],
    [0,-19],[-29,-14],[-13,-43],[-23,-40],[-9,-66],[-16,-64]],color)
  })
 }
 clip(30,18,290,164)
 const layer=(depth,scale,fn)=>move(175+yaw+travel*depth,100+pitch,0,scale,fn)
 if(i===92)focus(v*3*w/350)
 layer(.14,far,()=>{
  ball(58,-46,16,rock)
  for(let n=-1;n<=1;n++)move(n*294,0,0,1,()=>{
   silhouette([[-147,58],[-147,2],[-98,-31],[-76,-14],[-30,-53],[21,-5],
    [37,-21],[106,19],[147,2],[147,58]],rock)
   silhouette([[-54,-32],[-30,-53],[-4.5,-29],[-23,-36],[-30,-28],[-39,-38]],'#d7d4cb')
  })
 })
 layer(.44,far,()=>{
  silhouette([[-400,140],[-400,9],[-185,26],[-122,1],[-45,33],[14,20],[49,25],
   [128,-4],[218,26],[300,4],[400,14],[400,140]],ridge)
  for(const [x,y,h] of [[-126,5,21],[-111,9,15],[104,9,14],[115,5,25],[130,1,18],[210,27,19]])pine(x,y,h,ridge)
 })
 if(i===92)focus((1-v)*3*w/350)
 layer(1,near,()=>{
  silhouette([[-400,160],[-400,44],[-157,31],[-70,54],[18,62],[76,43],[150,36],[263,65],[400,42],[400,160]],c)
  for(const [x,y,h] of [[-197,46,92],[-136,40,52],[4,64,114],[79,45,57],[168,47,105],[208,60,55]])pine(x,y,h,c)
 })
 }else if(i===56||i===57){
 // Mismo gesto de lectura. El desplazamiento se interrumpe a mitad del giro.
 const ease=(l,r)=>smooth(clamp((t-l)/(r-l)))
 const scroll=.5*ease(.03,.29)+.5*ease(.48,.68)-ease(.74,.97)
 const progress=i===56?ease(.175,.385)*(1-ease(.84,.97)):scroll
 rect(65,23,220,154,15,'#faf9f6');ctx.clip()
 rect(272,34+94*scroll,4,36,2,'#928e85')
 for(let j=0;j<5;j++){
  const y=100+55*(j-2)+50-100*scroll
  const active=j===2
  rect(77,y-23,185,46,9,active?c:'#d3cfc6')
  const col=active?bg:'#b3afa5'
  move(103,y,active?Math.PI*progress:0,1,()=>{
   line([[-5,-10],[5,0],[-5,10]],col,4)
  })
  rect(130,y-7,92,5,2.5,col);rect(130,y+3,60,5,2.5,col)
 }
 if(i===56)line([[66,119],[72,119]],ink,3)
 }else if(i===63){

 rect(106,74,138,52,16,v>.5?c:'#716d65');label(v>.5?'Activo':'Inactivo',175,100,19,bg)

 }else if(i===67||i===68){
 if(t>0)line((i===67?writeTrace:outlineTrace)(t),c,6)
 }else if(i===69){move(175,100,a/8,1,()=>flower(0,0,68,8,.06+.62*v))}
 else if(i<=76){
 if(i===64){
 const word='Movimiento',part=word.slice(0,Math.floor(t*11))
 ctx.font='600 36px OpenMono, monospace'
 const left=175-ctx.measureText(word).width/2
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=c
 ctx.fillText(part,left,100);rect(left+ctx.measureText(part).width+2,82,3,36)
 }
 if(i===65||i===66||i===72){if(i===66)clip(0,40,350,88)
 ;[...'Onda'].forEach((l,j)=>label(l,175+(j-1.5)*(44+(i===72?26*v:0)),102+(i===65?27*sin(a-j*.88):i===66?62*(1-e):0),66))}
 if(i===70){
  const u=smooth(clamp((v-.09)/.82))
  drawLetters(ctx,c,u,'da')
 }
 if(i===71){label('Peso',175,100,61);ctx.lineWidth=.2+6*v;ctx.strokeStyle=c;ctx.strokeText('Peso',175,100)}
 if(i===73)[...'Código'].forEach((l,j)=>label(t*7>j+1?l:'@£#?!*'[Math.floor(t*14+j)%6],90+j*34,100,37))
 if(i===74){ctx.font='600 66px OpenMono, monospace';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.textAlign='right';ctx.fillText(Math.round(100*p),210,100);ctx.textAlign='left';ctx.fillText('%',212,100)}
 if(i===75){clip(0,67,350,66);for(let j=0;j<3;j++)for(let n=0;n<12;n++)label(n%10,125+50*j,100+66*(n-p*(j+1)*3),60)}
 if(i===76)for(let j=-1;j<4;j++)label('En bucle ·',130+(j-t)*258,101,39)
 }else if(i<=82){
 ball(175,100,62,'#99958b')
 if(i===77)clip(105,33,140*v,134)

 if(i===79)clip(0,0,350*t,200)
 if(i===80){ctx.beginPath();for(let j=0;j<10;j++)ctx.rect(0,j*20,350,v*20);ctx.clip()}
 if(i===81){ctx.beginPath();ctx.arc(175,100,100*v,0,tau);ctx.clip()}
 if(i===82)ctx.globalAlpha=v
 rect(0,0,350,200,0,bg);flower(175,100,72,6,.45)
 }else if(i===84){
 const motion=sin(t*Math.PI)
 for(let j=10;j>=0;j--){
 ctx.globalAlpha=j?(.5-j*.045)*motion:1

 ball(65+220*smooth(clamp(t-j*.034)),100,29)
 }
 }else if(i===85){for(let j=0;j<17;j++)rect(93+20*sin(j*.45+a),36+j*8,164,5,3)}

 ctx.restore()
}

// Cada cuadrante parte de un arco circular. Las dos mitades de la a
// comparten el mismo perfil, reflejado respecto al centro del ojo.
function drawLetters(ctx,color,u,word){
 const r=34,step=78
 for(let j=0;j<word.length;j++){
  const glyph=word[j],q=glyph==='o'?0:u
  ctx.save()
  ctx.translate(175+(j-(word.length-1)/2)*step,100+15.5*u)
  if(glyph==='b')ctx.scale(-1,1)
  ctx.beginPath()
  ctx.moveTo(0,-r)
  function shoulder(bottom){
   const h=glyph==='a'?34:65
   // Nodos, ángulo de la tangente y longitudes de ambos manejadores.
   // Compartir tangente evita quiebros también durante la interpolación.
   const nodes=[
    [0,-34,0,0,5.5],
    [14,-28.6,Math.atan2(3.6,4),5.381,.673],
    [15,-29.1,-Math.PI/2,.7,(h-32.6)/3],
    [15,-h+3.5,-Math.PI/2,(h-32.6)/3,1.933],
    [18.5,-h,0,1.933,4],
    [30.5,-h,0,4,1.933],
    [34,-h+3.5,Math.PI/2,1.933,(h-3.5)/3],
    [34,0,Math.PI/2,(h-3.5)/3,0]
   ]
   const angles=[0,.41,.46,.51,.63,.94,1.09,Math.PI/2]
   const curves=[]
   let previous,stemLength
   nodes.forEach(([X,Y,theta,incoming,outgoing],n)=>{
    const a=angles[n],mix=(v,w)=>v+(w-v)*q
    const x=mix(r*Math.sin(a),X),y=mix(-r*Math.cos(a),Y)
    let tangent=mix(a,theta)
    if(n===2||n===3){
     const chord=2*r*Math.sin(.025)*(1-q)
     tangent=Math.atan2(chord*Math.sin(.485)-q*(h-32.6),chord*Math.cos(.485))+(n===2?-.025:.025)*(1-q)
    }
    const dx=Math.cos(tangent),dy=Math.sin(tangent)
    const handle=angle=>r*4/3*Math.tan(angle/4)
    if(n){
     const length=n===3?stemLength:mix(handle(a-angles[n-1]),incoming)
     curves.push([...previous,x-dx*length,y-dy*length,x,y])
    }
    if(n+1<nodes.length){
     let length=mix(handle(angles[n+1]-a),outgoing)
     if(n===2){
      const chord=2*r*Math.sin(.025)*(1-q)
      stemLength=length=Math.hypot(chord*Math.cos(.485),chord*Math.sin(.485)-q*(h-32.6))/3
     }
     previous=[x,y,x+dx*length,y+dy*length]
    }
   })
   for(const segment of bottom?curves.reverse():curves){
    const [x,y,a,b,c,d,X,Y]=segment
    if(bottom)ctx.bezierCurveTo(c,-d,a,-b,x,-y)
    else ctx.bezierCurveTo(a,b,c,d,X,Y)
   }
  }
  shoulder(false)
  if(glyph==='a')shoulder(true)
  else ctx.arc(0,0,r,0,Math.PI/2)
  ctx.arc(0,0,r,Math.PI/2,Math.PI*1.5)
  ctx.closePath()
  ctx.moveTo(15,0)
  ctx.ellipse(0,0,15,15+q,0,0,Math.PI*2)
  ctx.fillStyle=color;ctx.fill('evenodd')
  ctx.restore()
 }
}

// Las coordenadas usan el lienzo 350 × 200.
function drawComparison(i,t,{ctx,rect,ball,line,points,clip,move,label,flower,c,bg,ink}){
 const {sin,cos,PI,exp}=Math,a=t*tau,v=(1-cos(a))/2
 const soft='#d3cfc6',mid='#928e85',paper='#faf9f6'
 const ease=(l,r)=>smooth(clamp((t-l)/(r-l)))
 const ring=(x,y,r,col=c,w=2)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
 const touch=(x,y,u=1)=>{ctx.save();ctx.globalAlpha*=u;ball(x,y,10,paper);ring(x,y,10,ink);ball(x,y,3);ctx.restore()}
 const dash=(x,y,X,Y)=>line([[x,y],[X,Y]],mid,1.3,[3,5])
 const bar=(x,y,w,h,col)=>rect(x,y,w,h,h/2,col)
 if([3,4,5,8,61,95].includes(i)){
  const z=({3:ease(.35,1),4:t,5:t<.3?t/.6:t<.7?.5:.5+(t-.7)/.6,8:Math.floor(8*t)/8,
   61:t>.3&&t<.53?.3:t>.72&&t<.86?.72:t,95:t<.5?t*.28:.28*t+2.88*(t-.5)**2})[i]
  const rail=(y,u,col)=>{bar(55,y-2,240,4,soft);ball(55+240*u,y,13,col)}
  if(i===61){rail(65,t,mid);rail(135,z,c);dash(55+240*t,83,55+240*t,117);return}
  if(i===8){
   for(let j=0;j<=8;j++){
    const x=55+j*30,y=144-j*10
    line([[x-12,y],[x+12,y]],j===z*8?c:mid,3)
   }
   ball(55+240*z,130-80*z,12);return
  }
  if(i===95){
   for(let j=0;j<=12;j++){const h=j/12;ball(55+240*(h<.5?h*.28:.28*h+2.88*(h-.5)**2),114,2.4,mid)}
  }
  rail(80,z,c)
  if(i===5){for(let x of [171,179])bar(x-2,36,4,12,t>=.3&&t<=.7?c:mid)}
  bar(55,141,240,6,soft)
  if(i===3||i===5){
   const start=i===3?0:.3,end=i===3?.35:.7
   rect(55+240*start,141,240*(end-start),6,2,mid)
   for(let h=start+.02;h<end-.01;h+=.035)line([[55+h*240-2,146],[55+h*240+1,142]],bg,1)
  }
  if(i===4)for(let j=0;j<=4;j++)line([[55+60*j,136],[55+60*j,152]],mid,2)
  rect(53+240*t,133,4,22,2)
  return
 }
 if(i===41){
  const gap=8,w=48,scale=1-v,start=175-(3*w+2*gap+scale*(w+gap))/2
  for(let j=0;j<4;j++){
   const x=start+j*(w+gap)-(j>1?v*(w+gap):0)
   if(j===1&&scale<.01)continue
   move(x+(j===1?scale:1)*24,100,0,j===1?scale:1,()=>{
    rect(-24,-31,48,62,9,j===1?mid:c)
    ball(0,0,10,bg);if(j===1)line([[-5,0],[5,0]],mid,3)
   })
  }return
 }
 if(i===42){
  const h=55+66*v,w=65+155*v,x=65,y=28
  bar(x,y+h+11,137,8,c);bar(x,y+h+26,86,6,mid)
  ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.clip()
  rect(x,y,w,h,0,soft)
  move(x+w/2,y+h/2,0,h/100,()=>{
   ball(21,-22,13,paper)
   line([[-110,80],[-110,28],[-22,-29],[70,55],[110,80]],mid,1);ctx.fillStyle=mid;ctx.fill()
   line([[-110,70],[36,-8],[110,41],[110,70]],c,1);ctx.fillStyle=c;ctx.fill()
  });return
 }
 if(i===48){
  rect(76,60,198,80,40,c);ctx.clip()
  const u=ease(.05,.94)
  ctx.save();ctx.globalAlpha=1-u;ball(142,104,161*u,'#817d74');ring(142,104,161*u,bg,2);ctx.restore()
  touch(142,104,1-ease(.18,.42));return
 }
 if(i===52){
  const drag=clamp(t/.52),x=175-62*drag*drag-185*(ease(.52,.9)+(124/.52)*.38/185*clamp((t-.52)/.38)*(1-clamp((t-.52)/.38))**2)
  clip(48,26,254,148)
  for(let j=0;j<3;j++){
   const y=30+j*50
   if(j===1){ctx.save();ctx.globalAlpha=1-ease(.72,.93);rect(62,y,226,40,9,soft);line([[257,y+15],[267,y+25]],mid,2);line([[267,y+15],[257,y+25]],mid,2);ctx.restore()}
   const X=j===1?x:175,Y=y-(j===2?50*ease(.75,1):0)
   rect(X-113,Y,226,40,9,j===1?c:'#bbb7ad')
   ball(X-92,Y+20,10,bg);bar(X-72,Y+17,74,6,bg)
  }
  touch(225-62*drag*drag,100,1-ease(.52,.61));return
 }
 if(i===53){
  const pull=ease(0,.62),release=1-ease(.62,.95)
  const x=156+51*(1-exp(-2.6*pull))*release
  dash(156,36,156,164)
  bar(59,97,97,6,mid)
  line([[156,100],[x,100]],c,5)
  ball(x,100,23);touch(156+123*pull*(1-ease(.7,.94)),100,1-ease(.62,.69)+ease(.95,1));return
 }
 if(i===54){
  const x=74+133*ease(.08,.62)-32*ease(.62,.85)
  for(let j=0;j<3;j++)ring(74+101*j,100,29,mid,2)
  ball(x,100,23);touch(x,100,1-ease(.62,.7));return
 }
 if(i===55){
  // Dos cambios de objetivo antes de alcanzar el extremo. Vuelta a ritmo comparable.
  const x=72+148*ease(0,.27)-103*ease(.27,.47)+157*ease(.47,.73)-202*ease(.73,1)
  bar(72,97,202,6,soft)
  for(const X of [72,274])ring(X,100,26,mid)
  ball(x,100,20);// Cada toque aparece y desaparece en su propio destino.
  touch(274,147,ease(0,.04)-ease(.04,.13)+ease(.42,.47)-ease(.47,.59))
  touch(72,147,ease(.22,.27)-ease(.27,.39)+ease(.68,.73)-ease(.73,.85))
  return
 }
 if(i===78){
  const edge=78+194*t
  ball(175,100,62,mid)
  const gradient=ctx.createLinearGradient(edge-34,0,edge+34,0)
  gradient.addColorStop(0,bg);gradient.addColorStop(1,bg+'00')
  rect(0,0,350,200,0,gradient)
  const tint=ctx.createLinearGradient(edge-34,0,edge+34,0)
  tint.addColorStop(0,c);tint.addColorStop(1,c+'00')
  ctx.beginPath();points(240,u=>{const angle=tau*u,r=72*(1-.45*(.5+.5*cos(6*angle)));ctx.lineTo(175+r*cos(angle),100+r*sin(angle))});ctx.fillStyle=tint;ctx.fill();return
 }
 if(i===94){
  // El sol y el centro del disco mantienen el registro durante el corte.
  clip(48,22,254,156)
  if(t<.5){
   rect(48,22,254,156,0,soft);ball(175,100,52,paper)
   for(let j=0;j<2;j++){
    const X=j?284:66;line([[X-76,180],[X,97],[X+76,180]],mid,1);ctx.fillStyle=mid;ctx.fill()
   }
   rect(48,153,254,25,0,c)
  }else{
   rect(48,22,254,156,0,c);ball(175,100,52,paper)
   for(let r=30;r<50;r+=5)ring(175,100,r,soft,1)
   ball(175,100,22,c);ball(175,100,4,bg)
   line([[267,51],[267,94],[214,123]],bg,5);ball(267,51,10,bg)
   move(214,123,-.5,1,()=>rect(-10,-5,20,10,2,mid))
  }return
 }
 if(i===118){
  const y=103+47*(cos(2*a)+sin(2*a)/PI)*exp(-4*t)
  const wave=sin(2*a)*exp(-3*t)
  const surface=points(100,u=>[40+270*u,103+9*wave*cos((u-.5)*24)*sin(PI*u)**2])
  ball(175,y,32);ring(175,y,23,bg,2)
  ctx.save();line([...surface,[310,189],[40,189]],soft,.1);ctx.clip()
  rect(40,76,270,115,0,soft);ball(175,y,32,mid);ring(175,y,23,soft,2);ctx.restore()
  line(surface,c,2);return
 }
 if(i===142){
  const join=ease(.45,.83),x=221-21*ease(.08,.45)
  line([[151,143],[151,80]],c,12)
  ctx.beginPath();ctx.moveTo(151,80)
  ctx.bezierCurveTo(151,51,174+15*join,48,178+22*join,55+9*join)
  ctx.strokeStyle=c;ctx.lineWidth=12;ctx.lineCap='round';ctx.stroke()
  ball(x,64,7-join);line([[x,94],[x,143]],c,12)
  line([[134,91],[172+28*join,91]],c,11);return
 }
 if(i===192){
  const h=Math.floor(t*24)/24,light=sin(PI*h)
  clip(38,23,274,154)
  rect(38,23,274,154,0,c);ctx.save();ctx.globalAlpha=light;rect(38,23,274,154,0,soft);ctx.restore()
  ball(60+230*h,156-101*light,18,paper)
  function slope(path,col){ctx.beginPath();for(const pt of path)ctx.lineTo(...pt);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
  slope([[38,180],[38,125],[100,79],[149,122],[202,98],[263,142],[312,114],[312,180]],mid)
  slope([[76,97],[100,79],[123,99],[105,93],[99,100],[93,92]],soft)
  slope([[38,180],[38,140],[138,158],[275,130],[312,128],[312,180]],ink)
  for(const [x,y,s] of [[225,145,.65],[256,139,1],[285,134,.46]])move(x,y,0,s,()=>{
   rect(-2,-30,4,32,0,ink)
   slope([[0,-77],[13,-48],[7,-50],[19,-27],[12,-29],[23,-10],[0,-14],[-23,-10],[-12,-29],[-19,-27],[-7,-50],[-13,-48]],ink)
  })
  return
 }
}

function drawInteraction(i,t,{ctx,rect,ball,line,clip,move,label,c,ink,bg}){
 const {sin,cos,PI}=Math,turn=t*tau,v=(1-cos(turn))/2
 const paper='#faf9f6',soft='#d3cfc6',mid='#928e85'
 const ease=(a,b)=>smooth(clamp((t-a)/(b-a)))
 const alpha=(value,fn)=>{ctx.save();ctx.globalAlpha*=value;fn();ctx.restore()}
 const ring=(x,y,r,color,width=2)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 const pointer=(x,y)=>{const p=[[x,y],[x+5,y+24],[x+11,y+15],[x+22,y+12],[x,y]];line(p,paper,4);ctx.fillStyle=ink;ctx.fill()}
 const check=(x,y,u)=>{const a=clamp(3*u),b=clamp((3*u-1)/2);if(u>0)line([[x-12,y],[x-12+8*a,y+8*a],[x-12+8*a+17*b,y+8*a-17*b]],paper,4)}
 if(i===27){
  // La superficie de la elipse es constante y la base toca el suelo durante la compresión.
  // La altura del centro sigue una parábola en vuelo. En contacto se fija la base.
  const g=2*(166-29*1.2-50)/.29**2
  // Hermite con la velocidad de entrada y salida del centro, en unidades de escala.
  const blend=(u,A,B,V,W)=>A+(B-A)*smooth(u)+u*(1-u)*((1-u)*V-u*W)
  let sy,Y
  if(t<.29){
   sy=1+.2*(t/.29)**2;Y=50+g*t*t/2
  }else if(t<.36){
   sy=t<.325?blend((t-.29)/.035,1.2,.61,-g*.29*.035/29,0):
    blend((t-.325)/.035,.61,1.16,0,g*.235*.035/29)
   Y=166-29*sy
  }else if(t<.83){
   sy=1+.16*((t-.595)/.235)**2;Y=166-29*1.16-g*(t-.36)*(.83-t)/2
  }else{
   sy=t<.865?blend((t-.83)/.035,1.16,.83,-g*.235*.035/29,0):.83+.17*ease(.865,.95)
   Y=166-29*sy
  }
  line([[62,166],[288,166]],mid,1.6)
  move(175,Y,0,1,()=>{ctx.scale(1/sy,sy);ball(0,0,29);ring(0,0,17,bg,3)})
  return
 }
 if(i===36||i===37){
  const u=ease(.05,.46),s=i===36?.32+.81*u-.13*ease(.46,.69):u
  if(i===37){rect(116,141,118,31,15.5,mid);for(let n=-1;n<=1;n++)ball(175+12*n,156,3,paper)}
  if(s>0)move(175,i===37?141-49*s:100,0,s,()=>{
   rect(-73,-39,146,78,14)
   if(i===37){ctx.beginPath();ctx.moveTo(-9,38);ctx.lineTo(9,38);ctx.lineTo(0,49);ctx.fillStyle=c;ctx.fill()}
   ball(-44,0,14,paper);rect(-18,-10,68,6,3,paper);rect(-18,4,43,6,3,soft)
  })
  return
 }
 if(i===39||i===40){
  // Proyección de la carta y de la tinta desde el mismo plano.
  const angle=i===39?PI*(ease(.08,.42)-ease(.58,.92)):.48*sin(turn)
  const tilt=i===39?0:.32*sin(turn*2),back=cos(angle)<0
  function project(x,y){
   const z=-x*sin(angle)+y*cos(angle)*sin(tilt),f=290/(290-z)
   return [175+f*(x*cos(angle)+y*sin(angle)*sin(tilt)),100+f*y*cos(tilt)]
  }
  const shape=(path,color)=>{ctx.beginPath();for(const p of path)ctx.lineTo(...project(...p));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  const border=[]
  for(let n=0;n<4;n++)for(let j=0;j<=10;j++){
   const a=(n+j/10)*PI/2
   border.push([(n===0||n===3?62:-62)+13*cos(a),(n<2?36:-36)+13*sin(a)])
  }
  if(Math.abs(cos(angle))<.022){rect(173.5,51,3,98,1.5);return}
  shape(border,back?mid:c)
  if(back)shape([[0,-30],[23,0],[0,30],[-23,0]],paper)
  else{
   shape(Array.from({length:64},(_,n)=>[21*cos(n*tau/64),21*sin(n*tau/64)]),paper)
   for(const side of [-1,1])shape([[48,31],[59,31],[59,27],[48,27]].map(([x,y])=>[x*side,y*side]),paper)
  }
  return
 }
 if(i===45||i===46||i===47){
  const enter=ease(.06,.32)-ease(.66,.93),down=ease(.3,.37)-ease(.59,.68)
  const s=i===45?1+.105*(ease(.19,.34)-ease(.79,.94)):i===46?1-.1*down:1
  const y=95+(i===46?9*down:0)
  if(i===46)rect(102+7.3*down,74+6.2*down,146-14.6*down,62-6.2*down,31,mid)
  move(175,y,0,s,()=>{
   rect(-73,-31,146,62,31,c);ctx.clip()
   if(i===47){
    const fill=clamp((t-.1)/.62),done=ease(.72,.81)
    rect(-73,-31,146*fill,62,0,'#646057')
    alpha(1-done,()=>label('Mantén',0,1,20,paper));check(0,0,ease(.77,.91))
   }else label(i===45?'Abrir':'Pulsar',0,1,20,paper)
  })
  if(i===47)alpha(ease(.01,.1)-ease(.72,.84),()=>{ball(226,110,8,paper);ring(226,110,12,paper,1.5)})
  else pointer(286-66*enter,i===45?138-32*enter:135-29*enter+9*down)
  return
 }
 if(i===59){
  rect(65,23,220,154,15,paper);ctx.clip()
  const offset=203*v,top=90-offset
  for(let n=0;n<7;n++){
   const y=top+44*n
   rect(77,y,185,36,8,soft);ball(98,y+18,9,paper);rect(120,y+15,97,6,3,paper)
  }
  const header=(y,col)=>{rect(77,y,185,36,8,col);rect(92,y+15,74,6,3,paper);ball(242,y+18,4,paper)}
  header(Math.min(Math.max(23,top-44),top+88),c)
  header(Math.max(23,top+132),mid);rect(271,32+100*v,4,35,2,mid);return
 }
 if(i===60){
  rect(60,42,230,116,14,paper)
  ball(103,83,23,soft);rect(139,65,112,13,5,soft);rect(139,88,83,10,5,soft);rect(83,122,177,12,6,soft)
  ctx.beginPath();ctx.arc(103,83,23,0,tau);ctx.roundRect(139,65,112,13,5);ctx.roundRect(139,88,83,10,5);ctx.roundRect(83,122,177,12,6);ctx.clip()
  const x=396*clamp(t/.66)
  const g=ctx.createLinearGradient(x-58,0,x+58,0)
  g.addColorStop(0,paper+'00');g.addColorStop(.5,paper);g.addColorStop(1,paper+'00')
  rect(60,42,230,116,0,g)
  alpha(ease(.60,.78)-ease(.88,1),()=>{ball(103,83,23);ball(103,78,7,bg);ball(103,104,13,bg);rect(139,65,112,13,5);rect(139,88,83,10,5,mid);rect(83,122,177,12,6,mid)})
  return
 }
 if(i===83){
  // Promedio horizontal de un disco en movimiento, integrado por línea de barrido.
  const x=65+220*smooth(t),width=62*4*t*(1-t),r=29
  if(width<.01){ball(x,100,r);return}
  const scale=ctx.getTransform().a
  ctx.save();ctx.resetTransform()
  for(let y=Math.floor(71*scale);y<129*scale;y++){
   const h=Math.sqrt(Math.max(0,r*r-((y+.5)/scale-100)**2))
   if(!h)continue
   const extent=h+width/2,peak=Math.min(1,2*h/width),stop=Math.min(2*h,width)/(2*extent)
   const g=ctx.createLinearGradient((x-extent)*scale,0,(x+extent)*scale,0)
   const tone=c+Math.round(255*peak).toString(16).padStart(2,'0')
   g.addColorStop(0,c+'00');g.addColorStop(stop,tone);g.addColorStop(1-stop,tone);g.addColorStop(1,c+'00')
   ctx.fillStyle=g;ctx.fillRect((x-extent)*scale,y,2*extent*scale,1)
  }
  ctx.restore();return
 }
}
