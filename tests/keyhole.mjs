import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {dimDoor} from '../assets/cinema/keyhole.js';
const at=(rows)=>({count:rows.length,getX:i=>rows[i][0],getY:i=>rows[i][1],getZ:i=>rows[i][2],setXYZ(i,...v){rows[i]=v}});
// Side seam, lower gold line, wall lamp far from the door.
const colors=[[1,1,.6],[1,.9,.2],[1,1,.6]];
const got=dimDoor(at([[27.417,9,-31.835],[27.6,8.1,-31.83],[20,9,-31.835]]),at(colors));
assert.deepEqual(got,{seams:1,trim:1});assert(colors[0][0]<.1&&colors[1][0]<.5);assert.deepEqual(colors[2],[1,1,.6]);
for(const k of ['mp4','webm'])assert(existsSync(new URL('../assets/tv/keyhole.'+k,import.meta.url)));
console.log('ok keyhole: dark door and its film');
