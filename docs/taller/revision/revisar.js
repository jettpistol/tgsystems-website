// Revisor del taller: simula la escena y busca 22 tipos de falla.
// Uso: node revisar.js        Variables: SEM (otro horario), PASOS (duración, 0,08 s cada uno), TALLER_URL (otra página)
// "hall" vacío = sin problemas. Sale con código 1 si encontró algo.
const {chromium}=require('playwright');const path=require('path');
const PAGINA=process.env.TALLER_URL||'file://'+path.resolve(__dirname,'../index.html');
const R=process.argv[2]||'revisión';(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:980},reducedMotion:'reduce'});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text()));
const FA=process.env.FALLA?JSON.parse(process.env.FALLA):null;if(FA)await p.route('**/taller.js',async r=>{let t=require('fs').readFileSync(__dirname+'/../taller.js','utf8');if(!t.includes(FA[1]))throw Error('no aplica '+FA[0]);await r.fulfill({body:t.replace(FA[1],FA[2]),contentType:'text/javascript'})});
await p.goto(PAGINA);await p.waitForTimeout(300);
const res=await p.evaluate(([PASOS,SEM])=>{const T=document.querySelector('.taller').taller,out={},C=T.cosas();const F=(k,v)=>(out[k]??=new Set()).add(v);
const cruza=(a,b,e=.1)=>[0,1,2].every(i=>Math.min(a[i+3],b[i+3])-Math.max(a[i],b[i])>e);
const estatico=()=>{const C=T.cosas();
 C.forEach((o,i)=>{C.slice(i+1).forEach(q=>o.cajas.some(a=>q.cajas.some(c=>cruza(a,c)))&&F('1 merged objects',o.nombre+' × '+q.nombre));
 const z=Math.min(...o.cajas.map(c=>c[2])),bases=o.cajas.filter(c=>c[2]<=z+.01);
 if(z>.01&&!o.cajas.some(c=>c[0]<=2.1||c[1]<=2.1)){let ap=0,ar=0;bases.forEach(c=>{ar+=(c[3]-c[0])*(c[4]-c[1]);C.forEach(q=>q!==o&&q.cajas.forEach(s=>{if(Math.abs(s[5]-z)<.4)ap+=Math.max(0,Math.min(c[3],s[3])-Math.max(c[0],s[0]))*Math.max(0,Math.min(c[4],s[4])-Math.max(c[1],s[1]))}))});if(ap/ar<.75)F('2 floating / overhanging',o.nombre+' '+Math.round(ap/ar*100)+'%')}
 o.cajas.forEach(c=>{if(c[0]<-.01||c[1]<-.01||c[3]>250||c[4]>250)F('3 outside room',o.nombre)})});
 // objetos sin píxeles visibles
 };
T.cuadro();estatico();
const cnt={};T.mapa.ide.forEach(i=>cnt[i]=(cnt[i]||0)+1);C.forEach(o=>{if((cnt[o.id]||0)<12&&!o.plano)F('4 barely visible objects',o.nombre+' '+(cnt[o.id]||0)+'px')});
// anatomía
for(const id of Object.keys(T.GENTE))for(const at of[0,1])for(const pose of['camina','sentado','sillon','arriba','taza','manos','destornillador','telefono'])for(let f=0;f<4;f++)for(const l of[null,'pc','nb','lap']){if(l&&!['camina','arriba','manos'].includes(pose))continue;const s=T.muneco(id,!!at,pose,f,l),n={};s.parte.forEach(x=>n[x]=(n[x]||0)+1);
 for(const m of['brazoA','brazoB',...(pose[0]=='s'?[]:['piernaA','piernaB']),'cabeza','torso'])if((n[m]||0)<10)F('5 missing limbs',[id,at?'back':'front',pose,l||'',m,n[m]||0].join(' '))}
const mez=(c,a)=>{const t=T.mapa.empaque('#081322'),m=s=>Math.round(((c>>s)&255)*(1-a)+((t>>s)&255)*a);return((255<<24)|(m(16)<<16)|(m(8)<<8)|m(0))>>>0};
// cables continuos y sin pasar por dentro de muebles
const M=T.mapa,px=(x,y,z=0)=>{const[a,b]=M.P(x,y,z).map(Math.round);return b*M.W+a};
T.alDia();T.cables.forEach((r,i)=>{let ok=0,n=0;r.forEach(([x,y])=>{const k=px(x,y);if(M.ide[k]===0){const c=M.col[k];if(c===M.empaque('#081322'))return;n++;if(T.cables.some(z=>[0,.3].every(()=>1)&&(z.tono===c||mez(z.tono,.3)===c)))ok++;}C.forEach(o=>o.cajas.some(b=>b[2]<.5&&x>b[0]&&x<b[3]&&y>b[1]&&y<b[4])&&F('13 cable through object','cable '+i+' × '+o.nombre))});if(ok/n<.95)F('14 broken cable','cable '+i+' '+Math.round(ok/n*100)+'%')});
// píxeles sueltos: señal de caras que pelean por el mismo lugar
const sp={};for(let y=1;y<M.H-1;y++)for(let x=1;x<M.W-1;x++){const i=y*M.W+x,o=M.ide[i];if(o<3||T.nombres[o].startsWith('ventana')||T.nombres[o].startsWith('planta'))continue;let same=0;for(const n of[i-1,i+1,i-M.W,i+M.W])if(M.col[n]===M.col[i])same++;if(!same)sp[o]=(sp[o]||0)+1}
const tot={};M.ide.forEach(i=>tot[i]=(tot[i]||0)+1);Object.entries(sp).forEach(([o,n])=>{if(n>14&&n/tot[o]>.09)F('15 speckled',T.nombres[o]+' '+n+'/'+tot[o])});
// delante y detrás: se dibuja primero el de adelante y después el de atrás; no tiene que taparlo
const G=T.gente,guard=G.map(q=>({...q}));const solo=(q,o)=>{G.forEach(g=>{g.x=-999;g.y=-999;g.ruta=[[0,0]]});Object.assign(q,o);T.alDia()};
for(const a of G)for(const b of G)if(a!==b)for(const[dx,dy]of[[8,8],[12,4],[4,12],[9,0],[0,9]]){solo(b,{x:90+dx,y:110+dy,mira:'+x'});a.x=90;a.y=110;a.mira='+x';T.persona(b,0);const mio=[];M.ide.forEach((v,i)=>v===900+b.i&&mio.push(i));T.persona(a,0);const lost=mio.filter(i=>M.ide[i]!==900+b.i).length;if(lost||mio.length<200)F('16 nearer person covered',b.id+' by '+a.id)}
// la mano llega a lo que toca
{const q=G[2],pu=T.PUESTOS.tablero,n=q.n;solo(q,{x:pu.p[0],y:pu.p[1],mira:pu.mira,ruta:null,n:q.agenda.findIndex(t=>t.puesto==='tablero')});const fondo=M.ide.slice(),pz=T.nombres.indexOf('pizarra');T.persona(q,0);const c=q.caja;let top=[1e9,0];for(let y=c.y;y<c.y+c.h;y++)for(let x=c.x;x<c.x+7;x++)if(M.ide[y*M.W+x]===900+q.i&&y<top[0])top=[y,x];if(fondo[(top[0]+1)*M.W+top[1]-1]!==pz)F('19 hand does not reach','whiteboard')}
G.forEach((q,i)=>Object.assign(q,guard[i]));
// el Wi-Fi sale de la pared hacia el cuarto
T.alDia();{const antes=M.col.slice(),L=[0,0,0],R=[0,0,0];for(let t=0;t<4;t+=.5)T.wifi(t);const pL=M.P(3,227,91),pR=M.P(112,3,91);M.col.forEach((c,i)=>{if(c===antes[i])return;const x=i%M.W,y=Math.floor(i/M.W),[o,p]=x<260?[L,pL]:[R,pR];o[0]+=x-p[0];o[1]+=y-p[1];o[2]++});if(!(L[0]/L[2]>4&&L[1]/L[2]>2))F('20 wifi direction','left');if(!(R[0]/R[2]<-4&&R[1]/R[2]>2))F('20 wifi direction','right')}
// las herramientas tienen volumen
C.forEach(o=>{if(/^(destornillador \d|llave|martillo|pinza|gaveta)/.test(o.nombre)&&o.cajas.some(c=>[0,1,2].some(i=>c[i+3]-c[i]<.9)))F('21 flat tool',o.nombre)});
const piezas=(q)=>{const id=900+q.i,vis=new Set(),k0=q.caja;let n=0;for(let y=Math.max(1,k0.y-3);y<Math.min(M.H-1,k0.y+k0.h+16);y++)for(let x=Math.max(1,k0.x-16);x<Math.min(M.W-1,k0.x+k0.w+16);x++){const i=y*M.W+x;if(M.ide[i]!==id||vis.has(i))continue;const st=[i];vis.add(i);let c=0,tap=false;while(st.length){const j=st.pop();c++;for(const m of[j-1,j+1,j-M.W,j+M.W,j-M.W-1,j-M.W+1,j+M.W-1,j+M.W+1]){if(M.ide[m]===id){if(!vis.has(m)){vis.add(m);st.push(m)}}else if(M.ide[m]>2&&M.dep[m]>M.dep[j])tap=true}}if(c>3&&!tap)n++}return n};
const piernas=(q)=>{const z=new Set([M.empaque(q.zapa),M.empaque(q.panta)]);let n=0;for(let i=0;i<M.ide.length;i++)if(M.ide[i]===900+q.i&&z.has(M.col[i]))n++;return n};
// simulación de 25 minutos
const dt=.08;let prev=JSON.stringify(T.donde),antes={...T.donde},min=99,vis={},stuck=0,w={},maxW=0,tasks={},cambios=0;const seat={sistemas:'silla de sistemas',ventas:'silla comercial',sillon:'sillón'};
for(let i=0;i<PASOS;i++){if(SEM){SEM=(SEM*16807)%2147483647;if(SEM%400===0){const q=T.gente[SEM%3];if(!q.ruta&&q.espera>0)q.espera+=SEM%9}}const pre=T.gente.map(q=>({id:q.id,x:q.x,y:q.y,ll:q.lleva,p:q.agenda[q.n].puesto,r:!!q.ruta}));T.paso(dt);
 T.gente.forEach((q,j)=>{const a=pre[j],s=T.PUESTOS[q.agenda[q.n].puesto];if(Math.hypot(q.x-a.x,q.y-a.y)>4)F('6 teleporting people',q.id+' '+a.p);
  if(q.trabado>=6)stuck++;w[q.id]=q.ruta?(w[q.id]||0)+dt:0;maxW=Math.max(maxW,w[q.id]);if(w[q.id]>30)F('23 endless walk',q.id+' to '+q.agenda[q.n].puesto);if(q.trabado>3)F('22 standoff',q.id+' to '+q.agenda[q.n].puesto+' at '+[q.x,q.y].map(Math.round));if(!q.ruta)(tasks[q.id]??={})[q.n]=(tasks[q.id][q.n]||0)+1;
  if(i%3==0){const h=q.x<0?[]:[q.x-3.4,q.y-3.4,0,q.x+3.4,q.y+3.4,40];if(h.length)T.cosas().forEach(o=>{if(o.nombre===seat[q.agenda[q.n].puesto]&&!q.ruta)return;if(o.nombre==='sillón'&&Math.abs(q.x-74)<4&&q.y>184&&q.y<197)return;if(o.cajas.some(c=>cruza(h,c)))F('7 people inside objects',q.id+' in '+o.nombre+(q.ruta?' walking to ':' at ')+q.agenda[q.n].puesto)});
  T.gente.slice(j+1).forEach(o=>{const d=Math.hypot(q.x-o.x,q.y-o.y);min=Math.min(min,d);if(d<9)F('8 people inside each other',[q.id,o.id,q.agenda[q.n].puesto,o.agenda[o.n].puesto].join(' '))})}});
 for(const k of['pc','nb','lap','taza'])if(T.donde[k]!==antes[k]){cambios++;const who=[antes[k],T.donde[k]].find(v=>T.GENTE[v]);const q=T.gente.find(o=>o.id===who),pr=pre.find(o=>o.id===who);if(!who)F('9 item moved by nobody',k+' '+antes[k]+'→'+T.donde[k]);else{const at=who===antes[k]?T.donde[k]:antes[k],st={escritorio:'sistemas',fuera:'puerta',mesada:'cafe'}[at]||at,[x,y]=T.PUESTOS[st].p;if(Math.hypot(q.x-x,q.y-y)>4&&Math.hypot(pr.x-x,pr.y-y)>4)F('9 item moved from afar',k+' '+at+' '+who)}}
 antes={...T.donde};const now=JSON.stringify(T.donde);if(i%20==0||now!==prev){T.cuadro();if(now!==prev)estatico();T.gente.forEach(q=>{if(!q.ruta){const k=q.id+'@'+q.agenda[q.n].puesto;vis[k]=Math.min(vis[k]??1,q.visible);if(T.PUESTOS[q.agenda[q.n].puesto].asiento&&!(T.donde.silla[q.agenda[q.n].puesto]>0)&&!T.gente.some(o=>o!==q&&Math.abs(o.caja.x-q.caja.x)<34&&Math.abs(o.caja.y-q.caja.y)<60)&&piernas(q)<25)F('17 seated without legs',k+' '+piernas(q)+'px')}if(q.x>0&&piezas(q)>1)F('18 detached body part',q.id+(q.ruta?' walking':' at '+q.agenda[q.n].puesto))
  // quién tapa a quién
  });const pr=[...T.gente].sort((a,b)=>a.x+a.y-b.x-b.y);for(const q of pr)if(q.x>0&&q.visible<.02)F('10 fully hidden person',q.id+' '+(q.ruta?'walking to ':'at ')+q.agenda[q.n].puesto);prev=now}}
Object.entries(vis).forEach(([k,v])=>{if(v<.45&&!k.includes('puerta'))F('11 mostly hidden at work',k+' '+Math.round(v*100)+'%')});
T.gente.forEach(q=>q.agenda.forEach((t,i)=>{if(!tasks[q.id]?.[i])F('12 task never done',q.id+' '+t.dice)}));
return {hall:Object.fromEntries(Object.entries(out).map(([k,v])=>[k,[...v]])),objetos:C.length,minDist:min,stuckFrames:stuck,longestWalk:maxW,itemMoves:cambios,ms:T.medir()}},[+process.env.PASOS||19000,+process.env.SEM||0]);
if(FA){const k=Object.keys(res.hall);console.log((k.some(x=>x.startsWith(FA[3]+' '))?'CAUGHT ':'MISSED ')+FA[0]+' → '+k.join('; '))}else console.log(R,JSON.stringify(res,null,1));
await b.close();if(!FA&&Object.keys(res.hall).length)process.exitCode=1})()
