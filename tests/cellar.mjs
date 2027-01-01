import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
globalThis.localStorage={getItem:()=>null};
const {atDoor,beat,DOOR}=await import('../assets/cellar/cellar.js');
const north={x:0,z:1};
assert(atDoor(1,'lounge',{x:2,z:25.4},north));
assert(!atDoor(1,'lounge',{x:2,z:25.4},{x:0,z:-1}),'back to the door');
assert(!atDoor(1,'lounge',{x:2,z:23},north),'too far');
assert(!atDoor(3,'lounge',{x:2,z:25.4},north)&&!atDoor(1,'crosshall',{x:2,z:25.4},north));
assert.equal(beat(1,-1,-1),'book');assert.equal(beat(5.5,5,-1),'turn');assert.equal(beat(7,5,9.6),'door');assert.equal(beat(9.7,5,9.6),'dark');
// Havana joins the guest list only on this ending.
const built=readFileSync(new URL('../assets/index-Cu0rZrRB.js',import.meta.url),'utf8');
assert(built.includes('globalThis.__cellarRoll&&i.unshift(')&&built.includes('__cr=globalThis.__cellarRoll=!1,b()'));
for(const f of ['cellar/ledger.webp','cellar/doorway.mp4','cellar/doorway.webm','cellar/doorway.webp','cellar/hand.woff2','sounds/havana/cellar_found.wav'])assert(existsSync(new URL('../assets/'+f,import.meta.url)),f);
console.log('ok cellar: door, beats and the first guest',DOOR.join(','));
