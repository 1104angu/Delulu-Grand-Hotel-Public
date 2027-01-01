// The tailored right glove and the cassette path from assets/angu/room.js.
// Only attach during a transfer. It never joins the deck's picking targets.
export function createTapeHand({Scene,Mesh,Plane,round,mat,honey,vec,unit,door,cassettes,dock}){
  const pi=Math.PI;
  const attach=(group,m)=>{group.add(m);return m};
  function surface(parent,cols,rows,fn,value){
    const shape=new Plane(1,1,cols,rows),p=shape.attributes.position;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const v=fn(i/cols,j/rows);
      p.setXYZ(j*(cols+1)+i,v.x,v.y,v.z)
    }
    shape.computeVertexNormals();
    return attach(parent,new Mesh(shape,mat(value)))
  }
  function thread(parent,path,r,color,n=24){
    return surface(parent,n,7,(t,s)=>{
      const dir=path(Math.min(1,t+.001)).sub(path(Math.max(0,t-.001))).normalize();
      const u=dir.clone().cross(Math.abs(dir.z)>.97?vec(0,1,0):vec(0,0,1)).normalize();
      const v=dir.clone().cross(u),a=s*2*pi,k=typeof r==='function'?r(t):r;
      return path(t).addScaledVector(u,Math.cos(a)*k).addScaledVector(v,Math.sin(a)*k)
    },color)
  }
  // A single tailored glove. Loft each section along the joint line instead of using spheres.
  const palm=new Scene();palm.name='right-glove';
  const glove='#34313a',welt='#635861',cloth='#28463e';
  function loft(g,points,color){
    const n=points.length-1,steps=n*5,around=20,geo=new Plane(1,1,steps,around),p=geo.attributes.position;
    const at=t=>{
      const k=Math.min(n-1,Math.floor(t)),q=t-k,A=points[Math.max(0,k-1)],B=points[k],C=points[k+1],D=points[Math.min(n,k+2)];
      return B.map((b,i)=>b+.5*q*((C[i]-A[i])+q*((2*A[i]-5*b+4*C[i]-D[i])+q*(-A[i]+3*b-3*C[i]+D[i]))))
    };
    let side=vec(0,0,1);
    for(let j=0;j<=steps;j++){
      const t=j/5,[x,y,z,r,w]=at(t);
      const tangent=vec(...at(Math.min(n,t+.015))).sub(vec(...at(Math.max(0,t-.015)))).normalize();
      const up=side.clone().cross(tangent).normalize();side=tangent.clone().cross(up).normalize();
      for(let k=0;k<=around;k++){
        const a=2*pi*k/around,u=vec(x,y,z).addScaledVector(up,Math.cos(a)*r).addScaledVector(side,Math.sin(a)*w);
        p.setXYZ(k*(steps+1)+j,u.x,u.y,u.z)
      }
    }
    geo.computeVertexNormals();return attach(g,new Mesh(geo,mat(color)))
  }
  const joint=(x,y,z)=>{const g=attach(palm,new Scene());g.position.set(x,y,z);return g};
  const thumb=joint(.156,.111,.023),finger=joint(.14,.127,-.017);
  loft(palm,[[.111,.128,-.004,.001,.001],[.133,.129,-.004,.026,.039],[.161,.119,.006,.041,.054],[.197,.107,.023,.043,.055],[.235,.093,.046,.033,.045],[.278,.08,.064,.032,.043]],glove);
  loft(thumb,[[-.101,-.055,.003,.0002,.0002],[-.096,-.054,.003,.009,.011],[-.08,-.046,.005,.014,.015],[-.059,-.037,.011,.015,.016],[-.041,-.032,.017,.017,.016],[-.016,-.015,.017,.023,.019],[.007,-.005,.01,.029,.023],[.039,.001,.002,.022,.022],[.058,.004,0,.002,.002]],glove);
  loft(finger,[[-.082,-.074,-.007,.0003,.0003],[-.079,-.067,-.007,.009,.011],[-.069,-.049,-.009,.013,.012],[-.061,-.025,-.006,.013,.014],[-.044,-.006,.001,.014,.014],[-.011,.008,.006,.016,.017],[.02,.005,.01,.015,.017]],glove);
  for(let i=0;i<3;i++){
    const x=.105+i*.026,y=.119-i*.006,z=-.036+i*.003;
    loft(palm,[[x+.008,y-.041,z+.005,.001,.001],[x-.002,y-.046,z,.011,.01],[x-.011,y-.027,z-.005,.013,.013],[x-.013,y-.007,z,.014,.014],[x+.002,y+.011,z+.004,.016,.016],[x+.035,y+.016,z+.009,.016,.016],[x+.055,y,z+.021,.012,.012]],glove)
  }
  // Raised piping on the glove and fine gold braiding on the cuff.
  function braid(g,path,r,color){
    thread(g,path,r,color,30)
  }
  braid(thumb,t=>vec(-.098+.09*t,-.05+.031*t,.012+.026*t-.009*t*t),.00075,welt);
  for(let i=-1;i<=1;i++)braid(palm,t=>vec(.155+t*.074,.13-.028*t+i*.011,.057+.034*t-.007*i*i),.00085,welt);
  const sleeve=joint(.241,.091,.048);
  const tailor=(start,end,r,color)=>{
    const cuff=attach(sleeve,new Mesh(round,mat(color)));
    cuff.scale.set(r*2,end-start,r*2);
    const axis=vec(1,-.24,.48).normalize();
    cuff.position.copy(axis).multiplyScalar((start+end)/2);
    cuff.quaternion.setFromUnitVectors(vec(0,1,0),axis)
  };
  tailor(-.016,.066,.051,'#e5d3b0');
  tailor(.024,.104,.067,cloth);
  tailor(.029,.032,.0678,honey);tailor(.039,.045,.0678,honey);
  loft(sleeve,[[.067,-.016,.032,.064,.064],[.096,-.023,.046,.065,.065],[.113,-.026,.055,.068,.07],[.138,-.03,.074,.065,.069],[.204,-.048,.138,.077,.08],[.44,-.12,.329,.091,.104],[.82,-.4,.59,.105,.126]],cloth);
  // All poses are relative to the deck, so the hand follows the same physical cassette through the slot.
  const clamp01=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
  const blend=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  function pose(m,p){m.position.set(p[0],p[1],p[2]);m.rotation.set(p[3],p[4],p[5],'YXZ')}
  const tilt=.66;
  function pocket(angle,offset=0){
    const v=.096+offset,z=.006;
    return [0,.099+v*Math.cos(angle)-z*Math.sin(angle),-.008+v*Math.sin(angle)+z*Math.cos(angle),angle,0,0]
  }
  // Run this path in reverse to put the previous recording back into its own rack slot.
  function loadPose(i,u){
    const tape=cassettes[i],home=[...dock(i),0,0,0],read=[.079,.246,.407,-.31,-.095,-.055];
    const high=[.211,.282,.356,-.16,-.12,-.088],align=pocket(tilt,.184);
    const between=(a,b)=>smooth((u-a)/(b-a));
    let p=home;
    // Clear the raised back slots before swinging the cassette forward.
    if(u<.29)p=blend(home,[home[0],.285,home[2],0,0,0],between(.19,.29));
    else if(u<.355)p=blend([home[0],.285,home[2],0,0,0],high,between(.29,.355));
    else if(u<.445)p=blend(high,read,between(.355,.445));
    else if(u<.636)p=read;
    else if(u<.78)p=blend(read,align,between(.636,.78));
    else p=pocket(tilt,.184*(1-between(.78,.886)));
    // The cellar returns the tape after each recording. Close the empty door too.
    const open=tilt*between(0,.106)*(1-between(.948,1));
    door.rotation.x=open;
    // Slide the last 2 cm from the hinged pocket to the original spindle position.
    if(u>=.886)p=blend(pocket(open),[0,.206,-.022,0,0,0],between(.948,1));
    pose(tape,p);
    const grasp=between(.136,.189)*(1-between(.887,.916));
    const approach=1-between(.008,.15),away=between(.907,.995);
    const visible=u>.005&&u<.995;
    if(visible&&!palm.parent)unit.add(palm);
    if(!visible&&palm.parent)unit.remove(palm);
    const handPose=u<.887?p:pocket(tilt);
    pose(palm,handPose);
    palm.position.x+=.48*approach+.61*away;
    palm.position.y+=.149*approach+.187*smooth(away*4);
    palm.position.z+=.18*approach+.23*away;
    thumb.rotation.y=(1-grasp)*.28;finger.rotation.y=-(1-grasp)*.22;
    sleeve.rotation.x=-handPose[3]*.76;sleeve.rotation.z=-.27*smooth((handPose[1]-.19)/.17)+.14*between(.75,.86);
    // Raise the wrist around the pinch point to keep the cuff above the adjacent tapes.
    const clearSlot=1-between(.218,.278),clearRack=between(.72,.80);
    palm.scale.z=1-.205*(1-between(.20,.26));
    palm.position.y+=.020*clearSlot+.030*(1-between(.153,.192));
    sleeve.rotation.z+=.32*clearRack;
    const pinch=vec(.07,.06,0).applyEuler(palm.rotation);
    palm.rotation.z+=.42*clearRack+.50*clearSlot;
    palm.position.add(pinch).sub(vec(.07,.06,0).applyEuler(palm.rotation));
  }
  function reset(){
    if(palm.parent)unit.remove(palm);
    door.rotation.x=0;
    cassettes.forEach((g,i)=>pose(g,[...dock(i),0,0,0]))
  }
  return {loadPose,reset}
}
