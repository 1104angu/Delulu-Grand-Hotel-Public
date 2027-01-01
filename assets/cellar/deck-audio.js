// The cassette player has its own transport so leaving the cellar also stops
// a line in progress. The original hotel voice player remains the fallback.
const effects={
  insert:'./audio/insert.wav',
  eject:'./audio/return.wav',
  hiss:'./audio/hiss.wav',
  cellar_runout:'./audio/runout.wav'
};
export function createDeckAudio(say,tileStep){
  const buffers=new Map(),sources=new Set();
  let ctx,active=false,generation=0;
  function load(key){
    if(!buffers.has(key)){
      const file=effects[key]||'../sounds/havana/'+key+'.wav';
      buffers.set(key,fetch(new URL(file,import.meta.url))
        .then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()})
        .then(data=>ctx.decodeAudioData(data))
        .catch(()=>{buffers.delete(key);return null}))
    }
    return buffers.get(key)
  }
  function wake(){
    if(active&&ctx&&ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})
  }
  function open(){
    active=true;
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    try{ctx??=new Context()}catch{return}
    wake();
    for(const key of [...Object.keys(effects),'cellar_beep','cellar_found'])load(key)
  }
  function visibility(){
    if(!active||!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else wake()
  }
  function close(){
    active=false;generation++;
    for(const s of sources){s.stop();s.disconnect()}
    sources.clear();
    if(ctx)ctx.suspend().catch(()=>{})
  }
  function play(buffer,level,offset=0){
    const s=ctx.createBufferSource(),gain=ctx.createGain();
    s.buffer=buffer;gain.gain.value=level;
    s.connect(gain);gain.connect(ctx.destination);
    s.onended=()=>{s.disconnect();gain.disconnect();sources.delete(s)};
    sources.add(s);
    s.start(0,offset)
  }
  // The hotel no longer updates its mixer downstairs. Use its stone samples here.
  const steps=[];
  function footfall(n,distant=false){
    if(!active||!ctx||!tileStep||document.hidden)return;
    const i=[1,3,0,2,3,1,2][n-1];
    if(!steps[i]){
      const samples=tileStep(i,ctx.sampleRate);
      steps[i]=ctx.createBuffer(1,samples.length,ctx.sampleRate);
      steps[i].copyToChannel(samples,0)
    }
    play(steps[i],distant ? (n===1 ? .19 : .24) : n===7 ? .49 : n%2 ? .41 : .36)
  }
  // These two recordings follow the glove's keyframes. Skip missed attacks
  // on a slow connection rather than letting a late latch hit the next line.
  function move(key,voice){
    if(!active||!ctx)return;
    wake();
    if(voice)load(voice);
    const ticket=++generation,start=ctx.currentTime;
    load(key).then(buffer=>{
      const elapsed=ctx.currentTime-start;
      if(buffer&&ticket===generation&&elapsed<buffer.duration)play(buffer,1,elapsed)
    })
  }
  async function line(name){
    if(!ctx)return say?.(name);
    const ticket=++generation;
    const tape=name.startsWith('cellar_tape_');
    const [voice,bed]=await Promise.all([load(name),tape?load('hiss'):null]);
    if(!active||ticket!==generation)return;
    if(!voice)return say?.(name);
    if(bed){
      const s=ctx.createBufferSource(),gain=ctx.createGain();
      const start=ctx.currentTime,end=start+voice.duration+.12;
      s.buffer=bed;s.loop=true;s.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0,start).linearRampToValueAtTime(1,start+.08);
      gain.gain.setValueAtTime(1,end-.06).linearRampToValueAtTime(0,end);
      s.onended=()=>{s.disconnect();gain.disconnect();sources.delete(s)};
      sources.add(s);s.start(start);s.stop(end)
    }
    play(voice,.93);
    return voice.duration
  }
  return {open,close,visibility,move,line,footfall}
}
