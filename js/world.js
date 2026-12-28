/* 3D: one renderer, three scenes (Finland map, word hunt, case lab). Falls back to flat views without WebGL. */
const MONTHS=[ /* sky top, horizon, land, trees, sea, light, stage field */
 {top:'#2a3c86',hor:'#e9a9b4',land:'#eef3fb',tree:'#5b7f83',sea:'#4f74b8',sun:'#ffd9d2',f:'#27408b',snow:1},
 {top:'#3f86cf',hor:'#d9efff',land:'#f7fbff',tree:'#4f7f78',sea:'#7fb2dd',sun:'#ffffff',f:'#1769aa',snow:1},
 {top:'#4b8fce',hor:'#dfe9ee',land:'#dfe6e2',tree:'#567a5c',sea:'#5c93b5',sun:'#fff0d0',f:'#256d85',snow:0},
 {top:'#4397dd',hor:'#e2eff2',land:'#b9c88a',tree:'#6f9a58',sea:'#4d94c0',sun:'#fff3d8',f:'#c43a5f'},
 {top:'#3591df',hor:'#dceef2',land:'#93c46a',tree:'#5aa24e',sea:'#3f91c4',sun:'#fffbe6',f:'#2c7a4b'},
 {top:'#3f9ae2',hor:'#e6eee4',land:'#7fbf5a',tree:'#3f8c46',sea:'#3a8fc9',sun:'#ffe9b0',f:'#1e6f8f'},
 {top:'#2787dc',hor:'#dfeef2',land:'#8cc05a',tree:'#3b8a48',sea:'#2f8ac6',sun:'#fff6d6',f:'#cc4a26'},
 {top:'#3a88d0',hor:'#f4e6d2',land:'#a9b95a',tree:'#4d8a45',sea:'#3a80b4',sun:'#ffe2b4',f:'#8a5a12'},
 {top:'#4a88c2',hor:'#f6dcbc',land:'#c98a3c',tree:'#d2552b',sea:'#356f9f',sun:'#ffd9a8',f:'#b23c17'},
 {top:'#6b7c93',hor:'#d9c8b8',land:'#a5824e',tree:'#8c5a34',sea:'#3f6784',sun:'#e9dccb',f:'#7b2f3b'},
 {top:'#39465f',hor:'#8d94a6',land:'#8b8a80',tree:'#4d5c55',sea:'#35506b',sun:'#c9cfdc',f:'#3b4560'},
 {top:'#101d45',hor:'#2f6f7d',land:'#dfe9f7',tree:'#456b70',sea:'#28466f',sun:'#b9d6ff',f:'#0f625c',snow:1}];
