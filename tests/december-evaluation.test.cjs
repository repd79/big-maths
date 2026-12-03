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
  assert.equal(new Set(pay.choices).size,pay.choices.length);
  const combinations=Array.from({length:2**pay.choices.length},(_,mask)=>pay.choices.filter((_,index)=>mask&(1<<index)));
  assert.ok(combinations.some(coins=>evaluation.sumCoins(coins)===pay.coinPrice));
  assert.equal(change.skill,'change');
  assert.equal(Number(change.a),change.paid-change.coinPrice);
 }
});
