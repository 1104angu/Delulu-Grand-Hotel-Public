// The projection booth stays locked: a chain, a padlock and one lit keyhole.
// Looking through it plays a short film of whoever is looking, seen from behind.
import {t as __t, onLanguage} from '../locales/i18n.js';
export const HOLE=[.388,5.33,27.765],AFTER=3,STALL=9;
const FLOOR=4;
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
const css=`
#keyhole{position:fixed;inset:0;z-index:40;background:#020101;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}
#keyhole[hidden]{display:none}
/* The hole is drawn in a 1000 unit tall box: the film covers it from top to bottom. */
#keyhole video{position:absolute;top:11%;left:50%;height:82%;width:auto;transform:translateX(-51.5%);max-width:none}
#keyhole svg{position:absolute;inset:0;width:100%;height:100%}
#keyhole .dark{position:absolute;inset:0;background:#020101;opacity:1;transition:opacity .9s}
#keyhole.watching .dark{opacity:0}
#keyhole.done .dark{opacity:1;transition:none}
#keyhole p{position:absolute;left:0;right:0;top:46%;margin:0;text-align:center;color:#e9dcc6;font:clamp(18px,3.2vh,28px)/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.08em;opacity:0;transition:opacity .5s}
#keyhole p.on{opacity:1}
#keyhole small{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#b7a88d;font:14px system-ui,sans-serif;letter-spacing:.06em}
body.peeping #game>:not(#scene):not(#keyhole){visibility:hidden!important}
`;
export function createKeyhole({scene,camera,touch,T,base='./assets/tv/'}){
  const {Vector,Mesh,Group,Shader,Basic,Sphere,Cylinder,Box,Tube,Curve,Ray,Bounds}=T,doc=document;
  const style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('div');root.id='keyhole';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML='<video muted playsinline preload="none" disablepictureinpicture aria-hidden="true"></video><svg viewBox="-500 -500 1000 1000" aria-hidden="true"><defs><filter id="kh-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="kh-in" gradientUnits="userSpaceOnUse" cx="0" cy="-40" r="390"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></radialGradient></defs><rect x="-4000" y="-500" width="8000" height="1000" fill="url(#kh-in)"/><path fill="#020101" fill-rule="evenodd" filter="url(#kh-soft)" d="M-4000-900H4000V900H-4000ZM-104 28A214 214 0 1 1 104 28L172 392Q0 420-172 392Z"/></svg><div class="dark"></div><p role="status"></p><small></small>';
  doc.getElementById('game').append(root);
  const film=root.querySelector('video'),line=root.querySelector('p'),help=root.querySelector('small');
  film.muted=true;for(const [k,type] of [['mp4','video/mp4'],['webm','video/webm']]){const q=doc.createElement('source');q.src=base+'keyhole.'+k;q.type=type;film.append(q)}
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

  scene.add(bolt);

  const ray=new Ray(),pane=new Bounds(V(-.62,FLOOR,27.62),V(.62,6.45,27.86)),hit=V(0,0,0);
  let done=null,last=0,clock=0,ended=0,patched=false;
  function finish(){if(done){const f=done;done=null;f()}}
  // While the hole is open no key may reach the hotel behind it.
  function press(e){if(!done)return;if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|F\d)/.test(e.key)))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat||clock<.6)return;finish()}
  window.addEventListener('keydown',press,true);root.addEventListener('pointerdown',press);
  return {
    // The cinema arrives after the page, so keep asking until it is there.
    prepare(){if(patched)return;const m=scene.getObjectByName('thirdCinema__solid');if(!m)return;const {position,color}=m.geometry.attributes;dimDoor(position,color);patched=true;film.preload='auto'},
    show(on){bolt.visible=on},
    aimed(){ray.setFromCamera({x:0,y:0},camera);return !!ray.ray.intersectBox(pane,hit)},
    open(leave){
      done=leave;clock=last=ended=0;line.className='';line.textContent='';words();root.className='';root.hidden=false;doc.body.classList.add('peeping');
      try{film.currentTime=0}catch{}
      film.play()?.catch(()=>{if(done&&!ended)ended=Math.max(clock,.01)})
    },
    close(){done=null;film.pause();root.hidden=true;root.className='';doc.body.classList.remove('peeping')},
    draw(now){
      if(root.hidden)return;clock+=last?Math.min(.25,(now-last)/1e3):0;last=now;
      if(!ended){
        if(film.readyState>=2&&!film.paused&&!root.className)root.className='watching';
        // A film that never arrives must not trap anyone at the door.
        if(film.ended||film.error||clock>STALL&&film.currentTime<.1||clock>STALL*2)ended=clock
      }
      if(ended){root.className='done';if(clock>ended+.8&&!line.className){line.textContent=__t('gate.peep_end');line.className='on'}if(clock>ended+.8+AFTER)finish()}
    }
  }
}
