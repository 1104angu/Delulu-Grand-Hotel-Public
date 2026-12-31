// Havana's office: the torn map corner in the bin, and the three-part safe lock.
// Every number can be read in the room: the map (7), the day calendar (16), the key plate (216).
import {t as __t, onLanguage} from '../locales/i18n.js';
const KEY='delulu-public.office.puzzle.1';
export const CODE=[7,1,6,2,1,6], GROUPS=[[0],[1,2],[3,4,5]];
// x, y, width, height of each scrap in percent of the map crop.
export const SCRAPS=[[0.0, 2.12, 27.389, 60.141], [18.056, 5.3, 44.111, 67.491], [47.556, 31.095, 32.889, 41.06], [0.0, 46.714, 30.111, 53.286], [26.833, 61.555, 41.222, 38.445], [61.667, 70.035, 34.333, 29.965]];
const START=[[108,-5,90],[111,13,270],[130,-3,180],[104,46,90],[122,60,270],[101,34,180]];

export function groupsRight(digits){return GROUPS.map(g=>g.every(i=>digits[i]===CODE[i]))}
export function fits(k,x,y,turn){const [a,b]=SCRAPS[k];return ((turn%360)+360)%360===0&&Math.abs(x-a)<3.6&&Math.abs(y-b)<4.4}
export class PuzzleBook{
  constructor(storage){
    let d={};try{this.storage=storage??globalThis.localStorage;d=JSON.parse(this.storage?.getItem(KEY)||'{}')||{}}catch{}
    this.map=d.map===true;this.safe=d.safe===true;this.touched=d.touched===true;
    this.heard=Number.isInteger(d.heard)?d.heard:0;this.told=d.told===true||this.heard>3;this.flip=false;
  }
  save(){try{this.storage?.setItem(KEY,JSON.stringify({map:this.map,safe:this.safe,touched:this.touched,heard:this.heard,told:this.told}))}catch{}}
  mark(k){if(!this[k]){this[k]=true;this.save()}}
  // What Havana says in his office. Null leaves the word to his ordinary hints.
  line(found,sawMap){
    if(this.map&&this.heard<3){this.heard++;this.save();return 'puzzle.havana_map_'+this.heard}
    if(this.safe&&!this.told){this.told=true;this.save();return 'puzzle.havana_safe'}
    if(this.safe||!(sawMap||this.touched||this.map))return null;
    this.flip=!this.flip;if(!this.flip)return null;
    if(!this.map)return 'puzzle.havana_bin';
    if(!found.has('calendar'))return 'puzzle.havana_calendar';
    if(!found.has('roomkey'))return 'puzzle.havana_key';
    return 'puzzle.havana_order';
  }
}

