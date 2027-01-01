// Behind the bar: the PRIVATE door opens once all five of Havana's tapes are found.
// Below is a cellar: the hotel's first register, his tape deck, and then the first guest on the stairs.
// Every mesh is named so its surface can be painted later without touching this file.
import {t as __t, onLanguage} from '../locales/i18n.js';
import {createTapeHand} from './tape-hand.js';
import {createDeckAudio} from './deck-audio.js?v=3';
export const SEEN='delulu-public.cellar.1',DOOR=[2,1.05,28];
export const ORDER=['laundry','brick','sea','night','roof'];
const TITLE=['tapes.laundry_title','tapes.brick_title','tapes.sea_title','tapes.night_title','tapes.roof_title'];
const TAPE=['cellar.tape_1','cellar.tape_2','cellar.tape_3','cellar.tape_4','cellar.tape_5'];
const VOICE=['cellar_tape_1','cellar_tape_2','cellar_tape_3','cellar_tape_4','cellar_tape_5'];
export function atDoor(level,area,p,look){
  if(level!==1||area!=='lounge')return false;
  const dx=DOOR[0]-p.x,dz=DOOR[2]-p.z,d=Math.hypot(dx,dz);
  return d<3.4&&Math.abs(dx)<1.9&&(dx*look.x+dz*look.z)/Math.max(d,.01)>.72
}
// What the player may do next: read the book, hear the tapes, or be found.
export function stage(read,heard,playing){
  if(playing)return 'tape';
  if(heard>=ORDER.length&&read)return 'found';
  if(heard>=ORDER.length)return 'book';
  return 'free'
}
// Seconds a line stays up when its recording is missing.
export const reading=text=>Math.max(5,text.length/(/[\u3000-\u9fff\uac00-\ud7af]/.test(text)?5.5:15));
// The handwriting is La Belle Aurore (SIL Open Font License).
const css=`
@font-face{font-family:"Cellar Hand";src:url(./assets/cellar/hand.woff2) format("woff2");font-display:block}
#cellar{position:fixed;inset:0;z-index:40;background:#000;touch-action:none;user-select:none;-webkit-user-select:none;transition:background-color .8s;cursor:grab}
#cellar.on{background:#0000}
#cellar.arriving{transition:none;cursor:default}
#cellar.arriving button{display:none}
#cellar.dark{background:#000;transition:background-color .5s}
#cellar[hidden]{display:none}
#cellar p{position:absolute;left:0;right:0;bottom:9%;margin:0;padding:0 9%;box-sizing:border-box;text-align:center;color:#f3e3c8;font:clamp(18px,3.4vh,30px)/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;text-shadow:0 2px 10px #000,0 0 3px #000;opacity:0;transition:opacity .4s;pointer-events:none}
#cellar p{text-wrap:balance;line-break:strict}
#cellar p.on{opacity:1}
#cellar small{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#cbb994;font:italic 15px Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;text-shadow:0 1px 6px #000;opacity:0;transition:opacity .6s;pointer-events:none}
#cellar small{padding:0 5%;text-wrap:balance}
#cellar small.on{opacity:1}
#cellar button{min-width:44px;min-height:44px;padding:0 14px;border:1px solid #cbb99466;border-radius:3px;background:#140e0ad9;color:#e9d9b8;font:14px Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;cursor:pointer}
#cellar>button{position:absolute;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top))}
#cellar button:is(:hover,:focus-visible){border-color:#f9d789;color:#fff8de}
#cellar nav{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);text-align:center;white-space:nowrap}
#cellar nav button{margin:0 2px;padding:0 6px;min-width:clamp(48px,7vh,62px);font-variant-numeric:tabular-nums}
#cellar nav button[data-heard]{background:#e2c18e;color:#392313;border-color:#f7d893}
#cellar nav button[data-heard]::after{content:' ✓';font-size:.83em}
#cellar nav button[data-heard]:hover{background:#ffe1a8}
#cellar nav .book-link{padding:0 18px}
#cellar nav:not([hidden])~small{bottom:calc(max(14px,env(safe-area-inset-bottom)) + 53px);color:#f0d5ae}
@media(max-height:430px){#cellar small{font-size:13px}#cellar nav{bottom:max(5px,env(safe-area-inset-bottom))}#cellar nav:not([hidden])~small{bottom:calc(max(5px,env(safe-area-inset-bottom)) + 47px)}}
#ending .roll-intro:has(.cellar-entry)>:not(.seal,.cellar-entry){display:none}
#ending .roll-intro:has(.cellar-entry) .seal{width:clamp(54px,10vh,104px)}
#ending .cellar-entry h4{margin:1.2vh 0 1.8vh}
#ending .cellar-entry h1{font-size:clamp(28px,7.8vh,88px);letter-spacing:.14em;padding-left:.14em;line-height:1.2}
#ending .cellar-entry h1:lang(en){font-style:italic;letter-spacing:.02em;padding:0}
#ending .cellar-entry .dates{margin:2.5vh auto 0;font-size:clamp(14px,2.65vh,28px);letter-spacing:.1em;color:#ffe2b5}
#ending .cellar-entry .dates span{white-space:nowrap;display:inline-block}
#ending .cellar-entry .dates span+span::before{content:'·';margin:0 .9em;color:var(--gold)}
#ending .cellar-entry .cellar-note{letter-spacing:.05em;font-size:clamp(12px,1.95vh,18px);margin:3.2vh auto 0;max-width:84%;line-height:1.45;text-wrap:balance;color:#c0cdc6}
body:has(#ending:not([hidden]) .cellar-entry) .ang-note{top:max(10px,env(safe-area-inset-top));bottom:auto;transform:translateY(calc(-100% - 30px))}
body:has(#ending:not([hidden]) .cellar-entry) .ang-note.show{transform:none}
body.below .ang-click{visibility:hidden}
#cellar.dark button,#cellar.found button{display:none}
body.below #game>:not(#scene):not(#cellar){visibility:hidden!important}
`;
const VIEW={book:[-.75,1.5,-1.08,0,-.92],deck:[.62,1.27,-.78,0,-.3],door:[0,0,0,Math.PI,.2]};
const START=[0,1.55,.9],BOUND=[-1.45,1.45,-.95,1.15];
// The room as data: what stands on what, what must stay inside what, and where a person may walk.
// tests/cellar-scene.py measures the built room against this, so a moved prop cannot drift unnoticed.
export const PLAN={
  unit:'metre',up:'+y',front:'-z is the hive wall, +z is the stairs',
  room:{x:[-2.6,2.6],y:[0,3.3],z:[-3,3.9]},
  walk:{x:[BOUND[0],BOUND[1]],z:[BOUND[2],BOUND[3]],eye:START[1],body:.2},
  landing:{y:1.19,z:[3.32,3.9],x:[-.6,.6]},
  // hard: child rests on top of parent (gap under 5 mm) and its centre lies over the parent.
  supports:[['crate-ledger','cellar-floor'],['crate-deck','cellar-floor'],['crate-west-1','cellar-floor'],['crate-west-3','cellar-floor'],['crate-east-1','cellar-floor'],['crate-east-2','cellar-floor'],['crate-east-3','cellar-floor'],['crate-stairs-1','cellar-floor'],['crate-stairs-2','cellar-floor'],['sack-0','cellar-floor'],['sack-1','cellar-floor'],['stairs-step-0','cellar-floor'],
    ['crate-west-2','crate-west-1'],['ledger-cover','crate-ledger'],['ledger-block','ledger-cover'],['ledger-pages','ledger-block'],['deck-body','crate-deck'],['rack-base','crate-deck']],
  // hard: the whole child lies within the parent's footprint.
  within:[['ledger-cover','crate-ledger'],['deck-body','crate-deck'],['rack-base','crate-deck'],['crate-west-2','crate-west-1']],
  // hard: solid props that may not pass through each other.
  solids:['crate-ledger','crate-deck','crate-west-1','crate-west-3','crate-east-1','crate-east-2','crate-east-3','crate-stairs-1','crate-stairs-2','sack-0','sack-1'],
  // soft: chosen for the picture, free to change.
  views:VIEW,start:START,guest:{x:.27,z:3.44,faces:'-z',lean:.1}
};
export function createCellar({player,world,game,tapes,camera,hotelScene,tileStep,touch,say,engine,face,vrm,storage=globalThis.localStorage}){
  const doc=document,style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('div');root.id='cellar';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML='<p role="status"></p><nav hidden></nav><small></small><button type="button"></button>';
  doc.getElementById('game').append(root);
  const line=root.querySelector('p'),help=root.querySelector('small'),exit=root.querySelector('button');
  const choices=root.querySelector('nav');
  const button=doc.createElement('button');button.type='button';button.className='ang-door';button.hidden=true;doc.getElementById('game').append(button);
  let open=false,clock=0,last=0,near=false,read=false,cur=-1,began=0,until=0,seated=false,found=-1,spoken=-1,quiet=0,step=0,turn=0;
  const heard=new Set,keys=new Set,look={x:0,z:0};
  const audio=createDeckAudio(say,tileStep);
  doc.addEventListener('visibilitychange',audio.visibility);
  let yaw=0,pitch=0,glide=null,drag=null,room=null,guest=null,arrival=null;
  let atDeck=false,footsteps=0;
  const state=()=>stage(read,heard.size,cur>=0);
  const tracks=ORDER.map((_,i)=>{
    const key=doc.createElement('button');key.type='button';key.textContent=String(i+1).padStart(2,'0');
    key.onclick=()=>hear(i);choices.append(key);return key
  });
  const bookLink=doc.createElement('button');
  bookLink.type='button';bookLink.className='book-link';bookLink.onclick=()=>act({action:'book'});choices.append(bookLink);
  function hidePrompt(){
    choices.hidden=true;help.className=''
  }
  function showPrompt(){
    const book=state()==='book';
    choices.hidden=!book&&!atDeck&&!read;
    bookLink.hidden=!book;
    bookLink.textContent=__t('cellar.book_first');
    choices.setAttribute('aria-label',book?bookLink.textContent:__t('tapes.tab'));
    tracks.forEach((key,i)=>{
      key.hidden=book;key.toggleAttribute('data-heard',heard.has(i));
      key.title=__t(TITLE[i]);key.setAttribute('aria-label',key.textContent+' · '+key.title);
      key.setAttribute('aria-pressed',String(heard.has(i)))
    });
    help.textContent=prompt();help.className='on'
  }
  function prompt(){
    const s=state();
    if(found>=0)return __t(touch?'cellar.turn_touch':'cellar.turn');
    const count=__t('cellar.heard',{count:heard.size});
    if(s==='book')return count;
    if(!atDeck&&!read)return __t(touch?'cellar.next_touch':'cellar.next');
    return count+'　·　'+__t(touch?'cellar.pick_touch':'cellar.pick')
  }
  function words(){
    if(!choices.hidden)showPrompt();else help.textContent=prompt();
    button.textContent=__t('cellar.button');exit.textContent=__t('cellar.leave');
    if(line.className)line.textContent=__t(cur>=0?TAPE[cur]:'cellar.line');
    room?.write()
  }
  onLanguage(words);words();

  // ---- the room ----
  function build(){
    const {Scene,Camera,Box,Plane,Cylinder,Hemi,Point,Standard,Mesh,Material,Texture,Space,renderer,Ray}=engine;
    const scene=new Scene(),cam=new Camera(60,1,.03,30),ray=new Ray(),unitBox=new Box(1,1,1),unitPlane=new Plane(1,1);
    const hex=new Cylinder(.5,.5,1,6),round=new Cylinder(.5,.5,1,36),mats=new Map,textures=[],targets=[];
    const vec=(x,y,z)=>cam.position.clone().set(x,y,z),pi=Math.PI;
    const mat=v=>{
      if(mats.has(v))return mats.get(v);
      const m=new Standard(typeof v==='string'?{color:v,roughness:.9,metalness:0}:{map:v,roughness:.85,metalness:0});
      m.toneMapped=false;m.side=2;mats.set(v,m);return m
    };
    function paint(w,h,draw){
      const c=doc.createElement('canvas');c.width=w;c.height=h;
      const map=new Texture(c);map.colorSpace=Space;textures.push(map);map.redraw=()=>{draw(c.getContext('2d'),w,h);map.needsUpdate=true};map.redraw();return map
    }
    function put(g,geo,name,x,y,z,w,h,d,v){
      const m=new Mesh(geo,mat(v));m.name=name;m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
    }
    const box=(g,name,x,y,z,w,h,d,v)=>put(g,unitBox,name,x,y,z,w,h,d,v);
    const sheet=(g,name,x,y,z,w,h,v)=>put(g,unitPlane,name,x,y,z,w,h,1,v);
    const disc=(g,name,x,y,z,w,d,v)=>{const m=put(g,round,name,x,y,z,w,d,w,v);m.rotation.x=pi/2;return m};
    function bevel(g,name,x,y,z,w,h,d,r,v){
      const geo=new Box(w,h,d,6,6,6),pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const p=vec(pos.getX(i),pos.getY(i),pos.getZ(i)),inner=p.clone();
        for(const [axis,size] of [['x',w],['y',h],['z',d]]){
          const a=p[axis]*2/size,b=size/2-r;
          inner[axis]=Math.min(1,Math.max(-1,a*2))*b;
          p[axis]=inner[axis]+Math.sign(a)*r*Math.max(0,Math.abs(a)*3-1)/2
        }
        p.sub(inner).normalize().multiplyScalar(r).add(inner);pos.setXYZ(i,p.x,p.y,p.z)
      }
      geo.computeVertexNormals();
      const m=new Mesh(geo,mat(v));m.name=name;m.position.set(x,y,z);g.add(m);return m
    }
    const group=(parent,name)=>{const g=new Scene();g.name=name;parent.add(g);return g};

    // Shell: stone floor, plaster walls, joists. 5.2 m wide, 6.9 m long, 3.3 m high.
    const stone='#4a4038',plaster='#5b4c3e',timber='#3a2a1f',pale='#6b5a49';
    sheet(scene,'cellar-floor',0,0,.45,5.2,6.9,stone).rotation.x=-pi/2;
    sheet(scene,'cellar-ceiling',0,3.3,.45,5.2,6.9,'#2a211b').rotation.x=pi/2;
    sheet(scene,'cellar-wall-honeycomb',0,1.65,-3,5.2,3.3,'#2b1d12');
    sheet(scene,'cellar-wall-stairs',0,1.65,3.9,5.2,3.3,plaster).rotation.y=pi;
    sheet(scene,'cellar-wall-west',-2.6,1.65,.45,6.9,3.3,plaster).rotation.y=pi/2;
    sheet(scene,'cellar-wall-east',2.6,1.65,.45,6.9,3.3,plaster).rotation.y=-pi/2;
    for(let i=0;i<5;i++)box(scene,'cellar-joist-'+i,0,3.2,-2.4+i*1.4,5.2,.2,.16,timber);
    // The hive wall. Cells are separate so a few can be lit or emptied later.
    const hive=group(scene,'honeycomb');
    for(let r=0;r<8;r++)for(let c=0;c<14;c++){
      const x=-2.325+c*.372+(r%2?.186:0),y=.28+r*.34;if(Math.abs(x)>2.38)continue;
      const full=(r*7+c*13)%5!==0,m=put(hive,hex,'honeycomb-cell-'+r+'-'+c,x,y,-2.97+(full?.05:.015),.4,full?.1:.03,.4,full?['#b8792b','#a86a22','#c58a35'][(r+c)%3]:'#22150c');
      m.rotation.x=pi/2;m.rotation.y=pi/6
    }
    // Stairs up to the door behind the bar.
    const stairs=group(scene,'stairs');
    for(let i=0;i<7;i++)box(stairs,'stairs-step-'+i,0,(i+1)*.085,1.64+i*.28+(3.9-1.5-i*.28)/2-.14,1.2,(i+1)*.17,3.9-1.5-i*.28,pale);
    for(const s of [-1,1]){box(stairs,'stairs-rail-'+(s<0?'west':'east'),s*.64,1.35,2.7,.06,.06,2.5,timber).rotation.x=-.545;box(stairs,'door-frame-'+(s<0?'west':'east'),s*.56,2.19,3.86,.12,2,.1,timber)}
    box(stairs,'door-frame-top',0,3.22,3.86,1.24,.12,.1,timber);
    const glow=new Mesh(unitPlane,new Material({color:'#ffe2ae',toneMapped:false}));glow.name='doorway-light';glow.scale.set(1,2,1);glow.position.set(0,2.19,3.885);glow.rotation.y=pi;stairs.add(glow);
    // Crates. The two in the middle are the tables.
    const crates=group(scene,'crates');
    const crate=(name,x,z,w,h,d,turn=0,y=0)=>{const m=box(crates,name,x,y+h/2,z,w,h,d,'#6a4a30');m.rotation.y=turn;return m};
    crate('crate-ledger',-.75,-1.75,1.05,.8,.85,.06);crate('crate-deck',.75,-1.78,1.25,.8,1.05,-.04);
    crate('crate-west-1',-2.1,-2.3,.8,.7,.8,.2);crate('crate-west-2',-2.1,-2.3,.56,.5,.56,.12,.7);crate('crate-west-3',-2.15,-1.1,.7,.55,.9,.05);
    crate('crate-east-1',2.1,-2.35,.8,.9,.8,-.15);crate('crate-east-2',2.12,-.6,.75,.6,.75,.3);crate('crate-east-3',2.1,.5,.6,.45,.6,-.2);
    crate('crate-stairs-1',-1.6,2.9,.9,.75,.9,.1);crate('crate-stairs-2',1.55,3.1,.8,1,.8,-.1);
    for(const [i,x,z] of [[0,-2.05,.25],[1,1.75,1.7]]){const s=put(crates,round,'sack-'+i,x,.311,z,.55,.56,.5,'#7a6a4e');s.rotation.z=.12}
    // One bulb.
    const cord=box(scene,'bulb-cord',0,2.95,-1.25,.012,.7,.012,'#1a1512');cord.material.side=0;
    const bulb=new Mesh(new engine.Cylinder(.045,.03,.1,16),new Material({color:'#ffd9a0',toneMapped:false}));bulb.name='bulb';bulb.position.set(0,2.56,-1.25);scene.add(bulb);
    const lamp=new Point(0xffc27a,11,11,1.6);lamp.position.set(0,2.45,-1.25);
    const fill=new Point(0xffd7a0,3.2,7,1.8);fill.position.set(0,2.6,3.4);
    scene.add(lamp,fill,new Hemi(0x6e5f50,0x1c140e,.75));

    // The register, open on its crate.
    const book=group(scene,'ledger');book.position.set(-.75,.8,-1.75);book.rotation.y=.16;
    box(book,'ledger-cover',0,.012,0,.66,.024,.44,'#4a2519');
    box(book,'ledger-block',0,.034,0,.62,.022,.41,'#d9c79f');
    const pages=paint(1240,820,(c,w,h)=>{
      c.fillStyle='#ebe9eb';c.fillRect(0,0,w,h);c.fillStyle='#d9c79f';c.fillRect(w/2-3,0,6,h);
      c.strokeStyle='#80555088';c.lineWidth=2;for(let y=156;y<h-40;y+=92){c.beginPath();c.moveTo(50,y);c.lineTo(w/2-40,y);c.moveTo(w/2+40,y);c.lineTo(w-50,y);c.stroke()}
      c.fillStyle='#2b1914';c.textBaseline='alphabetic';
      c.font='38px Georgia,"Noto Serif TC",PMingLiU,serif';c.textAlign='center';c.fillText(__t('cellar.book_title'),w/4,113,w/2-90);
      c.textAlign='left';c.font='54px Georgia,serif';c.fillText('00',72,232);
      // Just an initial. The first guest's full signature belongs in the credits.
      c.fillStyle='#674732';c.font='110px "Cellar Hand","Segoe Script","Brush Script MT",cursive';c.fillText('H.',190,238);
      c.fillStyle='#281711';c.font='bold 62px Georgia,"Noto Serif TC",PMingLiU,serif';
      c.fillText(__t('cellar.book_in'),w/2+62,230,w/2-110);c.fillText(__t('cellar.book_out'),w/2+62,414,w/2-110)
    });
    const leaf=sheet(book,'ledger-pages',0,.0465,0,.6,.397,pages);leaf.rotation.x=-pi/2;
    const pen=box(book,'ledger-pen',.42,.012,.06,.014,.014,.15,'#15110f');pen.rotation.y=.3;
    for(const m of [leaf,book.children[0],book.children[1]]){m.userData.action='book';targets.push(m)}
    doc.fonts?.load?.('110px "Cellar Hand"').then(()=>pages.redraw()).catch(()=>{});

    // Havana's tape deck, as it stood in the room upstairs. Origin: front lower edge.
    const unit=group(scene,'rojo');unit.position.set(.58,.793,-1.86);unit.rotation.y=-.04;
    const honey='#d4ab6d',ebony='#201c1a',metal='#363431',bronze='#875632',grain='#7b4329';
    const body=bevel(unit,'deck-body',.107,.185,-.18,.716,.356,.268,.016,grain);
    const rail=(n,x,y,w,h)=>box(unit,'deck-face-'+n,x,y,-.023,w,h,.056,metal);
    rail('low',.107,.049,.716,.084);rail('top',.107,.34,.716,.046);rail('left',-.205,.204,.092,.226);rail('right',.312,.204,.306,.226);
    [[.107,.353,.712,.017],[.107,.017,.712,.017],[-.242,.185,.017,.337],[.456,.185,.017,.337]].forEach(([x,y,w,h],i)=>box(unit,'deck-trim-'+i,x,y,.008,w,h,.014,grain));
    box(unit,'deck-well',0,.204,-.044,.32,.226,.008,'#100f11');
    for(const x of [-.05923,.05923]){disc(unit,'deck-spindle',x,.194,-.032,.043,.012,metal);disc(unit,'deck-spindle-cap',x,.194,-.024,.023,.012,honey)}
    box(unit,'deck-speaker-frame',.305,.212,.009,.264,.247,.009,bronze);
    sheet(unit,'deck-speaker',.305,.212,.015,.254,.237,'#94744f');
    sheet(unit,'deck-meter',.255,.058,.009,.129,.052,'#fbe0a2');
    [.355,.411,-.2].forEach((x,i)=>{disc(unit,'deck-knob-'+i,x,.061+(x<0?.173:0),.015,.048,.024,ebony);disc(unit,'deck-knob-cap-'+i,x,.061+(x<0?.173:0),.029,.039,.008,honey)});
    const pilot=disc(unit,'deck-pilot',-.2,.155,.011,.016,.009,'#5a2a12');
    const lit=new Material({color:'#ff7a2a',toneMapped:false}),dim=pilot.material;
    for(let i=0;i<6;i++)bevel(unit,'deck-key-'+i,-.127+.051*i,.057,.021,.045,.042,.052,.004,i===0?'#a33b28':'#e1cc9f');
    const door=group(unit,'cassette-door');door.position.set(0,.099,-.008);
    for(const s of [-1,1])box(door,'cassette-door-side',s*.134,.091,.008,.014,.18,.05,bronze);
    box(door,'cassette-door-sill',0,.009,.008,.262,.018,.052,ebony);box(door,'cassette-door-lip',0,.024,.035,.274,.046,.009,'#654128');
    const rackX=.326;
    bevel(unit,'rack-base',rackX,.0225,.244,.269,.031,.217,.006,grain);
    const dock=i=>[rackX,.105+i*.008,.326-.041*i];
    for(let i=0;i<5;i++){const [x,,z]=dock(i);box(unit,'rack-slot-'+i,x,.025+i*.004,z,.25,.01+i*.008,.037,ebony)}
    for(const s of [-1,1])bevel(unit,'rack-side',rackX+s*.13,.049,.244,.012,.075,.214,.004,grain);
    const reels=[];
    const cassettes=ORDER.map((id,i)=>{
      const g=group(unit,'cassette-'+id);g.position.set(...dock(i));
      const shell=bevel(g,'cassette-shell-'+id,0,0,0,.234,.148,.023,.005,'#282527');
      let map=null;const canvas=face(id,()=>{if(map)map.needsUpdate=true});map=new Texture(canvas);map.colorSpace=Space;map.needsUpdate=true;textures.push(map);
      const label=sheet(g,'cassette-label-'+id,0,0,.0118,.228,.146,map);
      const hubs=[-1,1].map(s=>{const h=disc(g,'cassette-hub-'+id,s*133*.228/512,-2*.146/328,.0122,.03,.002,'#efdfb4');return h});
      for(const m of [shell,label]){m.userData.action='tape';m.userData.tape=i;targets.push(m)}
      reels.push(hubs);return g
    });
    const hand=createTapeHand({Scene,Mesh,Plane,round,mat,honey,vec,unit,door,cassettes,dock});
    body.userData.action='deck';targets.push(body);
    unit.traverse(o=>{if(o.isMesh&&!o.userData.action){o.userData.action='deck';targets.push(o)}});

    // Reuse the original colours until the corresponding painted surface is ready.
    // A colour may be shared by unrelated parts (e.g. the trim and the case).
    const images=new Map(),maps=new Map(),mirror=1002; // THREE.MirroredRepeatWrapping
    function loadMap(file,u,v,angle,top){
      // UV variants share one decode and one Three.js texture source.
      if(!images.has(file))images.set(file,new Promise(resolve=>{
        const img=new Image();
        img.onload=()=>resolve(new Texture(img));
        img.onerror=()=>resolve(null);
        img.src=new URL('./textures/'+file+'.webp',import.meta.url).href
      }));
      const id=[file,u,v,angle,top].join(':');
      if(!maps.has(id))maps.set(id,images.get(file).then(source=>{
        if(!source)return null;
        const map=source.clone();
        map.colorSpace=Space;map.anisotropy=4;
        map.center.set(.5,top?1:.5);map.rotation=angle;map.repeat.set(u,v);
        if(Math.abs(u)>1)map.wrapS=mirror;
        if(Math.abs(v)>1&&!top)map.wrapT=mirror;
        map.needsUpdate=true;textures.push(map);
        return map
      }));
      return maps.get(id)
    }
    function surface(base,file,{tint=0xffffff,rough=.88,metal=0,bump=0,glow=0,u=1,v=1,angle=0,top=false}={}){
      const key=[base.id,file,u,v,angle,top,tint,rough,metal,bump,glow].join(':');
      if(mats.has(key))return mats.get(key);
      const m=base.clone();
      mats.set(key,m);
      loadMap(file,u,v,angle,top).then(map=>{
        if(!map)return;
        m.map=map;m.color.set(tint);m.roughness=rough;m.metalness=metal;
        if(bump){m.bumpMap=map;m.bumpScale=bump}
        if(glow){m.emissiveMap=map;m.emissive.set(0xffbc6b);m.emissiveIntensity=glow}
        m.toneMapped=false;m.needsUpdate=true
      });
      return m
    }
    // Use the built-in face groups, leaving shared geometry, UVs and pick targets intact.
    const lid=(sides,upper)=>[sides,sides,upper,sides,sides,sides];
    function finish(o){
      const n=o.name,base=o.material,coat=(file,opts)=>surface(base,file,opts);
      const wood={rough:.52},alloy={rough:.42,metal:.28};
      if(n==='cellar-floor')return coat('flags',{bump:.016,rough:.81});
      if(n==='cellar-ceiling')return coat('ceiling',{u:2.5,v:2.7,bump:.007});
      if(n==='cellar-wall-honeycomb')return coat('wax',{u:3,v:2,tint:0x947873});
      if(n.startsWith('cellar-wall-')){
        const side=n.slice('cellar-wall-'.length);
        return coat(side==='west'?'limewash':'limewash-'+side,{bump:.017})
      }
      if(n.startsWith('cellar-joist-'))return coat('varnish',{u:3,v:.25,rough:.78});
      if(n.startsWith('honeycomb-cell-')){
        // A cylinder's cap starts at three o'clock. Orient the painted wax lip to the six corners.
        const [row,col]=n.split('-').slice(-2).map(Number),empty=base===mats.get('#22150c');
        const variant=(row*11+col*7+row*col)%6;
        const rim=coat('wax',{u:3,v:.3,tint:0xc28d63});
        const seal=(row+col*3+row*col)%5<2?'honey':'amber';
        const cap=coat(empty?'hollow':seal,{
          angle:pi/6+variant*pi/3,u:1.087,v:1.087,rough:empty ? .92 : .55,bump:.003,
          glow:empty?0:.017,tint:empty?0xb3a5a0:[0xa79b91,0x998a7f,0xc0b3a7][(row+col)%3]
        });
        return [rim,cap,rim]
      }
      if(n.startsWith('stairs-step-')){
        // Keep the pale lip the same width on every tread, including the deep landing.
        return lid(coat('step',{top:true,v:o.scale.y/.46,tint:0x8f8687,bump:.005}),
                   coat('step',{top:true,v:o.scale.z/.55,bump:.007}))
      }
      if(n.startsWith('stairs-rail-'))return lid(coat('varnish',{...wood,u:2,v:.2}),
                                              coat('varnish',{...wood,u:2,v:.2,angle:pi/2}));
      if(n.startsWith('door-frame-'))return coat('varnish',{...wood,angle:n.endsWith('top')?0:pi/2,v:.25});
      if(n.startsWith('crate-')){
        // Contact shading on the two work surfaces comes from the measured support footprints.
        const top=n==='crate-ledger'?'lid-ledger':n==='crate-deck'?'lid-deck':'lid';
        const side=n.endsWith('-2')?'lid':'crate';
        return lid(coat(side,{u:n.startsWith('crate-east')?-1:1,bump:.006}),coat(top,{bump:.004}))
      }
      if(n.startsWith('sack-')){
        const end=coat('burlap',{u:4,v:4,bump:.002});
        return [coat('burlap',{u:12,v:4,bump:.002}),end,end]
      }
      if(n==='ledger-cover')return coat('oxblood',{rough:.65});
      if(n==='ledger-block')return coat('leaves');
      if(n==='ledger-pen')return coat('pen',{angle:pi/2,rough:.34});
      if(n==='deck-body'||n.startsWith('deck-trim-')||n==='rack-base'||n==='rack-side')
        return coat('walnut',{...wood,angle:o.scale.y>o.scale.x?pi/2:0});
      if(n.startsWith('deck-face-')||n==='deck-well')
        return coat('steel',{rough:.58,metal:.18,tint:n==='deck-well'?0x766e74:0xffffff});
      if(n==='deck-speaker')return coat('grille',{u:2,v:2,bump:.0007});
      if(n==='deck-meter')return coat('meter');
      if(n==='deck-speaker-frame'||n==='cassette-door-side')return coat('bronze',alloy);
      if(n==='deck-spindle-cap'||n.startsWith('deck-knob-cap-'))return coat('brass',alloy);
      if(n==='deck-spindle'||n.startsWith('deck-knob-'))return coat('bakelite',{rough:.37});
      if(n.startsWith('deck-key-'))return coat(n==='deck-key-0'?'record':'ivory',{rough:.48});
      if(n==='cassette-door-sill'||n==='cassette-door-lip'||n.startsWith('rack-slot-'))
        return coat('varnish',wood);
      if(n.startsWith('cassette-shell-'))return coat('shell',{rough:.54});
    }
    scene.traverse(o=>{
      if(!o.isMesh)return;
      const material=finish(o);
      if(material)o.material=material
    });

    // The first guest. He is borrowed from upstairs and handed back afterwards.
    const shadow=new Material({color:'#0a0706',toneMapped:false});
    // Where he stands: a soft dark patch so his soles read as touching the stone.
    const under=new Mesh(round,new Material({color:'#0a0706',toneMapped:false,transparent:true,opacity:.6,depthWrite:false}));under.name='stairs-contact-shadow';under.scale.set(.62,.004,.4);under.position.set(.27,1.194,3.46);under.visible=false;scene.add(under);
    function bring(){
      const v=vrm?.(),g=v?.scene;if(!g||guest)return;
      const kept={parent:g.parent,position:g.position.clone(),rotation:g.rotation.clone(),visible:g.visible,mats:[],bones:[]};
      g.traverse(o=>{if(o.isMesh){kept.mats.push([o,o.material,o.frustumCulled]);o.material=shadow;o.frustumCulled=false}});
      const h=v.humanoid;
      if(h?.getNormalizedBoneNode){
        for(const n of Object.values(h.humanBones||{})){const b=n?.node&&h.getNormalizedBoneNode(Object.keys(h.humanBones).find(k=>h.humanBones[k]===n));if(b)kept.bones.push([b,b.quaternion.clone(),b.position.clone()])}
        try{
          h.resetNormalizedPose();
          const set=(name,x,y,z)=>{const b=h.getNormalizedBoneNode(name);b&&b.rotation.set(x,y,z)};
          // Lean the jacket against the inside front edge of the west jamb (x = -.5, z = 3.81).
          // Move only the normalized rig. send() restores the hotel's pose and transform.
          const hips=h.getNormalizedBoneNode('hips');
          if(hips){hips.position.x+=.600095;hips.position.z-=.23917}
          set('hips',0,0,-.1);set('spine',.044,.145,-.226);
          set('neck',.16,-.15,.122);set('head',.13,.05,.339);
          // Fold the arms across the chest.
          set('leftUpperArm',-.73,0,-1.6);set('leftLowerArm',0,-1.31,-1.125);set('leftHand',-.14,-.28,-.87);
          set('rightUpperArm',-.69,0,1.337);set('rightLowerArm',0,1.88,1.12);set('rightHand',-.22,.69,.55);
          // Weight on the right sole, left toe resting across it.
          set('leftUpperLeg',-.29,0,-.175);set('leftLowerLeg',.299,0,-.37);set('leftFoot',.88,-.24,.623);
          set('rightUpperLeg',-.03,0,-.127);set('rightLowerLeg',.068,0,.045);set('rightFoot',-.038,.135,.07);
          v.update(0)
        }catch(err){console.warn('Cellar pose',err)}
      }
      scene.add(g);g.visible=true;g.position.set(.27,0,3.44);g.rotation.set(0,Math.PI,.1);g.updateMatrixWorld(true);
      // Stand him on the landing by his soles: measure the posed mesh itself, not the bones.
      let low=Infinity;const at=vec(0,0,0);
      g.traverse(o=>{
        if(!o.isMesh)return;const n=o.geometry.attributes.position.count;
        if(o.isSkinnedMesh)o.skeleton.update();
        for(let i=0;i<n;i+=3){
          if(o.getVertexPosition)o.getVertexPosition(i,at);else at.fromBufferAttribute(o.geometry.attributes.position,i);
          const y=at.applyMatrix4(o.matrixWorld).y;if(y<low)low=y
        }
      });
      if(isFinite(low)){g.position.y+=1.19-low;g.updateMatrixWorld(true)}
      under.visible=true;
      guest={v,g,kept}
    }
    function send(){
      if(!guest)return;const {v,g,kept}=guest;guest=null;
      for(const [o,m,c] of kept.mats){o.material=m;o.frustumCulled=c}
      for(const [b,q,p] of kept.bones){b.quaternion.copy(q);b.position.copy(p)}
      kept.parent?.add(g);g.position.copy(kept.position);g.rotation.copy(kept.rotation);g.visible=kept.visible;
      try{v.update(0)}catch{}g.updateMatrixWorld(true);under.visible=false
    }
    // Debug only: the floor a person can stand on.
    const zone=new Mesh(unitPlane,new Material({color:'#35d07f',toneMapped:false,transparent:true,opacity:.45,depthWrite:false}));zone.name='debug-walk-area';zone.rotation.x=-pi/2;zone.scale.set(BOUND[1]-BOUND[0],BOUND[3]-BOUND[2],1);zone.position.set((BOUND[0]+BOUND[1])/2,.02,(BOUND[2]+BOUND[3])/2);zone.visible=false;scene.add(zone);
    const was=renderer.autoClear;
    return {
      scene,cam,cassettes,reels,dock,hand,bring,send,
      write(){pages.redraw()},
      pilot(on){pilot.material=on?lit:dim},
      pick(x,y){
        const r=renderer.domElement.getBoundingClientRect();
        ray.setFromCamera({x:(x-r.left)*2/r.width-1,y:1-(y-r.top)*2/r.height},cam);
        const hit=ray.intersectObjects(targets,false)[0];return hit?hit.object.userData:null
      },
      show(){
        const c=renderer.domElement,ratio=c.clientWidth/Math.max(1,c.clientHeight);
        if(cam.aspect!==ratio){cam.aspect=ratio;if(!cam.userData.fixed)cam.fov=ratio<1.2?78:60;cam.updateProjectionMatrix()}
        renderer.autoClear=true;renderer.render(scene,cam)
      },
      rest(){renderer.autoClear=was},
      // Every named part as it actually stands: world box, and for boxes their footprint.
      measure(){
        scene.updateMatrixWorld(true);const out={},p=vec(0,0,0);
        scene.traverse(o=>{
          if(!o.isMesh||!o.name)return;
          o.geometry.boundingBox||o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
          for(let i=0;i<8;i++){p.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(o.matrixWorld);[p.x,p.y,p.z].forEach((v,k)=>{lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)})}
          const e=o.matrixWorld.elements,c=p.setFromMatrixPosition(o.matrixWorld);
          // Footprint: centre, half extents along the part's own x and z, and its turn about y.
          const foot={x:c.x,z:c.z,hx:Math.hypot(e[0],e[2])*(b.max.x-b.min.x)/2,hz:Math.hypot(e[8],e[10])*(b.max.z-b.min.z)/2,turn:Math.atan2(-e[2],e[0])};
          (out[o.name]??=[]).push({lo,hi,foot})
        });
        return out
      },
      wire(on){for(const m of mats.values())m.wireframe=!!on},
      lens(fov,far){cam.fov=fov;cam.far=far||30;cam.updateProjectionMatrix();cam.userData.fixed=fov!==60},
      area(on){zone.visible=!!on}
    }
  }

  const playing=()=>player.locked&&!open&&!game.busy&&!game.watch?.over;
  function aimed(area){
    const e=camera.matrixWorld.elements;look.x=-e[8];look.z=-e[10];
    return atDoor(world.level,area,player.position,look)
  }
  const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
  const APPROACH=.6,WALK_DOWN=3.3;
  function approach(){
    // The handle on the lounge side of PRIVATE, relative to the door centre.
    // Keep the hotel camera intact so a quick exit restores the player's view.
    const cam=camera.clone(false),eye=cam.position.clone(),end=eye.clone();
    const dx=DOOR[0]-eye.x,dz=DOOR[2]-eye.z;
    const push=Math.min(.42,Math.max(0,dz-.65))/Math.max(.01,Math.hypot(dx,dz));
    end.x+=dx*push;end.z+=dz*push;
    const from=cam.quaternion.clone();
    cam.position.copy(end);
    cam.lookAt(DOOR[0]-.52,world.floorAt(DOOR[0],DOOR[2])+1.15,DOOR[2]-.094);
    const to=from.clone().rotateTowards(cam.quaternion,.54);
    return u=>{
      if(cam.aspect!==camera.aspect){cam.aspect=camera.aspect;cam.updateProjectionMatrix()}
      cam.position.lerpVectors(eye,end,u);cam.quaternion.slerpQuaternions(from,to,u);
      engine.renderer.render(hotelScene,cam)
    }
  }
  function stairs(t){
    // Cruise between the landings, easing a little at either end.
    const u=Math.min(1,Math.max(0,t/WALK_DOWN)),r=.12;
    const travel=(u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r);
    const z=3.46+(START[2]-3.46)*travel;
    // Cross each 17 cm riser midway between two 28 cm treads.
    const stride=Math.max(0,Math.min(7,(PLAN.landing.z[0]-z)/.28));
    const a=stride*Math.PI,drop=stride-.64*Math.sin(2*a)/(2*Math.PI);
    const x=.014*Math.sin(a)*ease(stride)*ease(7-stride);
    const y=START[1]+PLAN.landing.y*(1-drop/7);
    const tilt=-.08-.84*(1-ease((u-.03)/.92));
    return {x,y,z,tilt,foot:Math.floor(stride+.24)}
  }
  function land(){
    if(!arrival)return;
    arrival=null;root.className='on';root.style.backgroundColor='';
    room.cam.position.set(...START);yaw=0;pitch=-.08;
    // They went upstairs during the final silence. Let them see the page again.
    if(state()==='found')examineBook()
  }
  function descend(dt){
    arrival.time+=dt;
    const t=arrival.time-(arrival.push?APPROACH:0);
    if(t<0){
      const u=arrival.time/APPROACH;
      root.style.backgroundColor='rgba(0,0,0,'+ease((u-.35)/.63)+')';
      arrival.push(ease(u));return
    }
    if(t>=(arrival.reduced ? .45 : WALK_DOWN)){land();return}
    root.style.backgroundColor='rgba(0,0,0,'+(1-ease(t/.45))+')';
    if(!arrival.reduced){
      const p=stairs(t);
      room.cam.position.set(p.x,p.y,p.z);pitch=p.tilt;
      if(p.foot>arrival.foot){arrival.foot=p.foot;audio.footfall(p.foot)}
    }
    room.cam.rotation.set(pitch,yaw,0,'YXZ');room.show()
  }
  function go(to,seconds=.8){
    const c=room.cam.position;let d=to[3]-yaw;d-=Math.round(d/(2*Math.PI))*2*Math.PI;
    glide={from:[c.x,c.y,c.z,yaw,pitch],to:[to[0],to[1],to[2],yaw+d,to[4]],start:clock,seconds}
  }
  function enter(){
    if(open||!near||!tapes.complete||!playing())return;
    try{room??=build()}catch(err){console.error('Cellar unavailable',err);return}
    // Going upstairs pauses the investigation. A completed ending can be replayed.
    if(found>=0){read=false;heard.clear()}
    open=true;clock=last=quiet=footsteps=0;seated=false;cur=found=spoken=-1;keys.clear();glide=drag=null;button.hidden=true;
    atDeck=read||heard.size>0;
    room.cam.position.set(...START);yaw=0;pitch=-.08;room.hand.reset();room.pilot(false);
    audio.open();
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    arrival={time:0,foot:0,reduced,push:!reduced&&hotelScene?approach():null};
    game.anguPause();line.className='';line.textContent='';hidePrompt();root.className=arrival.push?'on arriving':'arriving';root.style.cursor='';root.hidden=false;doc.body.classList.add('below')
  }
  function close(){
    land();hidePrompt();audio.close();turn++;
    open=false;room.hand.reset();room.send();room.rest();root.hidden=true;root.className='';doc.body.classList.remove('below');keys.clear()
  }
  function leave(){
    if(!open||found>=0)return;
    close();game.anguResume()
  }
  function finish(){
    close();
    try{storage.setItem(SEEN,'1')}catch{}
    game.cellarRoll();
    // Confirm the signature before the long roll, even if the player skips it.
    const ending=doc.getElementById('ending'),intro=ending?.querySelector('.roll-intro');
    if(!intro)return;
    const entry=doc.createElement('div'),remaining=30-game.book.recorded.size;
    entry.className='cellar-entry';
    entry.innerHTML='<h4></h4><h1></h1><p class="dates"><span></span><span></span></p><p class="cellar-note"></p>';
    function translate(){
      entry.querySelector('h4').textContent='00　·　'+__t('cellar.credit_head');
      entry.querySelector('h1').textContent=__t('cellar.credit_name');
      entry.querySelector('.dates span').textContent=__t('cellar.credit_place');
      entry.querySelector('.dates span+span').textContent=__t('cellar.credit_note');
      entry.querySelector('.cellar-note').textContent=__t('cellar.chapter')+(remaining>0?'　·　'+__t('cellar.resume',{count:remaining}):'')
    }
    translate();intro.append(entry);
    const unsubscribe=onLanguage(translate);
    // Restore the original hotel title on every exit, including skip and replay.
    const cleanup=new MutationObserver(()=>{
      if(ending.hidden||ending.dataset.mode!=='roll'){entry.remove();unsubscribe();cleanup.disconnect()}
    });
    cleanup.observe(ending,{attributes:true,attributeFilter:['hidden','data-mode']})
  }
  function hear(i){
    if(!open||found>=0||cur>=0||!ORDER[i])return;
    land();
    audio.move('insert',VOICE[i]);
    cur=i;began=clock;step=0;seated=false;atDeck=true;hidePrompt();go(VIEW.deck,.7)
  }
  function examineBook(){
    read=true;atDeck=false;hidePrompt();go(VIEW.book,.8);
    // When the book is the final clue, give the blank departure line five quiet seconds.
    quiet=clock+(state()==='found' ? 5.2 : 1.5)
  }
  function act(hit){
    if(!open||!hit||found>=0)return;
    land();
    if(hit.action==='tape')hear(hit.tape);
    else if(hit.action==='book')examineBook();
    else if(hit.action==='deck'){atDeck=true;hidePrompt();go(VIEW.deck,.7);quiet=clock+.7}
  }
  window.addEventListener('keydown',e=>{
    if(!open){
      if(e.code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&near&&tapes.complete&&playing()){e.preventDefault();e.stopImmediatePropagation();enter()}
      return
    }
    if(e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|F\d)/.test(e.key))return;
    if((e.code==='Space'||e.code==='Enter')&&root.contains(e.target)&&e.target.tagName==='BUTTON')return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.code==='Escape'){leave();return}
    if(e.repeat||found>=0)return;
    if(arrival&&/^(Space|Enter|KeyE)$/.test(e.code)){land();return}
    if(/^(Digit|Numpad)[1-5]$/.test(e.code)){hear(+e.code.slice(-1)-1);return}
    if(/^(Key[WASD]|Arrow)/.test(e.code)){land();keys.add(e.code);glide=null}
  },true);
  window.addEventListener('keyup',e=>{keys.delete(e.code)},true);
  window.addEventListener('blur',()=>keys.clear());
  root.addEventListener('pointerdown',e=>{
    if(!open||e.target===exit||choices.contains(e.target)||e.button>0)return;
    if(arrival){e.preventDefault();land();return}
    e.preventDefault();root.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false}
  });
  root.addEventListener('pointermove',e=>{
    if(!open||arrival||choices.contains(e.target))return;
    if(!drag){if(e.pointerType==='mouse')root.style.cursor=found<0&&room.pick(e.clientX,e.clientY)?'pointer':'';return}
    if(e.pointerId!==drag.id||found>=0)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<7)return;
    drag.moved=true;glide=null;
    yaw-=(e.clientX-drag.x)*.005;pitch=Math.max(-1.2,Math.min(1.05,pitch-(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY
  });
  const up=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;
    if(open&&!d.moved&&e.type==='pointerup')act(room.pick(e.clientX,e.clientY))
  };
  root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
  exit.addEventListener('pointerdown',e=>e.stopPropagation());exit.addEventListener('click',leave);
  button.addEventListener('click',enter);
  // One tape: the recorder beeps, he talks, the reel runs out, the cassette goes back.
  function run(name,seconds){
    const i=cur,n=++turn;until=clock+seconds;
    audio.line(name).then(d=>{if(cur===i&&turn===n&&d>0)until=clock+d+.12}).catch(()=>{})
  }
  function tape(dt){
    if(cur<0)return;
    // Same rhythm as the right glove in assets/angu/room.js (insertMS and returnMS).
    const t=clock-began,insert=3.72,withdraw=2.15;
    if(!seated)room.hand.loadPose(cur,Math.min(1,t/insert));
    if(!seated&&t>=insert){seated=true;step=0;room.pilot(true);run('cellar_beep',1.2)}
    if(seated&&step<3&&clock>until){
      step++;
      if(step===1){line.textContent=__t(TAPE[cur]);line.className='on';run(VOICE[cur],reading(__t(TAPE[cur])))}
      else if(step===2){line.className='';run('cellar_runout',1.4)}
      else{began=clock;room.pilot(false);audio.move('eject')}
    }
    if(seated&&step<3)for(const h of room.reels[cur])h.rotation.y+=dt*(step===2?7:3.2);
    if(seated&&step>=3){
      const back=Math.min(1,(clock-began)/withdraw);
      room.hand.loadPose(cur,1-back);
      if(back>=1){heard.add(cur);cur=-1;atDeck=true;quiet=Math.max(quiet,clock+.8);hidePrompt()}
    }
  }
  return {
    get open(){return open},
    // One line for the hint bar, or nothing.
    hint(area){
      near=!open&&aimed(area);
      const ready=near&&tapes.complete&&playing();
      if(button.hidden!==!(touch&&ready))button.hidden=!(touch&&ready);
      return near?tapes.complete?touch?__t('cellar.open_touch'):__t('cellar.open'):__t('cellar.locked',{count:tapes.count}):''
    },
    draw(t){
      if(!open)return;const dt=last?Math.min(.1,(t-last)/1e3):0;last=t;
      if(arrival){descend(dt);if(arrival)return}
      clock+=dt;
      const cam=room.cam,c=cam.position;
      if(glide){
        const u=ease((clock-glide.start)/glide.seconds),a=glide.from,b=glide.to;
        c.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);yaw=a[3]+(b[3]-a[3])*u;pitch=a[4]+(b[4]-a[4])*u;
        if(u>=1)glide=null
      }else if(found<0){
        yaw+=(keys.has('ArrowLeft')-keys.has('ArrowRight'))*dt*1.7;
        const tilt=(keys.has('ArrowUp')-keys.has('ArrowDown'))*dt;if(tilt)pitch=Math.max(-1.2,Math.min(1.05,pitch+tilt));
        const f=(keys.has('KeyW')-keys.has('KeyS'))*1.5*dt,r=(keys.has('KeyD')-keys.has('KeyA'))*1.5*dt;
        if(f||r){
          c.x=Math.max(BOUND[0],Math.min(BOUND[1],c.x+r*Math.cos(yaw)-f*Math.sin(yaw)));
          c.z=Math.max(BOUND[2],Math.min(BOUND[3],c.z-f*Math.cos(yaw)-r*Math.sin(yaw)));c.y+=(START[1]-c.y)*Math.min(1,dt*6)
        }
      }
      tape(dt);
      if(found<0&&state()==='found'&&clock>quiet+.6){
        // Footsteps, and the view turns by itself.
        found=clock;hidePrompt();root.classList.add('found');room.bring();help.textContent=prompt();help.className='on';
        go([c.x,c.y,c.z,VIEW.door[3],VIEW.door[4]],1.5);glide.start=clock+1.3
      }
      if(found>=0&&footsteps<2&&clock-found>=footsteps*.68){
        // Two distant steps, then silence. Don't stack missed beats on a slow frame.
        footsteps=clock-found<.68?1:2;
        if(clock-found<1.15)audio.footfall(footsteps,true)
      }
      if(found>=0&&spoken<0&&clock>found+4.1){spoken=clock+2.9;help.className='';line.textContent=__t('cellar.line');line.className='on';audio.line('cellar_found')}
      if(found<0&&cur<0&&state()!=='found'&&!help.className&&clock>Math.max(atDeck ? .7 : 2.2,quiet))showPrompt();
      if(spoken>=0&&clock>spoken&&!root.classList.contains('dark')){root.classList.add('dark');line.className=''}
      cam.rotation.set(pitch,yaw,0,'YXZ');room.show();
      if(spoken>=0&&clock>spoken+.9)finish()
    },
    get second(){return clock},set second(v){clock=v},
    get heard(){return heard.size},get read(){return read},get found(){return found>=0},
    act,hear,leave,
    // For looking at the last picture without playing through.
    meet(){if(open){land();room.bring();yaw=Math.PI;pitch=.2;glide=null}},
    debugCam(v){if(open){land();room.cam.position.set(v[0],v[1],v[2]);yaw=v[3];pitch=v[4];glide=null}},
    get room(){return room}
  }
}
