import assert from 'node:assert/strict';
import {dimDoor,posture,TURN,CUT,END} from '../assets/cinema/keyhole.js';
const at=(rows)=>({count:rows.length,getX:i=>rows[i][0],getY:i=>rows[i][1],getZ:i=>rows[i][2],setXYZ(i,...v){rows[i]=v}});
// Side seam, lower gold line, wall lamp far from the door.
const colors=[[1,1,.6],[1,.9,.2],[1,1,.6]];
const got=dimDoor(at([[27.417,9,-31.835],[27.6,8.1,-31.83],[20,9,-31.835]]),at(colors));
assert.deepEqual(got,{seams:1,trim:1});assert(colors[0][0]<.1&&colors[1][0]<.5);assert.deepEqual(colors[2],[1,1,.6]);
assert.equal(posture(0).up,0);assert.equal(posture(TURN).up,1);assert.equal(posture(TURN).turn,0);assert(posture(CUT).turn>.5&&posture(CUT).turn<.95&&END>CUT);
console.log('ok keyhole: dark door and the guest who stands up');
