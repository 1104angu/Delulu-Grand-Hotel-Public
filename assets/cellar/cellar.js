// Behind the bar: the PRIVATE door opens once all five of Havana's tapes are found.
// Below is the hotel's first register, and then its first guest, and then the credits.
import {t as __t, onLanguage} from '../locales/i18n.js';
export const SEEN='delulu-public.cellar.1',DOOR=[2,1.05,28];
// Where in the little scene a given second falls.
export function beat(s,turned,spoken){
  if(turned<0)return 'book';
  if(s<turned+.9)return 'turn';
  if(spoken<0||s<spoken)return 'door';
  return 'dark'
}
export function atDoor(level,area,p,look){
  if(level!==1||area!=='lounge')return false;
  const dx=DOOR[0]-p.x,dz=DOOR[2]-p.z,d=Math.hypot(dx,dz);
  return d<3.4&&Math.abs(dx)<1.9&&(dx*look.x+dz*look.z)/Math.max(d,.01)>.72
}
const css=`
#cellar{position:fixed;inset:0;z-index:41;background:#030202;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;opacity:0;transition:opacity 1.1s}
#cellar[hidden]{display:none}
#cellar.on{opacity:1}
#cellar .pan{position:absolute;inset:0;background:#0a0706 center/cover no-repeat;transition:transform .75s cubic-bezier(.5,0,.2,1),filter .75s}
#cellar .book{background-image:url(./assets/cellar/ledger.webp)}
#cellar .door{background-image:url(./assets/cellar/doorway.webp);transform:translateX(100%)}
#cellar.turned .book{transform:translateX(-100%);filter:blur(14px)}
#cellar.turned .door{transform:none}
#cellar.dark .pan{visibility:hidden}
#cellar .page{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-1.2deg);width:min(78vw,118vh);color:#2a1d14;font:clamp(15px,3.1vh,30px)/1.7 Georgia,"Noto Serif TC",PMingLiU,serif;text-align:left;text-shadow:0 0 1px #2a1d1455}
#cellar .page h4{margin:0 0 .6em;font-weight:400;letter-spacing:.22em;font-size:.72em;text-align:center}
#cellar .page div{display:grid;grid-template-columns:4.2em 1fr 1fr 1fr;gap:.8em;border-bottom:1px solid #2a1d1466;padding:.15em .3em}
#cellar .page b{font:italic 1.5em/1 "Snell Roundhand","Segoe Script","Brush Script MT",cursive;letter-spacing:.02em}
#cellar .page i{font-style:normal;opacity:.75}
#cellar p{position:absolute;left:0;right:0;bottom:16%;margin:0;text-align:center;color:#f3e3c8;font:clamp(18px,3.4vh,30px)/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;text-shadow:0 2px 10px #000,0 0 3px #000;opacity:0;transition:opacity .4s}
#cellar p.on{opacity:1}
#cellar small{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#cbb994;font:14px system-ui,sans-serif;letter-spacing:.06em;text-shadow:0 1px 6px #000;opacity:0;transition:opacity .6s}
#cellar small.on{opacity:1}
body.below #game>:not(#scene):not(#cellar){visibility:hidden!important}
`;
export function createCellar({player,world,game,tapes,camera,touch,say,storage=globalThis.localStorage}){
  const doc=document,style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('div');root.id='cellar';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML='<div class="pan book"><div class="page"><h4></h4><div><i></i><b></b><span></span><span></span></div><div><i>002</i><b></b><span></span><span></span></div><div><i>003</i><b></b><span></span><span></span></div></div></div><div class="pan door"></div><p role="status"></p><small></small>';
  doc.getElementById('game').append(root);
  const line=root.querySelector('p'),help=root.querySelector('small'),row=root.querySelector('.page div');
  const button=doc.createElement('button');button.type='button';button.className='ang-door';button.hidden=true;doc.getElementById('game').append(button);
  function words(){
    root.querySelector('h4').textContent=__t('cellar.book_title');
    row.children[0].textContent='001';row.children[1].textContent='Havana';
    row.children[2].textContent=__t('cellar.book_in');row.children[3].textContent=__t('cellar.book_out');
    help.textContent=__t(touch?'cellar.turn_touch':'cellar.turn');button.textContent=__t('cellar.button');
    if(line.className)line.textContent=__t('cellar.line')
  }
  onLanguage(words);words();
  let open=false,clock=0,last=0,turned=-1,spoken=-1,near=false;
  const look={x:0,z:0},dir={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}};
  const playing=()=>player.locked&&!open&&!game.busy&&!game.watch?.over;
  function aimed(area){
    const e=camera.matrixWorld.elements;look.x=-e[8];look.z=-e[10];
    return atDoor(world.level,area,player.position,look)
  }
  function enter(){
    if(open||!near||!tapes.complete||!playing())return;
    open=true;clock=last=0;turned=spoken=-1;button.hidden=true;
    game.anguPause();line.className='';line.textContent='';help.className='';root.className='';root.hidden=false;doc.body.classList.add('below');
    requestAnimationFrame(()=>root.classList.add('on'))
  }
  function press(e){
    if(!open)return;
    if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|F\d)/.test(e.key)))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat||turned>=0||clock<1.6)return;
    turned=clock;root.classList.add('turned');help.className=''
  }
  window.addEventListener('keydown',e=>{
    if(open)return press(e);
    if(e.code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&near&&tapes.complete&&playing()){e.preventDefault();e.stopImmediatePropagation();enter()}
  },true);
  root.addEventListener('pointerdown',press);button.addEventListener('click',enter);
  function finish(){
    open=false;root.hidden=true;root.className='';doc.body.classList.remove('below');
    try{storage.setItem(SEEN,'1')}catch{}
    // The credits close back into the hotel by themselves.
    game.cellarRoll()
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
    draw(now){
      if(!open)return;clock+=last?Math.min(.25,(now-last)/1e3):0;last=now;
      if(turned<0&&clock>2.4&&!help.className)help.className='on';
      if(turned>=0&&spoken<0&&clock>turned+1.5){spoken=clock+3.1;line.textContent=__t('cellar.line');line.className='on';say?.('cellar_found')}
      const b=beat(clock,turned,spoken);
      if(b==='dark'&&!root.classList.contains('dark')){root.classList.add('dark');line.className=''}
      if(spoken>=0&&clock>spoken+.9)finish()
    },
    get second(){return clock},set second(v){clock=v}
  }
}
