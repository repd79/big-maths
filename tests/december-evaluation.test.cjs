const {test}=require('node:test');
const assert=require('node:assert/strict');
const evaluation=require('../december-evaluation.js');
const {acceptsRange}=require('../curriculum.js');

test('December Evaluation covers all skills and asks about ordinal positions in both directions',()=>{
 for(let i=0;i<40;i++){
  const questions=evaluation.build();
  assert.equal(questions.length,evaluation.questionCount);
  assert.deepEqual([...new Set(questions.map(q=>q.skill))],
   ['addition','between','greater','ordinal','bond-seven','subtraction','left-right','height','measurement','ordering','pay','change']);
  const races=questions.filter(q=>q.skill==='ordinal');
  for(const [question,place] of [[races[0],0],[races[1],2],[races[3],3]]){
   assert.equal(question.a,question.racers[place]);
   assert.deepEqual([...question.lanes].sort(),[...question.racers].sort());
  }
  assert.equal(races[2].a,'Second');
  assert.match(races[2].q,new RegExp(races[2].racers[1],'i'));
  const [add,between,bigger,,bond,subtract]=questions;
  const [low,high]=between.acceptRange;
  assert.ok(acceptsRange([low,high],String(low+1)));
  assert.ok(acceptsRange([low,high],String(high-1)));
  assert.ok(!acceptsRange([low,high],String(high)));
  assert.equal(Number(bigger.a),Math.max(...bigger.choices));
  assert.ok(Number(add.a)<=20);
  assert.equal(Number(bond.equationParts[0])+Number(bond.a),7);
  assert.ok(Number(subtract.a)>=0&&Number(subtract.a)<20);
 }
});
test('exact payment accepts distinct physical coins of the same denomination, while change is a subtraction',()=>{
 assert.equal(evaluation.sumCoins(['2:0','2:1','1:2']),5);
 for(let i=0;i<40;i++){
  const [,pay,change]=evaluation.build().slice(-3);
  assert.equal(pay.skill,'pay');
  assert.equal(pay.coinTarget,pay.coinPrice);
  assert.equal(change.skill,'change');
  assert.equal(change.coinTarget,change.paid-change.coinPrice);
  assert.equal(Number(change.a),change.coinTarget);
  for(const question of [pay,change]){
   assert.equal(new Set(question.choices).size,question.choices.length);
   const combinations=Array.from({length:2**question.choices.length},(_,mask)=>question.choices.filter((_,index)=>mask&(1<<index)));
   assert.ok(combinations.some(coins=>evaluation.sumCoins(coins)===question.coinTarget));
  }
 }
});

test('position, direction and height answers match the illustrated arrangement',()=>{
 const heightPairs=new Set(), objects=new Set(), shops=new Set();
 let seed=1234567;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<100;i++){
  const questions=evaluation.build(random);
  const races=questions.filter(q=>q.skill==='ordinal');
  assert.deepEqual(races.map(q=>q.raceKind),['car','runner','runner','runner']);
  const [hand,neighbor,relative]=questions.filter(q=>q.skill==='left-right');
  assert.deepEqual(hand.positionScene,['Hand A','Hand B']);
  assert.equal(hand.a,hand.positionScene[hand.q.includes('left')?0:1]);
  assert.equal(neighbor.a,neighbor.positionScene[neighbor.q.includes('left')?0:2]);
  const [,subject,reference]=relative.q.match(/^Is the (.+?) to the left or to the right of the (.+)\?$/);
  const positions=relative.positionScene.map(item=>item.toLowerCase());
  assert.ok(subject!==reference&&positions.includes(subject)&&positions.includes(reference));
  assert.equal(relative.a,positions.indexOf(subject)<positions.indexOf(reference)?'Left':'Right');
  [...neighbor.choices,...positions].forEach(item=>objects.add(item.toLowerCase()));
  shops.add(questions.find(q=>q.skill==='pay').purchase);
  const heights=questions.find(q=>q.skill==='height');
  const answer=heights.heights[heights.positionScene.indexOf(heights.a)];
  assert.equal(answer,heights.q.includes('shorter')?Math.min(...heights.heights):Math.max(...heights.heights));
  heightPairs.add([...heights.choices].sort().join(','));
 }
 assert.equal(heightPairs.size,4);
 assert.deepEqual([...objects].sort(),['cat','dog','kite','rabbit','robot','rocket','teddy bear']);
 assert.equal(shops.size,6);
});

test('Christmas Evaluation has a playing audio clip for every spoken prompt',()=>{
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const root=path.join(__dirname,'..'),content=require('../curriculum.js');
 class Audio{
  play(){return Promise.resolve()}
  pause(){}
 }
 const window={};
 vm.runInNewContext(fs.readFileSync(path.join(root,'christmas-voice.js'),'utf8'),{window,Audio});
 const player=new Audio(),prompts=new Set();
 let seed=90317;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<8000;i++){
  for(const q of evaluation.build(random))prompts.add(q.say||content.speech(q.q));
 }
 assert.equal(prompts.size,256);
 for(const prompt of prompts){
  assert.ok(window.BMChristmasVoice.play(prompt,()=>assert.fail(prompt),player),prompt);
  assert.ok(fs.statSync(path.join(root,player.src.split('?')[0])).size>1000,prompt);
 }
});
