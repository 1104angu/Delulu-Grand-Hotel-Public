// Run with node tests/locales.mjs from a checkout. No browser or account needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {t, selectLanguage, languages, html} from '../assets/locales/i18n.js';
import {hotelRules,tapeCaptions} from '../assets/angu/room.js';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const dict = JSON.parse(read('assets/locales/zh-TW.json'));
const paths = ['index.html','assets/index-Cu0rZrRB.js','assets/angu/room.js','assets/angu/vera.js','assets/locales/i18n.js','assets/office/puzzle.js','assets/cinema/keyhole.js','assets/cellar/cellar.js'];
const source=paths.map(read).join('\n');
const keys=new Set();
for(const [area,rows] of Object.entries(dict)) {
  for(const [id,entry] of Object.entries(rows)) {
    const key=area+'.'+id;
    assert.match(key,/^\w+\.\w+$/);
    assert.ok(entry.text.trim() && entry.note.trim() && !entry.note.includes('\n'),key);
    assert.ok(!/[<>]/.test(entry.text),key);
    assert.ok(source.includes(key),key);
    assert.equal(t(key),entry.text);
    keys.add(key);
  }
}
for(const m of source.matchAll(/(?:__t|__ui|__uiHTML|__html)\(["'](\w+\.\w+)["']|\[\[(\w+\.\w+)\]\]/g))
  assert.ok(keys.has(m[1]||m[2]),m[0]);
assert.deepEqual(languages,['zh-TW','en','ja','ko']);
assert.ok(read('assets/index-Cu0rZrRB.js').includes('"1":"radio.hotel_1_caption"'), 'Hotel announcement must read its localized caption');
assert.ok(!source.includes('德露露大飯店'), 'Outdated hotel name in game source');
assert.equal(t('radio.hotel_1_caption'),'Delulu 大飯店謹向各位介紹哈瓦那先生。');
assert.match(t('cards.preserve_intro'),/薇絲珀.*開幕還早/);
assert.equal(Object.keys(dict.tapeVoice).length,Object.values(tapeCaptions).flat().length);
assert.equal(t('route.guest_room',{name:'$& {name}'}),'207　·　$& {name} 的房間　·　點床小睡一下');
assert(!html('route.guest_room',{name:'<b>'}).includes('<b>'));
const laundryNames={'zh-TW':'曬痕',en:'Sun-Faded',ja:'日焼けの跡',ko:'햇살의 흔적'};
const wineRed={'zh-TW':'酒紅',en:'Wine red',ja:'ワインレッド',ko:'와인 레드'};
function checkTapeLabels(code) {
  assert.equal(t('drawing.line_013'),wineRed[code],code);
  assert.equal(t('props.line_018'),'DGH',code);
  assert.match(t('deck.line_011'),/DGH/,code);
  for(let index=1;index<=5;index++) {
    const label='DGH 0'+index;
    assert.equal(t('props.tape',{index}),label,code);
    assert.equal(t('deck.now',{index,title:'Test'}),label+' · Test',code);
  }
  for(const key of ['tapes.laundry_title','tapes.laundry_gramophone_title','tapes.line_015'])
    assert.equal(t(key),laundryNames[code],code+' '+key);
}
checkTapeLabels('zh-TW');
for(const code of languages.slice(1)) {
  const patch=JSON.parse(read('assets/locales/'+code+'.json'));
  const slots=str=>(str.match(/\{\w+\}/g)||[]).sort();
  for(const [area,group] of Object.entries(patch)) for(const [id,value] of Object.entries(group)){
    const text=typeof value==='string'?value:value.text;
    assert.ok(keys.has(area+'.'+id));
    if(text)assert.deepEqual(slots(text),slots(dict[area][id].text),area+'.'+id);
  }
  await selectLanguage(code);
  checkTapeLabels(code);
  const batName={en:'Vesper',ja:'ヴェスパー',ko:'베스퍼'}[code];
  for(const key of ['stamp.preserve_name','cards.preserve_intro']) assert.ok(t(key).includes(batName),code+' '+key);
  if (!patch.start?.title) assert.equal(t('start.title'),dict.start.title.text);
}
await selectLanguage('zh-TW');
console.log('ok',keys.size,'localized entries and placeholders');
for(const receiver of ['office','lounge']) {
  const awards=[],rules=hotelRules({getItem(){},setItem(){}},([id])=>awards.push(id));
  const v={duration:4,paused:false,readyState:4,loop:true,currentTime:0};
  // The TVs share a video but switching screens must restart the continuous gaze.
  for(let i=0;i<=20;i++){
    v.currentTime=(i%16)/4;
    rules.tv(i*250,v,true,i<8?'other':receiver);
  }
  assert.deepEqual(awards,[]);
  for(let i=21;i<=40;i++){
    v.currentTime=(i%16)/4;
    rules.tv(i*250,v,true,receiver);
  }
  assert.deepEqual(awards,['tv']);
  console.log('ok',receiver,'independent continuous TV cycle');
}
{
  const rules=hotelRules({getItem(){},setItem(){}},()=>{});
  const v={duration:4,paused:false,readyState:4,loop:true,currentTime:0};
  for(let i=0;i<=17;i++){
    v.currentTime=(i%16)/4;
    v.readyState=i===16?1:4;
    rules.tv(i*250,v,true,'office');
  }
  assert(rules.earned.tv);
  console.log('ok natural loop with a transient decode gap');
}
