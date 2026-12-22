// Ejecutar desde la raíz con Node. Medimos las coordenadas enviadas al lienzo.
const fs=require('fs'),assert=require('node:assert/strict')
const draw=Function(['draw','lessons'].map(n=>fs.readFileSync('web/'+n+'.js','utf8')).join('\n')+';return draw')()
let matrix,stack,record,alpha
function mul(a,b,c,d,e,f){
 const [A,B,C,D,E,F]=matrix
 matrix=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F]
}
const reset=()=>{matrix=[1,0,0,1,0,0]}
function point(type,x,y,w=0,h=0){
 const [a,b,c,d,e,f]=matrix
 const X=x*a+y*c+e,Y=x*b+y*d+f,W=Math.hypot(a,b)*w,H=Math.hypot(c,d)*h
 if(!Number.isFinite(X+Y+W+H+alpha))throw Error('Coordenadas no válidas')
 record.push({type,x:X,y:Y,w:W,h:H,alpha})
}
const ctx=new Proxy({
 filter:'none',save(){stack.push([matrix,alpha])},restore(){[matrix,alpha]=stack.pop()},
 set globalAlpha(v){alpha=v},get globalAlpha(){return alpha},
 resetTransform:reset,setTransform(...m){matrix=m},getTransform(){return {a:matrix[0]}},
 transform:mul,translate(x,y){mul(1,0,0,1,x,y)},scale(x,y){mul(x,0,0,y,0,0)},rotate(v){mul(Math.cos(v),Math.sin(v),-Math.sin(v),Math.cos(v),0,0)},
 arc(x,y,r){point('bola',x,y,r,r)},ellipse(x,y,w,h){point('elipse',x,y,w,h)},
 roundRect(x,y,w,h){point('rect',x+w/2,y+h/2,w,h)},fillText(s,x,y){point('texto',x,y)},
 createLinearGradient(){return ctx},createRadialGradient(){return ctx},measureText(s){return {width:s.length*20}}
},{get(o,k){return o[k]??noop}})
function noop(){}
const canvas={getContext:()=>ctx}
global.document={createElement:()=>canvas}
function frame(i,t,k=1){
 reset();stack=[];record=[];alpha=1;draw(canvas,i,t,k,350);assert(!stack.length)
 return record
}
const f=frame
const near=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<=tol,x+' frente a '+y)
const ids=[17,27,49,52,55,60,84,95,100,101,113]
for(const id of ids){
 const dur=id<96?1600:2000
 let prev=f(id,0)
 for(let j=1;j<=dur;j++){
  const t=j/dur,now=f(id,t)
  assert.equal(now.length,prev.length)
  for(const [k,p] of now.entries()){
   const q=prev[k]
   assert(Math.hypot(p.x-q.x,p.y-q.y)<1.6,id+' centro '+j)
   assert(Math.abs(p.h-q.h)<2&&Math.abs(p.w-q.w)<2,id+' tamaño '+j)
   assert(Math.abs(p.alpha-q.alpha)<.04,id+' opacidad '+j)
  }
  if(id===17){assert(now[1].x>=prev[1].x&&now[1].y<=148)}
  if(id===27){
   const b=now[1];near(b.w*b.h,29**2);near(now[2].w*now[2].h,17**2)
   assert(b.y+b.h<=166.00001)
   if(t>=.29&&t<=.36||t>=.83)near(b.y+b.h,166)
  }
  if(id===49)assert(Math.abs(now[1].x-175)<=13*(1-t)**2+1e-6)
  if(id===52){assert(now[5].x<=prev[5].x+1e-6);if(t<=.52)near(now[11].x-now[5].x,50)}
  if(id===55){near(now[5].x,274);near(now[8].x,72);assert(now[5].alpha*now[8].alpha<1e-6)}
  if(id===60){for(let k of [1,2,3,4,5,11,12,13,14,15,16])near(now[k].x,prev[k].x)}
  if(id===84)for(let k=1;k<=10;k++)near(now[k].x,f(84,Math.max(0,t-(11-k)*.034)).at(-1).x)
  if(id===95){const dx=now[15].x-prev[15].x;assert(dx>=.042-1e-8);if(t<=.5)near(dx,.042)}
  if(id===100)for(const p of now.slice(1)){near(p.w*p.h,441);assert(p.y+p.h<=155.00001);if(t<=.15||t>=.85)near(p.y+p.h,155)}
  if(id===101)assert(now.at(-1).x>=prev.at(-1).x-1e-6)
  if(id===113)for(const k of [1,3,5]){
   assert(now[k].y<=152.00001&&now[k].y>=37.99999)
   if(t<1/3)near(now[k].y,38+114*9*t*t)
  }
  prev=now
 }
}
for(const [j,r] of [.25,.58,1].entries()){
 const y=t=>f(113,t)[1+j*2].y
 near(y(0),38);near(y(1/3),152);near(y((1+r)/3),152-114*r*r);near(y((1+2*r)/3),152)
}
for(const [t,h] of [[.29,1.2],[.325,.61],[.36,1.16],[.595,1],[.83,1.16]])near(f(27,t)[1].h,29*h)
for(const [t,x] of [[.27,72],[.47,274],[.73,72]])near(f(55,t).find(p=>p.y===147&&p.alpha>.99).x,x)
for(const [id,k,t] of [[52,5,.52],[95,15,.5]]){
 const x=u=>f(id,u)[k].x
 near(x(t-1e-6)+x(t+1e-6)-2*x(t),0,1e-7)
}
near(f(60,0).at(-1).alpha,0);near(f(60,.85).at(-1).alpha,1);near(f(60,1).at(-1).alpha,0)
near(f(101,.5).at(-1).x,f(101,.5)[3].x)
near(f(100,.5)[2].h,21)
console.log('Trayectorias de las 11 propuestas correctas.')

// Caída libre desde reposo hasta el primer contacto, seguida de cinco botes.
const flight=.91/(1+2*[1,2,3,4,5].reduce((s,j)=>s+.61**j,0))
const height=t=>148-f(17,t)[1].y
near(height(0),114)
near(height(flight/2),85.5)
let contact=flight
for(let j=1;j<=5;j++){
 near(height(contact),0)
 const half=flight*.61**j
 near(height(contact+half),114*.61**(2*j))
 contact+=2*half
}
near(height(contact),0)
near(height(1),0)
