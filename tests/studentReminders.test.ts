import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY, StudentReminders, deadlineTime, type Alarm, type Plan } from '../services/studentReminderCore.ts';

test('review schedule advances only when due, reconciles once and cancels on account switch', async () => {
  let now = 1000;
  const alarms = new Map<string, Alarm>();
  const plans = new Map<string, Plan>();
  let scheduled = 0;
  const service = new StudentReminders({now:()=>now, language:()=> 'en', permission:async()=>true,
    load:async owner=>plans.get(owner)??null, save:async(owner,p)=>{plans.set(owner,p);},
    pending:async()=>[...alarms.values()], presented:async()=>[], dismiss:async()=>{},
    cancel:async id=>{alarms.delete(id);}, schedule:async a=>{scheduled++;alarms.set(a.id,a);}});
  await service.bind('a'); await service.reviewAlerts('a',true); await service.review('a','lesson','start');
  await service.refresh(); await service.review('a','lesson','complete'); assert.equal(scheduled,1);
  now += DAY; await service.review('a','lesson','complete'); assert.equal([...alarms.values()][0]?.at,now+3*DAY);
  await service.bind('b'); assert.equal(alarms.size,0); assert.equal(service.snapshot().plan.reviews.lesson,undefined);
  await service.bind('a'); assert.equal(alarms.size,1);
});

test('UAE date-only deadlines use local morning and reject impossible dates',()=>{
  assert.equal(deadlineTime('2027-02-28'),Date.parse('2027-02-28T05:00:00Z'));
  assert.equal(deadlineTime('2027-02-30'),null);
  assert.equal(deadlineTime('2027-02-28T20:00:00+04:00'),Date.parse('2027-02-28T16:00:00Z'));
});