const PLACES=[[23.76,61.5],[27.68,62.9],[22.27,60.5],[24.35,61.25],[24.7,60.3],[28.88,61.95],[25.5,65],[25.75,62.35],[29.8,63.05],[21.75,63.05],[25.55,60.42],[25.75,66.6]];
const LAKES=[[28.2,61.45,.75,.33],[25.55,61.75,.18,.42],[27.9,69,.55,.2],[27.2,64.35,.42,.14],[29.75,63.35,.22,.26],[23.6,61.85,.16,.2],[27.5,62.95,.2,.2],[24.2,61.3,.2,.1],[26.6,66.75,.3,.08],[23.8,63.2,.12,.08]];
const G3=(()=>{
  const T=window.THREE,PR0=(devicePixelRatio||1)<1.5?1.75:Math.min(devicePixelRatio,2.5);let R=null,cv=null,cur=null,host=null,raf=0,ok=false,ro=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(T)try{cv=document.createElement('canvas');R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(PR0);ok=true}catch(e){ok=false}
  if(!ok)return{ok:false,mount(){},hub:{go(){},refresh(){}},stop(){}};
  const mats={};const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=o.shininess||o.specular?new T.MeshPhongMaterial({color:c,...o}):SH.rim(new T.MeshToonMaterial({color:c,gradientMap:SH.ramp(),...o}),.18))};
  const mesh=(g,c,x=0,y=0,z=0,o)=>{const m=new T.Mesh(g,typeof c==='string'?M(c,o):c);m.position.set(x,y,z);return m};
  const box=(w,h,d,c,x,y,z)=>mesh(SH.rbox(w,h,d),c,x,y+h/2,z);
  const cyl=(a,b,h,c,x,y,z,n=10)=>{let g;if(n<=4){g=new T.CylinderGeometry(a,b,h,n).toNonIndexed();g.computeVertexNormals()}else g=new T.CylinderGeometry(a,b,h,Math.max(a,b)<.05?10:Math.max(24,n*2));return mesh(g,c,x,y+h/2,z)};
  const cone=(r,h,c,x,y,z,n=7)=>cyl(0,r,h,c,x,y,z,n);
  const ball=(r,c,x,y,z)=>mesh(new T.SphereGeometry(r,22,16),c,x,y,z);
  const roof=(w,h,d,c,x,y,z)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);const g=new T.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelSize:Math.min(.03,h*.08),bevelThickness:.03,bevelSegments:3});g.translate(0,0,-d/2+.03);return mesh(g,c,x,y,z)};
  const grp=(...a)=>{const g=new T.Group();a.flat().forEach(m=>g.add(m));return g};
  const house=(c,r,w=.8,h=.5,d=.7)=>grp(box(w,h,d,c,0,0,0),roof(w*1.2,h*.75,d*1.15,r,0,h,0),box(.16,.28,.03,'#5a3a28',0,0,d/2),box(.14,.14,.03,'#ffe7a3',-.24,.2,d/2),box(.14,.14,.03,'#ffe7a3',.24,.2,d/2));
  const tree=(c,s=1,birch)=>{const g=birch?grp(mesh(SH.trunkB(),'#efece4'),mesh(SH.crown(),c)):grp(mesh(SH.trunkS(),'#6b4a34'),mesh(SH.spruce(),c));g.scale.setScalar(s);return g};
  const fox=(s=1)=>QUAD.make('fox',s);
  /* twelve landmarks, one per month */
  const LM=[
   ()=>grp(cyl(.09,.16,1.7,'#e6e3dc',0,0,0),cyl(.34,.2,.2,'#c9c6bf',0,1.65,0,14),cyl(.3,.34,.13,'#46627f',0,1.85,0,14),cyl(.02,.03,.5,'#c2183f',0,1.95,0,5)),
   ()=>grp(box(1.3,.45,.7,'#e0a93f',0,0,0),roof(.8,.35,1.35,'#9c4a32',0,.45,0).rotateY(Math.PI/2),box(.25,.75,.25,'#e0a93f',0,0,.32),cone(.22,.3,'#9c4a32',0,.75,.32,4),...[-.45,.45].map(x=>grp(box(.3,.22,.25,'#fff',x,0,.75),box(.36,.05,.32,x<0?'#c2183f':'#1f5fa8',x,.3,.75)))),
   ()=>grp(box(1.3,.6,.6,'#b9b2a4',0,0,0),box(.4,1.05,.65,'#a9a294',-.65,0,0),box(.4,1.2,.65,'#a9a294',.6,0,0),roof(.5,.35,.75,'#6d4636',-.65,1.05,0),roof(.5,.35,.75,'#6d4636',.6,1.2,0),roof(.7,.3,1.0,'#6d4636',0,.6,0).rotateY(Math.PI/2)),
   ()=>grp(box(1.1,.65,.6,'#a8432f',0,0,0),box(.45,.9,.6,'#99392a',.55,0,.1),cyl(.07,.11,1.6,'#a8432f',-.4,.3,-.1),...[['#c2183f',-.1],['#f2b632',.15],['#1f5fa8',.4]].map(([c,x],i)=>grp(ball(.13,c,x,1.35+i*.13,.35),cyl(.006,.006,.5,'#555',x,.8+i*.13,.35,3)))),
   ()=>grp(box(1.3,.25,1.1,'#ddd8ca',0,0,0),box(.8,.55,.8,'#fbfaf5',0,.25,0),...[-.3,-.1,.1,.3].map(x=>cyl(.035,.035,.5,'#fff',x,.25,.48,8)),roof(.9,.2,.2,'#fbfaf5',0,.78,.44),cyl(.22,.24,.3,'#fbfaf5',0,.8,0,14),mesh(new T.SphereGeometry(.25,32,18,0,6.2832,0,1.6),'#4f9b80',0,1.1,0),cone(.03,.25,'#f0c23a',0,1.33,0,5),...[[-.32,-.3],[.32,-.3],[-.32,.3],[.32,.3]].map(([x,z])=>mesh(new T.SphereGeometry(.1,20,14),'#4f9b80',x,.86,z))),
   ()=>{const h=house('#a83228','#4a3b34',.9,.5,.7);const s=house('#7a4a30','#3f322c',.5,.36,.45);s.position.set(-.85,0,.25);return grp(h,s,box(.22,.05,.9,'#9b7a55',.1,.02,.85),ball(.09,'#e8e8ec',-.75,.95,.2),ball(.06,'#e8e8ec',-.7,.8,.2))},
   ()=>grp(...[-.7,0,.7].map((x,i)=>{const h=house(i===1?'#8f2f24':'#a83c2c','#3e3e44',.55,.42,.6);h.position.x=x;return h}),box(2.3,.08,.45,'#9b7a55',0,0,.65),cyl(.012,.012,.7,'#eee',1,.1,.8,4),cone(.26,.6,'#ffffff',1,.2,.8,3)),
   ()=>grp(box(1.4,.5,.55,'#a94c33',0,0,0),box(.5,.85,.6,'#b8593d',-.35,0,0),...[0,1,2,3].map(i=>box(.1,.28,.02,'#cfe7f2',.1+i*.17,.13,.28)),mesh(new T.CylinderGeometry(.5,.5,.35,30,1,false,0,3.2),'#fff',.55,.65,0),box(1.6,.04,1.0,'#cfc7b4',0,0,.2)),
   ()=>grp(mesh(SH.loft([[0,1.05],[.18,.86],[.45,.62],[.62,.5],[.86,.27],[1.05,.13],[1.16,.02]],{n:40,sub:3,wob:(t,k)=>1+(1-k)*(.09*Math.sin(t*3+k*4)+.05*Math.sin(t*7-k*6))}),'#8d8f92'),mesh(SH.loft([[.8,.33],[.9,.26],[1.05,.155],[1.2,.02]],{n:40,sub:3,wob:t=>1+.07*Math.sin(t*3+3)+.05*Math.sin(t*9)}),'#e9edf2'),...[[-.8,.5],[.7,.6],[-.3,.95],[.9,-.1],[.25,.85]].map(([x,z],i)=>{const t=tree(['#e0612a','#f0a62e','#c8372a'][i%3],.75,1);t.position.set(x,0,z);return t})),
   ()=>grp(box(2.4,.06,.3,'#d9dde2',0,.4,0),...[-.55,.55].map(x=>grp(box(.09,1.5,.09,'#eef1f4',x,0,-.1),box(.09,1.5,.09,'#eef1f4',x,0,.1),...[-.5,-.25,.25,.5].map(d=>{const m=cyl(.008,.008,Math.hypot(d,.95),'#fff',0,0,0,3);m.position.set(x+d/2,.93,0);m.rotation.z=Math.atan2(d,.95);return m}))),cyl(.13,.17,.12,'#8a5a3a',0,0,.6),box(.02,.5,.02,'#777',0,.1,.6)),
   ()=>{const s=new T.Shape();s.moveTo(-.95,0);s.lineTo(.95,0);s.lineTo(.95,.62);s.bezierCurveTo(.4,.4,.2,.95,-.3,.72);s.bezierCurveTo(-.6,.6,-.8,.85,-.95,.8);const g=new T.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:28});g.translate(0,0,-.3);const t=new T.Shape();t.moveTo(-.9,.05);t.lineTo(.9,.05);t.lineTo(.9,.3);t.lineTo(-.9,.36);const g2=new T.ExtrudeGeometry(t,{depth:.64,bevelEnabled:false});g2.translate(0,0,-.32);return grp(mesh(g,'#dfe7ec'),mesh(g2,'#c89a63'),box(2.1,.03,1.2,'#b9bcc2',0,0,.15))},
   ()=>grp(cone(.55,1,'#8c6a4c',-.35,0,0,8),...[0,1,2,3].map(i=>{const p=cyl(.018,.018,1.35,'#5e4636',-.35,0,0,4);p.rotation.z=(i-1.5)*.22;p.rotation.x=(i%2-.5)*.3;return p}),mesh(new T.SphereGeometry(.14,18,14),'#ff9b3d',.45,.12,.4,{emissive:'#ff6a00'}),...[[1,-.3],[-1.2,-.4],[.75,-.75]].map(([x,z])=>{const t=tree('#7fa0a3',.85);t.position.set(x,0,z);return t}))];
  const landmark=n=>LM[n-1]();
  const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},t:{value:0},c:{value:.5}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:`uniform vec3 a,b;uniform float t,c;varying vec3 p;
float h(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}
float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f4(vec3 q){return n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3+7.)*.15+n(q*8.9)*.08;}
float cu(vec3 d,vec2 g){float y=d.y;vec3 q=vec3(g.x*2.0,y*5.0,g.y*2.0)+vec3(t*.012,0.,0.);float base=smoothstep(.03,.075,y),top=1.-smoothstep(.12,.46,y);return f4(q)+top*.17*base-(1.-base)*.6-.09;}
void main(){vec3 d=normalize(p);vec3 s=mix(b,a,smoothstep(-.06,.52,d.y));float l=dot(a,vec3(.33));
 if(d.y>.0&&c>0.){vec2 g=normalize(d.xz);float k=cu(d,g),m=smoothstep(.47,.54,k);
  if(m>.001){float u=cu(d+vec3(-.02,.045,.02),g);float lit=smoothstep(.13,-.1,u-.47)*.75+smoothstep(.05,.34,d.y)*.3;vec3 hi=mix(vec3(1.,.985,.95),b,.14)*(.5+.55*smoothstep(.12,.55,l)),lo=mix(a,b,.5)*.82+vec3(.09,.07,.13);s=mix(s,mix(lo,hi,clamp(lit+.16,0.,1.)),m*clamp(c*1.5,0.,.97));}
  vec2 q=d.xz/(d.y+.25)*1.2+vec2(t*.008,0.);float w=f4(vec3(q*vec2(1.,3.2),2.));s=mix(s,mix(b,vec3(1.),.6),smoothstep(.55,.78,w)*smoothstep(.22,.5,d.y)*c*.7);}
 s+=(h(vec3(gl_FragCoord.xy,1.))-.5)/220.;gl_FragColor=vec4(s,1.);}`});
  /* raw hex into the shader: no colour conversion, so the sky matches the CSS */
  function base(){const s=new T.Scene(),sky=new T.Mesh(new T.SphereGeometry(90,40,24),skyMat());sky.renderOrder=3;sky.frustumCulled=false;s.add(sky);const hemi=new T.HemisphereLight(0xffffff,0x9aa6b8,.72),sun=new T.DirectionalLight(0xffffff,.42);sun.position.set(-6,10,7);s.add(hemi,sun);s.fog=new T.Fog('#ffffff',18,75);const cam=new T.PerspectiveCamera(38,1,.1,200);return{s,sky,hemi,sun,cam}}
  const setSky=(b,m)=>{b.sky.material.uniforms.a.value.set(m.top);b.sky.material.uniforms.b.value.set(m.hor);b.sun.color.set(m.sun);b.s.fog.color.set(m.hor)};
  function orbit(o){ /* drag to turn, wheel or pinch to zoom */
    let d=null,moved=0;const P=new Map();
    o.down=e=>{P.set(e.pointerId,e);d={x:e.clientX,y:e.clientY};moved=0};
    o.move=e=>{if(!P.has(e.pointerId)||!d)return;const old=P.get(e.pointerId);if(P.size===2){const[k]=[...P.keys()].filter(k=>k!==e.pointerId),q=P.get(k);o.dist=clamp(o.dist*Math.hypot(old.clientX-q.clientX,old.clientY-q.clientY)/Math.max(20,Math.hypot(e.clientX-q.clientX,e.clientY-q.clientY)),o.min,o.max);P.set(e.pointerId,e);moved=99;return}
      const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;moved+=Math.abs(dx)+Math.abs(dy);o.th-=dx*.007;o.ph=clamp(o.ph-dy*.005,o.pmin,o.pmax);P.set(e.pointerId,e)};
    o.up=e=>{const was=P.has(e.pointerId);P.delete(e.pointerId);if(was&&moved<9&&o.tap)o.tap(e);if(!P.size)d=null};
    o.wheel=e=>{e.preventDefault();o.dist=clamp(o.dist*(1+Math.sign(e.deltaY)*.08),o.min,o.max)};
    o.place=(k=1)=>{o._t.lerp(o.target,k);o._d+=(o.dist-o._d)*k;o._th+=(o.th-o._th)*Math.min(1,k*2);o._ph+=(o.ph-o._ph)*Math.min(1,k*2);const r=o._d;o.b.cam.position.set(o._t.x+r*Math.sin(o._th)*Math.sin(o._ph),o._t.y+r*Math.cos(o._ph),o._t.z+r*Math.cos(o._th)*Math.sin(o._ph));o.b.cam.lookAt(o._t)};
    o._t=o.target.clone();o._d=o.dist;o._th=o.th;o._ph=o.ph;return o}
  const ray=new T.Raycaster(),v2=new T.Vector2();
  function hit(o,e,list){const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,o.b.cam);const h=ray.intersectObjects(list,true)[0];if(!h)return null;let x=h.object;while(x&&!list.includes(x))x=x.parent;return x}
  function label(text,big){const c=document.createElement('canvas'),x=c.getContext('2d'),f=`600 ${big?46:40}px Gabarito, Figtree, sans-serif`;x.font=f;const w=Math.ceil(x.measureText(text).width)+44;c.width=w;c.height=70;x.font=f;x.fillStyle='rgba(255,255,255,.96)';x.beginPath();const r=22;x.moveTo(r,2);x.arcTo(w-2,2,w-2,68,r);x.arcTo(w-2,68,2,68,r);x.arcTo(2,68,2,2,r);x.arcTo(2,2,w-2,2,r);x.fill();x.fillStyle='#14213d';x.textBaseline='middle';x.textAlign='center';x.fillText(text,w/2,37);const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(w/70*.5,.5,1);s.renderOrder=9;return s}
  function falling(kind,n,span,h){const g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*span;p[i*3+1]=Math.random()*h;p[i*3+2]=(Math.random()-.5)*span}g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({color:kind==='leaf'?0xf09a2e:0xffffff,size:kind==='leaf'?.2:.115,transparent:true,opacity:.92,map:SH.dot(),depthWrite:false}));m.userData.step=(dt,t)=>{const a=g.attributes.position;for(let i=0;i<n;i++){a.array[i*3+1]-=dt*(kind==='leaf'?.5:.7);a.array[i*3]+=Math.sin(t+i)*dt*.25;if(a.array[i*3+1]<0)a.array[i*3+1]=h}a.needsUpdate=true};return m}

  const auV='varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.18+t*.35)*3.+sin(p.x*.07-t*.2)*4.;p.y+=sin(p.x*.1+t*.25)*1.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',auF='varying vec2 u;uniform float t,k;uniform vec3 c1,c2;void main(){float r=.55+.45*sin(u.x*70.+sin(u.x*17.+t*.6)*3.);float e=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);float v=smoothstep(0.,.08,u.y)*pow(1.-u.y,1.7);gl_FragColor=vec4(mix(c1,c2,u.y*1.4),v*e*(.35+.65*r)*k);}';
  /* ---------- the hub: Finland ---------- */
  const K=2.05,px=(lo,la)=>[(lo-26)*.43*K*1.12,-(la-64.6)*K];
  const inside=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const mkHub=()=>{const b=base(),s=b.s;const rings=FIN.map(r=>r.map(([lo,la])=>px(lo,la)));
    const nm=SH.ripple().clone();nm.needsUpdate=true;nm.repeat.set(26,26);const landM=new T.MeshToonMaterial({gradientMap:SH.ramp(),map:(()=>{const t=SH.speck().clone();t.needsUpdate=true;t.repeat.set(.5,.5);return t})()}),rimM=new T.MeshPhongMaterial({color:'#8b7a66',shininess:0}),seaM=new T.MeshPhongMaterial({shininess:70,specular:0x445566,normalMap:nm,normalScale:new T.Vector2(.55,.55)}),lakeM=new T.MeshPhongMaterial({shininess:60,specular:0x445566}),treeM=new T.MeshToonMaterial({gradientMap:SH.ramp()}),tree2=new T.MeshToonMaterial({gradientMap:SH.ramp()});
    rings.forEach(r=>{const sh=new T.Shape(r.map(p=>new T.Vector2(p[0],-p[1])));const g=new T.ExtrudeGeometry(sh,{depth:.31,bevelEnabled:true,bevelSize:.045,bevelThickness:.04,bevelSegments:4,bevelOffset:-.02});g.rotateX(-Math.PI/2);s.add(new T.Mesh(g,[landM,rimM]))});
    const sea=new T.Mesh(new T.PlaneGeometry(160,160),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=.09;s.add(sea);
    const Y=.35,lk=[];LAKES.forEach(([lo,la,rx,ry])=>{const[x,z]=px(lo,la),sh=new T.Shape();const n=72;for(let i=0;i<=n;i++){const a=i/n*6.283,r=1+.22*Math.sin(a*3+lo)+.13*Math.sin(a*5+la*3);const X=Math.cos(a)*rx*K*.48*r,Z=Math.sin(a)*ry*K*r;i?sh.lineTo(X,Z):sh.moveTo(X,Z)}const m=new T.Mesh(new T.ShapeGeometry(sh),lakeM);m.rotation.x=-Math.PI/2;m.position.set(x,Y+.012,z);s.add(m);lk.push([x,z,rx*K*.6,ry*K*1.25])});
    const pins=[],P=PLACES.map(([lo,la])=>px(lo,la));
    /* trees */
    const N=620,mk=(g,mat)=>{const m=new T.InstancedMesh(g,mat,N);s.add(m);return m};const g1=SH.spruce().clone().scale(.36,.33,.36),g2=SH.crown().clone().scale(.42,.33,.42);const i1=mk(g1,treeM),i2=mk(g2,tree2);let a=0,c=0,q=new T.Object3D(),seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let t=0;t<9000&&(a<N||c<N);t++){const x=-6+rnd()*12,z=-12+rnd()*24;if(!inside(x,z,rings[0]))continue;if(P.some(p=>Math.hypot(p[0]-x,p[1]-z)<.95)||lk.some(l=>((x-l[0])/l[2])**2+((z-l[1])/l[3])**2<1.25))continue;const north=z<-7.2;if(north&&rnd()<.55)continue;q.position.set(x,Y,z);const k=(north?.45:.62)+rnd()*.5;q.scale.set(k,k*(.9+rnd()*.5),k);q.rotation.y=rnd()*6;q.updateMatrix();if(rnd()<.68&&a<N)i1.setMatrixAt(a++,q.matrix);else if(c<N)i2.setMatrixAt(c++,q.matrix)}i1.count=a;i2.count=c;
    /* places */
    const rings2=[];P.forEach((p,i)=>{const g=landmark(i+1);g.scale.setScalar(.4);const w=new T.Group();w.position.set(p[0],Y,p[1]);w.add(g);const r=new T.Mesh(new T.TorusGeometry(.5,.03,10,64),new T.MeshBasicMaterial({color:'#ffffff'}));r.rotation.x=-Math.PI/2;r.position.y=.02;w.add(r);rings2.push(r);const hitb=new T.Mesh(new T.CylinderGeometry(.55,.55,1.3,8),new T.MeshBasicMaterial({visible:false}));hitb.position.y=.6;w.add(hitb);w.userData.n=i+1;s.add(w);pins.push(w)});
    /* the road through the year */
    const pathM=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),segs=[];for(let i=0;i<11;i++){const A=P[i],B=P[i+1],d=Math.hypot(A[0]-B[0],A[1]-B[1]),cu=new T.QuadraticBezierCurve3(new T.Vector3(A[0],Y+.1,A[1]),new T.Vector3((A[0]+B[0])/2,Y+.35+d*.2,(A[1]+B[1])/2),new T.Vector3(B[0],Y+.1,B[1]));const n=Math.max(4,d*5|0),g=grp();for(let k=1;k<n;k++){const m=new T.Mesh(new T.SphereGeometry(.026,10,8),pathM);m.position.copy(cu.getPoint(k/n));g.add(m)}s.add(g);segs.push(g)}
    const fx=fox(.58);s.add(fx);let name=null;
    /* stars and aurora */
    const starG=new T.BufferGeometry(),SN=3000,sp=new Float32Array(SN*3),sc=new Float32Array(SN*3);for(let i=0;i<SN;i++){const t=rnd()*6.283,h=.08+rnd()*.85,r=80;sp[i*3]=Math.cos(t)*r*Math.sqrt(1-h*h);sp[i*3+1]=h*r;sp[i*3+2]=Math.sin(t)*r*Math.sqrt(1-h*h)}starG.setAttribute('position',new T.BufferAttribute(sp,3));starG.setAttribute('color',new T.BufferAttribute(sc,3));const stars=new T.Points(starG,new T.PointsMaterial({fog:false,size:5,map:SH.dot(),sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.add(stars);
    const au=[];
    [['#43f5a4','#5ad1ff',0,-46,15],['#7dffb8','#c06bff',9,-52,20],['#34e6c0','#7a7bff',-12,-40,12]].forEach(([c1,c2,x,z,h])=>{const m=new T.Mesh(new T.PlaneGeometry(74,h,90,1),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:0},c1:{value:new T.Color(c1)},c2:{value:new T.Color(c2)}},vertexShader:auV,fragmentShader:auF}));m.position.set(x,h/2+3.5,z);m.material.fog=false;s.add(m);au.push(m)});
    const tags=P.map((p,i)=>{const l=label(D.ch[i].en);l.position.set(p[0]+(i===3?1.2:i===10?1.5:i===0?-1:i===4?-1.1:0),1.5,p[1]+(i===3||i===10?.35:0));l.scale.multiplyScalar(1.7);l.visible=false;s.add(l);return l});
    let fall=null;const o=orbit({b,th:.25,ph:1.3,dist:9,min:4,max:32,pmin:.35,pmax:1.47,target:new T.Vector3(0,.4,2)});let sel=1;
    o.tap=e=>{if(hit(o,e,[fx])){window.onFox&&onFox();return}const h=hit(o,e,pins);if(h)window.onPlace&&onPlace(h.userData.n)};
    const H={b,o,frame(t,dt){o.place(calm?1:.07);if(!calm){au.forEach((m,i)=>m.material.uniforms.t.value=t+i*9);b.sky.material.uniforms.t.value=t;nm.offset.set(t*.004,t*.0025);fall&&fall.userData.step(dt,t)}fx.userData.step(dt)},
      go(n,over){sel=n;const m=MONTHS[n-1],p=P[n-1];setSky(b,m);landM.color.set(m.land);treeM.color.set(m.snow?'#a9c3c8':m.tree);tree2.color.set(n===9?'#f0a62e':n===10||n===11?'#8a6a4a':m.snow?'#d5e2ec':n===4?'#b9d27a':m.tree);seaM.color.set(m.sea);lakeM.color.set(m.snow?'#cfe3f5':m.sea);b.hemi.intensity=n===12?.55:n===11?.6:n===1?.66:.76;b.sun.intensity=n===12?.25:n===11?.28:.42;
        fx.position.set(p[0]-.42,Y,p[1]+.66);fx.rotation.y=-.35;pins.forEach((w,i)=>w.children[0].scale.setScalar(i===n-1?.56:.4));
        if(name)s.remove(name);name=label(D.ch[n-1].place+', '+D.ch[n-1].en,1);name.position.set(p[0],Y+1.6,p[1]);name.scale.multiplyScalar(.56);s.add(name);name.visible=!over;tags.forEach(t=>t.visible=!!over);
        if(fall){s.remove(fall);fall=null}if(m.snow&&!calm)fall=falling('snow',420,16,8);else if((n===9||n===10)&&!calm)fall=falling('leaf',90,12,6);if(fall){fall.position.set(p[0],0,p[1]);s.add(fall)}
        if(over){o.target.set(0,0,-.5);o.dist=30;o.ph=.72;o.th=.12}else{o.target.set(p[0],1.35,p[1]);o.dist=6.6;o.ph=1.37;o.th=.25}if(calm)o.place(1);H.refresh()},
      refresh(){const L=Object.keys(S.srs),A=starG.attributes.color,dark=[1,1,.35,.2,.12,.08,.08,.15,.35,.5,1,1.2][sel-1];for(let i=0;i<SN;i++){const w=L[i],k=w?.35+.65*bright(w):i<900?.09:0;A.setXYZ(i,k*dark,k*dark,k*dark*(w?.92:1))}A.needsUpdate=true;
        const wk=allWeeks().filter(w=>weekDone(w.id)===7).length;const tot=Object.keys(S.done).length;au.forEach((m,i)=>m.material.uniforms.k.value=clamp((.34+tot/220)*(1-i*.15),0,.95)*([1,.45,.15,.05,0,0,0,.04,.3,.45,.9,1.25][sel-1]));
        rings2.forEach((r,i)=>{const d=[1,2,3,4].reduce((q,k)=>q+weekDone((i+1)+'.'+k),0);r.material.color.set(d===28?'#43f5a4':i===sel-1?'#c2183f':'#ffffff')});}};
    return H};let hubC=null;

  /* ---------- word hunt ---------- */
  const texCache={};function iconTex(n){return texCache[n]||(texCache[n]=new Promise(r=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(128,128,124,0,7);x.fill();const im=new Image(),u=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" viewBox="5 5 62 62">${ICONS[n]||''}</svg>`],{type:'image/svg+xml'}));const fin=()=>{URL.revokeObjectURL(u);const t=new T.CanvasTexture(c);r(t)};im.onload=()=>{x.drawImage(im,40,40,176,176);fin()};im.onerror=fin;im.src=u}))}
  function hunt(ch,words,onTap){const b=base(),m=MONTHS[ch-1],s=b.s;setSky(b,m);
    s.add(cyl(4.6,3.7,.7,m.land,0,-.7,0,26),cyl(3.7,1.4,1.5,'#8b7a66',0,-2.2,0,18));const sea=mesh(new T.CircleGeometry(60,64),m.sea,0,-1.7,0);sea.rotation.x=-Math.PI/2;s.add(sea);
    const l=landmark(ch);l.scale.setScalar(1.25);l.position.z=-.6;s.add(l);let seed=ch*97+words[0].fi.length;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let i=0;i<20;i++){const a=rnd()*6.28,r=3.6+rnd()*.7,t=tree(m.snow?'#9dbabf':i%3?m.tree:(ch===9?'#f0a62e':m.tree),.8+rnd()*.7,i%3===0);t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);if(t.position.z>2.4&&Math.abs(t.position.x)<2.6)continue;s.add(t)}
    const items=words.map((w,i)=>{const g=new T.Group(),a=(i+.5)/words.length*Math.PI*1.5-.75*Math.PI,r=i%2?2.95:2.25;g.position.set(Math.sin(a)*r,0,Math.cos(a)*r*.92+.25);g.add(cyl(.035,.045,.75,'#7a5a40',0,0,0,6),cyl(.2,.24,.06,'#c9b79c',0,0,0,10));
      const sp=new T.Sprite(new T.SpriteMaterial({transparent:true}));sp.scale.setScalar(.95);sp.position.y=1.12;g.add(sp);iconTex(w.ic).then(t=>{sp.material.map=t;sp.material.needsUpdate=true});g.userData={w,sp,bump:0,lab:null};s.add(g);return g});
    const fx=fox(.8);fx.position.set(1.0,0,1.25);fx.rotation.y=-.9;s.add(fx);const fall=m.snow&&!calm?falling('snow',260,10,6):ch===9||ch===10?falling('leaf',60,9,5):null;fall&&s.add(fall);
    const o=orbit({b,th:0,ph:1.2,dist:10.6,min:5,max:14,pmin:.4,pmax:1.42,target:new T.Vector3(0,.65,.3)});o.tap=e=>{const h=hit(o,e,items);if(h){h.userData.bump=1;onTap(h.userData.w)}};
    const go=new T.Vector3();
    return{b,o,items,frame(t,dt){o.place(calm?1:.1);items.forEach((g,i)=>{const u=g.userData;u.bump=Math.max(0,u.bump-dt*2);u.sp.position.y=1.12+(calm?0:Math.sin(t*1.6+i)*.04)+Math.sin(u.bump*3.14)*.35;const k=.95*(u.big?1.25:1);u.sp.scale.setScalar(u.sp.scale.x+(k-u.sp.scale.x)*.15)});if(!calm&&fall)fall.userData.step(dt,t);fx.userData.step(dt)},
      label(w,on){const g=items.find(g=>g.userData.w===w);if(!g)return;const u=g.userData;if(u.lab){g.remove(u.lab);u.lab=null}if(on){u.lab=label(w.fi);u.lab.position.y=1.85;g.add(u.lab)}},
      labels(on){words.forEach(w=>this.label(w,on))},mark(w,on){const g=items.find(g=>g.userData.w===w);if(g)g.userData.big=on},shake(w){const g=items.find(g=>g.userData.w===w);if(g)g.userData.bump=1},gone(w,v){const g=items.find(g=>g.userData.w===w);if(g)g.userData.sp.material.opacity=v?.35:1}}}

  /* ---------- case lab ---------- */
  function lab(onPlace){const b=base(),s=b.s;setSky(b,MONTHS[5]);b.hemi.intensity=.78;
    s.add(cyl(6.4,5.6,.6,'#8cc05a',0,-.6,0,30),cyl(5.6,2.4,1.8,'#8b7a66',0,-2.4,0,20));const sea=mesh(new T.CircleGeometry(60,64),'#3a8fc9',0,-1.6,0);sea.rotation.x=-Math.PI/2;s.add(sea);
    const at=(g,x,z,r=0)=>{g.position.set(x,0,z);g.rotation.y=r;s.add(g);return g};
    const wood='#a8794f';
    const sauna=at(grp(box(1.7,.06,1.5,wood,0,0,0),box(1.7,1.1,.08,'#8a5a3a',0,0,-.71),box(.08,1.1,1.5,'#8a5a3a',-.81,0,0),box(.08,1.1,1.5,'#8a5a3a',.81,0,0),box(.45,1.1,.08,'#8a5a3a',-.62,0,.71),box(.45,1.1,.08,'#8a5a3a',.62,0,.71),box(1.4,.3,.35,'#c79a6b',0,.06,-.45),cyl(.14,.16,.4,'#4b4b50',.5,.06,.1,8),box(.3,.05,1.7,'#3f322c',-.8,1.1,0),box(.3,.05,1.7,'#3f322c',.8,1.1,0),box(.1,.45,.1,'#6d4636',.55,1.1,-.4)),-3.4,-1.8,.35);
    const hs=at(grp(box(1.6,1,1.3,'#b8392c',0,0,0),box(1.8,.12,1.5,'#4a3b34',0,1,0),box(.3,.55,.04,'#fff',0,0,.66),box(.3,.3,.04,'#ffe7a3',-.5,.4,.66),box(.3,.3,.04,'#ffe7a3',.5,.4,.66)),.2,-3.6,0);
    const tb=at(grp(box(1.3,.08,.9,'#c79a6b',0,.62,0),...[[-.55,-.35],[.55,-.35],[-.55,.35],[.55,.35]].map(([x,z])=>box(.08,.62,.08,wood,x,0,z))),3.4,-1.9,-.3);
    const lakeS=new T.Shape();for(let i=0;i<=72;i++){const a=i/72*6.283,r=1.45+.18*Math.sin(a*3);i?lakeS.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*.8):lakeS.moveTo(r*1.25,0)}const lake=mesh(new T.ShapeGeometry(lakeS),'#2f86c4',0,.012,0,{shininess:60});lake.rotation.x=-Math.PI/2;const lakeG=at(grp(lake),-3.1,1.9);
    const hull=new T.Shape();hull.moveTo(-.85,.38);hull.quadraticCurveTo(-.6,0,0,0);hull.quadraticCurveTo(.6,0,.95,.45);hull.lineTo(-.85,.38);const hg=d=>{const g=new T.ExtrudeGeometry(hull,{depth:.05,bevelEnabled:false});g.translate(0,0,d);return g};
    const boat=at(grp(mesh(hg(-.36),'#e8e2d4'),mesh(hg(.31),'#e8e2d4'),box(1.25,.05,.66,wood,0,.04,0),box(.16,.05,.62,wood,-.35,.24,0),box(.06,.3,.66,'#c2183f',-.72,.1,0),box(.05,.24,.5,'#e8e2d4',.72,.17,0)),3.6,1.5,.5);
    const bx=at(grp(box(.95,.05,.95,'#c9a06a',0,0,0),box(.95,.45,.05,'#d8b27c',0,0,-.45),box(.95,.45,.05,'#d8b27c',0,0,.45),box(.05,.45,.95,'#cda670',-.45,0,0),box(.05,.45,.95,'#cda670',.45,0,0)),.1,-.9,.2);
    const br=at(grp(box(2,.08,.7,wood,0,.38,0),box(.5,.08,.7,wood,-1.15,.2,0),box(.5,.08,.7,wood,1.15,.2,0),box(.06,.7,.06,wood,-.9,.38,.32),box(.06,.7,.06,wood,.9,.38,.32),box(1.9,.05,.05,wood,0,1,.32),box(2.6,.02,1.2,'#2f86c4',0,.01,0)),.6,2.7,0);
    const rk=at(grp(mesh(SH.orb((x,y,z)=>{const q=.62*(1+.09*Math.sin(x*3+z*2)+.06*Math.sin(y*5+x*4));return[x*q*1.08,Math.max(-.3,y*q*.86),z*q]},36,26),'#9a9ea3',0,.25,0)),-.6+0,1.05+0,0);rk.position.set(-.9,0,.9);
    const PT={sauna:[[-3.3,.06,-1.6],[-2.75,0,-.2]],poyta:[[3.4,.7,-1.9],[2.3,0,-1.3]],vene:[[3.6,.1,1.5],[2.4,0,1.1]],katto:[[.2,1.12,-3.6],[1.7,0,-2.9]],laatikko:[[.1,.05,-.9],[1.0,0,-.5]],silta:[[.6,.46,2.7],[-1.05,0,3.1]],jarvi:[[-3.1,-.16,1.9],[-1.75,0,2.5]],kivi:[[-.9,.82,.9],[-.1,0,1.3]]};
    const OB={sauna,poyta:tb,vene:boat,katto:hs,laatikko:bx,silta:br,jarvi:lakeG,kivi:rk};const obs=Object.entries(OB).map(([k,g])=>{g.userData.id=k;return g});
    [[-5,-.2],[-4.9,.7],[5.1,0],[4.9,-3.1],[-2,-4.6],[2.5,-4.6],[-5,-2.9],[2.4,4.4],[-1.9,4.6]].forEach(([x,z],i)=>at(tree(i%3?'#3f8c46':'#7fbf5a',1+i%2*.35,i%3===0),x,z));
    const fx=fox(.85);s.add(fx);let mv=null;const v=k=>new T.Vector3(...k);
    const o=orbit({b,th:.1,ph:.86,dist:15,min:7,max:20,pmin:.3,pmax:1.35,target:new T.Vector3(0,.3,0)});o.tap=e=>{const h=hit(o,e,obs);if(h)onPlace&&onPlace(h.userData.id)};
    const ringM=new T.Mesh(new T.TorusGeometry(1,.045,10,64),new T.MeshBasicMaterial({color:'#c2183f'}));ringM.rotation.x=-Math.PI/2;ringM.visible=false;s.add(ringM);const labs={};
    return{b,o,frame(t,dt){o.place(calm?1:.1);if(mv){mv.t=Math.min(1,mv.t+dt/(calm?.05:mv.d));const k=mv.t,e=k<.5?2*k*k:1-((-2*k+2)**2)/2;fx.position.lerpVectors(mv.a,mv.b,e);fx.position.y+=Math.sin(k*Math.PI)*mv.h;if(k>=1){const r=mv.r;mv=null;r()}}fx.userData.step(dt,{stand:1})},
      put(id,w='in'){mv=null;const p=PT[id];fx.position.copy(v(p[w==='in'?0:1]));const q=v(p[w==='in'?1:0]);fx.rotation.y=-Math.atan2(q.z-fx.position.z,q.x-fx.position.x)},
      act(id,w){const p=PT[id].map(v),a=w==='to'?p[1]:p[0],e=w==='to'?p[0]:p[1];if(w==='in'){this.put(id);mv={a:p[0],b:p[0],t:0,d:.7,h:.18};return new Promise(r=>mv.r=r)}fx.position.copy(a);fx.rotation.y=-Math.atan2(e.z-a.z,e.x-a.x);return new Promise(r=>{mv={a,b:e,t:0,d:1.25,h:.75,r}})},
      focus(id){if(!id){o.target.set(0,.3,0);o.dist=15}else{const p=PT[id][0];o.target.set(p[0]*.8,.5,p[2]*.8);o.dist=8.5}},ring(id){ringM.visible=!!id;if(id){const p=PT[id][0];ringM.position.set(p[0],.05,p[2])}},
      names(on){for(const p of D.places){if(on&&!labs[p.id]){const l=label(p.name);const q=PT[p.id][0];l.position.set(q[0],q[1]+(p.id==='sauna'?1.6:1.05),q[2]);labs[p.id]=l;s.add(l)}if(labs[p.id])labs[p.id].visible=on}}}}

  let last=0,sdt=1/60,ema=16,cnt=0,qual=1,tried=0,wait=0,fin=0;const setQ=q=>{qual=q;R.setPixelRatio(PR0*q);size()};
  function loop(ms){raf=requestAnimationFrame(loop);const t=ms/1000,raw=t-last;last=t;if(!cur||!host||document.hidden||window.__still)return;const dt=Math.min(.05,raw);sdt+=(dt-sdt)*(Math.abs(dt-sdt)>.012?.6:.2);cur.frame(t,sdt);R.render(cur.b.s,cur.b.cam);
    /* if frames come slowly, ease the resolution down a step at a time, and stop when it no longer helps */
    if(raw>0&&raw<1.5){ema+=(Math.min(raw,.2)*1000-ema)*(raw>.1?.25:.05);if((cnt+=raw>.1?8:1)>110+wait&&ema>21&&!fin){cnt=0;if(PR0*qual*.84<1.24){fin=1;if(cur.low)cur.low();return}if(tried&&ema>tried*.93){if(cur.low&&cur.low()){tried=0;wait=60;return}wait=1e9;setQ(Math.min(1,qual/.84));return}tried=ema;setQ(qual*.84)}}}
  function size(){if(!host||!cur)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);const c=cur.b.cam;c.aspect=w/h;c.fov=cur.fov?cur.fov(w/h):w/h<.85?52:38;c.updateProjectionMatrix()}
  for(const[e,k]of[['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','up'],['pointerleave','up']])cv.addEventListener(e,x=>{if(!cur)return;if(e==='pointerdown')try{cv.setPointerCapture(x.pointerId)}catch(_){}if(e==='pointerleave')return;cur.o[k](x)});
  cv.addEventListener('wheel',e=>cur&&cur.o.wheel(e),{passive:false});cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';cv.setAttribute('role','img');cv.setAttribute('aria-label','3D scene. Drag to turn, tap things to choose them.');
  ro=new ResizeObserver(size);
  return{ok:true,cv,T,R,get stats(){return{ema,qual}},kit:{T,M,mesh,box,cyl,cone,ball,roof,tree,fox,label,base,setSky,falling,iconTex,calm,auV,auF},mount(el,sc){host=el;cur=sc;el.prepend(cv);ro.disconnect();ro.observe(el);size();cnt=-60;ema=16;tried=0;wait=0;if(!raf)raf=requestAnimationFrame(loop)},tick(t,dt){cur&&cur.frame(t,dt)},render(){if(cur){if(!window.__still)cur.frame(1,.016);size();R.render(cur.b.s,cur.b.cam)}},get hub(){return hubC||(hubC=mkHub())},hunt,lab,landmark,unmount(){cur=null}}
})();
