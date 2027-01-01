import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
globalThis.localStorage={getItem:()=>null};
const {atDoor,stage,reading,ORDER,DOOR}=await import('../assets/cellar/cellar.js');
const north={x:0,z:1};
assert(atDoor(1,'lounge',{x:2,z:25.4},north));
assert(!atDoor(1,'lounge',{x:2,z:25.4},{x:0,z:-1}),'back to the door');
assert(!atDoor(1,'lounge',{x:2,z:23},north),'too far');
assert(!atDoor(3,'lounge',{x:2,z:25.4},north)&&!atDoor(1,'crosshall',{x:2,z:25.4},north));
// He only comes down once the book is read and all five tapes are heard.
assert.equal(ORDER.length,5);
assert.equal(stage(false,0,false),'free');assert.equal(stage(true,4,false),'free');assert.equal(stage(true,4,true),'tape');
assert.equal(stage(false,5,false),'book');assert.equal(stage(true,5,false),'found');assert.equal(stage(true,5,true),'tape');
assert(reading('short')===5&&reading('x'.repeat(150))===10&&reading('測'.repeat(55))===10);
// Havana joins the guest list only on this ending.
const built=readFileSync(new URL('../assets/index-Cu0rZrRB.js',import.meta.url),'utf8');
assert(built.includes('globalThis.__cellarRoll&&i.unshift(')&&built.includes('__cr=globalThis.__cellarRoll=!1,b()'));
assert(built.includes('globalThis.__hvrm=u')&&built.includes('face:bh,vrm:()=>globalThis.__hvrm,engine:{'));
const files=['cellar/hand.woff2','sounds/havana/cellar_found.wav','sounds/havana/cellar_beep.wav','sounds/havana/cellar_runout.wav'];
for(let i=1;i<=5;i++)files.push('sounds/havana/cellar_tape_'+i+'.wav');
for(const id of ORDER)files.push('tapes/'+id+'.jpg');
for(const f of files)assert(existsSync(new URL('../assets/'+f,import.meta.url)),f);
console.log('ok cellar: door, stages, tapes and the first guest',DOOR.join(','));
