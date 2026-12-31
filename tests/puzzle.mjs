import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {CODE,GROUPS,SCRAPS,fits,groupsRight,PuzzleBook} from '../assets/office/puzzle.js';
import {t} from '../assets/locales/i18n.js';
const store=()=>{let v;return{getItem:()=>v??null,setItem:(_,x)=>{v=x}}};
assert.equal(GROUPS.map(g=>g.map(i=>CODE[i]).join('')).join(' '),'7 16 216');
assert.match(t('puzzle.map_note'),/7/);assert.match(t('puzzle.calendar_title'),/16/);assert.match(t('puzzle.hook_title'),/216/);
assert.deepEqual(groupsRight([7,1,6,2,1,5]),[true,true,false]);
for(const [k,[x,y]] of SCRAPS.entries()){assert(fits(k,x+2,y-2,360));assert(!fits(k,x,y,90));assert(!fits(k,x+9,y,0));assert(existsSync(new URL(`../assets/office/scrap-${k}.webp`,import.meta.url)))}
const s=store(),b=new PuzzleBook(s),found=new Set;
assert.equal(b.line(found,false),null);
assert.equal(b.line(found,true),'puzzle.havana_bin');assert.equal(b.line(found,true),null);
b.mark('map');assert.deepEqual([1,2,3].map(()=>b.line(found,true)),['puzzle.havana_map_1','puzzle.havana_map_2','puzzle.havana_map_3']);
assert.equal(b.line(found,true),'puzzle.havana_calendar');b.line(found,true);found.add('calendar');
assert.equal(b.line(found,true),'puzzle.havana_key');b.line(found,true);found.add('roomkey');assert.equal(b.line(found,true),'puzzle.havana_order');
b.mark('safe');assert.equal(b.line(found,true),'puzzle.havana_safe');assert.equal(b.line(found,true),null);
const again=new PuzzleBook(s);assert(again.map&&again.safe&&again.heard===3&&again.told);
// Safe first, map later: the three map lines still come.
const late=new PuzzleBook(store());late.mark('safe');assert.equal(late.line(found,true),'puzzle.havana_safe');late.mark('map');assert.equal(late.line(found,true),'puzzle.havana_map_1');
const bundle=readFileSync(new URL('../assets/index-Cu0rZrRB.js',import.meta.url),'utf8');
assert(bundle.includes('__puzzle.safe(()=>{r.solve()')&&bundle.includes('get complete(){return this.code}'));
console.log('ok office puzzle: code, scraps, saves and Havana');
for(const k of ['map_1','map_2','map_3','safe'])assert(existsSync(new URL(`../assets/sounds/havana/office_${k}.wav`,import.meta.url)),k);
for(let i=1;i<33;i++)assert(existsSync(new URL(`../assets/sounds/gramo-${String(i).padStart(2,'0')}.mp3`,import.meta.url)));
