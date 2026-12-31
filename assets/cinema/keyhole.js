// The projection booth stays locked: a chain, a padlock and one lit keyhole.
// Looking through it shows the screening room from behind whoever is looking.
import {t as __t, onLanguage} from '../locales/i18n.js';
export const HOLE=[.388,5.33,27.765],TURN=5.9,CUT=7.1,END=10;
const FLOOR=4,smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// How the guest at the door stands at a given second: 0 bent to the hole, 1 upright.
export function posture(s){const up=smooth(4.1,5.7,s);return {up,turn:.95*smooth(TURN,CUT+.35,s),breath:Math.sin(s*1.9)*(1-.6*up)}}
// Warm light belonged to the room behind this door. Nobody is in there now.
export function dimDoor(position,color){
  let seams=0,trim=0;
  for(let i=0;i<position.count;i++){
    // Model space to hotel space: the hotel is the plan turned half way round.
    const x=Math.abs(position.getX(i)-28),y=position.getY(i)-3.2,z=-position.getZ(i)-4;
    if(x>.6||z<27.66||z>27.97||y>6.5)continue;
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
    if(r>.98&&g>.98&&b>.5){color.setXYZ(i,.03,.01,.008);seams++}
    else if(r>.98&&b<.25&&g>.6&&y<5.23){color.setXYZ(i,.36,.24,.08);trim++}
    else if(y<5.23&&z>27.79&&r<.7&&g<.2)color.setXYZ(i,r*.5,g*.55,b*.6);
  }
  color.needsUpdate=true;return {seams,trim}
}
// The cinema's index without the board behind the silver screen.
export function throughScreen(position,index){
  const board=i=>{const x=Math.abs(position.getX(i)-28),y=position.getY(i)-3.2,z=-position.getZ(i)-4;return z>25.4&&z<25.72&&x<2.75&&y>4.1&&y<7};
  const keep=[];for(let j=0;j<index.count;j+=3){const t=[index.getX(j),index.getX(j+1),index.getX(j+2)];if(!t.every(board))keep.push(...t)}
  return keep
}
const css=`
#keyhole{position:fixed;inset:0;z-index:40;background:none;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
#keyhole[hidden]{display:none}
#keyhole svg{position:absolute;inset:0;width:100%;height:100%}
#keyhole .dark{position:absolute;inset:0;background:#020101;opacity:1}
#keyhole p{position:absolute;left:0;right:0;top:46%;margin:0;text-align:center;color:#e9dcc6;font:clamp(18px,3.2vh,28px)/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.08em;opacity:0;transition:opacity .5s}
#keyhole p.on{opacity:1}
#keyhole small{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#b7a88d;font:14px system-ui,sans-serif;letter-spacing:.06em}
body.peeping #game>:not(#scene):not(#keyhole){visibility:hidden!important}
`;
export function createKeyhole({scene,renderer,camera,touch,T}){
  const {Vector,Mesh,Group,Shader,Basic,Sphere,Cylinder,Box,Tube,Curve,Geometry,Floats,Camera,Ray,Bounds}=T,doc=document;
  const style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('div');root.id='keyhole';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML='<svg viewBox="-500 -500 1000 1000" aria-hidden="true"><defs><filter id="kh-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="kh-in" gradientUnits="userSpaceOnUse" cx="0" cy="-40" r="390"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></radialGradient></defs><rect x="-4000" y="-500" width="8000" height="1000" fill="url(#kh-in)"/><path fill="#020101" fill-rule="evenodd" filter="url(#kh-soft)" d="M-4000-900H4000V900H-4000ZM-104 28A214 214 0 1 1 104 28L172 392Q0 420-172 392Z"/></svg><div class="dark"></div><p role="status"></p><small></small>';
  doc.getElementById('game').append(root);
  const dark=root.querySelector('.dark'),line=root.querySelector('p'),help=root.querySelector('small');
  const words=()=>{help.textContent=__t(touch?'gate.peep_leave_touch':'gate.peep_leave');root.setAttribute('aria-label',__t('gate.peep_button'));if(line.className)line.textContent=__t('gate.peep_end')};
  onLanguage(words);

  const paint=(r,g,b,metal=0)=>new Shader({uniforms:{ink:{value:new Vector(r,g,b)},metal:{value:metal}},side:2,
    vertexShader:'varying vec3 P;varying vec3 N;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform vec3 ink;uniform float metal;varying vec3 P;varying vec3 N;void main(){vec3 n=normalize(N),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;
      float a=max(0.,dot(n,normalize(vec3(.78,.42,-.46)))),b=max(0.,dot(n,normalize(vec3(-.86,.30,-.41)))),up=.5+.5*n.y;
      vec3 l=vec3(1.,.62,.36)*(a*.95+b*.6)+vec3(.20,.13,.12)*up+.07;
      float s=pow(max(0.,dot(n,normalize(normalize(vec3(.4,.75,-.55))+v))),mix(12.,46.,metal))*mix(.03,.75,metal);
      gl_FragColor=vec4(ink*l+vec3(1.,.8,.5)*s,1.);
      #include <colorspace_fragment>
    }`});
  const steel=paint(.30,.285,.27,1),brass=paint(.40,.27,.11,1),ink=paint(.01,.008,.006);
  const add=(to,geo,mat,x=0,y=0,z=0)=>{const m=new Mesh(geo,mat);m.position.set(x,y,z);to.add(m);return m};
  const V=(x,y,z)=>new Vector(x,y,z);

  // Chain, lock and keyhole on the auditorium side of the door.
  const bolt=new Group();bolt.name='booth.locked';
  const link=new Tube(new Curve([V(0,.034,0),V(.018,.02,0),V(.018,-.02,0),V(0,-.034,0),V(-.018,-.02,0),V(-.018,.02,0)],true),20,.0072,6,true);
  function chain(a,b,sag){
    const pts=[];for(let i=0;i<=80;i++){const u=i/80;pts.push(V(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-sag*4*u*(1-u),27.735))}
    const len=pts.slice(1).reduce((n,p,i)=>n+p.distanceTo(pts[i]),0),count=Math.round(len/.052);
    let j=0,run=0;
    for(let k=0;k<=count;k++){const want=len*k/count;while(j<79&&run+pts[j].distanceTo(pts[j+1])<want){run+=pts[j].distanceTo(pts[j+1]);j++}
      const d=pts[j+1].clone().sub(pts[j]),p=pts[j].clone().addScaledVector(d,(want-run)/d.length()),m=add(bolt,link,steel,p.x,p.y,p.z);
      m.rotation.set(0,0,Math.atan2(d.y,d.x)-Math.PI/2);if(k%2)m.rotateY(Math.PI/2)}
  }
  chain([.61,5.72],[-.61,4.94],.05);chain([.61,4.94],[-.61,5.72],.05);
  for(const x of[-.625,.625])for(const y of[4.94,5.72]){add(bolt,new Cylinder(.034,.034,.03,14),brass,x,y,27.735).rotation.x=Math.PI/2;add(bolt,new Sphere(.014,8,6),steel,x,y,27.716)}
  const lock=new Group();lock.position.set(0,5.17,27.69);bolt.add(lock);
  add(lock,new Box(.19,.155,.052),brass);add(lock,new Box(.142,.098,.056),paint(.30,.195,.075,1));add(lock,new Box(.2,.016,.058),steel,0,.066);add(lock,new Box(.2,.016,.058),steel,0,-.066);
  add(lock,new Tube(new Curve([V(-.058,.07,0),V(-.058,.135,0),V(-.034,.178,0),V(0,.192,0),V(.034,.178,0),V(.058,.135,0),V(.058,.07,0)]),28,.0125,8,false),steel);
  add(lock,new Cylinder(.015,.015,.006,12),ink,0,.004,-.028).rotation.x=Math.PI/2;add(lock,new Box(.011,.04,.006),ink,0,-.02,-.028);
  const [hx,hy,hz]=HOLE;
  add(bolt,new Cylinder(.043,.043,.012,24),brass,hx,hy,hz+.012).rotation.x=Math.PI/2;
  const lit=new Basic({color:0xffd79a,toneMapped:false});
  add(bolt,new Cylinder(.0125,.0125,.004,16),lit,hx,hy+.008,hz+.002).rotation.x=Math.PI/2;add(bolt,new Box(.011,.034,.004),lit,hx,hy-.012,hz+.002);

  // Whoever is at the door. Local +z faces the door, y=0 is the carpet.
  function loft(rings,seg=22){
    const p=[],ix=[];rings.forEach(([y,rx,rz,cz=0],k)=>{for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;p.push(Math.sin(a)*rx,y,cz+Math.cos(a)*rz);if(k){const u=(k-1)*seg+i,w=(k-1)*seg+(i+1)%seg;ix.push(u,w,u+seg,w,w+seg,u+seg)}}});
    const g=new Geometry();g.setAttribute('position',new Floats(p,3));g.setIndex(ix);g.computeVertexNormals();return g
  }
  const who=new Group();who.name='booth.guest';who.visible=false;
  const coat=paint(.0125,.0115,.0135),cloth=paint(.007,.007,.008),hair=paint(.0085,.0055,.0045),skin=paint(.15,.088,.062),shoe=paint(.006,.005,.005),grey=paint(.05,.05,.052,.3);
  for(const s of[-1,1]){add(who,loft([[.05,.046,.05],[.42,.054,.06],[.86,.066,.072]],14),cloth,s*.085,0,s*.015);add(who,new Sphere(1,14,8).scale(.052,.045,.125),shoe,s*.1,.045,.045+s*.03)}
  const back=new Group();back.position.y=.9;who.add(back);
  const skirt=add(who,loft([[.47,.232,.178,-.012],[.62,.218,.165],[.8,.196,.146],[.98,.182,.134]]),coat);
  add(back,loft([[-.04,.183,.136],[.1,.176,.124],[.24,.192,.13],[.36,.218,.134],[.43,.224,.126],[.48,.206,.112],[.525,.142,.094],[.56,.08,.075],[.605,.066,.066],[.606,.001,.001]]),coat);
  const arms=[];
  for(const s of[-1,1]){const a=new Group();a.position.set(s*.187,.44,0);back.add(a);add(a,new Sphere(.064,14,10),coat);add(a,loft([[-.29,.044,.048],[-.14,.052,.057],[0,.062,.064]],14),coat);
    const f=new Group();f.position.y=-.28;a.add(f);add(f,loft([[-.25,.038,.04],[-.1,.046,.048],[.02,.05,.054]],14),coat);add(f,new Sphere(1,12,8).scale(.034,.055,.028),skin,0,-.285,0);arms.push([a,f])}
  const cam8=new Group();cam8.position.set(0,-.35,.02);arms[0][1].add(cam8);add(cam8,new Box(.062,.085,.17),grey);add(cam8,new Cylinder(.026,.03,.05,14),ink,0,0,.105).rotation.x=Math.PI/2;add(cam8,new Box(.02,.05,.1),ink,.041,0,-.01);
  const head=new Group();head.position.set(0,.6,.012);back.add(head);
  add(head,loft([[-.03,.05,.052],[.07,.05,.05]],14),skin);add(head,new Sphere(1,24,18).scale(.078,.112,.09),skin,0,.14,.014);
  add(head,new Sphere(1,26,20).scale(.099,.1,.106),hair,0,.17,-.012);
  add(head,loft([[.035,.079,.062,-.036],[.08,.094,.08,-.03],[.17,.099,.1,-.014]]),hair);
  scene.add(bolt,who);

  const view=new Camera(21,1,.05,60),ray=new Ray(),pane=new Bounds(V(-.62,FLOOR,27.62),V(.62,6.45,27.86)),hit=V(0,0,0);
  const screens=[];let cinema=null,open=null,done=null,last=0,clock=0,patched=false,old=null;
  function stand(s){
    const {up,turn,breath}=posture(s),bend=.98*(1-up);
    who.position.set(HOLE[0]-.03*(1-up)-.05*up,FLOOR,27.02);
    back.rotation.set(bend+.012*breath,0,0);skirt.rotation.set(0,0,0);
    head.rotation.set(-.62*(1-up)+.01*breath,-turn,0,'YXZ');back.rotation.y=-.24*turn;
    arms[0][0].rotation.set(-bend*.92,0,-.09);arms[0][1].rotation.x=-.12;
    arms[1][0].rotation.set(-1.05*(1-up)-.06,0,.12*(1-up)+.07);arms[1][1].rotation.x=-.95*(1-up)-.1;
    view.position.set(-.35+.03*Math.sin(s*.7),5.5+.015*Math.sin(s*1.13),19.4);view.lookAt(.24,5.17,27.6);
  }
  function finish(){if(done){const f=done;done=null;f()}}
  function press(e){if(!done||clock<.6)return;if(e.type==='keydown'&&(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|F\d)/.test(e.key)))return;e.preventDefault();e.stopImmediatePropagation();finish()}
  window.addEventListener('keydown',press,true);root.addEventListener('pointerdown',press);
  return {
    // The cinema arrives after the page, so keep asking until it is there.
    prepare(){if(patched)return;const m=scene.getObjectByName('thirdCinema__solid');if(!m)return;const {position,color}=m.geometry.attributes;dimDoor(position,color);patched=true;cinema=m;scene.traverse(o=>{if(o.name==='thirdCinema__silver'||o.name==='silver.screen.velvet')screens.push(o)})},
    show(on){bolt.visible=on},
    aimed(){ray.setFromCamera({x:0,y:0},camera);return !!ray.ray.intersectBox(pane,hit)},
    open(leave){done=leave;clock=0;last=0;line.className='';line.textContent='';words();root.hidden=false;dark.style.opacity=1;doc.body.classList.add('peeping');who.visible=true;old=scene.fog&&[scene.fog.near,scene.fog.far]},
    close(){done=null;root.hidden=true;who.visible=false;doc.body.classList.remove('peeping');if(old)[scene.fog.near,scene.fog.far]=old},
    draw(now){
      if(root.hidden)return;clock+=last?Math.min(.05,(now-last)/1e3):0;last=now;
      if(clock<CUT){stand(clock);const c=renderer.domElement;view.aspect=c.width/Math.max(1,c.height);view.updateProjectionMatrix();dark.style.opacity=1-smooth(.15,1.1,clock);
        // From the seats, without the screen: the guest stands where the film should be.
        const seen=screens.map(o=>o.visible);screens.forEach(o=>{o.visible=false});open??=cinema?.geometry.index.clone();if(cinema&&!open.peep){const keep=throughScreen(cinema.geometry.attributes.position,cinema.geometry.index);open.array=cinema.geometry.index.array.slice(0,keep.length);open.array.set(keep);open.count=keep.length;open.peep=true}
        const whole=cinema?.geometry.index;if(cinema)cinema.geometry.index=open;renderer.render(scene,view);if(cinema)cinema.geometry.index=whole;screens.forEach((o,i)=>{o.visible=seen[i]})}
      else{dark.style.opacity=1;if(clock>CUT+.7&&!line.className){line.textContent=__t('gate.peep_end');line.className='on'}if(clock>END)finish()}
    },
    get second(){return clock},set second(v){clock=v}
  }
}
