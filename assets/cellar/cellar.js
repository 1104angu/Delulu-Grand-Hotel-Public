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
// The handwriting is La Belle Aurore (SIL Open Font License).
const css=`
@font-face{font-family:"Cellar Hand";src:url(./assets/cellar/hand.woff2) format("woff2");font-display:block}
#cellar{position:fixed;inset:0;z-index:41;background:#030202;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none;opacity:0;transition:opacity 1.1s}
#cellar[hidden]{display:none}
#cellar.on{opacity:1}
#cellar .pan{position:absolute;inset:0;background:#0a0706;transition:transform .75s cubic-bezier(.5,0,.2,1),filter .75s}
/* The ledger photograph is 1344 by 756. Everything written on it is placed in that frame. */
#cellar .sheet{position:absolute;left:50%;top:50%;width:max(100vw,177.78vh);aspect-ratio:1344/756;transform:translate(-50%,-50%);background:url(./assets/cellar/ledger.webp) center/cover no-repeat;container-type:inline-size}
#cellar .door{transform:translateX(100%)}
#cellar.turned .book{transform:translateX(-100%);filter:blur(14px)}
#cellar.turned .door{transform:none}
#cellar .door video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#cellar.dark .pan{visibility:hidden}
#cellar .ink{position:absolute;margin:0;color:#2b1c12;opacity:.86;white-space:nowrap;transform-origin:0 50%;font:1.5cqw/1 Georgia,"Noto Serif TC",PMingLiU,serif;mix-blend-mode:multiply}
#cellar .head{left:29.2%;top:38.3%;transform:rotate(-11.4deg);font-size:1.02cqw;letter-spacing:.16em;opacity:.7}
#cellar .no{left:28.6%;top:47.2%;transform:rotate(-11.4deg);font-size:1.3cqw;opacity:.7}
#cellar .name{left:33.2%;top:46.3%;transform:rotate(-13deg);font:3.6cqw/1 "Cellar Hand","Segoe Script","Brush Script MT",cursive}
#cellar .in,#cellar .out{font:1.9cqw/1 "Cellar Hand",Georgia,"Noto Serif TC",PMingLiU,serif}
#cellar .in{left:52.6%;top:38.6%;transform:rotate(-8.6deg)}
#cellar .out{left:53.2%;top:43.6%;transform:rotate(-8.6deg)}
#cellar p{position:absolute;left:0;right:0;bottom:7%;margin:0;text-align:center;color:#f3e3c8;font:clamp(18px,3.4vh,30px)/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;text-shadow:0 2px 10px #000,0 0 3px #000;opacity:0;transition:opacity .4s}
#cellar p.on{opacity:1}
#cellar p{padding:0 9%;box-sizing:border-box}
#cellar .tapes{position:absolute;left:50%;top:max(14px,5%);transform:translateX(-50%);display:flex;gap:min(1.4vw,14px);opacity:0;pointer-events:none;transition:opacity .7s;z-index:2}
#cellar .tapes.on{opacity:1;pointer-events:auto}
#cellar.turned .tapes{opacity:0;pointer-events:none}
#cellar .tapes button{width:min(16vw,168px);min-height:44px;padding:0 0 5px;border:1px solid #cbb99466;border-radius:2px;background:#140e0a;color:#e9d9b8;font:13px/1.5 Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.04em;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;transition:opacity .4s,border-color .3s}
#cellar .tapes img{display:block;width:100%;aspect-ratio:448/204;object-fit:cover;margin-bottom:4px;filter:saturate(.8) brightness(.86)}
#cellar .tapes button.heard{opacity:.5}
#cellar .tapes button.now{border-color:#f0cf8a;opacity:1}
#cellar .tapes.busy button:not(.now){pointer-events:none}
#cellar small{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;color:#cbb994;font:italic 15px Georgia,"Noto Serif TC",PMingLiU,serif;letter-spacing:.06em;text-shadow:0 1px 6px #000;opacity:0;transition:opacity .6s}
#cellar small.on{opacity:1}
body.below #game>:not(#scene):not(#cellar){visibility:hidden!important}
`;
const ORDER=['laundry','brick','sea','night','roof'],CROP=[.31,.54,.37,.47,.27];
const TITLE=['tapes.laundry_title','tapes.brick_title','tapes.sea_title','tapes.night_title','tapes.roof_title'];
const TAPE=['cellar.tape_1','cellar.tape_2','cellar.tape_3','cellar.tape_4','cellar.tape_5'];
const VOICE=['cellar_tape_1','cellar_tape_2','cellar_tape_3','cellar_tape_4','cellar_tape_5'];
export function createCellar({player,world,game,tapes,camera,touch,say,storage=globalThis.localStorage}){
  const doc=document,style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('div');root.id='cellar';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  root.innerHTML='<div class="pan book"><div class="sheet"><span class="ink head"></span><span class="ink no">001</span><span class="ink name">Havana</span><span class="ink in"></span><span class="ink out"></span></div></div><div class="pan door"><video muted playsinline preload="none" disablepictureinpicture aria-hidden="true" poster="./assets/cellar/doorway.webp"></video></div><p role="status"></p><small></small>';
  doc.getElementById('game').append(root);
  const film=root.querySelector('video');film.muted=true;for(const [k,type] of [['mp4','video/mp4'],['webm','video/webm']]){const q=doc.createElement('source');q.src='./assets/cellar/doorway.'+k;q.type=type;film.append(q)}
  const line=root.querySelector('p'),help=root.querySelector('small');
  const deck=doc.createElement('div');deck.className='tapes';root.append(deck);
  ORDER.forEach((id,i)=>{const b=doc.createElement('button');b.type='button';const im=doc.createElement('img');im.alt='';im.loading='lazy';im.src='./assets/tapes/'+id+'.jpg';im.style.objectPosition='50% '+CROP[i]*100+'%';b.append(im,doc.createTextNode(''));b.addEventListener('click',e=>{e.stopPropagation();hear(i)});b.addEventListener('pointerdown',e=>e.stopPropagation());deck.append(b)});
  let shown=-1,now=-1,until=0;const heard=new Set;
  const ready=()=>heard.size===ORDER.length&&now<0;
  const prompt=()=>shown<0?__t(touch?'cellar.next_touch':'cellar.next'):ready()?__t(touch?'cellar.turn_touch':'cellar.turn'):__t(touch?'cellar.pick_touch':'cellar.pick');
  function hear(i){
    if(!open||shown<0||turned>=0||now>=0||!ORDER[i])return;
    now=i;until=clock+Math.max(5,__t(TAPE[i]).length/(/[\u3000-\u9fff\uac00-\ud7af]/.test(__t(TAPE[i]))?5.5:15));
    deck.classList.add('busy');deck.children[i].classList.add('now');help.className='';line.textContent=__t(TAPE[i]);line.className='on';
    Promise.resolve(say?.(VOICE[i])).then(d=>{if(now===i&&d>0)until=clock+d+.7}).catch(()=>{})
  }
  const button=doc.createElement('button');button.type='button';button.className='ang-door';button.hidden=true;doc.getElementById('game').append(button);
  function words(){
    root.querySelector('.head').textContent=__t('cellar.book_title');
    root.querySelector('.in').textContent=__t('cellar.book_in');root.querySelector('.out').textContent=__t('cellar.book_out');
    help.textContent=prompt();button.textContent=__t('cellar.button');
    deck.querySelectorAll('button').forEach((b,i)=>{b.lastChild.textContent=__t('tapes.track',{index:i+1,title:__t(TITLE[i])})});
    if(line.className)line.textContent=__t(now>=0?TAPE[now]:'cellar.line')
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
    open=true;clock=last=0;turned=spoken=shown=now=-1;heard.clear();deck.className='tapes';for(const b of deck.children)b.className='';button.hidden=true;
    game.anguPause();film.preload='auto';try{film.load()}catch{}line.className='';line.textContent='';help.className='';root.className='';root.hidden=false;doc.body.classList.add('below');
    requestAnimationFrame(()=>root.classList.add('on'))
  }
  function press(e){
    if(!open)return;
    if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||/^(Tab|Shift|F\d)/.test(e.key)))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat||turned>=0||clock<1.6)return;
    if(shown<0){shown=clock;deck.classList.add('on');help.className='';help.textContent=prompt();return}
    if(e.type==='keydown'&&/^Digit[1-5]$|^Numpad[1-5]$/.test(e.code)){hear(+e.code.slice(-1)-1);return}
    if(!ready())return;
    turned=clock;root.classList.add('turned');help.className='';try{film.currentTime=0}catch{}film.play()?.catch(()=>{})
  }
  window.addEventListener('keydown',e=>{
    if(open)return press(e);
    if(e.code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&near&&tapes.complete&&playing()){e.preventDefault();e.stopImmediatePropagation();enter()}
  },true);
  root.addEventListener('pointerdown',press);button.addEventListener('click',enter);
  function finish(){
    open=false;film.pause();root.hidden=true;root.className='';doc.body.classList.remove('below');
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
    draw(t){
      if(!open)return;clock+=last?Math.min(.25,(t-last)/1e3):0;last=t;
      if(now>=0&&clock>until){heard.add(now);deck.children[now].className='heard';deck.classList.remove('busy');now=-1;line.className='';help.textContent=prompt();until=clock+(ready()?1.2:.5)}
      if(turned<0&&now<0&&!help.className&&clock>(shown<0?2.4:Math.max(shown+1.2,until))){help.textContent=prompt();help.className='on'}
      if(turned>=0&&spoken<0&&clock>turned+1.5){spoken=clock+2.9;line.textContent=__t('cellar.line');line.className='on';say?.('cellar_found')}
      const b=beat(clock,turned,spoken);
      if(b==='dark'&&!root.classList.contains('dark')){root.classList.add('dark');line.className=''}
      if(spoken>=0&&clock>spoken+.9)finish()
    },
    get second(){return clock},set second(v){clock=v}
  }
}