const css=`
#office-puzzle{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));box-sizing:border-box;color:#f4e5cf;background:radial-gradient(circle at 50% 40%,#3a2618f2,#120b08fa 78%);font-family:Georgia,"Noto Serif TC",PMingLiU,serif;user-select:none;-webkit-user-select:none}
#office-puzzle[hidden]{display:none}
#office-puzzle header{display:flex;align-items:center;gap:16px;width:100%;max-width:1180px;min-height:46px}
#office-puzzle h2{margin:0;font-size:clamp(18px,2.6vh,26px);letter-spacing:.1em;color:#efcc83}
#office-puzzle header p{margin:0;flex:1;font:clamp(13px,1.9vh,17px)/1.5 system-ui,sans-serif;color:#d9c8ab}
#office-puzzle button{font:600 15px system-ui,sans-serif;color:#f4e5cf;background:#1c1410;border:1px solid #d8b37280;border-radius:4px;min-height:44px;min-width:44px;cursor:pointer}
#office-puzzle button:is(:hover,:focus-visible){background:#4a321c;color:#fff1b3;outline:2px solid #efcc83;outline-offset:2px}
#office-puzzle .table{position:relative;flex:1;width:100%;max-width:1400px;overflow:hidden;touch-action:none}
#office-puzzle .board{position:absolute;border:7px solid #6b4425;box-sizing:content-box;box-shadow:0 8px 30px #000a;background:#2a1b12 50%/100% 100%}
#office-puzzle .scrap{position:absolute;cursor:grab;touch-action:none;filter:drop-shadow(2px 5px 5px #000b);transition:rotate .16s;outline-offset:4px;border:0;background:none;padding:0;min-width:0;min-height:0}
#office-puzzle .scrap:is(:hover,:focus){background:none;outline:none}
#office-puzzle .scrap:not(.set):is(:hover,:focus-visible){filter:drop-shadow(0 0 5px #ffdf96) drop-shadow(2px 5px 5px #000b)}
#office-puzzle .scrap img{display:block;width:100%;height:100%;pointer-events:none}
#office-puzzle .scrap.held{cursor:grabbing;filter:drop-shadow(4px 12px 9px #000b)}
#office-puzzle .scrap.set{filter:none;cursor:default;pointer-events:none}
#office-puzzle .note{min-height:3.2em;margin:8px 0 0;max-width:900px;text-align:center;font-size:clamp(15px,2.3vh,20px);line-height:1.6;color:#f1d9a6;opacity:0;transition:opacity .9s}
#office-puzzle .note.on{opacity:1}
#office-puzzle .lock{display:flex;flex:1;align-items:center;justify-content:center;gap:clamp(12px,3vw,44px);width:100%}
#office-puzzle .set-of{display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px 14px 18px;border:1px solid #d8b37255;border-radius:10px;background:linear-gradient(#2b2f31,#16191b);box-shadow:inset 0 1px #ffffff1f,0 8px 22px #0008}
#office-puzzle .set-of svg{width:46px;height:46px;stroke:#efcc83;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#office-puzzle .set-of.right{border-color:#f4d98f;box-shadow:inset 0 0 26px #efcc8344,0 0 18px #efcc8355}
#office-puzzle .wheels{display:flex;gap:7px}
#office-puzzle .wheel{display:flex;flex-direction:column;align-items:center;gap:6px}
#office-puzzle .wheel output{display:grid;place-items:center;width:clamp(44px,7vw,62px);height:clamp(54px,12vh,82px);font:700 clamp(30px,6.4vh,46px)/1 Georgia,serif;color:#1b140c;background:linear-gradient(#a98a55,#f6e3b4 34%,#f6e3b4 66%,#a98a55);border-radius:5px;box-shadow:inset 0 0 0 2px #0007}
#office-puzzle .wheel button{width:100%;min-height:44px;padding:0;color:#efcc83}
#office-puzzle .bar{display:flex;gap:14px;justify-content:center;padding-top:8px}
#office-puzzle .bar button{padding:0 26px}
#office-puzzle .bar .main{background:#e4c27c;color:#1d140a}
#office-puzzle .bar .main:is(:hover,:focus-visible){background:#f6dfa6;color:#1d140a}
#office-puzzle.shake .lock{animation:lock-shake .32s}
@keyframes lock-shake{25%{translate:-9px}50%{translate:8px}75%{translate:-5px}}
@media(max-height:480px){#office-puzzle .set-of{padding:6px 10px;gap:4px}#office-puzzle .set-of svg{width:28px;height:28px}#office-puzzle .wheel{gap:3px}#office-puzzle .wheel button{min-height:38px}#office-puzzle .note{min-height:1.7em;margin:3px 0 0;font-size:14px}#office-puzzle header{min-height:44px}}
@media(prefers-reduced-motion:reduce){#office-puzzle .scrap{transition:none}#office-puzzle.shake .lock{animation:none}}
`;
const icons=['<path d="M4 18c5-8 9-8 12 0 3-8 8-8 12 0 3-8 8-8 14 0M4 31c5-8 9-8 12 0 3-8 8-8 12 0 3-8 8-8 14 0"/>',
 '<path d="M8 8h30v32H8zM8 17h30M16 4v8M30 4v8M15 34h16"/>','<circle cx="16" cy="16" r="9"/><path d="m22 22 18 18M34 34l5-5M28 28l4-4"/>'];

