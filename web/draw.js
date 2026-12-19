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
 function rect(x,y,a,b,r=0,col=c){ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,a,b,r);ctx.fill()}
 function ball(x,y,r,col=c){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=col;ctx.fill()}
 function line(points,col=c,width=2,dash=[]){ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 function points(n,f){return Array.from({length:n+1},(_,j)=>f(j/n,j))}
 function label(str,x=175,y=101,size=42,col=c){ctx.font='600 '+size+'px OpenMono, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(str,x,y)}
 function clip(x,y,w,h){ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
 function move(x,y,r,s,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);fn();ctx.restore()}
 function flower(x,y,r,n,a=0){ctx.beginPath();points(240,u=>{const b=tau*u,R=r*(1-a*(.5+.5*cos(n*b)));ctx.lineTo(x+R*cos(b),y+R*sin(b))});ctx.fillStyle=c;ctx.fill()}
 function cursor(x,y){line([[x,y],[x+5,y+21],[x+10,y+12],[x+20,y+10],[x,y]],ink,2);ctx.fillStyle=ink;ctx.fill()}
 ctx.save();rect(0,0,350,200,0,bg)
 const a=t*tau,b=sin(a),p=smooth(t),v=(1-cos(a))/2,m=clamp(t*1.6),e=1-pow(1-m,3),X=65+220*p
 const track=()=>line([[55,100],[295,100]],c+'70',1.5,[3,5])
 if(i>=96){lesson(i,t,{ctx,w,c,bg,ink,rect,ball,line,points,label,clip,move,cursor,flower})}
 else if(i===0){
 for(let j=0;j<5;j++){let l=clamp((t-j*.095*k)/(1-.38*k)),z=(1-cos(l*tau))/2;rect(81+j*40,116-84*z,28,52,15,c);ball(95+j*40,130-84*z,4,bg)}
 }else if(i===16){
 const dest=226, f=u=>u<.55?1-(1-u/.55)**3+ .29*k*sin(u/.55*Math.PI/2)**3:1+.29*k*(1-smooth((u-.55)/.45))
 line([[dest,43],[dest,157]],ink+'90',1.5,[4,5]);track()
 for(let j=12;j>=0;j--){ctx.globalAlpha=1-j/13;ball(60+166*f(clamp(t-j*.022)),100,23-j*.9)}
 }else if([18,19,20,21].includes(i)){
 let freq=i===19?12*Math.sqrt(k):i===21?12/Math.sqrt(k):13,decay=i===20?4*k:3.5
 let end=214-94*exp(-decay*t)*cos(freq*t)
 line([[64,58],[64,142]],ink,4)
 line(points(300,u=>[66+(end-66)*u-6*sin(u*tau*9),100+20*sin(u*tau*9)]),c,3.8);ball(end+21,100,24)
 }else if(i===17||i===27){
 let y=148-114*Math.abs(cos(t*3.5*Math.PI))*(1-t)**1.4, squash=i===27?Math.pow(clamp((y-124)/24),2)*.44:0
 line([[46,169],[304,169]],c+'80');move(i===17?60+t*230:175,y+21*squash,0,1,()=>{ctx.scale(1/(1-squash),1-squash);ball(0,0,21)})
 }else if(i===1||i===2||i===26){
 for(let j=0;j<4;j++){let h=i===1?clamp(4*t-j):i===2?t:clamp(t*1.6-j*.2);ball(100+50*j,145-(i===2?40+j*18:90)*smooth(h),18)}
 }else if(i>=11&&i<=15){
 let f=[x=>x**(1.5+k),x=>x,x=>x**3,x=>1-(1-x)**3,smooth][i-11]
 line([[90,38],[90,155],[260,155]],c+'80',1);line(points(80,u=>[90+170*u,155-f(u)*109]),c,4);ball(90+170*t,155-f(t)*109,11,ink)
 }else if(i===28||i===29){
 move(175,100,i===29?-.32:0,1,()=>{const orbit=u=>[108*cos(u*tau),46*sin(u*tau)];line(points(100,u=>orbit(i===29?u:.5+u*.5)),c+'ad',2,[4,5]);if(i===29)ball(0,0,29);ball(...orbit(i===29?t:.5+t*.5),14,ink)})
 }else if(i===25){for(let j=7;j>=0;j--)ball(60+215*smooth(clamp(t*1.6-j*.08)),95+j*5,22-j*2,j?c+'88':c)
 }else if(i<25||i===61||i===95){
 track();let z=({3:smooth(clamp((t-.35)/.65)),4:t,5:t<.3?t/.6:t<.7?.5:.5+(t-.7)/.6,6:p,7:t,8:Math.floor(t*8)/8,9:t,10:v,22:1-(1-t)**4,23:.5-.45*cos(3*a),24:t<.25?.2*(1-smooth(t*4)) :smooth((t-.25)/.75),61:t>.3&&t<.53?.3:t>.72&&t<.86?.72:t,95:t<.5?t*.28:.14+.86*((t-.5)*2)**2})[i]
 if(i===6||i===7)for(let j=0;j<=(i===6?2:10);j++)ball(55+240*j/(i===6?2:10),100,7,c+'77')
 ball(55+240*z,100,20)
 }else if(i<=40){
 const scale=({31:.78+.25*v,35:.2+.8*p,36:.3+.7*e+.13*sin(m*Math.PI),37:e})[i]??1
 if(i===37)rect(111,145,128,26,10,ink)
 if(i===33)ctx.globalAlpha=v
 move(i===34?-45+220*e:175,i===32?100+23*b:i===37?145-55*e:100,i===30?a:i===38?-.75*v:i===40?.23*b:0,scale,()=>{
 if(i===39)ctx.scale(cos(a),1)
 if(i===40)ctx.transform(1,.15*b,.18*b,1,0,0)
 rect(i===38?0:-54,i===38?0:-40,108,80,16,i===39&&cos(a)<0?ink:c)
 if(i===38)ball(0,0,6,ink);else if(i===37){rect(-39,-21,78,8,4,bg);rect(-39,-4,52,8,4,bg)}else ball(24,-14,10,bg)
 })
 }else if(i<=44){
 if(i===42){rect(62,107,225,12,6,c+'44');rect(62,128,170,10,5,c+'44');rect(62,41,50+176*v,50+72*v,14)}
 if(i===41)for(let j=0;j<4;j++)rect(74+j*52-v*(j>1?26:-26),75,j===1?48*(1-v):48,50,10,j===1?'#8a867c':c)
 if(i===43){rect(83,38,184,39+74*v,10);rect(83,85+74*v,184,24,8,c+'77');label(v>.5?'−':'+',247,57,23,bg)}
 if(i===44){clip(75,38,200,124);for(let j=0;j<2;j++){rect(75+(j-v)*200,38,196,124,14,j?'#817d74':c);label(j+1,174+(j-v)*200,100,35,bg)}}
 }else if(i<=55||i===62){
 let x=175,y=100,s=1,r=0
 if(i===45)s+=.12*smooth(clamp((v-.62)/.25));if(i===46)s-=.15*v
 if(i===49)x+=sin(5*a)*13*(1-t)
 if(i===50)r=.22*sin(3*a)
 if(i===51){x+=70*b;y-=42*v}
 if(i===52)x-=285*t*t
 if(i===53)x+=t<.65?55*Math.sqrt(t/.65):55*(1-smooth((t-.65)/.35))
 if(i===54){x=82+186*(t<.7?t:smooth((t-.7)/.3)*.3+.7);for(let j=0;j<3;j++)ball(82+93*j,100,31,c+'33')}
 if(i===55)x+=sin(a*1.5)*58
 if(i===62)y+=v>.5?sin(a*4)*10:0
 if(i===48)ball(x,y,28+65*t,c+Math.round(128*(1-t)).toString(16).padStart(2,'0'))
 move(x,y,r,s,()=>{rect(-51,-25,102,50,15);if(i===47)rect(-51,-25,102*t,50,15,'#716d65');label(i===47?'Mantén':'OK',0,1,18,bg)})
 if(![49,50].includes(i))cursor(i===45?286-94*v:i===53?175+78*smooth(clamp(t/.65))*(1-smooth(clamp((t-.65)/.35))):i===62?215:x+18,i===62?123:y+12)
 }
 else if(i===58||i>=86&&i<=93){
 clip(30,18,290,164)
 let dx=i===86?150*v:i===88?72*v:i===93?300*smooth(clamp((t-.35)/.3)):0,dy=i===87?80*v:0
 let far=i===90?1+.7*v:i===89?1+.2*v:i===91?1-.36*v:1
 let near=i===90||i===89?1+.7*v:1
 move(175,100,0,far,()=>{
 if(i===92)ctx.filter='blur('+v*5+'px)'
 for(let j=-1;j<5;j++)ball(j*135-50-dx-(i===58?28*v:0),-35+dy,30,c+'95')
 for(let j=-2;j<6;j++)rect(j*109-dx-(i===58?36*v:0),12+dy,86,120,14,c+'57')
 })
 if(i===92)ctx.filter='blur('+(1-v)*5+'px)'
 move(175-(i===88?dx*2:dx)-(i===58?110*v:0),100+dy,0,near,()=>{for(let j=0;j<3;j++){rect(-26+j*188,-23,52,136,26);ball(j*188,3,11,bg)}})
 }else if(i<=60||i===63){
 if(i===60){rect(66,60,218,80,14,c+'55');ctx.clip();let g=ctx.createLinearGradient(380*t-40,0,380*t+40,0);['#ffffff00','#ffffffcf','#ffffff00'].forEach((z,j)=>g.addColorStop(j*.5,z));rect(0,0,350,200,0,g)}
 else if(i===63){rect(106,74,138,52,16,v>.5?c:'#716d65');label(v>.5?'Activo':'Inactivo',175,100,19,bg)}
 else {clip(72,29,206,142);for(let j=0;j<6;j++)rect(80,40+j*54-132*v,176,44,10,j===2?c:c+'33')
 rect(267,37+100*v,4,26,2,ink);if(i===59)rect(72,29,187,32,8,ink);else ball(111,170-132*v,14*(i===56?smooth(clamp((t-.19)*7))*(1-smooth(clamp((t-.84)*7))):v),ink)}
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
 if(i===70){for(let j=0;j<2;j++){ball(136+j*78,100,34);rect(144+j*78,101-72*v,26,72*v,13);ball(136+j*78,100,12,bg)}}
 if(i===71){label('Peso',175,100,61);ctx.lineWidth=.2+6*v;ctx.strokeStyle=c;ctx.strokeText('Peso',175,100)}
 if(i===73)[...'Código'].forEach((l,j)=>label(t*7>j+1?l:'@£#?!*'[Math.floor(t*14+j)%6],90+j*34,100,37))
 if(i===74){ctx.font='600 66px OpenMono, monospace';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.textAlign='right';ctx.fillText(Math.round(100*p),210,100);ctx.textAlign='left';ctx.fillText('%',212,100)}
 if(i===75){clip(0,67,350,66);for(let j=0;j<3;j++)for(let n=0;n<12;n++)label(n%10,125+50*j,100+66*(n-p*(j+1)*3),60)}
 if(i===76)for(let j=-1;j<4;j++)label('En bucle ·',130+(j-t)*258,101,39)
 }else if(i<=82){
 ball(175,100,62,'#99958b')
 if(i===77)clip(105,33,140*v,134)
 if(i===78){let g=ctx.createLinearGradient(350*t-95,0,350*t+12,0);g.addColorStop(0,c);g.addColorStop(1,c+'00');rect(0,0,350,200,0,g)}
 if(i===79)clip(0,0,350*t,200)
 if(i===80){ctx.beginPath();for(let j=0;j<10;j++)ctx.rect(0,j*20,350,v*20);ctx.clip()}
 if(i===81){ctx.beginPath();ctx.arc(175,100,100*v,0,tau);ctx.clip()}
 if(i===82)ctx.globalAlpha=v
 if(i!==78){rect(0,0,350,200,0,bg);flower(175,100,72,6,.45)}
 }else if(i===83||i===84){
 const motion=sin(t*Math.PI)
 for(let j=10;j>=0;j--){
 ctx.globalAlpha=j?(.5-j*.045)*motion:1
 if(i===83)ctx.filter='blur('+(j*motion*w/350)+'px)'
 ball(X-j*(i===83?3:12)*motion,100,29)
 }
 }else if(i===85){for(let j=0;j<17;j++)rect(93+20*sin(j*.45+a),36+j*8,164,5,3)}
 else if(i===94){if(t<.5)ball(175,100,48);else{rect(65,35,220,130,16);ball(175,100,48,'#938f85');ball(175,100,21,bg)}}
 ctx.restore()
}
