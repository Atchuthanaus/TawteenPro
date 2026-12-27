import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activityRepository, earnedBadges, initialActivities, questions, scenarios, updateActivity } from '../features/home/careerActivities.ts';

test('one answer per quiz step; badges survive replay and require completed practice',()=>{
  let state=initialActivities();
  for(const q of scenarios)state=updateActivity(state,{type:'lab',id:q.id,answer:0});
  assert.deepEqual(earnedBadges(state),[true,false,false]);
  for(const [index,q] of questions.entries()){
    const action={type:'quiz',index,answer:q.correct} as const;
    state=updateActivity(state,action); assert.equal(updateActivity(state,action),state);
  }
  state=updateActivity(state,{type:'replay'}); assert.equal(state.quiz.length,0);assert.deepEqual(earnedBadges(state),[true,true,true]);
});
test('concurrent task changes persist in order, remain local to the owner and can be removed',async()=>{
  const data=new Map<string,string>();const repo=activityRepository({getItem:async k=>data.get(k)??null,setItem:async(k,v)=>{data.set(k,v);}});
  await Promise.all([repo.save('a',{type:'add',id:'1',title:' Plan '}),repo.save('a',{type:'toggle',id:'1'})]);
  assert.deepEqual((await repo.load('a')).tasks,[{id:'1',title:'Plan',done:true}]);assert.equal((await repo.load('b')).tasks.length,0);
  assert.equal((await repo.save('a',{type:'delete',id:'1'})).tasks.length,0);
});