export function createOfficePuzzle({pause,resume,sound=()=>{},storage,base='./assets/office/'}){
  const book=new PuzzleBook(storage),doc=document;
  const style=doc.createElement('style');style.textContent=css;doc.head.append(style);
  const root=doc.createElement('section');root.id='office-puzzle';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
  doc.getElementById('game').append(root);
  const el=(tag,cls,parent,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;parent.append(e);return e};
  const button=(parent,text,fn,cls)=>{const b=el('button',cls,parent,text);b.type='button';b.onclick=fn;return b};
  let open=false,keys=null,layout=null,redraw=null;
  function show(build){
    if(open)return;open=true;pause();doc.body.classList.add('reading');root.hidden=false;redraw=build;build();
  }
  function hide(after){
    if(!open)return;open=false;root.hidden=true;root.replaceChildren();keys=layout=redraw=null;doc.body.classList.remove('reading');resume();after?.()
  }
  function head(title,text){
    root.replaceChildren();root.setAttribute('aria-label',__t(title));
    const h=el('header','',root);el('h2','',h,__t(title));const p=el('p','',h,__t(text));
    const x=button(h,'×',()=>hide());x.setAttribute('aria-label',__t('puzzle.leave'));return p
  }
  const scraps=SCRAPS.map((p,k)=>({k,x:START[k][0],y:START[k][1],turn:START[k][2],set:false}));
  function bin(){
    book.mark('touched');sound('paper');
    show(()=>{
      if(book.map)scraps.forEach(s=>{[s.x,s.y]=SCRAPS[s.k];s.turn=0;s.set=true});
      const help=head('puzzle.map_title',book.map?'puzzle.map_done':'puzzle.map_help');
      const table=el('div','table',root),board=el('div','board',table);board.style.backgroundImage=`url("${base}map-corner.webp")`;
      const note=el('p','note',root,__t('puzzle.map_note'));note.setAttribute('role','status');
      const nodes=scraps.map(s=>{const b=el('button','scrap',table);b.type='button';const i=el('img','',b);i.src=`${base}scrap-${s.k}.webp`;i.alt='';i.draggable=false;return b});
      let bw=1,bh=1,ox=0,oy=0,top=1;
      const inks=nodes.map(()=>null);
      nodes.forEach((n,k)=>{const i=n.firstChild,read=()=>{const c=doc.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,48,48);inks[k]=x.getImageData(0,0,48,48).data};i.complete&&i.naturalWidth?read():i.onload=read});
      function paperAt(px,py){
        const r=table.getBoundingClientRect(),x=px-r.left,y=py-r.top;let best=-1,z=-1;
        for(const s of scraps){
          if(s.set)continue;const [,,w,h]=SCRAPS[s.k],W=w/100*bw,H=h/100*bh,dx=x-(ox+s.x/100*bw+W/2),dy=y-(oy+s.y/100*bh+H/2),a=-s.turn*Math.PI/180;
          const u=(dx*Math.cos(a)-dy*Math.sin(a))/W+.5,v=(dx*Math.sin(a)+dy*Math.cos(a))/H+.5;
          if(u<0||v<0||u>=1||v>=1||inks[s.k]&&inks[s.k][(Math.floor(v*48)*48+Math.floor(u*48))*4+3]<60)continue;
          const q=+nodes[s.k].style.zIndex||0;if(q>=z){z=q;best=s.k}
        }
        return best
      }
      function place(s){
        const n=nodes[s.k],[,,w,h]=SCRAPS[s.k];
        n.style.width=w/100*bw+'px';n.style.height=h/100*bh+'px';n.style.left=ox+s.x/100*bw+'px';n.style.top=oy+s.y/100*bh+'px';n.style.rotate=s.turn+'deg';
        n.classList.toggle('set',s.set);n.tabIndex=s.set?-1:0;
        n.setAttribute('aria-label',__t(s.set?'puzzle.scrap_set':'puzzle.scrap',{index:s.k+1}))
      }
      layout=()=>{
        const W=table.clientWidth,H=table.clientHeight;
        bw=Math.min((H-22)*1080/849,(W-20)/1.68);bh=bw*849/1080;ox=(W-bw*1.66)/2+7;oy=(H-bh)/2;
        Object.assign(board.style,{left:ox-7+'px',top:oy-7+'px',width:bw+'px',height:bh+'px'});scraps.forEach(place)
      };
      function settle(s){
        if(!s.set&&fits(s.k,s.x,s.y,s.turn)){[s.x,s.y]=SCRAPS[s.k];s.turn=0;s.set=true;nodes[s.k].style.zIndex=0;sound('paper');
          if(scraps.every(q=>q.set)){book.mark('map');help.textContent=__t('puzzle.map_done');note.classList.add('on');root.querySelector('header button').focus({preventScroll:true})}}
        place(s)
      }
      const turn=s=>{s.turn+=90;settle(s)};
      let g=null;
      table.onpointerdown=e=>{
        if(g||e.button)return;const k=paperAt(e.clientX,e.clientY);e.preventDefault();if(k<0)return;
        const s=scraps[k],n=nodes[k];n.focus({preventScroll:true});table.setPointerCapture(e.pointerId);n.style.zIndex=++top;
        g={s,n,id:e.pointerId,x:e.clientX,y:e.clientY,sx:s.x,sy:s.y,moved:false};n.classList.add('held')
      };
      table.onpointermove=e=>{
        if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<7)return;g.moved=true;
        g.s.x=Math.max(-4,Math.min(150,g.sx+dx/bw*100));g.s.y=Math.max(-8,Math.min(84,g.sy+dy/bh*100));place(g.s)
      };
      const end=e=>{if(!g||e.pointerId!==g.id)return;const {s,n,moved}=g;g=null;n.classList.remove('held');if(e.type==='pointerup'&&!moved)turn(s);else settle(s)};
      table.onpointerup=end;table.onpointercancel=end;
      nodes.forEach((n,k)=>{n.onclick=e=>{if(!e.detail)turn(scraps[k])}});
      keys=e=>{
        const k=nodes.indexOf(doc.activeElement),d={ArrowLeft:[-1.5,0],ArrowRight:[1.5,0],ArrowUp:[0,-1.5],ArrowDown:[0,1.5]}[e.code];
        if(k>=0&&d&&!scraps[k].set){e.preventDefault();scraps[k].x+=d[0];scraps[k].y+=d[1];settle(scraps[k])}
        else if(k>=0&&e.code==='KeyR'){e.preventDefault();turn(scraps[k])}
      };
      if(book.map)note.classList.add('on');
      layout();root.querySelector('header button').focus({preventScroll:true})
    })
  }
  const digits=[0,0,0,0,0,0];let misses=0;
  function safe(done){
    book.mark('touched');sound('keys');
    show(()=>{
      head('puzzle.safe_title','puzzle.safe_help');
      const lock=el('div','lock',root),outs=[];
      const sets=GROUPS.map((g,n)=>{
        const box=el('div','set-of',lock);box.setAttribute('role','group');box.setAttribute('aria-label',__t(['puzzle.lock_1','puzzle.lock_2','puzzle.lock_3'][n]));
        box.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 46 46" aria-hidden="true">${icons[n]}</svg>`);
        const w=el('div','wheels',box);
        for(const i of g){const c=el('div','wheel',w);const up=button(c,'▲',()=>spin(i,1));up.setAttribute('aria-label',__t('puzzle.up'));const o=el('output','',c,String(digits[i]));outs[i]=o;const down=button(c,'▼',()=>spin(i,-1));down.setAttribute('aria-label',__t('puzzle.down'))}
        return box
      });
      const note=el('p','note on',root,'');note.setAttribute('role','status');
      const bar=el('div','bar',root);button(bar,__t('puzzle.leave'),()=>hide());const go=button(bar,__t('puzzle.try'),attempt,'main');
      function spin(i,d){digits[i]=(digits[i]+d+10)%10;outs[i].textContent=digits[i];sets.forEach(b=>b.classList.remove('right'));sound('squeak')}
      function attempt(){
        const right=groupsRight(digits);
        if(right.every(Boolean)){book.mark('safe');sound('keys');hide(done);return}
        misses++;sound('shut');root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake');
        // From the third miss on, the lock gives away which parts already sit right.
        if(misses>=3)sets.forEach((b,n)=>b.classList.toggle('right',right[n]));
        note.textContent=__t(misses>=3&&right.some(Boolean)?'puzzle.safe_near':misses>=3?'puzzle.safe_hint':'puzzle.safe_wrong')
      }
      keys=e=>{if(/^Digit\d$|^Numpad\d$/.test(e.code)){const i=safe.at=((safe.at??-1)+1)%6;digits[i]=+e.code.at(-1);outs[i].textContent=digits[i];sound('squeak')}else if(e.code==='Enter'&&doc.activeElement?.tagName!=='BUTTON'){e.preventDefault();attempt()}};
      safe.at=-1;layout=null;go.focus({preventScroll:true})
    })
  }
  window.addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();hide()}else keys?.(e)},true);
  window.addEventListener('resize',()=>open&&layout?.());
  onLanguage(()=>{if(open)redraw?.()});
  return {book,bin,safe,get open(){return open}}
}
// Keys built from a number above: puzzle.havana_map_1 puzzle.havana_map_2 puzzle.havana_map_3 puzzle.lock_1 puzzle.lock_2 puzzle.lock_3
